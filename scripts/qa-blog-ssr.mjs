import handler from '../api/blog-ssr.js'

async function test(slug, label) {
  const req = { url: `/api/blog-ssr?slug=${encodeURIComponent(slug)}`, headers: {} }
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v
    },
    end(b) {
      this.body = String(b)
    },
  }
  await handler(req, res)
  const html = res.body
  const robots = html.match(/name="robots" content="([^"]+)/)?.[1]
  const canon = html.match(/rel="canonical" href="([^"]+)/)?.[1]
  const h1 = html.match(/<h1>([^<]+)/)?.[1]
  const hasLd = html.includes('application/ld+json')
  const hasHomeCanon = canon === 'https://www.saedniksa.com/'
  const hasBody = html.includes('ssr-body')
  console.log(
    JSON.stringify(
      {
        label,
        status: res.statusCode,
        robots,
        canon,
        h1,
        hasLd,
        hasHomeCanon,
        hasBody,
        bytes: html.length,
      },
      null,
      2,
    ),
  )
}

await test('مراحل-تشطيب-الشقة-بالترتيب-الصحيح-في-السعودية', 'old-finishing')
await test('أنواع-الدهانات-الداخلية-والخارجية-الفرق-بينها', 'old-paint')
await test('كيف-تختار-المقاول-المناسب-قبل-التعاقد', 'old-contractor')
await test('بنود-عقد-مقاولة-التشطيب-في-السعودية', 'old-contract')
await test('كل-كم-شهر-تنظف-خزانات-المياه-في-السعودية', 'newer-tanks')
