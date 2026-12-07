/**
 * After Vite build: write per-route HTML with full crawler-visible body content
 * (not just head meta) into dist/<path>/index.html.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  absoluteImage,
  absoluteUrl,
  extractCities,
  extractSaUnique,
  extractServices,
  renderShareHtml,
} from './lib/seo-catalog.mjs'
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

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const catalogPath = join(root, 'public', 'seo-catalog.json')
const articlesPath = join(root, 'src/data/generated/articles.json')

if (!existsSync(dist) || !existsSync(catalogPath)) {
  console.error('prerender-meta: missing dist/ or public/seo-catalog.json')
  process.exit(1)
}

const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const indexHtml = readFileSync(join(dist, 'index.html'), 'utf8')
const servicesSrc = readFileSync(join(root, 'src/data/services.ts'), 'utf8')
const citiesSrc = readFileSync(join(root, 'src/data/cities.ts'), 'utf8')
const saSrc = readFileSync(join(root, 'src/data/saUniqueContent.ts'), 'utf8')
const services = extractServices(servicesSrc, { minBody: 0 })
const cities = extractCities(citiesSrc).filter((c) => c.regionSlug)
const saUnique = extractSaUnique(saSrc)
const indexableKeys = new Set(
  saUnique.map((p) => `${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`),
)
const saByKey = new Map(
  saUnique.map((p) => [`${p.regionSlug}/${p.citySlug}/${p.serviceSlug}`, p]),
)

let articles = []
if (existsSync(articlesPath)) {
  try {
    articles = JSON.parse(readFileSync(articlesPath, 'utf8')).articles || []
  } catch {
    articles = []
  }
}

function stripHeadSeo(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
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
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${rootInner}</div>`,
  )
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

const heroPreload = `<link rel="preload" as="image" href="/images/hero/hero-home.webp" type="image/webp" fetchpriority="high" />`

// Home
writeShell(
  '/',
  {
    title: 'ساعدني | أدلة المهن والخدمات في السعودية',
    description:
      'أدلة عربية تفهمك طبيعة الشغل ونطاقه وعلامات الجودة قبل ما تتفق مع أي حد في السعودية.',
    robots: 'index,follow',
    type: 'website',
    image: '/images/hero/hero-11-contracting-desktop.jpg',
  },
  homeBody({ services, cities, articles }),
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
    title: 'عن ساعدني | أدلة المهن والخدمات في السعودية',
    description:
      'ساعدني منصة سعودية لأدلة المهن والخدمات — معلومة واضحة عن نطاق الشغل قبل التنفيذ، مع صفحات مدن ضمن المرحلة المعرفية.',
    body: staticPageBody(
      '/about',
      'عن ساعدني',
      [
        'ساعدني مرجع معرفي للمهن والخدمات في السعودية. نقدّم أدلة تشرح طبيعة الشغل ونطاقه وعلامات الجودة قبل الاتفاق.',
        'المرحلة الحالية معلوماتية: بدون حجوزات عامة أو دليل شركات أو إعلانات مدفوعة للجمهور.',
        'هدفنا مساعدة صاحب المنزل أو المنشأة يفهم الشغل قبل التنفيذ، عبر أدلة المهن وصفحات المدن والمقالات.',
      ],
      [
        { href: '/services', label: 'أدلة المهن' },
        { href: '/blog', label: 'المدونة' },
        { href: '/contact', label: 'تواصل' },
      ],
    ),
  },
  {
    path: '/contact',
    title: 'تواصل ودعم مع فريق ساعدني | واتساب',
    description:
      'تواصل مع ساعدني للدعم، اقتراح المحتوى، أو تصحيح معلومات الأدلة — عبر واتساب المعتمد وقنوات المنصة.',
    body: staticPageBody(
      '/contact',
      'تواصل ودعم',
      [
        'للاستفسارات عن المحتوى أو التصحيحات أو دعم استخدام المنصة، تواصل عبر القنوات المعتمدة في الصفحة.',
        'نستقبل اقتراحات أدلة جديدة وتصحيحات على المعلومات المنشورة لتحسين جودة المرجع المعرفي.',
      ],
      [
        { href: '/', label: 'الرئيسية' },
        { href: '/about', label: 'عن ساعدني' },
      ],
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
      title: serviceTitle(service.nameAr),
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
    }),
    [
      breadcrumbJsonLd([
        { name: 'الرئيسية', path: '/' },
        { name: 'المهن', path: '/services' },
        { name: service.nameAr, path },
      ]),
      serviceFaqJsonLd(service),
    ],
  )
}

function clampDesc(s) {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  return t.length <= 155 ? t : `${t.slice(0, 154).trim()}…`
}

// City pages
for (const city of cities) {
  const path = `/locations/${city.slug}`
  const popular = services.filter((s) => s.popular).slice(0, 8)
  const top = popular.length ? popular : services.slice(0, 8)
  writeShell(
    path,
    {
      title: cityTitle(city.nameAr),
      description: clampDesc(
        city.descriptionAr ||
          `أدلة المهن والخدمات في ${city.nameAr}: تشطيب وصيانة ونظافة ونقل.`,
      ),
      robots: 'index,follow',
      type: 'website',
      image: city.image,
    },
    cityBody(city, { services: top, articles, indexableKeys }),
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
    articleBody(article),
    [articleJsonLd(article)],
  )
}

// /sa matrix
let saIndexable = 0
let saShells = 0
for (const city of cities) {
  for (const service of services) {
    const key = `${city.regionSlug}/${city.slug}/${service.slug}`
    const unique = saByKey.get(key)
    const path = `/sa/${city.regionSlug}/${city.slug}/${service.slug}`
    if (unique) {
      writeShell(
        path,
        {
          title: `دليل ${service.nameAr} في ${city.nameAr} | ساعدني`,
          description: clampDesc(unique.introAr),
          robots: 'index,follow',
          type: 'website',
          image: service.image,
        },
        saLocationBody({ city, service, unique }),
        [
          breadcrumbJsonLd([
            { name: 'الرئيسية', path: '/' },
            { name: city.nameAr, path: `/locations/${city.slug}` },
            { name: `${service.nameAr} في ${city.nameAr}`, path },
          ]),
        ],
      )
      saIndexable += 1
    } else {
      writeShell(
        path,
        {
          title: `دليل ${service.nameAr} في ${city.nameAr} | ساعدني`,
          description: `دليل ${service.nameAr} في ${city.nameAr}. سياق محلي مع روابط لدليل المهنة وصفحة المدينة.`,
          robots: 'noindex,follow',
          type: 'website',
          image: service.image,
          keepCanonical: false,
        },
        siteChromeLight(path, city, service),
      )
      saShells += 1
    }
  }
}

function siteChromeLight(path, city, service) {
  return `<div class="prerender-shell" data-path="${path}">
  <header class="border-b border-line bg-surface"><div class="container-page py-3"><a href="/">ساعدني</a> · <a href="/services">المهن</a> · <a href="/blog">المدونة</a></div></header>
  <main class="container-page section-pad">
  <h1 class="heading-display">دليل ${service.nameAr} في ${city.nameAr}</h1>
  <p class="body-lead mt-4">صفحة محلية معرفية عن ${service.nameAr} في ${city.nameAr}. للتفاصيل راجع الدليل العام.</p>
  <p class="mt-4"><a href="/services/${service.slug}">دليل ${service.nameAr}</a> · <a href="/locations/${city.slug}">خدمات في ${city.nameAr}</a> · <a href="/blog">المدونة</a></p>
  </main>
  <footer class="border-t border-line mt-10"><div class="container-page py-6 text-sm"><a href="/about">عن ساعدني</a> · <a href="/contact">تواصل</a> · <a href="/privacy">الخصوصية</a> · <a href="/terms">الشروط</a></div></footer>
</div>`
}

// SPA shell for request-time fallbacks
copyFileSync(join(dist, 'index.html'), join(root, 'api', '_spa-shell.html'))

console.log(
  `prerender-meta → home+indexes+${services.length} services+${cities.length} cities+${articles.length} articles+${saIndexable} indexable /sa+${saShells} noindex /sa (example ${absoluteUrl('/services/painting')})`,
)
