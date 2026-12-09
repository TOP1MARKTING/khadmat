/**
 * Request-time SSR for /blog/:slug — reads published article from Firebase,
 * injects title/H1/body/meta/self-canonical into the SPA shell (first HTML).
 * Cache: short ISR (s-maxage) + stale-while-revalidate; purge via /api/revalidate.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  fetchPublishedArticleBySlug,
  articleBodyHtml,
} from './_lib/firebase.mjs'
import {
  injectHead,
  injectRoot,
  loadSpaShell,
  renderArticleRoot,
  articleJsonLd,
  notFoundHtml,
  absoluteImage,
  isVercelPreviewHost,
} from './_lib/html.mjs'
import {
  articleSeoTitle,
  articleSeoDescription,
} from '../scripts/lib/seo-catalog.mjs'

function loadSnapshotArticles() {
  const candidates = [
    join(process.cwd(), 'api', 'articles-snapshot.json'),
    join(process.cwd(), 'public', 'articles-snapshot.json'),
    join(process.cwd(), 'articles-snapshot.json'),
  ]
  for (const file of candidates) {
    if (!existsSync(file)) continue
    try {
      const data = JSON.parse(readFileSync(file, 'utf8'))
      return Array.isArray(data?.articles) ? data.articles : []
    } catch {
      /* continue */
    }
  }
  return []
}

function relatedArticlesFor(article, pool) {
  const sameService = pool.filter(
    (a) =>
      a.slug &&
      a.slug !== article.slug &&
      a.status !== 'draft' &&
      a.serviceSlug &&
      a.serviceSlug === article.serviceSlug,
  )
  const rest = pool.filter(
    (a) =>
      a.slug &&
      a.slug !== article.slug &&
      a.status !== 'draft' &&
      !sameService.some((s) => s.slug === a.slug),
  )
  return [...sameService, ...rest].slice(0, 2)
}

function normalizeSlug(raw) {
  if (!raw) return ''
  try {
    return decodeURIComponent(String(raw)).replace(/^\/+|\/+$/g, '')
  } catch {
    return String(raw).replace(/^\/+|\/+$/g, '')
  }
}

export default async function handler(req, res) {
  try {
    const incoming = typeof req.url === 'string' ? req.url : '/'
    const url = new URL(incoming, 'https://www.saedniksa.com')
    const slug = normalizeSlug(
      url.searchParams.get('slug') || url.pathname.split('/').filter(Boolean).pop(),
    )

    if (!slug || slug === 'blog-ssr') {
      res.statusCode = 400
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(notFoundHtml('معرّف المقال مطلوب'))
      return
    }

    const article = await fetchPublishedArticleBySlug(slug)
    if (!article || article.status !== 'published') {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
      res.setHeader('x-robots-tag', 'noindex, nofollow')
      res.end(notFoundHtml('المقال غير موجود'))
      return
    }

    const body = articleBodyHtml(article)
    if (!body.trim()) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('x-robots-tag', 'noindex, nofollow')
      res.end(notFoundHtml('المقال بدون محتوى'))
      return
    }

    const path = `/blog/${article.slug}`
    const title = articleSeoTitle(article)
    const description = articleSeoDescription(article)
    const cover = absoluteImage(article.image)
    const preview = isVercelPreviewHost(req)
    const robots = preview ? 'noindex,nofollow' : 'index,follow'

    let html = loadSpaShell()
    html = injectHead(html, {
      path,
      title,
      description,
      image: cover,
      imageAlt: article.imageAltAr || article.titleAr || title,
      robots,
      type: 'article',
      jsonLd: articleJsonLd(article),
    })
    const related = relatedArticlesFor(article, loadSnapshotArticles())
    html = injectRoot(html, renderArticleRoot(article, { related }))

    const bypass = url.searchParams.get('revalidate') === '1'
    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader(
      'Cache-Control',
      bypass
        ? 'public, s-maxage=0, must-revalidate'
        : 'public, s-maxage=60, stale-while-revalidate=300',
    )
    res.setHeader('x-saedni-ssr', 'blog')
    res.setHeader(
      'x-robots-tag',
      preview ? 'noindex, nofollow, noarchive' : 'index, follow',
    )
    res.end(html)
  } catch (err) {
    console.error('blog-ssr', err)
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(notFoundHtml('تعذّر تحميل المقال مؤقتًا'))
  }
}
