import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  articleSeoTitle,
  articleSeoDescription,
  saSeoTitle,
  saSeoDescription,
} from './lib/seo-catalog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sm = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const catalog = JSON.parse(readFileSync(join(root, 'public/seo-catalog.json'), 'utf8'))

let articles = []
const artPath = join(root, 'src/data/generated/articles.json')
if (existsSync(artPath)) {
  articles = JSON.parse(readFileSync(artPath, 'utf8')).articles || []
}
const bySlug = new Map(articles.map((a) => [a.slug, a]))

let saPages = []
const saPath = join(root, 'public/sa-unique.json')
if (existsSync(saPath)) {
  saPages = JSON.parse(readFileSync(saPath, 'utf8')).pages || []
}
const saByPath = new Map(
  saPages.map((p) => [`/sa/${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`, p]),
)

const rows = []
for (const url of locs) {
  const path = new URL(url).pathname.replace(/\/$/, '') || '/'
  const page = catalog[path] || {}
  let title = page.title || ''
  let description = page.description || ''
  let source = catalog[path] ? 'seo-catalog.json' : 'missing-catalog'
  if (path.startsWith('/blog/')) {
    const slug = decodeURIComponent(path.slice('/blog/'.length))
    const a = bySlug.get(slug)
    if (a) {
      title = articleSeoTitle(a)
      description = articleSeoDescription(a)
      source = 'articles.json'
    }
  } else if (path.startsWith('/sa/')) {
    const sa = saByPath.get(path)
    if (sa) {
      title = saSeoTitle(sa)
      description = saSeoDescription(sa)
      source = 'sa-unique.json'
    }
  }
  rows.push({
    url,
    title,
    description,
    title_len: [...title].length,
    desc_len: [...description].length,
    source,
  })
}

const csv = [
  'url,title,description,title_len,desc_len,source',
  ...rows.map((r) =>
    [
      r.url,
      JSON.stringify(r.title),
      JSON.stringify(r.description),
      r.title_len,
      r.desc_len,
      r.source,
    ].join(','),
  ),
].join('\n')

const out = join(root, 'tmp-seo-all-126.csv')
writeFileSync(out, csv, 'utf8')
const long = rows.filter((r) => r.title_len > 60)
const missing = rows.filter((r) => !r.title || !r.description)
const bySource = {}
for (const r of rows) bySource[r.source] = (bySource[r.source] || 0) + 1
console.log(
  JSON.stringify(
    {
      out,
      urls: rows.length,
      titleGt60: long.length,
      missing: missing.length,
      bySource,
      note:
        'missing=43 previously = /sa pages absent from seo-catalog.json keys (live HTML used api/sa-ssr titles). Not Firestore.',
      longTitles: long.map((r) => ({ len: r.title_len, url: r.url, title: r.title })),
      missingSample: missing.slice(0, 5).map((r) => r.url),
    },
    null,
    2,
  ),
)
