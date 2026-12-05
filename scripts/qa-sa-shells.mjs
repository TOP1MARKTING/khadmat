/**
 * Local QA for /sa prerender shells + sitemap rules.
 * Run after: npm run build
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractCities, extractServices } from './lib/seo-catalog.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const servicesSrc = readFileSync(join(root, 'src/data/services.ts'), 'utf8')
const citiesSrc = readFileSync(join(root, 'src/data/cities.ts'), 'utf8')
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
const saUnique = JSON.parse(
  readFileSync(join(root, 'public/sa-unique.json'), 'utf8'),
)

const services = extractServices(servicesSrc, { minBody: 0 })
const cities = extractCities(citiesSrc).filter((c) => c.regionSlug)
const expected = services.length * cities.length
const uniqueKeys = new Set(
  (saUnique.pages || []).map(
    (p) => `${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`,
  ),
)

function pick(html, re) {
  return html.match(re)?.[1]?.trim() || null
}

function inspect(relPath) {
  const file = join(dist, relPath)
  assert.ok(existsSync(file), `missing ${relPath}`)
  const html = readFileSync(file, 'utf8')
  return {
    file: `dist/${relPath.replace(/\\/g, '/')}`,
    title: pick(html, /<title>([^<]*)<\/title>/i),
    robots: pick(html, /name=["']robots["']\s+content=["']([^"']*)["']/i),
    canonical: pick(html, /rel=["']canonical["']\s+href=["']([^"']*)["']/i),
    ogUrl: pick(html, /property=["']og:url["']\s+content=["']([^"']*)["']/i),
  }
}

let saFiles = 0
function walk(dir) {
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (name === 'index.html') saFiles += 1
  }
}
walk(join(dist, 'sa'))

assert.ok(
  saFiles >= expected && saFiles <= expected + 1,
  `expected ~${expected} /sa shells, found ${saFiles}`,
)

// Only unique /sa pages belong in the static sitemap fallback
for (const p of saUnique.pages || []) {
  const loc = `/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`
  assert.ok(sitemap.includes(loc), `sitemap missing unique ${loc}`)
}
assert.ok(
  !sitemap.includes('/sa/makkah/jeddah/plumbing'),
  'template /sa must not appear in sitemap',
)

const templateSample = 'sa/makkah/jeddah/plumbing/index.html'
const uniqueSample = 'sa/eastern/dhahran/water-tank-cleaning/index.html'

const templateMeta = inspect(templateSample)
assert.equal(templateMeta.robots, 'noindex,follow', `${templateSample} robots`)
assert.equal(templateMeta.canonical, null, `${templateSample} must not have canonical`)

const uniqueMeta = inspect(uniqueSample)
assert.equal(uniqueMeta.robots, 'index,follow', `${uniqueSample} robots`)
assert.ok(
  uniqueMeta.canonical?.includes('/sa/eastern/dhahran/water-tank-cleaning'),
  `${uniqueSample} canonical`,
)

assert.ok(existsSync(join(root, 'api/_spa-shell.html')), 'api/_spa-shell.html missing')

const core = [
  'services/plumbing/index.html',
  'services/office-cleaning/index.html',
  'index.html',
]
for (const rel of core) {
  assert.ok(existsSync(join(dist, rel)), `core shell missing: ${rel}`)
}

console.log(
  JSON.stringify(
    {
      ok: true,
      saFiles,
      uniqueSa: uniqueKeys.size,
      templateRobots: templateMeta.robots,
      uniqueRobots: uniqueMeta.robots,
      uniqueCanonical: uniqueMeta.canonical,
    },
    null,
    2,
  ),
)
