/**
 * After Vite build: write per-route HTML with full crawler-visible body content
 * (not just head meta) into dist/<path>/index.html.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  absoluteImage,
  absoluteUrl,
  extractCities,
  extractSaUnique,
  renderShareHtml,
} from './lib/seo-catalog.mjs'
import { loadGeneratedArticles, loadGeneratedPages, loadGeneratedServices } from './lib/cms-snapshot.mjs'
import { cityPageId, saPageId } from './lib/page-defaults.mjs'
import { extractPriceGuides } from './lib/extract-price-guides.mjs'
import {
  homeBody,
  servicesIndexBody,
  locationsIndexBody,
  serviceDetailBody,
  cityBody,
  blogIndexBody,
  articleBody,
  staticPageBody,
  saLocationBody,
  serviceTitle,
  serviceDescription,
  cityTitle,
  articleTitle,
  articleDescription,
  jsonLdScript,
  serviceFaqJsonLd,
  breadcrumbJsonLd,
  organizationJsonLd,
  websiteJsonLd,
  articleJsonLd,
  itemListJsonLd,
} from './lib/prerender-bodies.mjs'
import { serviceHeroPreloadTags } from './lib/service-hero-lcp.mjs'
import { versionImageUrl } from './lib/image-hash.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const catalogPath = join(root, 'public', 'seo-catalog.json')
if (!existsSync(dist) || !existsSync(catalogPath)) {
  console.error('prerender-meta: missing dist/ or public/seo-catalog.json')
  process.exit(1)
}

const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const indexHtml = readFileSync(join(dist, 'index.html'), 'utf8')
const citiesSrc = readFileSync(join(root, 'src/data/cities.ts'), 'utf8')
const saSrc = readFileSync(join(root, 'src/data/saUniqueContent.ts'), 'utf8')
const priceSrc = readFileSync(join(root, 'src/data/servicePriceGuides.ts'), 'utf8')
const services = loadGeneratedServices(root)
const publishedSlugs = new Set(services.map((service) => service.slug))
const cities = extractCities(citiesSrc).filter((c) => c.regionSlug)
const saUnique = extractSaUnique(saSrc).filter((page) => publishedSlugs.has(page.serviceSlug))
const priceGuides = extractPriceGuides(priceSrc)
const indexableKeys = new Set(
  saUnique.map((p) => `${p.citySlug}/${p.serviceSlug}`),
)
const saByKey = new Map(
  saUnique.map((p) => [`${p.citySlug}/${p.serviceSlug}`, p]),
)
const cityBySlug = new Map(cities.map((c) => [c.slug, c]))
const serviceBySlug = new Map(services.map((s) => [s.slug, s]))
const saLinks = saUnique.map((p) => {
  const city = cityBySlug.get(p.citySlug)
  const service = serviceBySlug.get(p.serviceSlug)
  return {
    ...p,
    cityNameAr: city?.nameAr || p.citySlug,
    serviceNameAr: service?.nameAr || p.serviceSlug,
  }
})

const articles = loadGeneratedArticles(root)
const pages = loadGeneratedPages(root)
const pageById = new Map(pages.map((page) => [page.id, page]))
const homePage = pageById.get('home')
const aboutPage = pageById.get('about')
const contactPage = pageById.get('contact')

function stripHeadSeo(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<meta\s+name="googlebot"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<link\s+rel="preload"\s+as="image"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi, '')
}

function inject(shellHtml, page, rootInner, extraJsonLd = [], headExtra = '') {
  const share = renderShareHtml(page)
  const headMatch = share.match(/<head>([\s\S]*?)<\/head>/i)
  let metaBlock = headMatch?.[1] || ''
  for (const block of extraJsonLd.filter(Boolean)) {
    metaBlock += `\n${jsonLdScript(block)}`
  }
  if (headExtra) metaBlock += `\n${headExtra}`
  let html = stripHeadSeo(shellHtml)
  html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${metaBlock}`)
  if (/<div id="root">\s*<\/div>/i.test(html)) {
    html = html.replace(
      /<div id="root">\s*<\/div>/i,
      `<div id="root">${rootInner}</div>`,
    )
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?(?=\s*<\/body>)/i,
      `<div id="root">${rootInner}</div>`,
    )
  }
  return html
}

function writeShell(path, page, rootInner, extraJsonLd = [], headExtra = '') {
  const outPath =
    path === '/'
      ? join(dist, 'index.html')
      : join(dist, path.replace(/^\//, ''), 'index.html')
  mkdirSync(dirname(outPath), { recursive: true })
  const html = inject(
    indexHtml,
    { ...page, path, image: absoluteImage(page.image) },
    rootInner,
    [organizationJsonLd(), ...extraJsonLd],
    headExtra,
  )
  writeFileSync(outPath, html, 'utf8')
}

const featuredCities = ['riyadh', 'jeddah', 'dammam', 'makkah', 'madinah', 'buraydah', 'khobar', 'taif']
  .map((slug) => cities.find((c) => c.slug === slug))
  .filter(Boolean)
const cityPool = featuredCities.length ? featuredCities : cities.slice(0, 8)

const heroPreload = `<link rel="preload" as="image" href="${versionImageUrl('/images/hero/hero-home.webp')}" type="image/webp" fetchpriority="high" />`

/** Clean Vite SPA shell (no homepage body) — used by request-time SSR + admin lock. */
function buildBareSpaShell() {
  let html = stripHeadSeo(indexHtml)
  const bareHead = `
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>لوحة التحكم | ساعدني</title>
  <meta name="robots" content="noindex,nofollow,noarchive" />
  <meta name="googlebot" content="noindex,nofollow,noarchive" />
`
  html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${bareHead}`)
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root"><main data-admin-shell="1"><p>لوحة التحكم — غير مخصّصة للفهرسة.</p></main></div>`,
  )
  return html
}

const bareSpaShell = buildBareSpaShell()
mkdirSync(join(dist, 'admin'), { recursive: true })
writeFileSync(join(dist, 'admin', 'index.html'), bareSpaShell, 'utf8')
writeFileSync(join(root, 'api', '_spa-shell.html'), bareSpaShell, 'utf8')

// Home
writeShell(
  '/',
  {
    title: homePage?.metaTitle || 'خدمات منزلية في السعودية: دهانات وتشطيب وصيانة',
    description:
      homePage?.metaDescription ||
      'أدلة خدمات المنزل في السعودية: الدهانات، التشطيب، كشف التسرب، النظافة، تجميع الأثاث، وصيانة الأجهزة. افهم نطاق الشغل قبل الاتفاق.',
    robots: 'index,follow',
    type: 'website',
    image: homePage?.image || '/images/hero/hero-11-contracting-desktop.jpg',
  },
  homeBody({ services, cities, articles, saLinks, page: homePage }),
  [websiteJsonLd()],
  heroPreload,
)

// Services index
writeShell(
  '/services',
  {
    title: 'أدلة المهن والخدمات في السعودية | ساعدني',
    description:
      'تصفّح 27 دليلًا في التشييد والتشطيب، صيانة المنازل، النظافة، والنقل — لفهم نطاق الشغل قبل التنفيذ.',
    robots: 'index,follow',
    type: 'website',
  },
  servicesIndexBody(services),
  [
    itemListJsonLd(
      'أدلة المهن والخدمات في السعودية',
      services.map((s) => ({ name: s.nameAr, path: `/services/${s.slug}` })),
    ),
  ],
)

// Locations index
writeShell(
  '/locations',
  {
    title: 'صفحات المدن: مهن وخدمات في السعودية | ساعدني',
    description:
      'صفحات مدن المملكة لأدلة المهن والخدمات محليًا — مع روابط للتشطيب والصيانة والنظافة والنقل.',
    robots: 'index,follow',
    type: 'website',
  },
  locationsIndexBody(cities),
)

// Static pages
const staticPages = [
  {
    path: '/about',
    title: aboutPage?.metaTitle || 'عن ساعدني | أدلة الخدمات المنزلية في السعودية',
    description:
      aboutPage?.metaDescription ||
      'ساعدني مرجع سعودي لأدلة الخدمات المنزلية: نطاق الشغل، علامات الجودة، وصفحات المدن قبل التنفيذ. المرحلة الحالية معرفية بلا حجوزات عامة.',
    image: aboutPage?.image,
    body: staticPageBody(
      '/about',
      aboutPage?.title || 'عن ساعدني',
      [],
      [
        { href: '/services', label: 'أدلة المهن' },
        { href: '/blog', label: 'المدونة' },
        { href: '/contact', label: 'تواصل' },
      ],
      aboutPage?.body || '<p>ساعدني مرجع سعودي لأدلة الخدمات المنزلية قبل التنفيذ.</p>',
    ),
  },
  {
    path: '/contact',
    title: contactPage?.metaTitle || 'تواصل مع ساعدني | أدلة الخدمات المنزلية',
    description:
      contactPage?.metaDescription ||
      'صفحة التواصل الرسمية لساعدني: أسئلة أدلة الخدمات المنزلية، تصحيح المعلومات، واقتراح محتوى. القناة المعتمدة واتساب، والرد خلال يوم عمل.',
    image: contactPage?.image,
    body: staticPageBody(
      '/contact',
      contactPage?.title || 'تواصل مع ساعدني',
      [],
      [
        { href: '/', label: 'الرئيسية' },
        { href: '/about', label: 'عن ساعدني' },
      ],
      `${
        contactPage?.body ||
        '<p>هذه صفحة التواصل الرسمية لمنصة ساعدني لأسئلة أدلة الخدمات المنزلية.</p>'
      }<p>حسابات ساعدني: <a href="https://www.instagram.com/saedniksa/" rel="noopener noreferrer" target="_blank">إنستغرام ساعدني</a> · <a href="https://www.youtube.com/@saedni" rel="noopener noreferrer" target="_blank">قناة ساعدني على يوتيوب</a></p>`,
    ),
  },
  {
    path: '/privacy',
    title: 'سياسة الخصوصية في ساعدني | حماية البيانات',
    description:
      'كيف تتعامل منصة ساعدني مع البيانات في المرحلة الحالية: محتوى معرفي، تواصل عبر واتساب، وتخزين محلي محدود دون بيع بيانات.',
    body: staticPageBody('/privacy', 'سياسة الخصوصية', [
      'نستخدم بيانات التواصل بالقدر اللازم للرد على الرسائل وتحسين المحتوى المعرفي.',
      'لا نبيع بياناتك لأطراف ثالثة. التخزين المحلي محدود لإعدادات التصفح الضرورية.',
      'للأسئلة حول الخصوصية يمكن التواصل عبر صفحة تواصل ساعدني.',
    ]),
  },
  {
    path: '/terms',
    title: 'شروط استخدام منصة ساعدني | المرجع المعرفي',
    description:
      'شروط استخدام منصة ساعدني كمرجع معرفي للمهن والخدمات في السعودية — دون تقديم خدمة تنفيذ أو وساطة حجوزات في المرحلة الحالية.',
    body: staticPageBody('/terms', 'شروط الاستخدام', [
      'المحتوى معرفي ولا يقدّم خدمة تنفيذ أو وساطة حجوزات في المرحلة الحالية.',
      'استخدام الأدلة للاسترشاد قبل الاتفاق مع مقدّمي الخدمات، دون ضمان نتائج أو أسعار محددة.',
      'بالاستمرار في التصفح فأنت توافق على هذه الشروط ضمن المرحلة المعرفية الحالية.',
    ]),
  },
]
for (const p of staticPages) {
  writeShell(
    p.path,
    {
      title: p.title,
      description: p.description,
      robots: 'index,follow',
      type: 'website',
      image: p.image,
    },
    p.body,
  )
}

// Blog index
writeShell(
  '/blog',
  {
    title: 'مدونة ساعدني: مقالات عن الشغل والتنفيذ',
    description:
      'مقالات عملية عن التشطيب والمقاولات والصيانة والنظافة في السعودية مع روابط لأدلة المهن.',
    robots: 'index,follow',
    type: 'website',
  },
  blogIndexBody(articles),
  [
    itemListJsonLd(
      'مقالات مدونة ساعدني',
      articles.map((a) => ({ name: a.titleAr, path: `/blog/${a.slug}` })),
    ),
  ],
)

// Service guides (all 27)
for (const service of services) {
  const related = services
    .filter((s) => s.categorySlug === service.categorySlug && s.slug !== service.slug)
    .slice(0, 4)
  const path = `/services/${service.slug}`
  writeShell(
    path,
    {
      title: serviceTitle(service),
      description: serviceDescription(service),
      robots: 'index,follow',
      type: 'website',
      image: service.image,
    },
    serviceDetailBody(service, {
      cities: cityPool,
      related,
      articles,
      indexableKeys,
      priceGuide: priceGuides[service.slug],
    }),
    [
      breadcrumbJsonLd([
        { name: 'الرئيسية', path: '/' },
        { name: 'المهن', path: '/services' },
        { name: service.nameAr, path },
      ]),
      serviceFaqJsonLd(service),
    ],
    serviceHeroPreloadTags(service.image),
  )
}

function clampDesc(s) {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  return t.length <= 155 ? t : `${t.slice(0, 154).trim()}…`
}

// City pages
for (const city of cities) {
  const path = `/locations/${city.slug}`
  const page = pageById.get(cityPageId(city.slug))
  const cityView = {
    ...city,
    title: page?.title || `خدمات ${city.nameAr}`,
    bodyAr: page?.body || city.bodyAr,
    image: page?.image || city.image,
    descriptionAr: page?.metaDescription || city.descriptionAr,
  }
  const popular = services.filter((s) => s.popular).slice(0, 8)
  const top = popular.length ? popular : services.slice(0, 8)
  writeShell(
    path,
    {
      title: page?.metaTitle || cityTitle(city.nameAr),
      description: String(page?.metaDescription || '').trim()
        ? String(page.metaDescription).trim()
        : clampDesc(
            city.descriptionAr ||
              `أدلة المهن والخدمات في ${city.nameAr}: تشطيب وصيانة ونظافة ونقل.`,
          ),
      robots: 'index,follow',
      type: 'website',
      image: cityView.image,
    },
    cityBody(cityView, { services: top, articles, indexableKeys }),
    [
      breadcrumbJsonLd([
        { name: 'الرئيسية', path: '/' },
        { name: 'المدن', path: '/locations' },
        { name: city.nameAr, path },
      ]),
    ],
  )
}

// Articles
for (const article of articles) {
  const path = `/blog/${article.slug}`
  const related = articles
    .filter(
      (a) =>
        a.slug &&
        a.slug !== article.slug &&
        a.serviceSlug &&
        a.serviceSlug === article.serviceSlug,
    )
    .slice(0, 2)
  const relatedFallback =
    related.length >= 2
      ? related
      : [
          ...related,
          ...articles.filter(
            (a) =>
              a.slug &&
              a.slug !== article.slug &&
              !related.some((r) => r.slug === a.slug),
          ),
        ].slice(0, 2)
  writeShell(
    path,
    {
      title: articleTitle(article),
      description: articleDescription(article),
      robots: 'index,follow',
      type: 'article',
      image: article.image,
      imageAlt: article.imageAltAr || article.titleAr || '',
    },
    articleBody(article, { related: relatedFallback }),
    [articleJsonLd(article)],
  )
}

// /sa — only the published unique editorial set (invalid combos → middleware 404/301)
let saIndexable = 0
for (const unique of saUnique) {
  const city = cityBySlug.get(unique.citySlug)
  const service = serviceBySlug.get(unique.serviceSlug)
  if (!city || !service) continue
  const path = `/sa/${unique.citySlug}/${unique.serviceSlug}`
  const page = pageById.get(saPageId(unique.citySlug, unique.serviceSlug))
  const cmsBody = String(page?.body || '').trim()
  if (!cmsBody && !String(unique.introAr || '').trim()) {
    console.warn(`prerender-meta: missing body for ${path}`)
  }
  const uniqueView = {
    ...unique,
    title: page?.title,
    // Same Firestore pages.body the client PageBody reads after sync-cms.
    body: cmsBody || unique.introAr,
    introAr: cmsBody || unique.introAr,
  }
  const relatedInCity = saUnique
    .filter(
      (p) =>
        p.regionSlug === unique.regionSlug &&
        p.citySlug === unique.citySlug &&
        p.serviceSlug !== unique.serviceSlug,
    )
    .slice(0, 8)
    .map((p) => ({
      ...p,
      serviceNameAr: serviceBySlug.get(p.serviceSlug)?.nameAr || p.serviceSlug,
    }))
  writeShell(
    path,
    {
      title: page?.metaTitle || `دليل ${service.nameAr} في ${city.nameAr} | ساعدني`,
      description: String(page?.metaDescription || '').trim()
        ? String(page.metaDescription).trim()
        : clampDesc(uniqueView.introAr),
      robots: 'index,follow',
      type: 'website',
      image: page?.image || service.image,
    },
    saLocationBody({
      city,
      service: { ...service, image: page?.image || service.image },
      unique: uniqueView,
      relatedInCity,
    }),
    [
      breadcrumbJsonLd([
        { name: 'الرئيسية', path: '/' },
        { name: city.nameAr, path: `/locations/${city.slug}` },
        { name: `${service.nameAr} في ${city.nameAr}`, path },
      ]),
    ],
    serviceHeroPreloadTags(page?.image || service.image),
  )
  saIndexable += 1
}

console.log(
  `prerender-meta → home+indexes+${services.length} services+${cities.length} cities+${articles.length} articles+${saIndexable} indexable /sa+${Object.keys(priceGuides).length} price tables + locked /admin shell (example ${absoluteUrl('/services/painting')})`,
)
