/**
 * Admin-only build status. Also advances the rebuild queue when a deploy settles,
 * so a save made while a build was running still gets its own follow-up build.
 */
import { requireAdmin, sendJson } from './_lib/admin-auth.mjs'
import { advancePublishQueue } from './_lib/publish-queue.mjs'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'method not allowed' })
    return
  }

  try {
    const admin = await requireAdmin(req)
    const result = await advancePublishQueue(admin.idToken)
    sendJson(res, 200, {
      ok: result.ok !== false,
      state: result.state || 'idle',
      message: result.message || result.error || '',
      error: result.error || '',
      lastEditAt: result.lastEditAt || '',
      lastHookAt: result.lastHookAt || '',
      queued: Boolean(result.queued),
      waitMs: result.waitMs || 0,
      sha: result.sha || '',
    })
  } catch (err) {
    const status = err?.statusCode || 500
    sendJson(res, status, {
      ok: false,
      state: 'failed',
      error: status === 401 ? 'unauthorized' : String(err?.message || err),
      message: status === 401 ? 'unauthorized' : String(err?.message || err),
    })
  }
}
