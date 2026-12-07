/**
 * Edge middleware:
 * - /index.html → 301 /
 * - Trailing slash → 308
 * - Filter query URLs → X-Robots-Tag noindex
 * - Unknown paths (incl. unknown /blog/*) → real HTTP 404
 * - /admin → X-Robots-Tag noindex
 * - Share bots → /api/share-preview (except when static shells exist)
 */
import { next } from '@vercel/edge'
import {
  ALLOW_EXACT,
  ALLOW_PREFIXES,
  SA_INDEXABLE,
} from './path-allowlist.js'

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
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>404 | ساعدني</title>
</head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem;line-height:1.7">
  <p>404</p>
  <h1>الصفحة غير موجودة</h1>
  <p>ربما تغيّر الرابط أو أن الصفحة غير متاحة.</p>
  <p>
    <a href="/">الرئيسية</a> ·
    <a href="/services">أدلة المهن</a> ·
    <a href="/blog">المدونة</a> ·
    <a href="/locations">المدن</a> ·
    <a href="/about">عن ساعدني</a> ·
    <a href="/contact">تواصل</a>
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

export default function middleware(request) {
  const url = new URL(request.url)
  let { pathname } = url

  if (/^\/google[a-z0-9]+\.html$/i.test(pathname)) {
    return next()
  }

  // Duplicate home URL → permanent redirect
  if (pathname === '/index.html' || pathname === '/index.htm') {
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

  // Articles: always SSR from Firebase so Arabic CMS slugs work without
  // depending on static filesystem path encoding on Vercel.
  const articleSlug = blogSlugFromPath(pathname)
  if (articleSlug) {
    const ssr = new URL('/api/blog-ssr', url.origin)
    ssr.searchParams.set('slug', articleSlug)
    return fetch(ssr)
  }

  // Indexable /sa pages: request-time SSR of unique editorial copy.
  const saParts = decodePath(pathname).match(
    /^\/sa\/([^/]+)\/([^/]+)\/([^/]+)\/?$/,
  )
  if (saParts) {
    const key = `${saParts[1]}/${saParts[2]}/${saParts[3]}`
    if (SA_INDEXABLE.has(key)) {
      const ssr = new URL('/api/sa-ssr', url.origin)
      ssr.searchParams.set('region', saParts[1])
      ssr.searchParams.set('city', saParts[2])
      ssr.searchParams.set('service', saParts[3])
      return fetch(ssr)
    }
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const res = next()
    res.headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
    return res
  }

  const ua = request.headers.get('user-agent') || ''
  if (SHARE_BOTS.test(ua) && !pathname.startsWith('/admin')) {
    const preview = new URL('/api/share-preview', url.origin)
    preview.searchParams.set('path', decodePath(pathname))
    return fetch(preview)
  }

  return next()
}
