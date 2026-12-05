/**
 * Edge middleware:
 * - Trailing slash → 308
 * - Filter query URLs → X-Robots-Tag noindex
 * - Unknown paths (incl. unknown /blog/*) → real HTTP 404
 * - Share bots → /api/share-preview (except when static shells exist)
 */
import { next } from '@vercel/edge'
import { ALLOW_EXACT, ALLOW_PREFIXES } from './path-allowlist.js'

const SHARE_BOTS =
  /WhatsApp|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot|SkypeUriPreview|Iframely|Embedly|Pinterest|redditbot/i

export const config = {
  matcher: [
    '/((?!_next/|api/|favicon\\.ico|favicon\\.png|favicon-\\d+\\.png|apple-touch-icon\\.png|logo\\.png|robots\\.txt|sitemap\\.xml|google[^/]+\\.html|seo-catalog\\.json|sa-unique\\.json|sitemap-static\\.json|articles-snapshot\\.json).*)',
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

export default function middleware(request) {
  const url = new URL(request.url)
  let { pathname } = url

  if (/^\/google[a-z0-9]+\.html$/i.test(pathname)) {
    return next()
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

  if (!isAllowed(pathname)) {
    return notFound()
  }

  const isBlogFilter = pathname === '/blog' && url.searchParams.has('service')
  const isServicesFilter =
    pathname === '/services' && url.searchParams.has('category')
  if (isBlogFilter || isServicesFilter) {
    const res = next()
    res.headers.set('x-robots-tag', 'noindex, follow')
    return res
  }

  const ua = request.headers.get('user-agent') || ''
  // Blog articles and known pages have prerendered shells — don't rewrite Googlebot.
  // Share bots still get OG HTML for non-prerendered paths.
  if (
    SHARE_BOTS.test(ua) &&
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/blog/')
  ) {
    const preview = new URL('/api/share-preview', url.origin)
    preview.searchParams.set('path', pathname)
    return fetch(preview)
  }

  return next()
}
