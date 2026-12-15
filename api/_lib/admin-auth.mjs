const BUILTIN_ADMIN_EMAILS = ['top1@admin.com']

function normalizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase()
}

export function adminEmailAllowlist() {
  const extra = String(
    process.env.VITE_ADMIN_EMAILS || process.env.VITE_FIREBASE_ADMIN_EMAIL || '',
  )
    .split(',')
    .map(normalizeEmail)
    .filter(Boolean)
  return [...new Set([...BUILTIN_ADMIN_EMAILS.map(normalizeEmail), ...extra])]
}

export function firebaseApiKey() {
  return (
    process.env.VITE_FIREBASE_API_KEY ||
    process.env.FIREBASE_API_KEY ||
    'AIzaSyBd2ShshTStDV73zRg1ou88-cJEg9mWy-A'
  )
}

export function firebaseProjectId() {
  return (
    process.env.VITE_FIREBASE_PROJECT_ID ||
    process.env.FIREBASE_PROJECT_ID ||
    'khadmat-5c5be'
  )
}

export async function requireAdmin(req) {
  const header = String(req.headers.authorization || req.headers.Authorization || '')
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) {
    const err = new Error('unauthorized')
    err.statusCode = 401
    throw err
  }
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey()}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
    },
  )
  const data = await res.json().catch(() => ({}))
  const email = normalizeEmail(data?.users?.[0]?.email)
  if (!res.ok || !email || !adminEmailAllowlist().includes(email)) {
    const err = new Error('unauthorized')
    err.statusCode = 401
    throw err
  }
  return { email, idToken: token }
}

function firestoreUrl(path) {
  return `https://firestore.googleapis.com/v1/projects/${firebaseProjectId()}/databases/(default)/documents/${path}`
}

function fromFirestoreValue(value) {
  if (!value || typeof value !== 'object') return null
  if ('stringValue' in value) return value.stringValue
  if ('booleanValue' in value) return value.booleanValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('nullValue' in value) return null
  return null
}

export async function readPublishMeta(idToken) {
  const res = await fetch(firestoreUrl('meta/publish'), {
    headers: { authorization: `Bearer ${idToken}` },
  })
  if (res.status === 404) return {}
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`publish meta read failed (${res.status}): ${text.slice(0, 180)}`)
  }
  const doc = await res.json()
  const fields = doc.fields || {}
  const out = {}
  for (const [key, value] of Object.entries(fields)) out[key] = fromFirestoreValue(value)
  return out
}

export async function writePublishMeta(idToken, patch) {
  const fields = {}
  const mask = []
  for (const [key, value] of Object.entries(patch)) {
    mask.push(`updateMask.fieldPaths=${encodeURIComponent(key)}`)
    if (value == null) fields[key] = { nullValue: null }
    else if (typeof value === 'boolean') fields[key] = { booleanValue: value }
    else fields[key] = { stringValue: String(value) }
  }
  const res = await fetch(`${firestoreUrl('meta/publish')}?${mask.join('&')}`, {
    method: 'PATCH',
    headers: {
      authorization: `Bearer ${idToken}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`publish meta write failed (${res.status}): ${text.slice(0, 180)}`)
  }
}

export function deployHookUrl() {
  return (
    process.env.VERCEL_DEPLOY_HOOK ||
    process.env.VITE_VERCEL_DEPLOY_HOOK ||
    ''
  ).trim()
}

export function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return {}
  }
}
