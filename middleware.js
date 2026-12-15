/**
 * Edge middleware:
 * - /index.html → 301 /
 * - Trailing slash → 308
 * - Legacy /sa/{region}/{city}/{service} → 301 /sa/{city}/{service} (or /services/:slug)
 * - Invalid /sa/* → 404; valid but non-indexable /sa → 301 /services/:slug
 * - Indexable /sa/{city}/{service} → prerendered static HTML (Firestore body at build)
 * - Filter query URLs → X-Robots-Tag noindex
 * - Unknown paths → real HTTP 404
 * - /admin → X-Robots-Tag noindex
 * - Share bots → /api/share-preview
 */
import { next } from '@vercel/edge'
import {
  ALLOW_EXACT,
  ALLOW_PREFIXES,
  SA_INDEXABLE,
  SA_CITY_SLUGS,
  SA_CITY_REGIONS,
  SERVICE_SLUGS,
  SERVICE_HISTORY,
} from './path-allowlist.js'

const SHARE_BOTS =
  /WhatsApp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot|SkypeUriPreview|Iframely|Embedly|Pinterest|redditbot/i

export const config = {
  matcher: [
    '/((?!_next/|api/|favicon\\.ico|favicon\\.png|favicon-\\d+\\.png|apple-touch-icon\\.png|logo\\.png|robots\\.txt|sitemap\\.xml|google[^/]+\\.html|seo-catalog\\.json|sa-unique\\.json|pages-snapshot\\.json|sitemap-static\\.json|articles-snapshot\\.json).*)',
  ],
}

function notFound() {
  return new Response(
    `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex,nofollow" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 | ساعدني</title>
</head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem;line-height:1.7">
  <p>404</p>
  <h1>الصفحة غير موجودة</h1>
  <p>الرابط غير صحيح أو الصفحة غير متاحة ضمن نطاق ساعدني.</p>
  <p>
    <a href="/">الرئيسية</a> ·
    <a href="/services">أدلة المهن</a> ·
    <a href="/blog">المدونة</a> ·
    <a href="/locations">المدن</a>
  </p>
</body>
</html>`,
    {
      status: 404,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
        'cache-control': 'public, max-age=0, must-revalidate',
      },
    },
  )
}

function isStaticAsset(pathname) {
  return /\.[a-zA-Z0-9]{1,8}$/.test(pathname)
}

function decodePath(pathname) {
  try {
    return decodeURIComponent(pathname)
  } catch {
    return pathname
  }
}

function isAllowed(pathname) {
  const path = decodePath(pathname)
  if (path === '/') return true
  if (ALLOW_EXACT.has(path) || ALLOW_EXACT.has(pathname)) return true
  if (ALLOW_PREFIXES.some((p) => path.startsWith(p) || pathname.startsWith(p))) {
    return true
  }
  if (isStaticAsset(path)) return true
  return false
}

function blogSlugFromPath(pathname) {
  const path = decodePath(pathname)
  if (!path.startsWith('/blog/')) return ''
  const rest = path.slice('/blog/'.length)
  if (!rest || rest.includes('/')) return ''
  return rest
}

function redirect301(url, destPath) {
  const dest = new URL(destPath, url.origin)
  dest.search = url.search
  return Response.redirect(dest, 301)
}

function serveSaSsr(url, city, service) {
  const region =
    (SA_CITY_REGIONS && SA_CITY_REGIONS[city]) || city
  const ssr = new URL('/api/sa-ssr', url.origin)
  ssr.searchParams.set('region', region)
  ssr.searchParams.set('city', city)
  ssr.searchParams.set('service', service)
  return fetch(ssr, { headers: { 'accept-encoding': 'identity' } }).then(
    unwrapEncodedHtml,
  )
}

/** /sa matrix: canonical 2-seg pages SSR; legacy 3-seg 301; known city×service → service guide */
function handleSaPath(pathname, url) {
  const path = decodePath(pathname)
  if (path !== '/sa' && !path.startsWith('/sa/')) return null

  const knownCity = (slug) =>
    Boolean(SA_CITY_SLUGS && SA_CITY_SLUGS.has(slug))
  const knownService = (slug) =>
    Boolean(SERVICE_SLUGS && SERVICE_SLUGS.has(slug))
  const historicalService = (slug) =>
    Boolean(SERVICE_HISTORY && SERVICE_HISTORY.has(slug))

  const legacy = path.match(/^\/sa\/([^/]+)\/([^/]+)\/([^/]+)\/?$/)
  if (legacy) {
    const city = legacy[2]
    const service = legacy[3]
    if (knownCity(city) && SA_INDEXABLE.has(`${city}/${service}`)) {
      return redirect301(url, `/sa/${city}/${service}`)
    }
    if (knownCity(city) && knownService(service)) {
      return redirect301(url, `/services/${service}`)
    }
    if (knownCity(city) && historicalService(service)) {
      return redirect301(url, '/services')
    }
    return notFound()
  }

  const clean = path.match(/^\/sa\/([^/]+)\/([^/]+)\/?$/)
  if (clean) {
    const city = clean[1]
    const service = clean[2]
    if (SA_INDEXABLE.has(`${city}/${service}`)) {
      // Serve prerendered dist/sa/{city}/{service}/index.html (Firestore body at build).
      // vercel.json rewrites these exact paths after sync-cms → prerender-meta.
      return next()
    }
    if (knownCity(city) && knownService(service)) {
      return redirect301(url, `/services/${service}`)
    }
    if (knownCity(city) && historicalService(service)) {
      return redirect301(url, '/services')
    }
    return notFound()
  }

  // Incomplete or malformed /sa paths (e.g. /sa, /sa/riyadh)
  return notFound()
}

function isPreviewHost(hostname) {
  const host = String(hostname || '').toLowerCase()
  return host === 'saedniksa.vercel.app' || host.endsWith('.vercel.app')
}

/** Drop upstream content-encoding so the edge/CDN can compress once. */
async function unwrapEncodedHtml(response) {
  const upstream = await response
  const type = String(upstream.headers.get('content-type') || '')
  if (!type.includes('text/html')) return upstream
  const encoding = String(upstream.headers.get('content-encoding') || '').toLowerCase()
  if (!encoding || encoding === 'identity') return upstream
  const html = await upstream.text()
  const headers = new Headers(upstream.headers)
  headers.delete('content-encoding')
  headers.delete('content-length')
  return new Response(html, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  })
}

async function withPreviewNoindex(response) {
  const upstream = await response
  const type = String(upstream.headers.get('content-type') || '')
  if (!type.includes('text/html')) {
    const res = new Response(upstream.body, upstream)
    res.headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
    return res
  }
  const html = await upstream.text()
  let rewritten = html.replace(
    /<meta\s+name=["']robots["'][^>]*>/i,
    '<meta name="robots" content="noindex,nofollow,noarchive" />',
  )
  if (!/<meta\s+name=["']robots["']/i.test(rewritten)) {
    rewritten = rewritten.replace(
      /<head([^>]*)>/i,
      '<head$1>\n  <meta name="robots" content="noindex,nofollow,noarchive" />',
    )
  }
  if (/<meta\s+name=["']googlebot["']/i.test(rewritten)) {
    rewritten = rewritten.replace(
      /<meta\s+name=["']googlebot["'][^>]*>/i,
      '<meta name="googlebot" content="noindex,nofollow,noarchive" />',
    )
  } else {
    rewritten = rewritten.replace(
      /<meta\s+name=["']robots["'][^>]*>/i,
      '$&\n  <meta name="googlebot" content="noindex,nofollow,noarchive" />',
    )
  }
  const headers = new Headers(upstream.headers)
  headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
  headers.delete('content-length')
  return new Response(rewritten, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  })
}

export default function middleware(request) {
  const url = new URL(request.url)
  let { pathname } = url
  const previewHost = isPreviewHost(url.hostname)

  if (/^\/google[a-z0-9]+\.html$/i.test(pathname)) {
    return next()
  }

  if (pathname === '/index.html' || pathname === '/index.htm') {
    url.pathname = '/'
    return Response.redirect(url, 301)
  }

  // Legacy/home alias — always 301 to `/` (do not soft-404 via missing /home/index.html rewrite).
  if (pathname === '/home') {
    url.pathname = '/'
    return Response.redirect(url, 301)
  }

  if (pathname.length > 1 && pathname.endsWith('/')) {
    url.pathname = pathname.replace(/\/+$/, '') || '/'
    return Response.redirect(url, 308)
  }

  if (
    pathname === '/advertise-with-us' ||
    pathname.startsWith('/advertise-with-us/') ||
    pathname === '/rent-a-page' ||
    pathname.startsWith('/rent-a-page/')
  ) {
    return notFound()
  }

  const saResponse = handleSaPath(pathname, url)
  if (saResponse) {
    if (previewHost) {
      return Promise.resolve(saResponse).then(withPreviewNoindex)
    }
    return saResponse
  }

  const servicePage = decodePath(pathname).match(/^\/services\/([^/]+)$/)
  if (
    servicePage &&
    SERVICE_HISTORY &&
    SERVICE_HISTORY.has(servicePage[1]) &&
    !(SERVICE_SLUGS && SERVICE_SLUGS.has(servicePage[1]))
  ) {
    return redirect301(url, '/services')
  }

  if (!isAllowed(pathname)) {
    return notFound()
  }

  const isBlogFilter = pathname === '/blog' && url.searchParams.has('service')
  const isServicesFilter =
    pathname === '/services' && url.searchParams.has('category')
  if (isBlogFilter || isServicesFilter) {
    if (previewHost) return withPreviewNoindex(next())
    const res = next()
    res.headers.set('x-robots-tag', 'noindex, follow')
    return res
  }

  const articleSlug = blogSlugFromPath(pathname)
  if (articleSlug) {
    const ssr = new URL('/api/blog-ssr', url.origin)
    ssr.searchParams.set('slug', articleSlug)
    // identity encoding — edge re-compression of br/gzip bodies breaks Chrome (ERR_CONTENT_DECODING_FAILED).
    const ssrRes = fetch(ssr, { headers: { 'accept-encoding': 'identity' } }).then(
      unwrapEncodedHtml,
    )
    if (previewHost) return ssrRes.then(withPreviewNoindex)
    return ssrRes
  }

  const ua = request.headers.get('user-agent') || ''
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  if (isAdmin) {
    // Lock admin from crawlers entirely; browsers get the noindex SPA shell.
    if (
      /Googlebot|bingbot|Baiduspider|YandexBot|DuckDuckBot|Slurp|Applebot|Bytespider|petalsearch|SemrushBot|AhrefsBot|DotBot|MJ12bot/i.test(
        ua,
      )
    ) {
      return notFound()
    }
    const res = next()
    res.headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
    res.headers.set('cache-control', 'private, no-store')
    return res
  }

  // WhatsApp/Facebook/Twitter fetch og:image with the same crawler UA.
  // Those requests must receive the image bytes, not the HTML share card.
  if (isStaticAsset(pathname) || isStaticAsset(decodePath(pathname))) {
    return next()
  }

  if (SHARE_BOTS.test(ua)) {
    const preview = new URL('/api/share-preview', url.origin)
    preview.searchParams.set('path', decodePath(pathname))
    const shareRes = fetch(preview)
    if (previewHost) return shareRes.then(withPreviewNoindex)
    return shareRes
  }

  if (previewHost) return withPreviewNoindex(next())
  return next()
}
