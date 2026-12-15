/**
 * Sitemap must list every published article and every published profession.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadGeneratedArticles, loadGeneratedServices } from './lib/cms-snapshot.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const xml = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
  const raw = new URL(m[1]).pathname.replace(/\/$/, '') || '/'
  try {
    return decodeURIComponent(raw).normalize('NFC')
  } catch {
    return raw.normalize('NFC')
  }
})

const articles = loadGeneratedArticles(root)
const services = loadGeneratedServices(root)
const blogPaths = new Set(locs.filter((path) => path.startsWith('/blog/') && path !== '/blog'))
const servicePaths = new Set(locs.filter((path) => path.startsWith('/services/') && path !== '/services'))

const missingArticles = articles
  .map((article) => `/blog/${String(article.slug || '').normalize('NFC')}`)
  .filter((path) => path !== '/blog/' && !blogPaths.has(path))
const missingServices = services
  .map((service) => `/services/${service.slug}`)
  .filter((path) => !servicePaths.has(path))

const report = {
  sitemapUrls: locs.length,
  publishedArticles: articles.length,
  sitemapArticles: blogPaths.size,
  publishedServices: services.length,
  sitemapServices: servicePaths.size,
  missingArticles,
  missingServices,
}

if (
  blogPaths.size !== articles.length ||
  servicePaths.size !== services.length ||
  missingArticles.length ||
  missingServices.length
) {
  console.error(JSON.stringify(report, null, 2))
  process.exit(1)
}

console.log(JSON.stringify(report, null, 2))
