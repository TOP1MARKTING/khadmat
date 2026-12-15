/**
 * Admin publish trigger. Records every save, waits 60 quiet seconds,
 * then starts one rebuild. A save during a build stays queued until
 * that build settles, then a follow-up build includes the latest state.
 */
import { readJsonBody, requireAdmin, sendJson } from './_lib/admin-auth.mjs'
import { advancePublishQueue, parseTime, recordAdminEdit } from './_lib/publish-queue.mjs'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'method not allowed' })
    return
  }

  try {
    const admin = await requireAdmin(req)
    const body = await readJsonBody(req)
    const incomingEdit = parseTime(body.lastEditAt) || Date.now()
    await recordAdminEdit(admin.idToken, incomingEdit)

    if (body.scheduleOnly) {
      const queued = await advancePublishQueue(admin.idToken)
      sendJson(res, 200, {
        ok: true,
        scheduled: true,
        waitMs: queued.waitMs || 0,
        state: queued.state,
        queued: Boolean(queued.queued),
      })
      return
    }

    const result = await advancePublishQueue(admin.idToken)
    sendJson(res, result.status || 200, {
      ok: result.ok !== false,
      triggered: Boolean(result.triggered),
      debounced: Boolean(result.debounced),
      queued: Boolean(result.queued),
      waitMs: result.waitMs || 0,
      state: result.state,
      message: result.message || '',
      error: result.error || '',
      jobId: result.jobId || '',
    })
  } catch (err) {
    const status = err?.statusCode || 500
    sendJson(res, status, {
      ok: false,
      error: status === 401 ? 'unauthorized' : String(err?.message || err),
    })
  }
}
