/**
 * Extract data:image embeds into public/images/blog and rewrite snapshots.
 * Optional: --push-firestore with valid VITE_FIREBASE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractArticleImages } from './lib/extract-article-images.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const pushFirestore = process.argv.includes('--push-firestore')

function loadEnv() {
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

loadEnv()

const articlesPath = join(root, 'src/data/generated/articles.json')
if (!existsSync(articlesPath)) {
  console.error('Missing', articlesPath)
  process.exit(1)
}

const payload = JSON.parse(readFileSync(articlesPath, 'utf8'))
const articles = Array.isArray(payload.articles) ? payload.articles : []
const before = Buffer.byteLength(JSON.stringify(payload))
const beforeUrls = (JSON.stringify(payload).match(/data:image\//g) || []).length

const stats = extractArticleImages(root, articles)
payload.syncedAt = new Date().toISOString()
payload.source = `${payload.source || 'local'}+image-migrate`
payload.articles = articles
const json = `${JSON.stringify(payload, null, 2)}\n`
mkdirSync(join(root, 'api'), { recursive: true })
writeFileSync(articlesPath, json, 'utf8')
writeFileSync(join(root, 'api/articles-snapshot.json'), json, 'utf8')
writeFileSync(join(root, 'public/articles-snapshot.json'), json, 'utf8')

console.log(
  JSON.stringify(
    {
      ...stats,
      dataUrlCountBefore: beforeUrls,
      dataUrlCountAfter: (json.match(/data:image\//g) || []).length,
      bytesBefore: before,
      bytesAfter: Buffer.byteLength(json),
    },
    null,
    2,
  ),
)

if (!pushFirestore) {
  console.log('Skip Firestore write-back (pass --push-firestore to enable)')
  process.exit(0)
}

const email = process.env.VITE_FIREBASE_ADMIN_EMAIL
const password = process.env.VITE_ADMIN_PASSWORD
if (!email || !password) {
  console.error('Missing admin credentials for --push-firestore')
  process.exit(1)
}

const { initializeApp } = await import('firebase/app')
const { getAuth, signInWithEmailAndPassword } = await import('firebase/auth')
const { getFirestore, doc, setDoc } = await import('firebase/firestore')

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
})
const auth = getAuth(app)
const db = getFirestore(app)
await signInWithEmailAndPassword(auth, email, password)
let written = 0
for (const article of articles) {
  if (!article.id) continue
  await setDoc(doc(db, 'articles', article.id), article, { merge: true })
  written += 1
}
console.log(`Firestore updated: ${written} articles`)
