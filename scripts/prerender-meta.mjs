/**
 * After Vite build: write per-route HTML shells with correct meta into dist/
 * so the first response is not stuck on homepage title/canonical.
 *
 * /sa matrix:
 * - unique editorial pages (in seo-catalog with uniqueSa) → index,follow + canonical
 * - template pages → noindex,follow (not in sitemap)
 *
 * Also copies the SPA shell to api/_spa-shell.html for request-time blog SSR.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  absoluteImage,
  absoluteUrl,
  extractCities,
  extractServices,
  renderShareHtml,
} from './lib/seo-catalog.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const catalogPath = join(root, 'public', 'seo-catalog.json')
const saUniquePath = join(root, 'public', 'sa-unique.json')

if (!existsSync(dist) || !existsSync(catalogPath)) {
  console.error('prerender-meta: missing dist/ or public/seo-catalog.json')
  process.exit(1)
}

const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const saUnique = existsSync(saUniquePath)
  ? JSON.parse(readFileSync(saUniquePath, 'utf8'))
  : { pages: [] }
const uniqueKeys = new Set(
  (saUnique.pages || []).map(
    (p) => `${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`,
  ),
)

const indexHtml = readFileSync(join(dist, 'index.html'), 'utf8')
const servicesSrc = readFileSync(join(root, 'src/data/services.ts'), 'utf8')
const citiesSrc = readFileSync(join(root, 'src/data/cities.ts'), 'utf8')

/** Same matrix the app links: every routed service × every city with region. */
const matrixServices = extractServices(servicesSrc, { minBody: 0 })
const matrixCities = extractCities(citiesSrc).filter((c) => c.regionSlug)

function injectMeta(shellHtml, page, rootInner) {
  const share = renderShareHtml(page)
  const headMatch = share.match(/<head>([\s\S]*?)<\/head>/i)
  const metaBlock = headMatch?.[1] || ''
  let html = shellHtml
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '')
  html = html.replace(/<meta\s+name="description"[^>]*>/gi, '')
  html = html.replace(/<meta\s+name="robots"[^>]*>/gi, '')
  html = html.replace(/<link\s+rel="canonical"[^>]*>/gi, '')
  html = html.replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, '')
  html = html.replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, '')
  html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${metaBlock}`)
  const inner =
    rootInner ||
    `<main><h1>${page.title}</h1><p>${page.description}</p></main>`
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${inner}</div>`,
  )
  return html
}

function writeShell(page, rootInner) {
  const outPath =
    page.path === '/'
      ? join(dist, 'index.html')
      : join(dist, page.path.replace(/^\//, ''), 'index.html')
  mkdirSync(dirname(outPath), { recursive: true })
  const html = injectMeta(
    indexHtml,
    {
      ...page,
      image: absoluteImage(page.image),
    },
    rootInner,
  )
  writeFileSync(outPath, html, 'utf8')
}

function uniqueSaRoot(page) {
  const h1 = page.h1 || page.title
  const intro = page.introAr || page.description || ''
  const points = Array.isArray(page.pointsAr) ? page.pointsAr : []
  const list = points.length
    ? `<ul>${points.map((p) => `<li>${p}</li>`).join('')}</ul>`
    : ''
  return `<main><h1>${h1}</h1><p>${intro}</p>${list}</main>`
}

let catalogCount = 0
for (const page of Object.values(catalog)) {
  if (!page?.path) continue
  writeShell(page, page.uniqueSa ? uniqueSaRoot(page) : undefined)
  catalogCount += 1
}

let localIndexable = 0
let localNoindex = 0
for (const city of matrixCities) {
  for (const service of matrixServices) {
    const path = `/sa/${city.regionSlug}/${city.slug}/${service.slug}`
    const key = `${city.regionSlug}/${city.slug}/${service.slug}`
    const unique = uniqueKeys.has(key)
    // Prefer catalog entry when present (unique pages)
    if (catalog[path]) continue

    writeShell({
      path,
      title: `دليل ${service.nameAr} في ${city.nameAr} | ساعدني`,
      description: `دليل ${service.nameAr} في ${city.nameAr}. تعرّف على نطاق المهنة والسياق المحلي قبل التنفيذ.`,
      image: absoluteImage(service.image),
      robots: unique ? 'index,follow' : 'noindex,follow',
      type: 'website',
    })
    if (unique) localIndexable += 1
    else localNoindex += 1
  }
}

// SPA shell for request-time blog SSR (api/blog-ssr.js)
const shellOut = join(root, 'api', '_spa-shell.html')
copyFileSync(join(dist, 'index.html'), shellOut)
// Also keep a copy next to functions after deploy packaging
writeFileSync(join(dist, '_spa-shell.html'), readFileSync(shellOut, 'utf8'), 'utf8')

console.log(
  `prerender-meta → ${catalogCount} catalog shells + ${localIndexable} unique /sa + ${localNoindex} template /sa noindex (example ${absoluteUrl('/services')}); spa shell → api/_spa-shell.html`,
)
