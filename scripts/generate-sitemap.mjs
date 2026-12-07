/**
 * Build-time sitemap + allowlist + vercel rewrites + seo-catalog.
 * Includes services, cities, articles, and indexable /sa unique pages.
 * Sitemap locs are percent-encoded (Arabic-safe).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildSeoCatalog,
  extractCities,
  extractSaUnique,
  extractServices,
  sitemapLoc,
} from './lib/seo-catalog.mjs'
import { extractPriceGuides } from './lib/extract-price-guides.mjs'
import {
  serviceTitle,
  serviceDescription,
  cityTitle,
  articleTitle,
  articleDescription,
} from './lib/prerender-bodies.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const servicesSrc = readFileSync(resolve(root, 'src/data/services.ts'), 'utf8')
const citiesSrc = readFileSync(resolve(root, 'src/data/cities.ts'), 'utf8')
const saSrc = readFileSync(resolve(root, 'src/data/saUniqueContent.ts'), 'utf8')
const priceSrc = readFileSync(resolve(root, 'src/data/servicePriceGuides.ts'), 'utf8')
const priceGuides = extractPriceGuides(priceSrc)
const priceJson = `${JSON.stringify(priceGuides, null, 2)}\n`
writeFileSync(resolve(root, 'public/price-guides.json'), priceJson, 'utf8')
writeFileSync(resolve(root, 'api/price-guides.json'), priceJson, 'utf8')

const services = extractServices(servicesSrc, { minBody: 0 })
const cities = extractCities(citiesSrc)
const saUnique = extractSaUnique(saSrc)
if (services.length !== 27) {
  console.warn(`WARNING: expected 27 services, found ${services.length}`)
}

let articles = []
const articlesPath = resolve(root, 'src/data/generated/articles.json')
if (existsSync(articlesPath)) {
  try {
    articles = JSON.parse(readFileSync(articlesPath, 'utf8')).articles || []
  } catch {
    articles = []
  }
}

const BUILD_DAY = new Date().toISOString().slice(0, 10)
/** Editorial stamps — only bump when that surface actually changes */
const HOME_DAY = '2026-12-08'
const GUIDES_DAY = '2026-12-08'
const CITIES_DAY = '2026-12-07'
const LEGAL_DAY = '2026-12-07'

const staticPaths = [
  { path: '/', lastmod: HOME_DAY },
  { path: '/services', lastmod: GUIDES_DAY },
  { path: '/locations', lastmod: CITIES_DAY },
  { path: '/about', lastmod: LEGAL_DAY },
  { path: '/contact', lastmod: LEGAL_DAY },
  { path: '/blog', lastmod: BUILD_DAY },
  { path: '/privacy', lastmod: LEGAL_DAY },
  { path: '/terms', lastmod: LEGAL_DAY },
]

function isoDay(value, fallback = GUIDES_DAY) {
  if (!value) return fallback
  const d = new Date(value)
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10)
  return fallback
}

const urls = [
  ...staticPaths,
  ...services.map((s) => ({
    path: `/services/${s.slug}`,
    lastmod: isoDay(s.updatedAt, GUIDES_DAY),
  })),
  ...cities.map((c) => ({
    path: `/locations/${c.slug}`,
    lastmod: isoDay(c.updatedAt, CITIES_DAY),
  })),
  ...articles.map((a) => ({
    path: `/blog/${a.slug}`,
    lastmod: isoDay(a.updatedAt || a.publishedAt, BUILD_DAY),
  })),
  ...saUnique.map((p) => ({
    path: `/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`,
    lastmod: isoDay(p.updatedAt, '2026-12-08'),
  })),
]

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const body = urls
  .map((row) => {
    const last = row.lastmod
      ? `\n    <lastmod>${escapeXml(row.lastmod)}</lastmod>`
      : ''
    return `  <url>
    <loc>${escapeXml(sitemapLoc(row.path))}</loc>${last}
  </url>`
  })
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`

writeFileSync(resolve(root, 'public/sitemap.xml'), xml, 'utf8')

const staticJson = `${JSON.stringify({ urls }, null, 2)}\n`
writeFileSync(resolve(root, 'public/sitemap-static.json'), staticJson, 'utf8')
writeFileSync(resolve(root, 'api/sitemap-static.json'), staticJson, 'utf8')

const cityBySlug = new Map(cities.map((c) => [c.slug, c]))
const serviceBySlug = new Map(services.map((s) => [s.slug, s]))
const saEnriched = saUnique.map((p) => {
  const city = cityBySlug.get(p.citySlug)
  const service = serviceBySlug.get(p.serviceSlug)
  return {
    ...p,
    cityNameAr: city?.nameAr || p.citySlug,
    cityDescriptionAr: city?.descriptionAr || '',
    cityBodyAr: city?.bodyAr || '',
    serviceNameAr: service?.nameAr || p.serviceSlug,
    serviceIntroAr: service?.introAr || service?.shortAr || '',
    serviceShortAr: service?.shortAr || '',
    image: service?.image || '/images/hero/hero-11-contracting-desktop.jpg',
    updatedAt: p.updatedAt || '2026-12-08',
  }
})
const saJson = `${JSON.stringify({ pages: saEnriched }, null, 2)}\n`
writeFileSync(resolve(root, 'public/sa-unique.json'), saJson, 'utf8')
writeFileSync(resolve(root, 'api/sa-unique.json'), saJson, 'utf8')

const catalog = buildSeoCatalog({
  services,
  cities,
  articles: articles.map((a) => ({
    slug: a.slug,
    titleAr: a.titleAr,
    metaTitleAr: a.metaTitleAr,
    metaDescriptionAr: a.metaDescriptionAr,
    excerptAr: a.excerptAr,
    image: a.image,
  })),
})

// Override titles/descriptions to new templates
catalog['/'].title = 'ساعدني | أدلة المهن والخدمات في السعودية'
catalog['/'].description =
  'ساعدني مرجع معرفي سعودي لأدلة المهن والخدمات المنزلية: نطاق الشغل، علامات الجودة، ونطاقات الأسعار قبل الاتفاق.'
catalog['/services'].title = 'أدلة المهن والخدمات في السعودية | ساعدني'
catalog['/services'].description =
  'تصفّح 27 دليلًا في التشييد والتشطيب، صيانة المنازل، النظافة، والنقل — لفهم نطاق الشغل قبل التنفيذ.'
catalog['/locations'].title = 'صفحات المدن: مهن وخدمات في السعودية | ساعدني'
catalog['/blog'].title = 'مدونة ساعدني: مقالات عن الشغل والتنفيذ'
catalog['/blog'].robots = 'index,follow'

for (const s of services) {
  const path = `/services/${s.slug}`
  if (catalog[path]) {
    catalog[path].title = serviceTitle(s.nameAr)
    catalog[path].description = serviceDescription(s)
  }
}
for (const c of cities) {
  const path = `/locations/${c.slug}`
  if (catalog[path]) {
    catalog[path].title = cityTitle(c.nameAr)
  }
}
for (const a of articles) {
  const path = `/blog/${a.slug}`
  if (catalog[path]) {
    catalog[path].title = articleTitle(a)
    catalog[path].description = articleDescription(a)
    catalog[path].imageAlt = a.imageAltAr || a.titleAr || ''
    catalog[path].robots = 'index,follow'
    catalog[path].type = 'article'
  }
}

const catalogJson = `${JSON.stringify(catalog, null, 2)}\n`
writeFileSync(resolve(root, 'public/seo-catalog.json'), catalogJson, 'utf8')
writeFileSync(resolve(root, 'api/seo-catalog.json'), catalogJson, 'utf8')

const routeUrls = [
  ...staticPaths.map((r) => r.path),
  ...services.map((s) => `/services/${s.slug}`),
  ...cities.map((c) => `/locations/${c.slug}`),
  ...articles.map((a) => `/blog/${a.slug}`),
]

const allowExact = new Set([...routeUrls, '/home', '/admin', '/admin/login'])
/**
 * Keep /blog/ prefix: Arabic CMS slugs are unreliable as exact static allowlist
 * matches on the edge (encoding). Unknown slugs still 404 via /api/blog-ssr.
 * /sa is NOT a blanket prefix — middleware handles SSR / 301 / 404 explicitly.
 */
const allowPrefixes = ['/admin/', '/assets/', '/blog/', '/images/']
const saIndexableKeys = saEnriched.map(
  (p) => `${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`,
)
const cityKeys = [...new Set(cities.map((c) => `${c.regionSlug}/${c.slug}`))]
const serviceSlugs = services.map((s) => s.slug)
const allowlistJs = `/** Auto-generated by scripts/generate-sitemap.mjs — do not edit */
export const ALLOW_EXACT = new Set(${JSON.stringify([...allowExact].sort())});
export const ALLOW_PREFIXES = ${JSON.stringify(allowPrefixes)};
export const SA_INDEXABLE = new Set(${JSON.stringify(saIndexableKeys)});
export const SA_CITY_KEYS = new Set(${JSON.stringify(cityKeys)});
export const SERVICE_SLUGS = new Set(${JSON.stringify(serviceSlugs)});
`
writeFileSync(resolve(root, 'path-allowlist.js'), allowlistJs, 'utf8')

const spaRewrites = [
  { source: '/', destination: '/index.html' },
  ...[...allowExact]
    .filter((p) => p !== '/' && !p.startsWith('/admin'))
    .sort()
    .map((p) => ({ source: p, destination: `${p}/index.html` })),
  // Fallbacks if a shell is missing (never for /admin — soft-home duplicate)
  ...[...allowExact]
    .filter((p) => p !== '/' && !p.startsWith('/admin'))
    .sort()
    .map((p) => ({ source: p, destination: '/index.html' })),
  // Locked admin SPA shell (noindex) — never fall back to homepage index.html
  { source: '/admin', destination: '/admin/index.html' },
  { source: '/admin/:path*', destination: '/admin/index.html' },
  // Do NOT rewrite unknown /sa/* to SPA index (soft-200 homepage duplicates).
]

const seen = new Set()
const dedupedRewrites = []
for (const rule of spaRewrites) {
  if (seen.has(rule.source)) continue
  seen.add(rule.source)
  dedupedRewrites.push(rule)
}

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
  `sitemap.xml → ${urls.length} urls (services ${services.length}, cities ${cities.length}, articles ${articles.length}, sa ${saUnique.length}); allowExact ${allowExact.size}; rewrites ${dedupedRewrites.length}`,
)
