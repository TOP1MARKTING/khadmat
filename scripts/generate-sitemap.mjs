/**
 * Build-time sitemap + allowlist + vercel rewrites + seo-catalog.
 * Includes services, cities, articles, and indexable /sa unique pages.
 * Sitemap locs are percent-encoded (Arabic-safe).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildSeoCatalog,
  extractCities,
  extractSaUnique,
  extractServices,
  sitemapLoc,
} from './lib/seo-catalog.mjs'
import { loadGeneratedArticles, loadGeneratedPages, loadGeneratedServices } from './lib/cms-snapshot.mjs'
import { cityPageId, saPageId } from './lib/page-defaults.mjs'
import { extractPriceGuides } from './lib/extract-price-guides.mjs'
import {
  gitFileDay,
  gitPickaxeDay,
  maxDay,
  isoDay,
} from './lib/git-lastmod.mjs'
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

const services = loadGeneratedServices(root)
const publishedSlugs = new Set(services.map((service) => service.slug))
const cities = extractCities(citiesSrc)
const saUnique = extractSaUnique(saSrc).filter((page) => publishedSlugs.has(page.serviceSlug))
const serviceHistory = extractServices(servicesSrc, { minBody: 0 }).map((service) => service.slug)

const articles = loadGeneratedArticles(root)
const pages = loadGeneratedPages(root)
const pageById = new Map(pages.map((page) => [page.id, page]))

function pageDay(id, fallback = '') {
  return isoDay(pageById.get(id)?.updatedAt || '', '') || fallback
}

/** Fallback only when git history is unavailable (e.g. shallow clone). */
const FALLBACK_DAY = '2026-11-18'

const citiesFile = 'src/data/cities.ts'
const saFile = 'src/data/saUniqueContent.ts'
const pricesFile = 'src/data/servicePriceGuides.ts'

function serviceLastmod(slug) {
  const fromData = isoDay(
    services.find((s) => s.slug === slug)?.updatedAt || '',
    '',
  )
  // Only the slug's price-guide block — never the whole prices file day
  const fromPrices = priceGuides[slug]
    ? maxDay(
        gitPickaxeDay(root, pricesFile, `'${slug}':`),
        gitPickaxeDay(root, pricesFile, `"${slug}":`),
      )
    : ''
  return maxDay(fromData, fromPrices) || FALLBACK_DAY
}

function cityLastmod(slug) {
  const city = cities.find((c) => c.slug === slug)
  const fromData = isoDay(city?.updatedAt || '', '')
  const bodyNeedle = String(city?.bodyAr || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48)
  const descNeedle = String(city?.descriptionAr || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48)
  const fromBody =
    bodyNeedle.length >= 20 ? gitPickaxeDay(root, citiesFile, bodyNeedle) : ''
  const fromDesc =
    descNeedle.length >= 20 ? gitPickaxeDay(root, citiesFile, descNeedle) : ''
  return maxDay(fromData, fromBody, fromDesc) || FALLBACK_DAY
}

function saLastmod(page) {
  const cms = pageById.get(saPageId(page.citySlug, page.serviceSlug))
  const fromCms = isoDay(cms?.updatedAt || '', '')
  const fromData = isoDay(page.updatedAt || '', '')
  const introNeedle = String(cms?.body || page.introAr || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 56)
  const fromIntro =
    introNeedle.length >= 24 ? gitPickaxeDay(root, saFile, introNeedle) : ''
  return maxDay(fromCms, fromData, fromIntro) || FALLBACK_DAY
}

function articleLastmod(article) {
  // CMS timestamps only — never stamp with build day
  return (
    isoDay(article.updatedAt || '', '') ||
    isoDay(article.publishedAt || '', '') ||
    ''
  )
}

const serviceDays = services.map((s) => serviceLastmod(s.slug))
const cityDays = cities.map((c) => cityLastmod(c.slug))
const articleDays = articles.map((a) => articleLastmod(a))
const saDays = saUnique.map((p) => saLastmod(p))

const staticPaths = [
  {
    path: '/',
    lastmod:
      maxDay(
        pageDay('home'),
        gitFileDay(root, 'src/pages/HomePage.tsx'),
        ...serviceDays,
        ...cityDays,
        ...articleDays.filter(Boolean),
        ...saDays,
      ) || FALLBACK_DAY,
  },
  {
    path: '/services',
    lastmod: maxDay(...serviceDays) || FALLBACK_DAY,
  },
  {
    path: '/locations',
    lastmod: maxDay(...cityDays) || FALLBACK_DAY,
  },
  {
    path: '/about',
    lastmod: maxDay(pageDay('about'), gitFileDay(root, 'src/pages/AboutPage.tsx')) || FALLBACK_DAY,
  },
  {
    path: '/contact',
    lastmod:
      maxDay(pageDay('contact'), gitFileDay(root, 'src/pages/ContactPage.tsx')) || FALLBACK_DAY,
  },
  {
    path: '/blog',
    lastmod:
      maxDay(
        ...articleDays.filter(Boolean),
        gitFileDay(root, 'src/pages/BlogPage.tsx'),
      ) || FALLBACK_DAY,
  },
  {
    path: '/privacy',
    lastmod: gitFileDay(root, 'src/pages/PrivacyPage.tsx') || FALLBACK_DAY,
  },
  {
    path: '/terms',
    lastmod: gitFileDay(root, 'src/pages/TermsPage.tsx') || FALLBACK_DAY,
  },
]

const urls = [
  ...staticPaths,
  ...services.map((s, i) => ({
    path: `/services/${s.slug}`,
    lastmod: serviceDays[i],
  })),
  ...cities.map((c, i) => ({
    path: `/locations/${c.slug}`,
    lastmod: maxDay(pageDay(cityPageId(c.slug)), cityDays[i]) || cityDays[i],
  })),
  ...articles.map((a, i) => ({
    path: `/blog/${a.slug}`,
    lastmod: articleDays[i] || undefined,
  })),
  ...saUnique.map((p, i) => ({
    path: `/sa/${p.citySlug}/${p.serviceSlug}`,
    lastmod: maxDay(pageDay(saPageId(p.citySlug, p.serviceSlug)), saDays[i]) || saDays[i],
  })),
]

const lastmodCounts = {}
for (const row of urls) {
  lastmodCounts[row.lastmod] = (lastmodCounts[row.lastmod] || 0) + 1
}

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
const saEnriched = saUnique.map((p, i) => {
  const city = cityBySlug.get(p.citySlug)
  const service = serviceBySlug.get(p.serviceSlug)
  const cms = pageById.get(saPageId(p.citySlug, p.serviceSlug))
  // Keep CMS body intact (paragraph breaks) — same source the client PageBody reads.
  const cmsBody = String(cms?.body || '').trim()
  return {
    ...p,
    body: cmsBody || p.introAr,
    introAr: cmsBody || p.introAr,
    title: cms?.title || '',
    metaTitle: cms?.metaTitle || '',
    metaDescription: cms?.metaDescription || '',
    cityNameAr: city?.nameAr || p.citySlug,
    cityDescriptionAr: city?.descriptionAr || '',
    cityBodyAr: city?.bodyAr || '',
    serviceNameAr: service?.nameAr || p.serviceSlug,
    serviceIntroAr: service?.introAr || service?.shortAr || '',
    serviceShortAr: service?.shortAr || '',
    image: cms?.image || service?.image || '/images/hero/hero-11-contracting-desktop.jpg',
    updatedAt: saDays[i] || FALLBACK_DAY,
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
  saPages: saEnriched,
})

// Override titles/descriptions to new templates
const homePage = pageById.get('home')
catalog['/'].title = homePage?.metaTitle || 'خدمات منزلية في السعودية: دهانات وتشطيب وصيانة'
catalog['/'].description =
  homePage?.metaDescription ||
  'أدلة خدمات المنزل في السعودية: الدهانات، التشطيب، كشف التسرب، النظافة، تجميع الأثاث، وصيانة الأجهزة. افهم نطاق الشغل قبل الاتفاق.'
if (homePage?.image) catalog['/'].image = homePage.image
const aboutPage = pageById.get('about')
if (aboutPage) {
  catalog['/about'].title = aboutPage.metaTitle || catalog['/about'].title
  catalog['/about'].description = aboutPage.metaDescription || catalog['/about'].description
  if (aboutPage.image) catalog['/about'].image = aboutPage.image
}
const contactPage = pageById.get('contact')
if (contactPage) {
  catalog['/contact'].title = contactPage.metaTitle || catalog['/contact'].title
  catalog['/contact'].description = contactPage.metaDescription || catalog['/contact'].description
  if (contactPage.image) catalog['/contact'].image = contactPage.image
}
catalog['/services'].title = 'أدلة المهن والخدمات في السعودية | ساعدني'
catalog['/services'].description =
  'تصفّح 27 دليلًا في التشييد والتشطيب، صيانة المنازل، النظافة، والنقل — لفهم نطاق الشغل قبل التنفيذ.'
catalog['/locations'].title = 'صفحات المدن: مهن وخدمات في السعودية | ساعدني'
catalog['/blog'].title = 'مدونة ساعدني: مقالات عن الشغل والتنفيذ'
catalog['/blog'].robots = 'index,follow'

for (const s of services) {
  const path = `/services/${s.slug}`
  if (catalog[path]) {
    catalog[path].title = serviceTitle(s)
    catalog[path].description = serviceDescription(s)
  }
}
for (const c of cities) {
  const path = `/locations/${c.slug}`
  const page = pageById.get(cityPageId(c.slug))
  if (catalog[path]) {
    catalog[path].title = page?.metaTitle || cityTitle(c.nameAr)
    if (page?.metaDescription) catalog[path].description = page.metaDescription
    if (page?.image) catalog[path].image = page.image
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
for (const p of saEnriched) {
  const path = `/sa/${p.citySlug}/${p.serviceSlug}`
  const page = pageById.get(saPageId(p.citySlug, p.serviceSlug))
  if (catalog[path]) {
    catalog[path].title =
      page?.metaTitle || `دليل ${p.serviceNameAr} في ${p.cityNameAr} | ساعدني`
    catalog[path].description =
      page?.metaDescription ||
      String(p.introAr || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 155)
    if (page?.image) catalog[path].image = page.image
    catalog[path].robots = 'index,follow'
    catalog[path].type = 'website'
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
  // Indexable /sa shells are prerendered after sync-cms; serve those HTML files to crawlers.
  ...saEnriched.map((p) => `/sa/${p.citySlug}/${p.serviceSlug}`),
]

const allowExact = new Set([...routeUrls, '/home', '/admin', '/admin/login'])
/**
 * Keep /blog/ prefix: Arabic CMS slugs are unreliable as exact static allowlist
 * matches on the edge (encoding). Unknown slugs still 404 via /api/blog-ssr.
 * Indexable /sa paths are exact rewrites to prerendered shells; middleware still
 * 301/404s non-indexable /sa and falls back to /api/sa-ssr if a shell is missing.
 */
const allowPrefixes = ['/admin/', '/assets/', '/blog/', '/images/', '/fonts/']
const saIndexableKeys = saEnriched.map((p) => `${p.citySlug}/${p.serviceSlug}`)
const citySlugs = [...new Set(cities.map((c) => c.slug))]
const cityRegions = Object.fromEntries(
  cities.map((c) => [c.slug, c.regionSlug]),
)
const serviceSlugs = services.map((s) => s.slug)
const allowlistJs = `/** Auto-generated by scripts/generate-sitemap.mjs — do not edit */
export const ALLOW_EXACT = new Set(${JSON.stringify([...allowExact].sort())});
export const ALLOW_PREFIXES = ${JSON.stringify(allowPrefixes)};
export const SA_INDEXABLE = new Set(${JSON.stringify(saIndexableKeys)});
export const SA_CITY_SLUGS = new Set(${JSON.stringify(citySlugs)});
export const SA_CITY_REGIONS = ${JSON.stringify(cityRegions)};
export const SERVICE_SLUGS = new Set(${JSON.stringify(serviceSlugs)});
export const SERVICE_HISTORY = new Set(${JSON.stringify(serviceHistory)});
`
writeFileSync(resolve(root, 'path-allowlist.js'), allowlistJs, 'utf8')

// /home is middleware 301 → / (no shell). Never rewrite it to missing /home/index.html.
const rewriteExact = [...allowExact].filter(
  (p) => p !== '/' && p !== '/home' && !p.startsWith('/admin'),
)
const spaRewrites = [
  // Hashed image URLs keep original files on disk: /images/<hash>/... → /images/...
  { source: '/images/:hash([a-f0-9]{16})/:path*', destination: '/images/:path*' },
  { source: '/', destination: '/index.html' },
  ...rewriteExact
    .sort()
    .map((p) => ({ source: p, destination: `${p}/index.html` })),
  // Fallbacks if a shell is missing (never for /admin — soft-home duplicate)
  ...rewriteExact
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
    {
      source: '/assets/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/fonts/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    // Only hashed /images/<16-hex>/... URLs. Unhashed /images/hero|services|... stay revalidated.
    {
      source: '/images/:hash([a-f0-9]{16})/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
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
  `sitemap.xml → ${urls.length} urls (services ${services.length}, cities ${cities.length}, articles ${articles.length}, sa ${saUnique.length}); allowExact ${allowExact.size}; rewrites ${dedupedRewrites.length}; lastmod ${JSON.stringify(lastmodCounts)}`,
)
