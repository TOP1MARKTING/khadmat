import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { articleSeoTitle, articleSeoDescription } from './lib/seo-catalog.mjs'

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

const rows = []
for (const url of locs) {
  const path = new URL(url).pathname.replace(/\/$/, '') || '/'
  const page = catalog[path] || {}
  let title = page.title || ''
  let description = page.description || ''
  if (path.startsWith('/blog/')) {
    const slug = decodeURIComponent(path.slice('/blog/'.length))
    const a = bySlug.get(slug)
    if (a) {
      title = articleSeoTitle(a)
      description = articleSeoDescription(a)
    }
  }
  rows.push({
    url,
    title,
    description,
    title_len: [...title].length,
    desc_len: [...description].length,
  })
}

const csv = [
  'url,title,description,title_len,desc_len',
  ...rows.map((r) =>
    [r.url, JSON.stringify(r.title), JSON.stringify(r.description), r.title_len, r.desc_len].join(
      ',',
    ),
  ),
].join('\n')

const out = join(root, 'tmp-seo-all-126.csv')
writeFileSync(out, csv, 'utf8')
const long = rows.filter((r) => r.title_len > 60)
const missing = rows.filter((r) => !r.title || !r.description)
console.log(
  JSON.stringify(
    {
      out,
      urls: rows.length,
      titleGt60: long.length,
      missing: missing.length,
      longTitles: long.map((r) => ({ len: r.title_len, url: r.url, title: r.title })),
    },
    null,
    2,
  ),
)
