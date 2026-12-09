/**
 * Fail if any sitemap <loc> path is missing from public/seo-catalog.json.
 * Usage: node scripts/qa-seo-catalog-coverage.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sm = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
const catalog = JSON.parse(readFileSync(join(root, 'public/seo-catalog.json'), 'utf8'))

const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const missing = []
for (const url of locs) {
  const rawPath = new URL(url).pathname.replace(/\/$/, '') || '/'
  let path = rawPath
  try {
    path = decodeURIComponent(rawPath)
  } catch {
    path = rawPath
  }
  const page = catalog[path] || catalog[rawPath]
  if (!page || !String(page.title || '').trim() || !String(page.description || '').trim()) {
    missing.push({
      url,
      path,
      hasEntry: Boolean(page),
      title: page?.title || '',
      description: page?.description || '',
    })
  }
}

const report = {
  urls: locs.length,
  catalogKeys: Object.keys(catalog).length,
  missing: missing.length,
  missingSample: missing.slice(0, 10),
}

if (missing.length) {
  console.error(JSON.stringify(report, null, 2))
  process.exit(1)
}

console.log(JSON.stringify(report, null, 2))
