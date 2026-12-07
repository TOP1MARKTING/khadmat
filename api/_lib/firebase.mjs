/**
 * Shared Firebase client for Vercel serverless SEO endpoints.
 * Public reads only (published articles) — same rules as the browser.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { initializeApp, getApps } from 'firebase/app'
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  limit,
} from 'firebase/firestore'

const firebaseConfig = {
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

let db

export function getServerDb() {
  if (!db) {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
    db = getFirestore(app)
  }
  return db
}

function mapArticle(docSnap) {
  const data = docSnap.data() || {}
  return {
    id: data.id || docSnap.id,
    slug: data.slug || '',
    titleAr: data.titleAr || '',
    titleEn: data.titleEn || data.titleAr || '',
    excerptAr: data.excerptAr || '',
    excerptEn: data.excerptEn || '',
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
    status: data.status === 'draft' ? 'draft' : 'published',
  }
}

export async function fetchPublishedArticles() {
  const q = query(
    collection(getServerDb(), 'articles'),
    where('status', '==', 'published'),
  )
  const snap = await getDocs(q)
  return snap.docs
    .map(mapArticle)
    .map((a) => preferHostedImages(a))
    .filter((a) => a.slug && a.status === 'published')
    .sort((a, b) => String(b.updatedAt || b.publishedAt).localeCompare(String(a.updatedAt || a.publishedAt)))
}

function loadSnapshotArticle(slug) {
  const candidates = [
    join(process.cwd(), 'api', 'articles-snapshot.json'),
    join(process.cwd(), 'public', 'articles-snapshot.json'),
    join(process.cwd(), 'articles-snapshot.json'),
  ]
  for (const file of candidates) {
    if (!existsSync(file)) continue
    try {
      const data = JSON.parse(readFileSync(file, 'utf8'))
      const list = Array.isArray(data?.articles) ? data.articles : []
      return list.find((a) => a.slug === slug) || null
    } catch {
      /* continue */
    }
  }
  return null
}

function hasEmbeddedDataImage(article) {
  const blob = `${article?.image || ''}${article?.contentHtmlAr || ''}`
  return /data:image\//i.test(blob)
}

function preferHostedImages(article) {
  if (!article || !hasEmbeddedDataImage(article)) return article
  const snap = loadSnapshotArticle(article.slug)
  if (!snap || hasEmbeddedDataImage(snap)) return article
  return {
    ...article,
    image: snap.image || article.image,
    contentHtmlAr: snap.contentHtmlAr || article.contentHtmlAr,
    contentHtmlEn: snap.contentHtmlEn || article.contentHtmlEn,
    companyLogo: snap.companyLogo || article.companyLogo,
  }
}

export async function fetchPublishedArticleBySlug(slug) {
  if (!slug) return null
  const q = query(
    collection(getServerDb(), 'articles'),
    where('status', '==', 'published'),
    where('slug', '==', slug),
    limit(5),
  )
  const snap = await getDocs(q)
  let article = null
  if (snap.empty) {
    // Fallback: scan published list (legacy docs may lack composite index)
    const all = await fetchPublishedArticles()
    article = all.find((a) => a.slug === slug) || null
  } else {
    article = mapArticle(snap.docs[0])
  }
  return preferHostedImages(article)
}

export function articleBodyHtml(article) {
  if (article.contentHtmlAr && String(article.contentHtmlAr).trim()) {
    return String(article.contentHtmlAr)
  }
  if (Array.isArray(article.contentAr) && article.contentAr.length) {
    return article.contentAr.map((p) => `<p>${escapeText(p)}</p>`).join('')
  }
  return ''
}

export function escapeText(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
