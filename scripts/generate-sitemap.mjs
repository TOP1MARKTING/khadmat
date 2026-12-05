/**
 * Build-time sitemap artifacts for Phase 1 knowledge pages.
 * Production /sitemap.xml is served dynamically by api/sitemap.js (Firebase articles).
 * This script writes:
 * - public/sitemap.xml (static fallback without live articles)
 * - public|api sitemap-static.json + sa-unique.json (for dynamic sitemap)
 * - seo-catalog.json, path-allowlist.js, vercel.json
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SITE,
  buildSeoCatalog,
  extractCities,
  extractServices,
} from './lib/seo-catalog.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const servicesSrc = readFileSync(resolve(root, 'src/data/services.ts'), 'utf8')
const citiesSrc = readFileSync(resolve(root, 'src/data/cities.ts'), 'utf8')
const saUniqueSrc = readFileSync(resolve(root, 'src/data/saUniqueContent.ts'), 'utf8')

/** Hold newly completed guides for a separate sitemap publish review. */
const SITEMAP_CONTENT_HOLD = new Set([
  'office-cleaning',
  'upholstery-cleaning',
  'furniture-assembly',
  'office-relocation',
  'facility-management',
])

const STATIC_LASTMOD = {
  '/': '2026-12-06',
  '/services': '2026-12-06',
  '/locations': '2026-12-06',
  '/about': '2026-11-30',
  '/contact': '2026-11-30',
  '/blog': '2026-12-06',
  '/privacy': '2026-11-30',
  '/terms': '2026-11-30',
}

/** Full eligible guides (for meta catalog / prerender). */
const servicesEligible = extractServices(servicesSrc, { minBody: 120 })
/** Sitemap: eligible guides minus held slugs awaiting separate publish review. */
const servicesForSitemap = servicesEligible.filter(
  (s) => !SITEMAP_CONTENT_HOLD.has(s.slug),
)
/** Routing allowlist: every real service detail page must not hard-404. */
const servicesForRoutes = extractServices(servicesSrc, { minBody: 0 })
const cities = extractCities(citiesSrc)

function extractSaUnique(src) {
  const pages = []
  const blocks = src.split(/\{\s*\n\s*regionSlug:/)
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i]
    const regionSlug = block.match(/^\s*'([^']+)'/)?.[1]
    const citySlug = block.match(/citySlug:\s*'([^']+)'/)?.[1]
    const serviceSlug = block.match(/serviceSlug:\s*'([^']+)'/)?.[1]
    const updatedAt = block.match(/updatedAt:\s*'([^']+)'/)?.[1]
    const introAr =
      block.match(/introAr:\s*'((?:\\'|[^'])*)'/)?.[1]?.replace(/\\'/g, "'") ||
      ''
    const introArTpl = block.match(/introAr:\s*\n?\s*`([\s\S]*?)`/)?.[1]
    const intro = (introArTpl || introAr || '').replace(/\\n/g, ' ').trim()
    const pointsBlock = block.match(/pointsAr:\s*\[([\s\S]*?)\]/)?.[1] || ''
    const pointsAr = [...pointsBlock.matchAll(/'((?:\\'|[^'])*)'/g)].map((m) =>
      m[1].replace(/\\'/g, "'"),
    )
    if (!regionSlug || !citySlug || !serviceSlug) continue
    if (intro.length < 120) continue
    pages.push({
      regionSlug,
      citySlug,
      serviceSlug,
      updatedAt: updatedAt || STATIC_LASTMOD['/locations'],
      indexable: true,
      introAr: intro,
      pointsAr,
      introLen: intro.length,
    })
  }
  return pages
}

const saUniquePages = extractSaUnique(saUniqueSrc)

const serviceSlugsForSitemap = servicesForSitemap.map((s) => s.slug)
const serviceSlugsForRoutes = servicesForRoutes.map((s) => s.slug)
const citySlugs = cities.map((c) => c.slug)

const staticPaths = [
  '/',
  '/services',
  '/locations',
  '/about',
  '/contact',
  '/blog',
  '/privacy',
  '/terms',
]

/** Static indexable URLs (articles added at request time by api/sitemap.js). */
const staticSitemapUrls = [
  ...staticPaths.map((path) => ({
    path,
    lastmod: STATIC_LASTMOD[path] || '2026-12-06',
  })),
  ...serviceSlugsForSitemap.map((s) => ({
    path: `/services/${s}`,
    lastmod: '2026-12-06',
  })),
  ...citySlugs.map((c) => ({
    path: `/locations/${c}`,
    lastmod: c === 'jazan' ? '2026-12-06' : '2026-11-30',
  })),
  ...saUniquePages.map((p) => ({
    path: `/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`,
    lastmod: p.updatedAt,
  })),
]

const routeUrls = [
  ...staticPaths,
  ...serviceSlugsForRoutes.map((s) => `/services/${s}`),
  ...citySlugs.map((c) => `/locations/${c}`),
]

function escapeXml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const body = staticSitemapUrls
  .map((row) => {
    const last = row.lastmod
      ? `\n    <lastmod>${escapeXml(row.lastmod)}</lastmod>`
      : ''
    return `  <url>
    <loc>${escapeXml(SITE + (row.path === '/' ? '/' : row.path))}</loc>${last}
  </url>`
  })
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`

writeFileSync(resolve(root, 'public/sitemap.xml'), xml, 'utf8')

const staticJson = `${JSON.stringify({ urls: staticSitemapUrls }, null, 2)}\n`
writeFileSync(resolve(root, 'public/sitemap-static.json'), staticJson, 'utf8')
writeFileSync(resolve(root, 'api/sitemap-static.json'), staticJson, 'utf8')

const saUniqueJson = `${JSON.stringify({ pages: saUniquePages }, null, 2)}\n`
writeFileSync(resolve(root, 'public/sa-unique.json'), saUniqueJson, 'utf8')
writeFileSync(resolve(root, 'api/sa-unique.json'), saUniqueJson, 'utf8')

const catalog = buildSeoCatalog({
  services: servicesEligible,
  cities,
  articles: [], // live articles are SSR'd from Firebase; no stale build catalog entries
})

// Unique /sa pages become indexable in catalog/prerender
for (const p of saUniquePages) {
  const path = `/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`
  const service = servicesForRoutes.find((s) => s.slug === p.serviceSlug)
  const city = cities.find((c) => c.slug === p.citySlug)
  catalog[path] = {
    path,
    title: `دليل ${service?.nameAr || p.serviceSlug} في ${city?.nameAr || p.citySlug} | ساعدني`,
    description: (p.introAr || '').slice(0, 160),
    image: service?.image || '',
    robots: 'index,follow',
    type: 'website',
    uniqueSa: true,
    introAr: p.introAr,
    pointsAr: p.pointsAr || [],
    h1: `دليل ${service?.nameAr || p.serviceSlug} في ${city?.nameAr || p.citySlug}`,
  }
}

const catalogJson = `${JSON.stringify(catalog, null, 2)}\n`
writeFileSync(resolve(root, 'public/seo-catalog.json'), catalogJson, 'utf8')
writeFileSync(resolve(root, 'api/seo-catalog.json'), catalogJson, 'utf8')

/** Exact paths allowed through SPA (unknown paths → real HTTP 404). */
const allowExact = new Set([...routeUrls, '/home', '/admin', '/admin/login'])
/** /blog/ prefix: CMS articles load from Firebase without a rebuild. */
const allowPrefixes = ['/admin/', '/assets/', '/blog/', '/images/', '/sa/']
const allowlistJs = `/** Auto-generated by scripts/generate-sitemap.mjs — do not edit */
export const ALLOW_EXACT = new Set(${JSON.stringify([...allowExact].sort())});
export const ALLOW_PREFIXES = ${JSON.stringify(allowPrefixes)};
`
writeFileSync(resolve(root, 'path-allowlist.js'), allowlistJs, 'utf8')

/**
 * SPA rewrites for known routes. Vercel serves prerendered dist/<path>/index.html
 * from the filesystem first when present; these rewrites are the SPA fallback.
 * Blog articles are handled by middleware → /api/blog-ssr.
 * /sitemap.xml is rewritten in middleware to /api/sitemap (dynamic + Firebase).
 */
const spaRewrites = [
  { source: '/', destination: '/index.html' },
  ...[...allowExact]
    .filter((p) => p !== '/')
    .sort()
    .map((p) => ({ source: p, destination: '/index.html' })),
  { source: '/blog/', destination: '/index.html' },
  { source: '/admin/:path*', destination: '/index.html' },
  { source: '/sa/:path*', destination: '/index.html' },
  { source: '/blog/:path*', destination: '/index.html' },
]

const dedupedRewrites = spaRewrites

const vercelJson = {
  headers: [
    {
      source: '/googlefcf192a19b3a8b5c.html',
      headers: [
        { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
        { key: 'Cache-Control', value: 'no-store, max-age=0, must-revalidate' },
        { key: 'X-Robots-Tag', value: 'noindex' },
      ],
    },
    {
      source: '/admin',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
    },
    {
      source: '/admin/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
    },
  ],
  rewrites: dedupedRewrites,
}

writeFileSync(
  resolve(root, 'vercel.json'),
  `${JSON.stringify(vercelJson, null, 2)}\n`,
  'utf8',
)

console.log(
  `sitemap artifacts → ${staticSitemapUrls.length} static urls (${serviceSlugsForSitemap.length} services, ${citySlugs.length} cities, ${saUniquePages.length} unique /sa); routes ${serviceSlugsForRoutes.length}; vercel rewrites → ${dedupedRewrites.length}; seo-catalog → ${Object.keys(catalog).length}`,
)
