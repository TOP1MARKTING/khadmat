/**
 * Request-time SSR for indexable /sa/{city}/{service} pages.
 * Reads the same build-time CMS snapshot the client/prerender use (pages body +
 * sa-unique enrichment) so crawlers/no-JS get the published Firestore copy.
 * Price tables stay on /services/:slug only (avoid identical city×service tables).
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  injectHead,
  injectRoot,
  loadSpaShell,
  absoluteImage,
  absoluteUrl,
  escapeText,
  isVercelPreviewHost,
} from './_lib/html.mjs'
import { renderPageCopy } from '../scripts/lib/prerender-bodies.mjs'
import { saPageId } from '../scripts/lib/page-defaults.mjs'

function loadJson(rel) {
  const candidates = [
    join(process.cwd(), rel),
    join(process.cwd(), 'api', rel.replace(/^api\//, '')),
    join(process.cwd(), 'public', rel.replace(/^public\//, '')),
  ]
  for (const file of candidates) {
    if (!existsSync(file)) continue
    try {
      return JSON.parse(readFileSync(file, 'utf8'))
    } catch {
      /* continue */
    }
  }
  return null
}

function loadPagesById() {
  const data = loadJson('api/pages-snapshot.json') || loadJson('public/pages-snapshot.json')
  const pages = Array.isArray(data?.pages) ? data.pages : []
  return new Map(pages.filter((p) => p?.id).map((p) => [p.id, p]))
}

function loadSaUniquePages() {
  const data = loadJson('api/sa-unique.json') || loadJson('public/sa-unique.json')
  const pages = Array.isArray(data?.pages) ? data.pages : []
  return pages.filter((p) => {
    if (!p?.regionSlug || !p?.citySlug || !p?.serviceSlug) return false
    if (p.indexable === false) return false
    const copy = String(p.body || p.introAr || '').trim()
    return copy.length >= 120
  })
}

function loadSaUniqueMap(pages) {
  const map = new Map()
  for (const p of pages) {
    map.set(`${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`, p)
    map.set(`${p.citySlug}/${p.serviceSlug}`, p)
  }
  return map
}

/** Merge Firestore page snapshot onto the unique editorial row (client parity). */
function withCmsPage(page, pagesById) {
  const cms = pagesById.get(saPageId(page.citySlug, page.serviceSlug))
  if (!cms) return page
  const body = String(cms.body || '').trim()
  return {
    ...page,
    title: cms.title || page.title || '',
    metaTitle: cms.metaTitle || page.metaTitle || '',
    metaDescription: cms.metaDescription || page.metaDescription || '',
    body: body || page.body || page.introAr || '',
    introAr: body || page.introAr || '',
    image: cms.image || page.image,
  }
}

/** Other indexable /sa pages in the same city (5–8), excluding current. */
function sameCityLinks(pages, page, limit = 8) {
  return pages
    .filter(
      (p) =>
        p.regionSlug === page.regionSlug &&
        p.citySlug === page.citySlug &&
        p.serviceSlug !== page.serviceSlug,
    )
    .slice(0, limit)
}

function notFound() {
  return `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8" /><meta name="robots" content="noindex,nofollow" />
<title>404 | ساعدني</title></head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem">
<p>404</p><h1>الصفحة غير موجودة</h1>
<p><a href="/">العودة للرئيسية</a> · <a href="/services">المهن</a> · <a href="/locations">المدن</a></p>
</body></html>`
}

function renderSaRoot(page, relatedInCity) {
  const city = escapeText(page.cityNameAr || page.citySlug)
  const service = escapeText(page.serviceNameAr || page.serviceSlug)
  const heading = escapeText(
    page.title || `دليل ${page.serviceNameAr || page.serviceSlug} في ${page.cityNameAr || page.citySlug}`,
  )
  const bodyHtml = renderPageCopy(page.body || page.introAr || '', 'body-lead mt-4')
  const points = Array.isArray(page.pointsAr) ? page.pointsAr : []
  const pointsHtml = points.map((p) => `<li>${escapeText(p)}</li>`).join('')
  const cityDesc = escapeText(page.cityDescriptionAr || '')
  const serviceIntro = escapeText(page.serviceIntroAr || page.serviceShortAr || '')
  const cityBody = page.cityBodyAr
    ? `<div class="ssr-city-body mt-6">${String(page.cityBodyAr)}</div>`
    : cityDesc
      ? `<p class="mt-6">${cityDesc}</p>`
      : ''
  const relatedHtml = (relatedInCity || [])
    .map((p) => {
      const href = `/sa/${escapeText(p.citySlug)}/${escapeText(p.serviceSlug)}`
      const label = escapeText(p.serviceNameAr || p.serviceSlug)
      return `<li><a href="${href}">${label} في ${city}</a></li>`
    })
    .join('')
  const img = absoluteImage(page.image)
  return `<main class="ssr-sa" data-ssr-sa="${escapeText(page.regionSlug)}/${escapeText(page.citySlug)}/${escapeText(page.serviceSlug)}">
  <header>
    <p><a href="/">الرئيسية</a> / <a href="/locations/${escapeText(page.citySlug)}">${city}</a> / <span>${service}</span></p>
  </header>
  <img src="${escapeText(img)}" alt="${service} في ${city}" width="960" height="540" fetchpriority="high" decoding="async" />
  <h1>${heading}</h1>
  ${bodyHtml}
  ${
    pointsHtml
      ? `<h2>ما يهم في ${city} قبل التنفيذ</h2><ul>${pointsHtml}</ul>`
      : ''
  }
  ${serviceIntro ? `<p>${serviceIntro}</p>` : ''}
  ${cityBody}
  <p>لنطاقات الأسعار التقديرية راجع <a href="/services/${escapeText(page.serviceSlug)}">دليل ${service} الكامل</a> — الأرقام هناك تقديرية وتختلف حسب المدينة والنطاق.</p>
  ${
    relatedHtml
      ? `<section>
  <h2>مهن تانية في ${city}</h2>
  <ul>${relatedHtml}</ul>
</section>`
      : ''
  }
  <p><a href="/services/${escapeText(page.serviceSlug)}">دليل ${service} الكامل</a> · <a href="/locations/${escapeText(page.citySlug)}">خدمات في ${city}</a> · <a href="/blog">المدونة</a></p>
</main>`
}

export default async function handler(req, res) {
  try {
    const incoming = typeof req.url === 'string' ? req.url : '/'
    const url = new URL(incoming, 'https://www.saedniksa.com')
    const regionSlug = String(url.searchParams.get('region') || '').trim()
    const citySlug = String(url.searchParams.get('city') || '').trim()
    const serviceSlug = String(url.searchParams.get('service') || '').trim()
    const pagesById = loadPagesById()
    const allPages = loadSaUniquePages().map((p) => withCmsPage(p, pagesById))
    const map = loadSaUniqueMap(allPages)
    const page =
      map.get(`${citySlug}/${serviceSlug}`) ||
      map.get(`${regionSlug}/${citySlug}/${serviceSlug}`)
    if (!page) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('x-robots-tag', 'noindex, follow')
      res.end(notFound())
      return
    }

    const relatedInCity = sameCityLinks(allPages, page, 8)
    const path = `/sa/${page.citySlug}/${page.serviceSlug}`
    const title =
      String(page.metaTitle || '').trim() ||
      `دليل ${page.serviceNameAr || serviceSlug} في ${page.cityNameAr || citySlug} | ساعدني`
    const description = (
      String(page.metaDescription || '').trim() ||
      String(page.body || page.introAr || '')
    )
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 155)
    const preview = isVercelPreviewHost(req)
    const robots = preview ? 'noindex,nofollow' : 'index,follow'

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: absoluteUrl('/') },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.cityNameAr || citySlug,
          item: absoluteUrl(`/locations/${citySlug}`),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `${page.serviceNameAr || serviceSlug} في ${page.cityNameAr || citySlug}`,
          item: absoluteUrl(path),
        },
      ],
    })

    let html = loadSpaShell()
    html = injectHead(html, {
      path,
      title,
      description,
      image: absoluteImage(page.image),
      robots,
      type: 'website',
      jsonLd,
    })
    html = injectRoot(html, renderSaRoot(page, relatedInCity))

    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=86400')
    res.setHeader('x-saedni-ssr', 'sa')
    res.setHeader(
      'x-robots-tag',
      preview ? 'noindex, nofollow, noarchive' : 'index, follow',
    )
    res.end(html)
  } catch (err) {
    console.error('sa-ssr', err)
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('sa-ssr error')
  }
}
