import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { firebaseConfig, isFirebaseConfigured } from '@/lib/firebaseConfig'

export { isFirebaseConfigured, firebaseConfig } from '@/lib/firebaseConfig'

let app: FirebaseApp | undefined
let db: Firestore | undefined
let auth: Auth | undefined
let analytics: Analytics | undefined

export function getFirebaseApp() {
  if (!isFirebaseConfigured()) {
    throw new Error('Cloud sync is not configured')
  }
  if (!app) {
    app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig)
  }
  return app
}

export function getDb() {
  if (!db) db = getFirestore(getFirebaseApp())
  return db
}

export function getFirebaseAuth() {
  if (!auth) auth = getAuth(getFirebaseApp())
  return auth
}

/** Analytics is browser-only; safe no-op if unsupported. */
export async function initFirebaseAnalytics() {
  if (!isFirebaseConfigured() || typeof window === 'undefined') return null
  try {
    const ok = await isSupported()
    if (!ok) return null
    if (!analytics) analytics = getAnalytics(getFirebaseApp())
    return analytics
  } catch {
    return null
  }
}
