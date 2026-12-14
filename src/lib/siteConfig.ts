/** Production domain for Saedni (www is primary on Vercel) */
export const SITE_HOST = 'www.saedniksa.com'

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || `https://${SITE_HOST}`
).replace(/\/$/, '')

function decodeSeg(seg: string) {
  try {
    return decodeURIComponent(seg)
  } catch {
    return seg
  }
}

/** Percent-encoded absolute URL — same form as sitemap <loc>. */
export function encodeAbsoluteUrl(path = '/') {
  if (!path) return `${SITE_URL}/`
  if (/^https?:\/\//i.test(path)) {
    try {
      const u = new URL(path)
      const encoded = u.pathname
        .split('/')
        .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeSeg(seg))))
        .join('/')
      return `${u.origin}${encoded || '/'}${u.search}${u.hash}`
    } catch {
      return path
    }
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (normalized === '/') return `${SITE_URL}/`
  const encoded = normalized
    .split('/')
    .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeSeg(seg))))
    .join('/')
  return `${SITE_URL}${encoded}`
}

export function absoluteUrl(path = '/') {
  return encodeAbsoluteUrl(path)
}
