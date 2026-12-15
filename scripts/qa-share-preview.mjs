import handler from '../api/share-preview.js'

function run(path) {
  const req = { url: `/api/share-preview?path=${encodeURIComponent(path)}` }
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
  handler(req, res)
  return res
}

function pick(html, re) {
  return html.match(re)?.[1] || ''
}

const article = run('/blog/تركيب-بلاط-وسيراميك-في-بريدة')
const home = run('/')
const image = run('/images/blog/تركيب-بلاط-وسيراميك-في-بريدة/cover.jpg')

const report = {
  article: {
    status: article.statusCode,
    title: pick(article.body, /<title>([^<]*)<\/title>/),
    description: pick(article.body, /name="description" content="([^"]*)"/),
    ogImage: pick(article.body, /property="og:image" content="([^"]*)"/),
    ogType: pick(article.body, /property="og:type" content="([^"]*)"/),
    imageType: pick(article.body, /property="og:image:type" content="([^"]*)"/),
    twitterImage: pick(article.body, /name="twitter:image" content="([^"]*)"/),
    canonical: pick(article.body, /rel="canonical" href="([^"]*)"/),
  },
  home: {
    status: home.statusCode,
    title: pick(home.body, /<title>([^<]*)<\/title>/),
    ogImage: pick(home.body, /property="og:image" content="([^"]*)"/),
    imageType: pick(home.body, /property="og:image:type" content="([^"]*)"/),
  },
  imagePath: {
    status: image.statusCode,
    body: image.body,
  },
}

const ok =
  report.article.status === 200 &&
  report.article.title &&
  report.article.description &&
  report.article.ogImage.includes('/images/blog/') &&
  report.article.ogType === 'article' &&
  report.article.imageType === 'image/jpeg' &&
  report.article.twitterImage === report.article.ogImage &&
  report.home.status === 200 &&
  report.home.ogImage &&
  report.imagePath.status === 404

console.log(JSON.stringify(report, null, 2))
if (!ok) process.exit(1)
