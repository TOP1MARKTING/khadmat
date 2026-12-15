/**
 * Build-time snapshot of the admin store (Firestore).
 * Writes generated JSON for prerender and the public bundle.
 * Fails the build if the admin store cannot be read.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { extractArticleImages } from './lib/extract-article-images.mjs'
import { getBuildDb, plainValue } from './lib/firebase-build.mjs'
import { buildDefaultPages, mergePages } from './lib/page-defaults.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'src/data/generated')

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

function writeJson(file, payload) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

function mapService(docSnap) {
  const data = plainValue(docSnap.data() || {})
  const slug = String(data.slug || '').trim()
  return {
    id: data.id || docSnap.id,
    slug,
    categorySlug: data.categorySlug || '',
    nameAr: data.nameAr || '',
    nameEn: data.nameEn || data.nameAr || '',
    shortAr: data.shortAr || '',
    shortEn: data.shortEn || data.shortAr || '',
    introAr: data.introAr || '',
    introEn: data.introEn || data.introAr || '',
    bodyAr: data.bodyAr || '',
    bodyEn: data.bodyEn || '',
    gallery: Array.isArray(data.gallery) ? data.gallery.filter(Boolean) : [],
    benefitsAr: Array.isArray(data.benefitsAr) ? data.benefitsAr : [],
    benefitsEn: Array.isArray(data.benefitsEn) ? data.benefitsEn : [],
    stepsAr: Array.isArray(data.stepsAr) ? data.stepsAr : [],
    stepsEn: Array.isArray(data.stepsEn) ? data.stepsEn : [],
    typesAr: Array.isArray(data.typesAr) ? data.typesAr : [],
    typesEn: Array.isArray(data.typesEn) ? data.typesEn : [],
    faqAr: Array.isArray(data.faqAr) ? data.faqAr : [],
    faqEn: Array.isArray(data.faqEn) ? data.faqEn : [],
    image: data.image || '',
    imageAltAr: data.imageAltAr || data.nameAr || slug,
    popular: Boolean(data.popular),
    metaTitleAr: data.metaTitleAr || '',
    metaDescriptionAr: data.metaDescriptionAr || '',
    status: 'published',
    updatedAt: data.updatedAt || '',
  }
}

function toLiteService(service) {
  return {
    id: service.id,
    slug: service.slug,
    categorySlug: service.categorySlug,
    nameAr: service.nameAr,
    nameEn: service.nameEn,
    shortAr: service.shortAr,
    shortEn: service.shortEn,
    introAr: service.introAr,
    introEn: service.introEn,
    image: service.image,
    imageAltAr: service.imageAltAr,
    popular: service.popular,
    metaTitleAr: service.metaTitleAr,
    metaDescriptionAr: service.metaDescriptionAr,
    status: 'published',
    updatedAt: service.updatedAt,
    bodyAr: '',
    bodyEn: '',
    gallery: [],
    benefitsAr: [],
    benefitsEn: [],
    stepsAr: [],
    stepsEn: [],
    typesAr: service.typesAr,
    typesEn: service.typesEn,
    faqAr: [],
    faqEn: [],
  }
}

function sanitizeArticle(article) {
  return {
    ...article,
    titleAr: stripRental(article.titleAr),
    titleEn: stripRental(article.titleEn),
    metaTitleAr: String(article.metaTitleAr || '').trim(),
    metaDescriptionAr: String(article.metaDescriptionAr || '').trim(),
    excerptAr: stripRental(article.excerptAr),
    contentHtmlAr: stripRentalHtml(article.contentHtmlAr),
  }
}

function mapArticle(docSnap) {
  const data = plainValue(docSnap.data() || {})
  return sanitizeArticle({
    id: data.id || docSnap.id,
    slug: data.slug || '',
    serviceSlug: data.serviceSlug || '',
    citySlug: data.citySlug || '',
    titleAr: data.titleAr || '',
    titleEn: data.titleEn || data.titleAr || '',
    excerptAr: data.excerptAr || '',
    excerptEn: data.excerptEn || data.excerptAr || '',
    contentHtmlAr: data.contentHtmlAr || '',
    contentHtmlEn: data.contentHtmlEn || '',
    contentAr: Array.isArray(data.contentAr) ? data.contentAr : [],
    contentEn: Array.isArray(data.contentEn) ? data.contentEn : [],
    publishedAt: data.publishedAt || '',
    updatedAt: data.updatedAt || data.publishedAt || '',
    readMinutes: data.readMinutes || 5,
    image: data.image || '',
    imageAltAr: data.imageAltAr || data.titleAr || '',
    imageAltEn: data.imageAltEn || data.titleEn || data.titleAr || '',
    coverUrlEn: data.coverUrlEn || '',
    category: data.category || 'trades',
    author: data.author || '',
    tags: data.tags || '',
    status: 'published',
    featured: Boolean(data.featured),
    metaTitleAr: data.metaTitleAr || '',
    metaDescriptionAr: data.metaDescriptionAr || '',
    metaTitleEn: data.metaTitleEn || '',
    metaDescriptionEn: data.metaDescriptionEn || '',
    companyName: data.companyName || '',
    companyLogo: data.companyLogo || '',
    companyAboutAr: data.companyAboutAr || '',
    companyAboutEn: data.companyAboutEn || '',
  })
}

function toLiteArticle(article) {
  return {
    ...article,
    contentHtmlAr: '',
    contentHtmlEn: '',
    contentAr: [],
    contentEn: [],
    companyAboutAr: '',
    companyAboutEn: '',
  }
}

function mapPage(docSnap) {
  const data = plainValue(docSnap.data() || {})
  return {
    id: data.id || docSnap.id,
    kind: data.kind || '',
    path: data.path || '',
    title: data.title || '',
    titleEn: data.titleEn || data.title || '',
    metaTitle: data.metaTitle || data.title || '',
    metaTitleEn: data.metaTitleEn || data.titleEn || data.title || '',
    metaDescription: data.metaDescription || '',
    metaDescriptionEn: data.metaDescriptionEn || data.metaDescription || '',
    body: data.body || '',
    image: data.image || '',
    status: data.status === 'draft' ? 'draft' : 'published',
    updatedAt: data.updatedAt || '',
    citySlug: data.citySlug || '',
    serviceSlug: data.serviceSlug || '',
  }
}

function mapMedia(docSnap) {
  const data = plainValue(docSnap.data() || {})
  return {
    id: data.id || docSnap.id,
    src: data.src || '',
    group: data.group || 'services',
    groupAr: data.groupAr || '',
    groupEn: data.groupEn || '',
    labelAr: data.labelAr || data.id || docSnap.id,
    labelEn: data.labelEn || data.labelAr || '',
    hidden: Boolean(data.hidden),
  }
}

function writeArticles(articles, syncedAt) {
  const payload = {
    syncedAt,
    source: 'firestore',
    count: articles.length,
    articles,
  }
  writeJson(join(outDir, 'articles.json'), payload)
  writeJson(join(outDir, 'articles-lite.json'), {
    syncedAt,
    source: 'firestore',
    count: articles.length,
    articles: articles.map(toLiteArticle),
  })
  const compact = `${JSON.stringify(payload, null, 2)}\n`
  mkdirSync(join(root, 'api'), { recursive: true })
  writeFileSync(join(root, 'api/articles-snapshot.json'), compact, 'utf8')
  writeFileSync(join(root, 'public/articles-snapshot.json'), compact, 'utf8')
}

const db = getBuildDb(root)
const syncedAt = new Date().toISOString()

const [serviceSnap, articleSnap, mediaSnap, pageSnap] = await Promise.all([
  getDocs(query(collection(db, 'services'), where('status', '==', 'published'))),
  getDocs(query(collection(db, 'articles'), where('status', '==', 'published'))),
  getDocs(collection(db, 'mediaLibrary')),
  getDocs(query(collection(db, 'pages'), where('status', '==', 'published'))),
])

const services = serviceSnap.docs
  .map(mapService)
  .filter((service) => service.slug && service.nameAr)
  .sort((a, b) => a.slug.localeCompare(b.slug))

if (!services.length) {
  throw new Error('sync-cms: admin store returned no published professions')
}

let articles = articleSnap.docs
  .map(mapArticle)
  .filter((article) => article.slug)
  .sort((a, b) =>
    String(b.updatedAt || b.publishedAt).localeCompare(String(a.updatedAt || a.publishedAt)),
  )

const media = mediaSnap.docs
  .map(mapMedia)
  .filter((item) => item.src && !item.hidden)
  .sort((a, b) => a.id.localeCompare(b.id))

if (!media.length) {
  throw new Error('sync-cms: admin store returned no public media')
}

writeJson(join(outDir, 'services.json'), {
  syncedAt,
  source: 'firestore',
  count: services.length,
  services,
})
writeJson(join(outDir, 'services-lite.json'), {
  syncedAt,
  source: 'firestore',
  count: services.length,
  services: services.map(toLiteService),
})
writeJson(join(outDir, 'media.json'), {
  syncedAt,
  source: 'firestore',
  count: media.length,
  media,
})

writeArticles(articles, syncedAt)
const extracted = extractArticleImages(root, articles)
writeArticles(articles, syncedAt)

const remotePages = pageSnap.docs.map(mapPage).filter((page) => page.id)
const pages = mergePages(buildDefaultPages(root, services), remotePages).filter(
  (page) => page.status !== 'draft',
)
const pagesPayload = {
  syncedAt,
  source: remotePages.length ? 'firestore' : 'defaults',
  count: pages.length,
  pages,
}
writeJson(join(outDir, 'pages.json'), pagesPayload)
// Same snapshot the public SA SSR/prerender path can read (mirrors articles-snapshot).
const pagesCompact = `${JSON.stringify(pagesPayload, null, 2)}\n`
mkdirSync(join(root, 'api'), { recursive: true })
writeFileSync(join(root, 'api/pages-snapshot.json'), pagesCompact, 'utf8')
writeFileSync(join(root, 'public/pages-snapshot.json'), pagesCompact, 'utf8')

console.log(
  `sync-cms → professions ${services.length}, articles ${articles.length}, media ${media.length}, pages ${pages.length}; extracted ${extracted.filesWritten} article image files`,
)
process.exit(0)
