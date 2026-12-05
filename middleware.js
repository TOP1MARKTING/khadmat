/**
 * Edge middleware:
 * - Trailing slash → 308 (all public paths)
 * - Filter query URLs → X-Robots-Tag noindex + keep URL
 * - /blog/:slug → request-time Firebase SSR (/api/blog-ssr)
 * - Social/share bots → /api/share-preview (non-blog) or blog SSR
 * - Real HTTP 404 for unknown paths / commercial Phase-2 routes
 */
import { next } from '@vercel/edge'
import { ALLOW_EXACT, ALLOW_PREFIXES } from './path-allowlist.js'

const SHARE_BOTS =
  /WhatsApp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot|SkypeUriPreview|Iframely|Embedly|Pinterest|redditbot/i

export const config = {
  matcher: [
    '/((?!_next/|api/|favicon\\.ico|favicon\\.png|favicon-\\d+\\.png|apple-touch-icon\\.png|logo\\.png|robots\\.txt|google[^/]+\\.html|seo-catalog\\.json|sa-unique\\.json|sitemap-static\\.json).*)',
  ],
}

function notFound() {
  return new Response(
    `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="robots" content="noindex,nofollow" />
  <title>404 | ساعدني</title>
</head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem">
  <p>404</p>
  <h1>الصفحة غير موجودة</h1>
  <p><a href="/">العودة للرئيسية</a></p>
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

function isAllowed(pathname) {
  if (pathname === '/') return true
  if (ALLOW_EXACT.has(pathname)) return true
  if (ALLOW_PREFIXES.some((p) => pathname.startsWith(p))) return true
  if (isStaticAsset(pathname)) return true
  return false
}

function blogSlugFromPath(pathname) {
  if (!pathname.startsWith('/blog/')) return ''
  const rest = pathname.slice('/blog/'.length)
  if (!rest || rest.includes('/')) return ''
  try {
    return decodeURIComponent(rest)
  } catch {
    return rest
  }
}

export default function middleware(request) {
  const url = new URL(request.url)
  let { pathname } = url

  // Google Search Console HTML verification must never 404.
  if (/^\/google[a-z0-9]+\.html$/i.test(pathname)) {
    return next()
  }

  // Dynamic sitemap (includes Firebase articles + unique /sa)
  if (pathname === '/sitemap.xml') {
    const sitemapUrl = new URL('/api/sitemap', url.origin)
    return fetch(sitemapUrl)
  }

  // Trailing slash → canonical slashless (keep query string)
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

  if (!isAllowed(pathname)) {
    return notFound()
  }

  // Filter URLs: crawlable but noindex; canonical handled in HTML/JS to base path
  const isBlogFilter = pathname === '/blog' && url.searchParams.has('service')
  const isServicesFilter =
    pathname === '/services' && url.searchParams.has('category')
  if (isBlogFilter || isServicesFilter) {
    const res = next()
    res.headers.set('x-robots-tag', 'noindex, follow')
    return res
  }

  // Blog articles: always SSR from Firebase (users + Googlebot + share bots)
  const articleSlug = blogSlugFromPath(pathname)
  if (articleSlug) {
    const ssr = new URL('/api/blog-ssr', url.origin)
    ssr.searchParams.set('slug', articleSlug)
    return fetch(ssr)
  }

  const ua = request.headers.get('user-agent') || ''
  if (SHARE_BOTS.test(ua) && !pathname.startsWith('/admin')) {
    const preview = new URL('/api/share-preview', url.origin)
    preview.searchParams.set('path', pathname)
    return fetch(preview)
  }

  return next()
}
