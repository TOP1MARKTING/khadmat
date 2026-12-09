/**
 * Build-time fetch of published Firestore articles.
 * Never fails the build — falls back to previous snapshot on error.
 */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { initializeApp, getApps } from 'firebase/app'
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore'
import { extractArticleImages } from './lib/extract-article-images.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'src/data/generated')
const outFile = join(outDir, 'articles.json')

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

const firebaseConfig = {
  apiKey:
    process.env.VITE_FIREBASE_API_KEY || 'AIzaSyBd2ShshTStDV73zRg1ou88-cJEg9mWy-A',
  authDomain:
    process.env.VITE_FIREBASE_AUTH_DOMAIN || 'khadmat-5c5be.firebaseapp.com',
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || 'khadmat-5c5be',
  storageBucket:
    process.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'khadmat-5c5be.firebasestorage.app',
  messagingSenderId:
    process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '550294781884',
  appId:
    process.env.VITE_FIREBASE_APP_ID ||
    '1:550294781884:web:24661e6d9d5fb57c66f5b9',
}

function readPrevious() {
  if (!existsSync(outFile)) return []
  try {
    const data = JSON.parse(readFileSync(outFile, 'utf8'))
    return Array.isArray(data.articles) ? data.articles : []
  } catch {
    return []
  }
}

function stripRental(text) {
  return String(text || '')
    .replace(/\s*\(\s*الصفحة\s*للإيجار\s*\)\s*/gu, ' ')
    .replace(/\s*الصفحة\s*للإيجار\s*/gu, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function stripRentalHtml(html) {
  return String(html || '')
    .replace(/<p>\s*<strong>\s*الصفحة\s*للإيجار\s*<\/strong>\s*<\/p>\n?/giu, '')
    .replace(/\(\s*الصفحة\s*للإيجار\s*\)/gu, '')
    .replace(/الصفحة\s*للإيجار/gu, '')
}

function sanitizeArticle(a) {
  return {
    ...a,
    titleAr: stripRental(a.titleAr),
    titleEn: stripRental(a.titleEn),
    metaTitleAr: stripRental(a.metaTitleAr),
    metaDescriptionAr: stripRental(a.metaDescriptionAr),
    excerptAr: stripRental(a.excerptAr),
    contentHtmlAr: stripRentalHtml(a.contentHtmlAr),
  }
}

function toLiteArticle(a) {
  return {
    id: a.id || `art_${a.slug}`,
    slug: a.slug,
    serviceSlug: a.serviceSlug || '',
    citySlug: a.citySlug || '',
    titleAr: a.titleAr || '',
    titleEn: a.titleEn || a.titleAr || '',
    excerptAr: a.excerptAr || '',
    excerptEn: a.excerptEn || a.excerptAr || '',
    publishedAt: a.publishedAt || '',
    updatedAt: a.updatedAt || a.publishedAt || '',
    readMinutes: a.readMinutes || 5,
    image: a.image || '',
    imageAltAr: a.imageAltAr || a.titleAr || '',
    imageAltEn: a.imageAltEn || a.titleEn || a.titleAr || '',
    status: 'published',
    featured: Boolean(a.featured),
    metaTitleAr: a.metaTitleAr || '',
    metaDescriptionAr: a.metaDescriptionAr || '',
    // Bodies stay empty in the lite chunk — home/blog shells never ship full HTML.
    contentHtmlAr: '',
    contentHtmlEn: '',
    contentAr: [],
    contentEn: [],
  }
}

function writeArticles(articles, source) {
  mkdirSync(outDir, { recursive: true })
  const cleaned = articles.map(sanitizeArticle)
  const payload = {
    syncedAt: new Date().toISOString(),
    source,
    count: cleaned.length,
    articles: cleaned,
  }
  writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  const litePayload = {
    syncedAt: payload.syncedAt,
    source,
    count: cleaned.length,
    articles: cleaned.map(toLiteArticle),
  }
  writeFileSync(
    join(outDir, 'articles-lite.json'),
    `${JSON.stringify(litePayload)}\n`,
    'utf8',
  )
  // Copy for API/sitemap consumers
  mkdirSync(join(root, 'api'), { recursive: true })
  writeFileSync(
    join(root, 'api/articles-snapshot.json'),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  )
  writeFileSync(
    join(root, 'public/articles-snapshot.json'),
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  )
  return cleaned
}

try {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  const db = getFirestore(app)
  const q = query(collection(db, 'articles'), where('status', '==', 'published'))
  const snap = await getDocs(q)
  const articles = snap.docs
    .map((d) => {
      const data = d.data() || {}
      return {
        id: data.id || d.id,
        slug: data.slug || '',
        titleAr: data.titleAr || '',
        titleEn: data.titleEn || data.titleAr || '',
        excerptAr: data.excerptAr || '',
        contentHtmlAr: data.contentHtmlAr || '',
        contentAr: Array.isArray(data.contentAr) ? data.contentAr : [],
        publishedAt: data.publishedAt || '',
        updatedAt: data.updatedAt || data.publishedAt || '',
        image: data.image || '',
        imageAltAr: data.imageAltAr || data.titleAr || '',
        serviceSlug: data.serviceSlug || '',
        citySlug: data.citySlug || '',
        metaTitleAr: data.metaTitleAr || '',
        metaDescriptionAr: data.metaDescriptionAr || '',
        status: 'published',
      }
    })
    .filter((a) => a.slug)
    .sort((a, b) =>
      String(b.updatedAt || b.publishedAt).localeCompare(
        String(a.updatedAt || a.publishedAt),
      ),
    )

  const cleaned = writeArticles(articles, 'firestore')
  const extracted = extractArticleImages(root, cleaned)
  // Re-write after image extraction mutates contentHtmlAr / image fields
  writeArticles(cleaned, 'firestore')
  console.log(
    `sync-articles → ${cleaned.length} published from Firestore; extracted ${extracted.filesWritten} image files across ${extracted.articlesTouched} articles`,
  )
} catch (err) {
  const prev = readPrevious()
  const extracted = extractArticleImages(root, prev)
  writeArticles(prev, 'fallback')
  console.warn(
    `sync-articles WARNING: Firestore sync failed (${err?.message || err}); kept ${prev.length} cached articles (extracted ${extracted.filesWritten} images)`,
  )
}
