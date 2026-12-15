/**
 * Local QA after npm run build
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractCities, extractSaUnique } from './lib/seo-catalog.mjs'
import { loadGeneratedPages, loadGeneratedServices } from './lib/cms-snapshot.mjs'
import { saPageId } from './lib/page-defaults.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const citiesSrc = readFileSync(join(root, 'src/data/cities.ts'), 'utf8')
const saSrc = readFileSync(join(root, 'src/data/saUniqueContent.ts'), 'utf8')
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')

const services = loadGeneratedServices(root)
const publishedSlugs = new Set(services.map((service) => service.slug))
const cities = extractCities(citiesSrc).filter((c) => c.regionSlug)
const saCount = extractSaUnique(saSrc).filter((page) => publishedSlugs.has(page.serviceSlug)).length

assert.ok(services.length > 0, 'expected published professions from the admin store')
assert.equal((sitemap.match(/\/services\//g) || []).length, services.length, 'sitemap services')
assert.equal((sitemap.match(/\/locations\//g) || []).length, 24, 'sitemap cities')
assert.ok(sitemap.includes('<lastmod>'), 'sitemap lastmod')
assert.equal((sitemap.match(/\/sa\//g) || []).length, saCount, 'sitemap /sa urls')
assert.ok(
  !/\/sa\/[^/<]+\/[^/<]+\/[^/<]+/.test(sitemap),
  'sitemap must not list legacy 3-segment /sa URLs',
)
assert.ok(sitemap.includes('/sa/riyadh/painting'), 'sitemap canonical /sa/riyadh/painting')

function pick(html, re) {
  return html.match(re)?.[1]?.trim() || null
}

function inspect(rel) {
  const file = join(dist, rel)
  assert.ok(existsSync(file), `missing ${rel}`)
  const html = readFileSync(file, 'utf8')
  return {
    bytes: Buffer.byteLength(html, 'utf8'),
    robots: pick(html, /name=["']robots["']\s+content=["']([^"']*)["']/i),
    canonical: pick(html, /rel=["']canonical["']\s+href=["']([^"']*)["']/i),
    links: (html.match(/<a href="\//g) || []).length,
    hasBodyText: html.includes('prose-article') || html.includes('heading-display'),
    hasLd: html.includes('application/ld+json'),
    h1Count: (html.match(/<h1[\s>]/gi) || []).length,
  }
}

const painting = inspect('services/painting/index.html')
assert.ok(painting.bytes > 12000, `painting bytes ${painting.bytes}`)
assert.ok(painting.links >= 10, `painting links ${painting.links}`)
assert.equal(painting.robots, 'index,follow')
assert.ok(painting.hasLd, 'painting JSON-LD')
assert.ok(painting.h1Count === 1, `painting h1 ${painting.h1Count}`)
assert.ok(
  readFileSync(join(dist, 'services/painting/index.html'), 'utf8').includes(
    'الدهانات من أهم',
  ),
  'painting body text',
)

const home = inspect('index.html')
assert.ok(home.bytes > 5000, `home bytes ${home.bytes}`)
assert.equal(home.h1Count, 1, `home h1 ${home.h1Count}`)

const riyadh = inspect('locations/riyadh/index.html')
assert.ok(riyadh.bytes > 3000, `riyadh bytes ${riyadh.bytes}`)

const sa = inspect('sa/riyadh/painting/index.html')
assert.equal(sa.robots, 'index,follow')
assert.ok(
  (sa.canonical || '').includes('/sa/riyadh/painting'),
  `sa canonical ${sa.canonical}`,
)

const pages = loadGeneratedPages(root)
const plumbingPage = pages.find((p) => p.id === saPageId('riyadh', 'plumbing'))
const plumbingHtml = readFileSync(join(dist, 'sa/riyadh/plumbing/index.html'), 'utf8')
assert.ok(plumbingPage?.body, 'expected Firestore sa-riyadh-plumbing body in pages snapshot')
const plumbingNeedle = String(plumbingPage.body).replace(/\s+/g, ' ').trim().slice(0, 48)
assert.ok(
  plumbingHtml.includes(plumbingNeedle),
  `prerendered /sa/riyadh/plumbing must include CMS body starting: ${plumbingNeedle}`,
)

const blog = inspect('blog/index.html')
assert.equal(blog.robots, 'index,follow')

console.log(
  JSON.stringify(
    {
      ok: true,
      services: services.length,
      cities: cities.length,
      painting,
      homeBytes: home.bytes,
      riyadhBytes: riyadh.bytes,
      saRobots: sa.robots,
    },
    null,
    2,
  ),
)
