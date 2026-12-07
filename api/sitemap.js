/**
 * Dynamic sitemap.xml — static indexable routes + Firebase published articles
 * + /sa pages that have unique editorial content. Short CDN cache; refresh on publish.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fetchPublishedArticles } from './_lib/firebase.mjs'
import { SITE, escapeXml } from './_lib/html.mjs'

function sitemapLoc(path) {
  if (!path || path === '/') return `${SITE}/`
  if (/^https?:\/\//i.test(path)) {
    try {
      const u = new URL(path)
      const encoded = u.pathname
        .split('/')
        .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeURIComponent(seg))))
        .join('/')
      return `${u.origin}${encoded || '/'}`
    } catch {
      return path
    }
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  const encoded = normalized
    .split('/')
    .map((seg, i) => (i === 0 ? '' : encodeURIComponent(seg)))
    .join('/')
  return `${SITE}${encoded}`
}

function loadJson(rel) {
  const candidates = [
    join(process.cwd(), rel),
    join(process.cwd(), 'api', rel.replace(/^api\//, '')),
    join(process.cwd(), 'public', rel.replace(/^public\//, '')),
  ]
  for (const file of candidates) {
    if (existsSync(file)) {
      try {
        return JSON.parse(readFileSync(file, 'utf8'))
      } catch {
        /* continue */
      }
    }
  }
  return null
}

function loadSaUnique() {
  // Built artifact from generate-sitemap (mirrors src/data/saUniqueContent.ts)
  const data = loadJson('api/sa-unique.json') || loadJson('public/sa-unique.json')
  return Array.isArray(data?.pages) ? data.pages : []
}

function loadStaticSitemapEntries() {
  const data = loadJson('api/sitemap-static.json') || loadJson('public/sitemap-static.json')
  return Array.isArray(data?.urls) ? data.urls : []
}

function isoDay(value) {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) {
    // already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10)
    return null
  }
  return d.toISOString().slice(0, 10)
}

export default async function handler(req, res) {
  try {
    const staticUrls = loadStaticSitemapEntries()
    const saPages = loadSaUnique().filter((p) => p.indexable !== false)
    const articles = await fetchPublishedArticles()

    /** @type {{ loc: string, lastmod?: string }[]} */
    const entries = []
    const seen = new Set()

    function add(path, lastmod) {
      const loc = path.startsWith('http') ? sitemapLoc(path) : sitemapLoc(path)
      if (seen.has(loc)) return
      seen.add(loc)
      entries.push({ loc, lastmod: isoDay(lastmod) || undefined })
    }

    for (const row of staticUrls) {
      add(row.path || row.loc, row.lastmod)
    }

    for (const p of saPages) {
      const path = `/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`
      add(path, p.updatedAt)
    }

    for (const a of articles) {
      if (!a.slug) continue
      add(`/blog/${a.slug}`, a.updatedAt || a.publishedAt)
    }

    const body = entries
      .map((e) => {
        const last = e.lastmod ? `\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : ''
        return `  <url>\n    <loc>${escapeXml(e.loc)}</loc>${last}\n  </url>`
      })
      .join('\n')

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`

    const bypass =
      typeof req.url === 'string' &&
      new URL(req.url, 'https://www.saedniksa.com').searchParams.get('revalidate') === '1'

    res.statusCode = 200
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader(
      'Cache-Control',
      bypass
        ? 'public, s-maxage=0, must-revalidate'
        : 'public, s-maxage=60, stale-while-revalidate=300',
    )
    res.end(xml)
  } catch (err) {
    console.error('sitemap', err)
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('sitemap error')
  }
}
