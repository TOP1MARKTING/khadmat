import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import {
  SA_INDEXABLE,
  SA_CITY_SLUGS,
  SERVICE_SLUGS,
} from '../path-allowlist.js'

const sm = readFileSync('public/sitemap.xml', 'utf8')
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const sa = locs.filter((u) => u.includes('/sa/')).map((u) => new URL(u).pathname)
const three = sa.filter((p) => p.split('/').filter(Boolean).length === 4)
const two = sa.filter((p) => p.split('/').filter(Boolean).length === 3)
const blog = locs.filter((u) => u.includes('/blog/'))
const rawBlog = blog.filter((u) => /[^\u0000-\u007F]/.test(u))

const lastmod = {}
for (const m of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  lastmod[m[1]] = (lastmod[m[1]] || 0) + 1
}

function canonical(html) {
  return html.match(/rel="canonical" href="([^"]+)"/)?.[1] || ''
}

const home = readFileSync('dist/index.html', 'utf8')
const paint = readFileSync('dist/services/painting/index.html', 'utf8')
const saPage = readFileSync('dist/sa/riyadh/painting/index.html', 'utf8')
const sampleBlog = blog.find((u) => /%[0-9A-F]{2}/i.test(u)) || blog[0]
const slug = decodeURIComponent(new URL(sampleBlog).pathname.replace('/blog/', ''))
const artHtml = readFileSync(join('dist/blog', slug, 'index.html'), 'utf8')
const artCanon = canonical(artHtml)

const cssName = readdirSync('dist/assets').find((n) => n.endsWith('.css'))
const css = readFileSync(join('dist/assets', cssName), 'utf8')
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))
const assetsCache = vercel.headers.find((h) => h.source === '/assets/:path*')

function decide(path) {
  const legacy = path.match(/^\/sa\/([^/]+)\/([^/]+)\/([^/]+)$/)
  if (legacy) {
    const city = legacy[2]
    const service = legacy[3]
    if (SA_CITY_SLUGS.has(city) && SA_INDEXABLE.has(`${city}/${service}`)) {
      return { status: 301, dest: `/sa/${city}/${service}` }
    }
    if (SA_CITY_SLUGS.has(city) && SERVICE_SLUGS.has(service)) {
      return { status: 301, dest: `/services/${service}` }
    }
    return { status: 404 }
  }
  const clean = path.match(/^\/sa\/([^/]+)\/([^/]+)$/)
  if (clean) {
    const city = clean[1]
    const service = clean[2]
    if (SA_INDEXABLE.has(`${city}/${service}`)) return { status: 200, dest: path }
    if (SA_CITY_SLUGS.has(city) && SERVICE_SLUGS.has(service)) {
      return { status: 301, dest: `/services/${service}` }
    }
    return { status: 404 }
  }
  return { status: 404 }
}

const redirects = [
  ['/sa/riyadh/riyadh/painting', decide('/sa/riyadh/riyadh/painting')],
  ['/sa/makkah/jeddah/painting', decide('/sa/makkah/jeddah/painting')],
  ['/sa/riyadh/painting', decide('/sa/riyadh/painting')],
  ['/sa/riyadh/landscaping', decide('/sa/riyadh/landscaping')],
]

const homeSaLinks = [...home.matchAll(/href="(\/sa\/[^"]+)"/g)].map((m) => m[1])
const dupHome = homeSaLinks.filter((h) => {
  const p = h.split('/').filter(Boolean)
  return p.length === 4
})

const logoPng = statSync('dist/logo.png').size
const logoWebp = existsSync('dist/logo.webp') ? statSync('dist/logo.webp').size : 0
const logoAvif = existsSync('dist/logo.avif') ? statSync('dist/logo.avif').size : 0
const landscapingJpg = statSync('dist/images/services/landscaping.jpg').size
const landscapingAvif = statSync('dist/images/services/landscaping.avif').size

const report = {
  sitemapUrls: locs.length,
  saTwo: two.length,
  saThree: three.length,
  rawArabicSitemapLocs: rawBlog.length,
  blogSample: sampleBlog,
  articleCanonical: artCanon,
  articleCanonicalMatchesSitemap: artCanon === sampleBlog,
  lastmod,
  uniqueLastmod: Object.keys(lastmod).length,
  homeGoogleFonts: home.includes('fonts.googleapis'),
  homeIbmPlex: /IBM|Plex/.test(home),
  homeTajawalPreload: home.includes('/fonts/tajawal-400-arabic.woff2'),
  homeGtagInHead: /googletagmanager|gtag\(/.test(home),
  paintingCanonical: canonical(paint),
  paintingAvifSrcset: paint.includes('image/avif') && paint.includes('srcset='),
  paintingWidthHeight: /<img[^>]+width="\d+"[^>]+height="\d+"/.test(paint),
  saCanonical: canonical(saPage),
  saRobots: saPage.match(/name="robots" content="([^"]+)"/)?.[1],
  cssLetterSpacingZero: /letter-spacing:0!important/.test(css.replace(/\s/g, '')),
  cssFontDisplaySwap: css.includes('font-display:swap') || css.includes('font-display: swap'),
  cssHeroScrim: css.includes('hero-copy-scrim'),
  assetsCache,
  redirects,
  homeSaLinks: homeSaLinks.slice(0, 8),
  dupHomeLinks: dupHome.length,
  logo: { png: logoPng, webp: logoWebp, avif: logoAvif },
  landscaping: { jpg: landscapingJpg, avif: landscapingAvif },
}

const failed = []
if (two.length !== 43) failed.push('sa two-seg count')
if (three.length !== 0) failed.push('legacy 3-seg still in sitemap')
if (rawBlog.length) failed.push('raw arabic sitemap loc')
if (artCanon !== sampleBlog) failed.push('article canonical mismatch')
if (home.includes('fonts.googleapis') || /IBM|Plex/.test(home)) failed.push('google fonts remain')
if (!report.cssLetterSpacingZero) failed.push('css letter-spacing')
if (report.homeGtagInHead) failed.push('gtag blocking head')
if (canonical(saPage) !== 'https://www.saedniksa.com/sa/riyadh/painting') failed.push('sa canonical')
if (redirects[0][1].status !== 301 || redirects[0][1].dest !== '/sa/riyadh/painting') {
  failed.push('dup city 301')
}
if (redirects[1][1].status !== 301 || redirects[1][1].dest !== '/sa/jeddah/painting') {
  failed.push('region/city 301')
}
if (redirects[2][1].status !== 200) failed.push('clean sa 200')
if (dupHome.length) failed.push('home still emits 3-seg /sa')
if (!assetsCache) failed.push('assets cache header')
if (!logoAvif || logoAvif >= logoPng) failed.push('logo avif')
if (!report.paintingAvifSrcset) failed.push('painting srcset')

report.ok = failed.length === 0
report.failed = failed
console.log(JSON.stringify(report, null, 2))
if (failed.length) process.exit(1)
