/**
 * Request-time SSR for indexable /sa/{region}/{city}/{service} pages.
 * Injects unique editorial copy + price table + self-canonical + index,follow.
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
} from './_lib/html.mjs'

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

function loadSaUniqueMap() {
  const data = loadJson('api/sa-unique.json') || loadJson('public/sa-unique.json')
  const pages = Array.isArray(data?.pages) ? data.pages : []
  const map = new Map()
  for (const p of pages) {
    if (!p?.regionSlug || !p?.citySlug || !p?.serviceSlug) continue
    if (p.indexable === false) continue
    if (!String(p.introAr || '').trim() || String(p.introAr).trim().length < 120) continue
    map.set(`${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`, p)
  }
  return map
}

function loadPriceGuides() {
  const data = loadJson('api/price-guides.json') || loadJson('public/price-guides.json')
  return data && typeof data === 'object' ? data : {}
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

function renderPriceTable(guide) {
  if (!guide?.rows?.length) return ''
  const rows = guide.rows
    .map(
      (r) =>
        `<tr><td>${escapeText(r.labelAr)}</td><td><strong>${escapeText(r.rangeAr)}</strong></td></tr>`,
    )
    .join('')
  return `<section>
  <h2>${escapeText(guide.titleAr || 'نطاقات سعرية تقديرية')}</h2>
  <p>${escapeText(guide.noteAr || 'الأرقام تقديرية وتختلف حسب المدينة والنطاق.')}</p>
  <table>
    <thead><tr><th>البند</th><th>نطاق تقديري</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</section>`
}

function renderSaRoot(page, priceGuide) {
  const city = escapeText(page.cityNameAr || page.citySlug)
  const service = escapeText(page.serviceNameAr || page.serviceSlug)
  const intro = escapeText(page.introAr || '')
  const points = Array.isArray(page.pointsAr) ? page.pointsAr : []
  const pointsHtml = points.map((p) => `<li>${escapeText(p)}</li>`).join('')
  const cityDesc = escapeText(page.cityDescriptionAr || '')
  const serviceIntro = escapeText(page.serviceIntroAr || page.serviceShortAr || '')
  const cityBody = page.cityBodyAr
    ? `<div class="ssr-city-body">${String(page.cityBodyAr)}</div>`
    : cityDesc
      ? `<p>${cityDesc}</p>`
      : ''
  const img = absoluteImage(page.image)
  return `<main class="ssr-sa" data-ssr-sa="${escapeText(page.regionSlug)}/${escapeText(page.citySlug)}/${escapeText(page.serviceSlug)}">
  <header>
    <p><a href="/">الرئيسية</a> / <a href="/locations/${escapeText(page.citySlug)}">${city}</a> / <span>${service}</span></p>
  </header>
  <img src="${escapeText(img)}" alt="${service} في ${city}" width="960" height="540" fetchpriority="high" decoding="async" />
  <h1>دليل ${service} في ${city}</h1>
  <p class="ssr-lead">${intro}</p>
  ${
    pointsHtml
      ? `<h2>ما يهم في ${city} قبل التنفيذ</h2><ul>${pointsHtml}</ul>`
      : ''
  }
  ${serviceIntro ? `<p>${serviceIntro}</p>` : ''}
  ${cityBody}
  ${renderPriceTable(priceGuide)}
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
    const key = `${regionSlug}/${citySlug}/${serviceSlug}`

    const map = loadSaUniqueMap()
    const page = map.get(key)
    if (!page) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('x-robots-tag', 'noindex, follow')
      res.end(notFound())
      return
    }

    const path = `/sa/${regionSlug}/${citySlug}/${serviceSlug}`
    const title = `دليل ${page.serviceNameAr || serviceSlug} في ${page.cityNameAr || citySlug} | ساعدني`
    const description = String(page.introAr || '').replace(/\s+/g, ' ').trim().slice(0, 155)
    const guides = loadPriceGuides()
    const priceGuide = guides[serviceSlug] || null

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
      robots: 'index,follow',
      type: 'website',
      jsonLd,
    })
    html = injectRoot(html, renderSaRoot(page, priceGuide))

    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400')
    res.setHeader('x-saedni-ssr', 'sa')
    res.setHeader('x-robots-tag', 'index, follow')
    res.end(html)
  } catch (err) {
    console.error('sa-ssr', err)
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('sa-ssr error')
  }
}
