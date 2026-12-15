/**
 * Shared SEO catalog builders for sitemap / share-preview / prerender.
 */
const SITE = 'https://www.saedniksa.com'
const DEFAULT_IMAGE = `${SITE}/images/hero/hero-11-contracting-desktop.jpg`

export { SITE, DEFAULT_IMAGE }

export function absoluteUrl(path = '/') {
  if (!path) return `${SITE}/`
  if (/^https?:\/\//i.test(path)) {
    try {
      return sitemapLoc(new URL(path).pathname)
    } catch {
      return path
    }
  }
  const normalized = path.startsWith('/') ? path : `/${path}`
  return sitemapLoc(normalized)
}

export function absoluteImage(src) {
  if (!src || !String(src).trim()) return DEFAULT_IMAGE
  const s = String(src).trim()
  if (/^data:/i.test(s)) return DEFAULT_IMAGE
  if (/^https?:\/\//i.test(s)) return s
  return absoluteUrl(s.startsWith('/') ? s : `/${s}`)
}

export function imageMime(src) {
  const path = String(src || '')
    .split('?')[0]
    .toLowerCase()
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.webp')) return 'image/webp'
  if (path.endsWith('.gif')) return 'image/gif'
  if (path.endsWith('.avif')) return 'image/avif'
  return 'image/jpeg'
}

/** Remove trailing brand suffixes so CMS meta title is used as-is. */
export function stripBrandFromTitle(title) {
  return String(title || '')
    .replace(/\s*[|｜\-–—]\s*(ساعدني|Saedni)\s*$/iu, '')
    .replace(/\s*\(\s*(ساعدني|Saedni)\s*\)\s*$/iu, '')
    .replace(/\s*\(\s*الصفحة\s*للإيجار\s*\)\s*/gu, ' ')
    .replace(/\s*الصفحة\s*للإيجار\s*/gu, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function stripRentalPhrases(text) {
  return String(text || '')
    .replace(/\s*\(\s*الصفحة\s*للإيجار\s*\)\s*/gu, ' ')
    .replace(/\s*الصفحة\s*للإيجار\s*/gu, ' ')
    .replace(/<p>\s*<strong>\s*الصفحة\s*للإيجار\s*<\/strong>\s*<\/p>/giu, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function clampTitle(s, n = 60) {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  return `${t.slice(0, n - 1).trim()}…`
}

/** Article share title — saved meta title as stored, including any parenthetical text. */
export function articleSeoTitle(article) {
  return String(article?.metaTitleAr || article?.titleAr || '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Article share description — saved meta description as stored. */
export function articleSeoDescription(article) {
  return String(article?.metaDescriptionAr || article?.excerptAr || article?.titleAr || '')
    .replace(/\s+/g, ' ')
    .trim()
}

function field(block, key) {
  const m =
    block.match(new RegExp(`${key}:\\s*'((?:\\\\'|[^'])*)'`)) ||
    block.match(new RegExp(`${key}:\\s*"((?:\\\\"|[^"])*)"`)) ||
    block.match(new RegExp(`${key}:\\s*\`([\\s\\S]*?)\``))
  return m?.[1]?.replace(/\\'/g, "'").replace(/\\n/g, ' ').trim() || ''
}

function stringArray(block, key) {
  const m = block.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`))
  if (!m) return []
  return [...m[1].matchAll(/'((?:\\\\'|[^'])*)'/g)].map((x) =>
    x[1].replace(/\\'/g, "'"),
  )
}

function faqArray(block, key = 'faqAr') {
  const m = block.match(new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\n\\s*\\],`))
  if (!m) return []
  const items = []
  const re =
    /\{\s*q:\s*'((?:\\'|[^'])*)'\s*,\s*a:\s*'((?:\\'|[^'])*)'\s*,?\s*\}/g
  let match
  while ((match = re.exec(m[1]))) {
    items.push({
      q: match[1].replace(/\\'/g, "'"),
      a: match[2].replace(/\\'/g, "'"),
    })
  }
  return items
}

export function extractServices(src, { minBody = 0 } = {}) {
  const out = []
  const blocks = src.split(/\n\s*\{\s*\n\s*slug:\s*'/)
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i]
    if (!block.includes('categorySlug:')) continue
    const slug = block.match(/^([^']+)'/)?.[1]
    if (!slug) continue
    const bodyAr = field(block, 'bodyAr')
    const bodyText = bodyAr.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    if (minBody > 0 && bodyText.length < minBody) continue
    out.push({
      slug,
      categorySlug: field(block, 'categorySlug'),
      nameAr: field(block, 'nameAr') || slug,
      nameEn: field(block, 'nameEn') || slug,
      shortAr: field(block, 'shortAr'),
      shortEn: field(block, 'shortEn'),
      introAr: field(block, 'introAr'),
      introEn: field(block, 'introEn'),
      metaTitleAr: field(block, 'metaTitleAr'),
      metaDescriptionAr: field(block, 'metaDescriptionAr'),
      image: field(block, 'image') || DEFAULT_IMAGE.replace(SITE, ''),
      imageAltAr: field(block, 'imageAltAr') || field(block, 'nameAr') || slug,
      bodyAr,
      bodyEn: field(block, 'bodyEn'),
      benefitsAr: stringArray(block, 'benefitsAr'),
      stepsAr: stringArray(block, 'stepsAr'),
      typesAr: stringArray(block, 'typesAr'),
      faqAr: faqArray(block, 'faqAr'),
      popular: /popular:\s*true/.test(block),
      bodyLen: bodyText.length,
      updatedAt: field(block, 'seoUpdatedAt') || '',
    })
  }
  return out
}

export function extractCities(src) {
  const out = []
  const parts = src.split(/\n\s*\{\s*\n/)
  for (const part of parts) {
    const slug = part.match(/^\s*slug:\s*'([^']+)'/)?.[1]
    const nameAr = field(part, 'nameAr')
    const nameEn = field(part, 'nameEn')
    const regionSlug = field(part, 'regionSlug')
    const regionAr = field(part, 'regionAr')
    const descriptionAr = field(part, 'descriptionAr')
    const descriptionEn = field(part, 'descriptionEn')
    const bodyAr = field(part, 'bodyAr')
    const image = field(part, 'image')
    const updatedAt = field(part, 'updatedAt')
    if (slug && nameAr && descriptionAr.length > 20) {
      out.push({
        slug,
        nameAr,
        nameEn,
        regionSlug,
        regionAr,
        descriptionAr,
        descriptionEn,
        bodyAr,
        image,
        updatedAt,
      })
    }
  }
  return out
}

/** Indexable /sa editorial pages from saUniqueContent.ts */
export function extractSaUnique(src) {
  const out = []
  const arrayMatch = src.match(
    /export const saUniquePages:\s*SaUniquePage\[\]\s*=\s*\[([\s\S]*)\]\s*\n\s*const byKey/,
  )
  if (!arrayMatch) return out
  const chunks = arrayMatch[1].split(/\n\s*\{\s*\n/)
  for (const chunk of chunks) {
    const regionSlug = field(chunk, 'regionSlug')
    const citySlug = field(chunk, 'citySlug')
    const serviceSlug = field(chunk, 'serviceSlug')
    const introAr = field(chunk, 'introAr')
    const introEn = field(chunk, 'introEn')
    const updatedAt = field(chunk, 'updatedAt')
    if (!regionSlug || !citySlug || !serviceSlug) continue
    if (introAr.trim().length < 120) continue
    out.push({
      regionSlug,
      citySlug,
      serviceSlug,
      introAr,
      introEn,
      pointsAr: stringArray(chunk, 'pointsAr'),
      pointsEn: stringArray(chunk, 'pointsEn'),
      updatedAt: updatedAt || '',
      indexable: true,
    })
  }
  return out
}

function decodeSeg(seg) {
  try {
    return decodeURIComponent(seg)
  } catch {
    return seg
  }
}

/** Percent-encode path for sitemap loc (Arabic-safe). Same form as canonicals. */
export function sitemapLoc(path) {
  if (!path || path === '/') return `${SITE}/`
  const normalized = path.startsWith('/') ? path : `/${path}`
  const encoded = normalized
    .split('/')
    .map((seg, i) => (i === 0 ? '' : encodeURIComponent(decodeSeg(seg))))
    .join('/')
  return `${SITE}${encoded}`
}

export function extractArticles(src) {
  if (/export const blogArticles:\s*BlogArticle\[\]\s*=\s*\[\s*\]/.test(src)) {
    return []
  }
  const arrayMatch = src.match(
    /export const blogArticles:\s*BlogArticle\[\]\s*=\s*\[([\s\S]*?)\]\s*\n/,
  )
  if (!arrayMatch) return []
  const body = arrayMatch[1]
  const chunks = body.split(/\n\s*\{\s*\n/)
  const out = []
  for (const chunk of chunks) {
    const slug = chunk.match(/slug:\s*'([^']+)'/)?.[1]
    if (!slug) continue
    out.push({
      slug,
      titleAr: field(chunk, 'titleAr') || slug,
      titleEn: field(chunk, 'titleEn') || slug,
      excerptAr: field(chunk, 'excerptAr'),
      excerptEn: field(chunk, 'excerptEn'),
      metaTitleAr: field(chunk, 'metaTitleAr'),
      metaDescriptionAr: field(chunk, 'metaDescriptionAr'),
      image: field(chunk, 'image'),
    })
  }
  return out
}

/** Indexable /sa page title — keep in sync with api/sa-ssr.js + prerender-meta. */
export function saSeoTitle(page) {
  const service = page?.serviceNameAr || page?.serviceSlug || ''
  const city = page?.cityNameAr || page?.citySlug || ''
  return clampTitle(`دليل ${service} في ${city} | ساعدني`, 60)
}

export function saSeoDescription(page) {
  return String(page?.introAr || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 155)
}

export function buildSeoCatalog({ services, cities, articles, saPages = [] }) {
  /** @type {Record<string, object>} */
  const pages = {
    '/': {
      path: '/',
      title: 'ساعدني | منصة المعلومات عن المهن والخدمات المحلية في السعودية',
      description:
        'ساعدني مرجع معرفي للمهن والخدمات في المملكة العربية السعودية — أدلة عملية تساعدك تفهم طبيعة الشغل ونطاقه قبل التنفيذ.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/services': {
      path: '/services',
      title: 'دليل المهن والخدمات | ساعدني',
      description: 'تصفح مهن وخدمات ساعدني في مدن المملكة العربية السعودية.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/locations': {
      path: '/locations',
      title: 'اختر مدينتك | ساعدني',
      description:
        'استكشف معلومات المهن والخدمات المحلية في مدن المملكة العربية السعودية مع ساعدني.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/about': {
      path: '/about',
      title: 'عن ساعدني | أدلة المهن والخدمات في السعودية',
      description:
        'ساعدني منصة سعودية لأدلة المهن والخدمات — معلومة واضحة عن نطاق الشغل قبل التنفيذ، مع صفحات مدن ضمن المرحلة المعرفية.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/contact': {
      path: '/contact',
      title: 'تواصل ودعم | ساعدني',
      description:
        'تواصل مع ساعدني للدعم، اقتراح المحتوى، أو تصحيح معلومات الأدلة — عبر واتساب المعتمد.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/blog': {
      path: '/blog',
      title: 'المدونة | مقالات المهن والخدمات | ساعدني',
      description:
        'مدونة ساعدني لمقالات المهن والخدمات في السعودية: تشطيب، مقاولات، دهانات، صيانة، ونظافة — مع روابط لأدلة المهن وصفحات المدن.',
      image: DEFAULT_IMAGE,
      // Articles are live in Firebase; blog hub stays indexable. Empty UI is handled client-side.
      robots: 'index,follow',
      type: 'website',
    },
    '/privacy': {
      path: '/privacy',
      title: 'سياسة الخصوصية | ساعدني',
      description:
        'كيف تتعامل منصة ساعدني مع البيانات في المرحلة الحالية: محتوى معرفي، تواصل عبر واتساب، وتخزين محلي محدود.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
    '/terms': {
      path: '/terms',
      title: 'شروط الاستخدام | ساعدني',
      description:
        'شروط استخدام منصة ساعدني كمرجع معرفي للمهن والخدمات في السعودية — دون تقديم خدمة تنفيذ أو وساطة حجوزات في المرحلة الحالية.',
      image: DEFAULT_IMAGE,
      robots: 'index,follow',
      type: 'website',
    },
  }

  for (const s of services) {
    const path = `/services/${s.slug}`
    pages[path] = {
      path,
      title: String(s.metaTitleAr || '').trim() || `${s.nameAr} | دليل العميل | ساعدني`,
      description: String(s.metaDescriptionAr || '').trim() || s.shortAr || s.nameAr,
      image: absoluteImage(s.image),
      robots: 'index,follow',
      type: 'website',
    }
  }

  for (const c of cities) {
    const path = `/locations/${c.slug}`
    pages[path] = {
      path,
      title: `خدمات في ${c.nameAr} | ساعدني`,
      description: c.descriptionAr || `خدمات ومهن في ${c.nameAr}`,
      image: absoluteImage(c.image),
      robots: 'index,follow',
      type: 'website',
    }
  }

  for (const a of articles) {
    const path = `/blog/${a.slug}`
    pages[path] = {
      path,
      title: articleSeoTitle(a),
      description: articleSeoDescription(a),
      image: absoluteImage(a.image),
      imageAlt: a.imageAltAr || a.titleAr || '',
      robots: 'index,follow',
      type: 'article',
    }
  }

  for (const p of saPages) {
    if (!p?.regionSlug || !p?.citySlug || !p?.serviceSlug) continue
    const path = `/sa/${p.citySlug}/${p.serviceSlug}`
    pages[path] = {
      path,
      title: saSeoTitle(p),
      description: saSeoDescription(p),
      image: absoluteImage(p.image),
      robots: 'index,follow',
      type: 'website',
    }
  }

  return pages
}

export function renderShareHtml(page) {
  const url = absoluteUrl(page.path)
  const image = absoluteImage(page.image)
  const robots = page.robots || 'index,follow'
  const type = page.type || 'website'
  // keepCanonical: filter pages may be noindex while pointing canonical at the base URL
  const showCanonical =
    page.keepCanonical === true || Boolean(page.path && !robots.includes('noindex'))
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <meta name="robots" content="${esc(robots)}" />
  ${showCanonical ? `<link rel="canonical" href="${esc(url)}" />` : ''}
  <meta property="og:site_name" content="ساعدني | Saedni" />
  <meta property="og:type" content="${esc(type)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:secure_url" content="${esc(image)}" />
  <meta property="og:image:type" content="${esc(imageMime(image))}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  ${page.imageAlt ? `<meta property="og:image:alt" content="${esc(page.imageAlt)}" />` : ''}
  ${showCanonical ? `<meta property="og:url" content="${esc(url)}" />` : ''}
  <meta property="og:locale" content="ar_SA" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${esc(image)}" />
</head>
<body>
  <main>
    <h1>${esc(page.title)}</h1>
    <p>${esc(page.description)}</p>
    <p><a href="${esc(url)}">افتح الصفحة على ساعدني</a></p>
  </main>
</body>
</html>
`
}
