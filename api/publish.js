/**
 * Admin publish trigger. Debounces edits for 60s, then calls the Vercel Deploy Hook.
 * The hook URL stays in VERCEL_DEPLOY_HOOK (or VITE_VERCEL_DEPLOY_HOOK).
 */
import {
  deployHookUrl,
  readJsonBody,
  readPublishMeta,
  requireAdmin,
  sendJson,
  writePublishMeta,
} from './_lib/admin-auth.mjs'

const DEBOUNCE_MS = 60_000

function parseTime(value) {
  const ms = Date.parse(String(value || ''))
  return Number.isFinite(ms) ? ms : 0
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'method not allowed' })
    return
  }

  try {
    const admin = await requireAdmin(req)
    const body = await readJsonBody(req)
    const now = Date.now()
    const incomingEdit = parseTime(body.lastEditAt) || now
    const meta = await readPublishMeta(admin.idToken)
    const lastEditAt = Math.max(parseTime(meta.lastEditAt), incomingEdit)
    const lastHookAt = parseTime(meta.lastHookAt)

    await writePublishMeta(admin.idToken, {
      lastEditAt: new Date(lastEditAt).toISOString(),
      pending: true,
      lastError: '',
    })

    if (body.scheduleOnly) {
      sendJson(res, 200, {
        ok: true,
        scheduled: true,
        waitMs: Math.max(0, DEBOUNCE_MS - (now - lastEditAt)),
      })
      return
    }

    const waitMs = DEBOUNCE_MS - (now - lastEditAt)
    if (waitMs > 0) {
      sendJson(res, 200, { ok: true, debounced: true, waitMs })
      return
    }

    if (lastHookAt && lastHookAt >= lastEditAt && meta.lastHookOk !== false) {
      sendJson(res, 200, { ok: true, debounced: true, alreadyTriggered: true })
      return
    }

    const hook = deployHookUrl()
    if (!hook) {
      await writePublishMeta(admin.idToken, {
        lastHookOk: false,
        lastError: 'رابط Deploy Hook غير مضبوط في متغير البيئة VERCEL_DEPLOY_HOOK',
        pending: true,
      })
      sendJson(res, 503, {
        ok: false,
        error: 'رابط Deploy Hook غير مضبوط في متغير البيئة VERCEL_DEPLOY_HOOK',
      })
      return
    }

    const hookRes = await fetch(hook, { method: 'POST', cache: 'no-store' })
    const hookText = await hookRes.text()
    let jobId = ''
    try {
      const parsed = JSON.parse(hookText)
      jobId = parsed?.job?.id || parsed?.id || ''
    } catch {
      jobId = ''
    }

    if (!hookRes.ok) {
      const error = `Deploy Hook rejected the build (${hookRes.status})`
      await writePublishMeta(admin.idToken, {
        lastHookAt: new Date(now).toISOString(),
        lastHookOk: false,
        lastError: error,
        jobId,
        pending: true,
      })
      sendJson(res, 502, { ok: false, error })
      return
    }

    await writePublishMeta(admin.idToken, {
      lastHookAt: new Date(now).toISOString(),
      lastHookOk: true,
      lastError: '',
      jobId,
      pending: false,
    })
    sendJson(res, 200, { ok: true, triggered: true, jobId })
  } catch (err) {
    const status = err?.statusCode || 500
    sendJson(res, status, {
      ok: false,
      error: status === 401 ? 'unauthorized' : String(err?.message || err),
    })
  }
}
