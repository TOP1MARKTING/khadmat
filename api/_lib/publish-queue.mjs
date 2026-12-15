/**
 * Serialize admin rebuilds so a save during an in-flight build is never dropped.
 * The next hook runs only after the current deploy settles, and it always
 * snapshots the latest Firestore state.
 */
import {
  deployHookUrl,
  readPublishMeta,
  writePublishMeta,
} from './admin-auth.mjs'

export const DEBOUNCE_MS = 60_000
const STALE_MS = 10 * 60 * 1000
const REPO = process.env.GITHUB_REPO || 'TOP1MARKTING/khadmat'
const BRANCH = process.env.GITHUB_BRANCH || 'main'

export function parseTime(value) {
  const ms = Date.parse(String(value || ''))
  return Number.isFinite(ms) ? ms : 0
}

async function productionDeployStatus() {
  const res = await fetch(`https://www.saedniksa.com/?publish-check=${Date.now()}`, {
    method: 'HEAD',
    cache: 'no-store',
  })
  const stamp = res.headers.get('last-modified') || ''
  const updatedAt = stamp ? new Date(stamp).toISOString() : ''
  return {
    sha: '',
    state: res.ok && updatedAt ? 'success' : 'pending',
    description: res.ok ? 'Production timestamp checked' : `Production check failed (${res.status})`,
    updatedAt,
    targetUrl: 'https://www.saedniksa.com/',
  }
}

export async function latestDeployStatus() {
  try {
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
  } catch {
    return productionDeployStatus()
  }
}

function deploySettled(deploy, lastHookAt) {
  if (!lastHookAt) return true
  const updatedAt = parseTime(deploy?.updatedAt)
  if (!updatedAt || updatedAt < lastHookAt - 15_000) return false
  return deploy.state === 'success' || deploy.state === 'failure' || deploy.state === 'error'
}

async function triggerHook(idToken, lastEditAt) {
  const hook = deployHookUrl()
  if (!hook) {
    const error = 'رابط Deploy Hook غير مضبوط في متغير البيئة VERCEL_DEPLOY_HOOK'
    await writePublishMeta(idToken, {
      lastHookOk: false,
      lastError: error,
      pending: true,
    })
    return { ok: false, status: 503, state: 'failed', error, message: error }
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

  const nowIso = new Date().toISOString()
  if (!hookRes.ok) {
    const error = `Deploy Hook rejected the build (${hookRes.status})`
    await writePublishMeta(idToken, {
      lastHookAt: nowIso,
      lastHookOk: false,
      lastError: error,
      jobId,
      pending: true,
      hookEditAt: new Date(lastEditAt).toISOString(),
    })
    return { ok: false, status: 502, state: 'failed', error, message: error }
  }

  await writePublishMeta(idToken, {
    lastHookAt: nowIso,
    lastHookOk: true,
    lastError: '',
    jobId,
    pending: true,
    hookEditAt: new Date(lastEditAt).toISOString(),
  })
  return {
    ok: true,
    status: 200,
    triggered: true,
    state: 'building',
    jobId,
    message: 'البناء شغال. الموقع هيتحدث بعد ما يخلص.',
  }
}

export async function recordAdminEdit(idToken, incomingEdit) {
  const meta = await readPublishMeta(idToken)
  const lastEditAt = Math.max(parseTime(meta.lastEditAt), incomingEdit || Date.now())
  const iso = new Date(lastEditAt).toISOString()
  await writePublishMeta(idToken, {
    lastEditAt: iso,
    pending: true,
    lastError: meta.lastHookOk === false ? meta.lastError || '' : '',
  })
  return { ...meta, lastEditAt: iso, pending: true }
}

export async function advancePublishQueue(idToken) {
  const meta = await readPublishMeta(idToken)
  const now = Date.now()
  const lastEditAt = parseTime(meta.lastEditAt)
  const lastHookAt = parseTime(meta.lastHookAt)
  const hookEditAt = parseTime(meta.hookEditAt) || (meta.lastHookOk === false ? 0 : lastHookAt)
  const lastEditIso = meta.lastEditAt || ''
  const lastHookIso = meta.lastHookAt || ''

  if (!lastEditAt) {
    return {
      ok: true,
      status: 200,
      state: 'idle',
      message: '',
      lastEditAt: lastEditIso,
      lastHookAt: lastHookIso,
    }
  }

  let deploy = null
  if (lastHookAt && meta.lastHookOk !== false) {
    deploy = await latestDeployStatus()
  }

  const settled = !lastHookAt || meta.lastHookOk === false || deploySettled(deploy, lastHookAt)
  const newerEdits = lastEditAt > hookEditAt
  const waitMs = Math.max(0, DEBOUNCE_MS - (now - lastEditAt))

  if (!settled) {
    const stale = now - lastHookAt > STALE_MS
    if (stale) {
      return {
        ok: false,
        status: 200,
        state: 'failed',
        queued: newerEdits,
        message: deploy?.description
          ? `البناء ما اكتملش: ${deploy.description}`
          : 'البناء ما اكتملش خلال المهلة. راجع Vercel.',
        lastEditAt: lastEditIso,
        lastHookAt: lastHookIso,
        sha: deploy?.sha || '',
      }
    }
    return {
      ok: true,
      status: 200,
      state: 'building',
      queued: newerEdits,
      waitMs: 8000,
      message: newerEdits
        ? 'التعديل محفوظ. بعد انتهاء البناء الحالي هيبدأ بناء يشمل آخر حفظ.'
        : 'البناء شغال. الموقع هيتحدث بعد ما يخلص.',
      lastEditAt: lastEditIso,
      lastHookAt: lastHookIso,
      sha: deploy?.sha || '',
    }
  }

  if (deploy && (deploy.state === 'failure' || deploy.state === 'error') && !newerEdits) {
    return {
      ok: false,
      status: 200,
      state: 'failed',
      message: deploy.description || 'فشل بناء الموقع على Vercel',
      lastEditAt: lastEditIso,
      lastHookAt: lastHookIso,
      sha: deploy.sha,
    }
  }

  const needsBuild = !lastHookAt || newerEdits || meta.lastHookOk === false || meta.pending === true
  if (needsBuild && (newerEdits || !lastHookAt || meta.lastHookOk === false || lastEditAt > hookEditAt)) {
    if (waitMs > 0) {
      return {
        ok: true,
        status: 200,
        state: 'waiting',
        debounced: true,
        waitMs,
        message: 'تجميع التعديلات. البناء هيبدأ بعد دقيقة من آخر حفظ.',
        lastEditAt: lastEditIso,
        lastHookAt: lastHookIso,
      }
    }
    const triggered = await triggerHook(idToken, lastEditAt)
    return {
      ...triggered,
      lastEditAt: lastEditIso,
      lastHookAt: new Date().toISOString(),
    }
  }

  if (deploy && deploySettled(deploy, lastHookAt) && deploy.state === 'success' && lastEditAt <= hookEditAt) {
    if (meta.pending) {
      await writePublishMeta(idToken, { pending: false, lastError: '' })
    }
    return {
      ok: true,
      status: 200,
      state: 'live',
      message: 'البناء اكتمل والموقع اتحدث.',
      lastEditAt: lastEditIso,
      lastHookAt: lastHookIso,
      sha: deploy.sha,
    }
  }

  if (meta.pending && waitMs > 0) {
    return {
      ok: true,
      status: 200,
      state: 'waiting',
      debounced: true,
      waitMs,
      message: 'تجميع التعديلات. البناء هيبدأ بعد دقيقة من آخر حفظ.',
      lastEditAt: lastEditIso,
      lastHookAt: lastHookIso,
    }
  }

  return {
    ok: true,
    status: 200,
    state: lastHookAt ? 'building' : 'waiting',
    message: lastHookAt ? 'البناء شغال. الموقع هيتحدث بعد ما يخلص.' : 'التعديل محفوظ، وبناء الموقع لسه ما ابتداش.',
    lastEditAt: lastEditIso,
    lastHookAt: lastHookIso,
  }
}
