/**
 * On-demand cache bust after CMS publish.
 * POST/GET ?secret=...&slug=article-slug  (or path=/blog/slug)
 * Warms blog SSR + sitemap with revalidate=1 so Google sees fresh HTML soon.
 */
export default async function handler(req, res) {
  const incoming = typeof req.url === 'string' ? req.url : '/'
  const url = new URL(incoming, 'https://www.saedniksa.com')
  const secret = url.searchParams.get('secret') || ''
  const expected =
    process.env.REVALIDATE_SECRET ||
    process.env.VITE_REVALIDATE_SECRET ||
    'saedni-revalidate'

  if (!secret || secret !== expected) {
    res.statusCode = 401
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ ok: false, error: 'unauthorized' }))
    return
  }

  const slug = url.searchParams.get('slug') || ''
  const pathParam = url.searchParams.get('path') || (slug ? `/blog/${slug}` : '')
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'www.saedniksa.com'
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const origin = `${proto}://${host}`

  const targets = [`${origin}/api/sitemap?revalidate=1`]
  if (pathParam.startsWith('/blog/') || slug) {
    const s = slug || pathParam.replace(/^\/blog\//, '')
    targets.unshift(`${origin}/api/blog-ssr?slug=${encodeURIComponent(s)}&revalidate=1`)
  }

  const results = []
  for (const target of targets) {
    try {
      const r = await fetch(target, {
        headers: { 'user-agent': 'saedni-revalidate/1' },
        cache: 'no-store',
      })
      results.push({ url: target, status: r.status })
    } catch (err) {
      results.push({ url: target, status: 0, error: String(err?.message || err) })
    }
  }

  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify({ ok: true, results }))
}
