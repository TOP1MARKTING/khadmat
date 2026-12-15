/**
 * Shared Firebase client for build-time CMS sync.
 * Public reads only — published services/articles, and the media catalog.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { initializeApp, getApps } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

export function loadEnv(root) {
  try {
    const raw = readFileSync(join(root, '.env'), 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^([^#=]+)=(.*)$/)
      if (!m) continue
      const key = m[1].trim()
      const val = m[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) process.env[key] = val
    }
  } catch {
    /* optional */
  }
}

export function firebaseBuildConfig() {
  return {
    apiKey:
      process.env.VITE_FIREBASE_API_KEY ||
      process.env.FIREBASE_API_KEY ||
      'AIzaSyBd2ShshTStDV73zRg1ou88-cJEg9mWy-A',
    authDomain:
      process.env.VITE_FIREBASE_AUTH_DOMAIN ||
      process.env.FIREBASE_AUTH_DOMAIN ||
      'khadmat-5c5be.firebaseapp.com',
    projectId:
      process.env.VITE_FIREBASE_PROJECT_ID ||
      process.env.FIREBASE_PROJECT_ID ||
      'khadmat-5c5be',
    storageBucket:
      process.env.VITE_FIREBASE_STORAGE_BUCKET ||
      process.env.FIREBASE_STORAGE_BUCKET ||
      'khadmat-5c5be.firebasestorage.app',
    messagingSenderId:
      process.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
      process.env.FIREBASE_MESSAGING_SENDER_ID ||
      '550294781884',
    appId:
      process.env.VITE_FIREBASE_APP_ID ||
      process.env.FIREBASE_APP_ID ||
      '1:550294781884:web:24661e6d9d5fb57c66f5b9',
  }
}

export function getBuildDb(root) {
  loadEnv(root)
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseBuildConfig())
  return getFirestore(app)
}

export function plainValue(value) {
  if (value == null) return value
  if (typeof value?.toDate === 'function') return value.toDate().toISOString()
  if (Array.isArray(value)) return value.map(plainValue)
  if (typeof value === 'object') {
    const out = {}
    for (const [key, item] of Object.entries(value)) out[key] = plainValue(item)
    return out
  }
  return value
}
