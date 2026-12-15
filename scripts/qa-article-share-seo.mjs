import { readFileSync } from 'node:fs'
import handler from '../api/blog-ssr.js'
import { articleSeoTitle, articleSeoDescription } from './lib/seo-catalog.mjs'

const snapshot = JSON.parse(readFileSync('src/data/generated/articles.json', 'utf8'))
const articles = (snapshot.articles || []).filter((a) => a.status !== 'draft' && a.slug)

function pick(html, re) {
  return html.match(re)?.[1] || ''
}

async function render(slug) {
  const req = { url: `/api/blog-ssr?slug=${encodeURIComponent(slug)}`, headers: {} }
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v
    },
    end(body) {
      this.body = String(body)
    },
  }
  await handler(req, res)
  return res
}

const failures = []
for (const article of articles) {
  const res = await render(article.slug)
  const html = res.body || ''
  const expectedTitle = articleSeoTitle(article)
  const expectedDescription = articleSeoDescription(article)
  const title = pick(html, /<title>([^<]*)<\/title>/)
  const description = pick(html, /name="description" content="([^"]*)"/)
  const ogTitle = pick(html, /property="og:title" content="([^"]*)"/)
  const ogDescription = pick(html, /property="og:description" content="([^"]*)"/)
  const ogImage = pick(html, /property="og:image" content="([^"]*)"/)
  const twitterTitle = pick(html, /name="twitter:title" content="([^"]*)"/)
  const twitterDescription = pick(html, /name="twitter:description" content="([^"]*)"/)
  const twitterImage = pick(html, /name="twitter:image" content="([^"]*)"/)
  const imagePath = String(article.image || '')
  const imageOk =
    Boolean(ogImage) &&
    ogImage === twitterImage &&
    (!imagePath || ogImage.includes(encodeURI(imagePath).replace(/%2F/g, '/')) || ogImage.includes(imagePath) || decodeURIComponent(ogImage).includes(imagePath))

  const ok =
    res.statusCode === 200 &&
    title === expectedTitle &&
    description === expectedDescription &&
    ogTitle === expectedTitle &&
    ogDescription === expectedDescription &&
    twitterTitle === expectedTitle &&
    twitterDescription === expectedDescription &&
    imageOk

  if (!ok) {
    failures.push({
      slug: article.slug,
      status: res.statusCode,
      expectedTitle,
      title,
      expectedDescription,
      description,
      ogImage,
      imagePath,
    })
  }
}

const middleware = readFileSync('middleware.js', 'utf8')
const assetAt = middleware.indexOf('if (isStaticAsset(pathname) || isStaticAsset(decodePath(pathname)))')
const shareAt = middleware.indexOf('if (SHARE_BOTS.test(ua))')
if (!(assetAt > 0 && shareAt > assetAt)) {
  failures.push({ middleware: 'share bots still run before static assets' })
}

console.log(
  JSON.stringify(
    {
      checked: articles.length,
      failed: failures.length,
      failures,
    },
    null,
    2,
  ),
)
process.exit(failures.length ? 1 : 0)
