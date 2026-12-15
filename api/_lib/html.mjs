import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { articleBodyHtml, escapeText } from './firebase.mjs'

export { escapeText, articleBodyHtml }
export const SITE = 'https://www.saedniksa.com'
export const DEFAULT_IMAGE = `${SITE}/images/hero/hero-11-contracting-desktop.jpg`

function decodeSeg(seg) {
  try {
    return decodeURIComponent(seg)
  } catch {
    return seg
  }
}

/** Percent-encoded absolute URL — same form as sitemap <loc>. */
export function absoluteUrl(path = '/') {
  if (!path) return `${SITE}/`
  if (/^https?:\/\//i.test(path)) {
    try {
      const u = new URL(path)
      const encoded = u.pathname
        .split('/')
        .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeSeg(seg))))
        .join('/')
      return `${u.origin}${encoded || '/'}${u.search}${u.hash}`
    } catch {
      return path
    }
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (normalized === '/') return `${SITE}/`
  const encoded = normalized
    .split('/')
    .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeSeg(seg))))
    .join('/')
  return `${SITE}${encoded}`
}

/** Preview / alternate hosts must not compete with www in Google. */
export function isVercelPreviewHost(reqOrHost) {
  const host = String(
    typeof reqOrHost === 'string'
      ? reqOrHost
      : reqOrHost?.headers?.['x-forwarded-host'] || reqOrHost?.headers?.host || '',
  )
    .split(',')[0]
    .trim()
    .toLowerCase()
  return host === 'saedniksa.vercel.app' || host.endsWith('.vercel.app')
}

export function absoluteImage(src) {
  if (!src || !String(src).trim()) return DEFAULT_IMAGE
  const s = String(src).trim()
  if (/^data:/i.test(s)) return DEFAULT_IMAGE
  if (/^https?:\/\//i.test(s)) return s
  return absoluteUrl(s.startsWith('/') ? s : `/${s}`)
}

export function imageMime(src) {
  const path = String(src || '')
    .split('?')[0]
    .toLowerCase()
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.webp')) return 'image/webp'
  if (path.endsWith('.gif')) return 'image/gif'
  if (path.endsWith('.avif')) return 'image/avif'
  return 'image/jpeg'
}

/** Strip leftover CMS rental notices from article bodies. */
export function stripRentalHtml(html) {
  return String(html || '')
    .replace(/<p>\s*<strong>\s*الصفحة\s*للإيجار\s*<\/strong>\s*<\/p>/giu, '')
    .replace(/\(\s*الصفحة\s*للإيجار\s*\)/gu, '')
    .replace(/الصفحة\s*للإيجار/gu, '')
}

/** Ensure content images are file URLs + lazy-friendly attributes. */
export function enhanceContentHtml(html) {
  if (!html) return ''
  return stripRentalHtml(html).replace(/<img\b([^>]*)>/gi, (full, attrs) => {
    let next = attrs
    if (!/\bloading\s*=/i.test(next)) next += ' loading="lazy"'
    if (!/\bdecoding\s*=/i.test(next)) next += ' decoding="async"'
    return `<img${next}>`
  })
}

export function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Load Vite-built SPA shell (copied at build into api/_spa-shell.html). */
export function loadSpaShell() {
  const candidates = [
    join(process.cwd(), 'api', '_spa-shell.html'),
    join(process.cwd(), '_spa-shell.html'),
    join(process.cwd(), 'index.html'),
  ]
  for (const file of candidates) {
    if (existsSync(file)) return readFileSync(file, 'utf8')
  }
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ساعدني</title>
</head>
<body><div id="root"></div></body>
</html>`
}

function stripHeadSeo(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<meta\s+name="googlebot"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi, '')
}

/**
 * Inject SEO head tags. When keepCanonicalWithNoindex is true, canonical stays
 * even if robots includes noindex (filter pages).
 */
export function injectHead(html, page) {
  const url = absoluteUrl(page.path)
  const image = absoluteImage(page.image)
  const robots = page.robots || 'index,follow'
  const type = page.type || 'website'
  const keepCanonical = page.keepCanonical === true || !robots.includes('noindex')
  const esc = escapeText

  const imageAlt = page.imageAlt || page.title || ''
  const block = `
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <meta name="robots" content="${esc(robots)}" />
  ${keepCanonical ? `<link rel="canonical" href="${esc(url)}" />` : ''}
  <meta property="og:site_name" content="ساعدني | Saedni" />
  <meta property="og:type" content="${esc(type)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:secure_url" content="${esc(image)}" />
  <meta property="og:image:type" content="${esc(imageMime(image))}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(imageAlt)}" />
  ${keepCanonical ? `<meta property="og:url" content="${esc(url)}" />` : ''}
  <meta property="og:locale" content="ar_SA" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  ${page.jsonLd ? `<script type="application/ld+json">${page.jsonLd}</script>` : ''}
`
  let out = stripHeadSeo(html)
  out = out.replace(/<head[^>]*>/i, (m) => `${m}\n${block}`)
  return out
}

export function injectRoot(html, innerHtml) {
  if (/<div id="root"><\/div>/i.test(html)) {
    return html.replace(
      /<div id="root"><\/div>/i,
      `<div id="root">${innerHtml}</div>`,
    )
  }
  if (/<div id="root">[\s\S]*?<\/div>/i.test(html)) {
    return html.replace(
      /<div id="root">[\s\S]*?<\/div>/i,
      `<div id="root">${innerHtml}</div>`,
    )
  }
  return html.replace(/<\/body>/i, `<div id="root">${innerHtml}</div></body>`)
}

function siteChromeNav() {
  return `<header class="ssr-chrome-header">
  <p class="ssr-brand"><a href="/">ساعدني</a></p>
  <nav class="ssr-chrome-nav" aria-label="التنقل الرئيسي">
    <a href="/services">المهن</a>
    <a href="/blog">المدونة</a>
    <a href="/locations">المدن</a>
    <a href="/about">عن ساعدني</a>
    <a href="/contact">تواصل</a>
  </nav>
</header>`
}

function siteChromeFooter() {
  return `<footer class="ssr-chrome-footer">
  <p><a href="/">ساعدني</a></p>
  <nav aria-label="تذييل">
    <a href="/services">المهن</a>
    <a href="/blog">المدونة</a>
    <a href="/about">عن ساعدني</a>
    <a href="/contact">تواصل</a>
    <a href="/privacy">الخصوصية</a>
    <a href="/terms">شروط الاستخدام</a>
  </nav>
</footer>`
}

/**
 * First-HTML article body for crawlers: chrome nav + service link + related articles.
 * @param {object} article
 * @param {{ related?: Array<{ slug: string, titleAr?: string }> }} [opts]
 */
export function renderArticleRoot(article, opts = {}) {
  const cleanTitle = stripRentalHtml(article.titleAr || '')
  const title = escapeText(cleanTitle)
  const excerpt = escapeText(stripRentalHtml(article.excerptAr || ''))
  const body = enhanceContentHtml(articleBodyHtml(article))
  const published = escapeText(article.publishedAt || '')
  const image = article.image && !/^data:/i.test(article.image)
    ? `<div class="ssr-cover"><img src="${escapeText(absoluteImage(article.image))}" alt="${escapeText(article.imageAltAr || cleanTitle)}" width="1200" height="675" fetchpriority="high" decoding="async" /></div>`
    : ''
  const serviceLink = article.serviceSlug
    ? `<p class="ssr-service-link"><a href="/services/${escapeText(article.serviceSlug)}">دليل المهنة المرتبط</a> · <a href="/blog">كل المقالات</a></p>`
    : `<p class="ssr-service-link"><a href="/blog">كل المقالات</a></p>`

  const related = Array.isArray(opts.related) ? opts.related.slice(0, 2) : []
  const relatedHtml = related.length
    ? `<section class="ssr-related">
  <h2>مقالات ذات صلة</h2>
  <ul>${related
    .map(
      (r) =>
        `<li><a href="/blog/${escapeText(r.slug)}">${escapeText(stripRentalHtml(r.titleAr || r.slug))}</a></li>`,
    )
    .join('')}</ul>
</section>`
    : ''

  return `${siteChromeNav()}
<main class="ssr-article" data-ssr-article="${escapeText(article.slug)}">
  <article>
    <nav class="ssr-breadcrumb" aria-label="breadcrumb"><a href="/">الرئيسية</a> / <a href="/blog">المدونة</a> / <span>${title}</span></nav>
    <h1>${title}</h1>
    ${published ? `<p class="ssr-date">نُشر في ${published}</p>` : ''}
    ${excerpt ? `<p class="ssr-excerpt">${excerpt}</p>` : ''}
    ${image}
    <div class="ssr-body">${body}</div>
    ${serviceLink}
    ${relatedHtml}
  </article>
</main>
${siteChromeFooter()}`
}

export function articleJsonLd(article) {
  const path = `/blog/${article.slug}`
  const cover =
    article.image && !/^data:/i.test(article.image)
      ? absoluteImage(article.image)
      : undefined
  const headline = stripRentalHtml(article.titleAr || '')
  const description = stripRentalHtml(
    article.metaDescriptionAr || article.excerptAr || article.titleAr || '',
  )
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    inLanguage: 'ar-SA',
    mainEntityOfPage: absoluteUrl(path),
    image: cover ? [cover] : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'ساعدني',
      url: absoluteUrl('/'),
    },
  }
  return JSON.stringify(data)
}

export function notFoundHtml(message = 'الصفحة غير موجودة') {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex,nofollow" />
  <title>404 | ساعدني</title>
</head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem">
  <p>404</p>
  <h1>${escapeText(message)}</h1>
  <p><a href="/">العودة للرئيسية</a></p>
</body>
</html>`
}
