/**
 * Admin-only build status. A failed Vercel deploy must surface here.
 */
import {
  readPublishMeta,
  requireAdmin,
  sendJson,
} from './_lib/admin-auth.mjs'

const REPO = process.env.GITHUB_REPO || 'TOP1MARKTING/khadmat'
const BRANCH = process.env.GITHUB_BRANCH || 'main'
const STALE_MS = 10 * 60 * 1000

function parseTime(value) {
  const ms = Date.parse(String(value || ''))
  return Number.isFinite(ms) ? ms : 0
}

async function latestDeployStatus() {
  const commitRes = await fetch(
    `https://api.github.com/repos/${REPO}/commits/${BRANCH}`,
    { headers: { accept: 'application/vnd.github+json', 'user-agent': 'saedni-publish-status' } },
  )
  if (!commitRes.ok) {
    throw new Error(`GitHub commit lookup failed (${commitRes.status})`)
  }
  const commit = await commitRes.json()
  const sha = commit?.sha
  if (!sha) throw new Error('GitHub commit lookup returned no sha')

  const statusRes = await fetch(
    `https://api.github.com/repos/${REPO}/commits/${sha}/status`,
    { headers: { accept: 'application/vnd.github+json', 'user-agent': 'saedni-publish-status' } },
  )
  if (!statusRes.ok) {
    throw new Error(`GitHub status lookup failed (${statusRes.status})`)
  }
  const status = await statusRes.json()
  const statuses = Array.isArray(status.statuses) ? status.statuses : []
  const vercel = statuses.find((item) => /vercel/i.test(String(item.context || ''))) || statuses[0]
  return {
    sha,
    state: vercel?.state || status.state || 'pending',
    description: vercel?.description || '',
    updatedAt: vercel?.updated_at || status.updated_at || '',
    targetUrl: vercel?.target_url || '',
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'method not allowed' })
    return
  }

  try {
    const admin = await requireAdmin(req)
    const meta = await readPublishMeta(admin.idToken)
    const lastEditAt = meta.lastEditAt || ''
    const lastHookAt = meta.lastHookAt || ''
    const hookAt = parseTime(lastHookAt)
    const editAt = parseTime(lastEditAt)

    if (meta.lastHookOk === false && meta.lastError) {
      sendJson(res, 200, {
        ok: false,
        state: 'failed',
        message: String(meta.lastError),
        lastEditAt,
        lastHookAt,
      })
      return
    }

    if (editAt && Date.now() - editAt < 60_000 && (!hookAt || hookAt < editAt)) {
      sendJson(res, 200, {
        ok: true,
        state: 'waiting',
        message: 'تجميع التعديلات. البناء هيبدأ بعد دقيقة من آخر حفظ.',
        lastEditAt,
        lastHookAt,
      })
      return
    }

    if (!hookAt) {
      sendJson(res, 200, {
        ok: true,
        state: editAt && hookAt < editAt ? 'waiting' : 'idle',
        message: editAt && Date.now() - editAt >= 60_000
          ? 'التعديل محفوظ، وبناء الموقع لسه ما ابتداش.'
          : '',
        lastEditAt,
        lastHookAt,
      })
      return
    }

    let deploy
    try {
      deploy = await latestDeployStatus()
    } catch (err) {
      sendJson(res, 200, {
        ok: false,
        state: 'failed',
        message: `تعذر التحقق من نتيجة البناء: ${err?.message || err}`,
        lastEditAt,
        lastHookAt,
      })
      return
    }

    const updatedAt = parseTime(deploy.updatedAt)
    const fresh = updatedAt >= hookAt - 15_000
    if (fresh && (deploy.state === 'failure' || deploy.state === 'error')) {
      sendJson(res, 200, {
        ok: false,
        state: 'failed',
        message: deploy.description || 'فشل بناء الموقع على Vercel',
        lastEditAt,
        lastHookAt,
        sha: deploy.sha,
      })
      return
    }
    if (fresh && deploy.state === 'success') {
      sendJson(res, 200, {
        ok: true,
        state: 'live',
        message: 'البناء اكتمل والموقع اتحدث.',
        lastEditAt,
        lastHookAt,
        sha: deploy.sha,
      })
      return
    }
    if (Date.now() - hookAt > STALE_MS && !(fresh && deploy.state === 'success')) {
      sendJson(res, 200, {
        ok: false,
        state: 'failed',
        message: deploy.description
          ? `البناء ما اكتملش: ${deploy.description}`
          : 'البناء ما اكتملش خلال المهلة. راجع Vercel.',
        lastEditAt,
        lastHookAt,
        sha: deploy.sha,
      })
      return
    }

    sendJson(res, 200, {
      ok: true,
      state: 'building',
      message: 'البناء شغال. الموقع هيتحدث بعد ما يخلص.',
      lastEditAt,
      lastHookAt,
      sha: deploy.sha,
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
