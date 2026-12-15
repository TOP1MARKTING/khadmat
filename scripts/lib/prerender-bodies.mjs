/**
 * Build crawler-visible HTML bodies matching app section structure/classes.
 */
import {
  absoluteUrl,
  absoluteImage,
  SITE,
  articleSeoTitle,
  articleSeoDescription,
} from './seo-catalog.mjs'
import {
  serviceHeroPictureHtml,
} from './service-hero-lcp.mjs'
import { versionImageUrl } from './image-hash.mjs'

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function clamp(s, n) {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  return `${t.slice(0, n - 1).trim()}…`
}

/** Same shape as client PageBody — HTML passthrough or paragraph-split plain text. */
export function renderPageCopy(text, className = 'mt-4 text-base leading-relaxed text-muted') {
  const value = String(text || '').trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) {
    return `<div class="${className}">${value}</div>`
  }
  return value
    .split(/\n\n+/)
    .map((p) => `<p class="${className}">${esc(p)}</p>`)
    .join('')
}

export function serviceTitle(serviceOrName) {
  const service = typeof serviceOrName === 'string' ? { nameAr: serviceOrName } : serviceOrName || {}
  const saved = String(service.metaTitleAr || '').trim()
  if (saved) return saved
  const base = `${service.nameAr || ''} في السعودية: الأنواع قبل التنفيذ | ساعدني`
  return clamp(base, 60)
}

export function serviceDescription(service) {
  const saved = String(service?.metaDescriptionAr || '').trim()
  if (saved) return saved
  const raw =
    service?.shortAr ||
    `دليل ${service?.nameAr || ''}: الأنواع ونطاق الشغل وعلامات الجودة قبل الاتفاق في السعودية.`
  return clamp(raw, 155)
}

export function cityTitle(nameAr) {
  return clamp(`خدمات ${nameAr}: أدلة المهن والخدمات | ساعدني`, 60)
}

export function articleTitle(article) {
  // CMS meta title only — do not append brand name or cut the saved title.
  return articleSeoTitle(article)
}

export function articleDescription(article) {
  return articleSeoDescription(article)
}

export function jsonLdScript(data) {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`
}

export function siteChrome(inner, { path = '/' } = {}) {
  return `<div class="prerender-shell" data-path="${esc(path)}">
  <header class="border-b border-line bg-surface">
    <div class="container-page flex flex-wrap items-center justify-between gap-3 py-3">
      <a href="/" class="font-extrabold text-ink">ساعدني</a>
      <nav class="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-ink/70">
        <a href="/services">المهن</a>
        <a href="/blog">المدونة</a>
        <a href="/locations">المدن</a>
        <a href="/about">عن ساعدني</a>
        <a href="/contact">تواصل</a>
      </nav>
    </div>
  </header>
  <main>${inner}</main>
  <footer class="border-t border-line bg-ink text-white mt-10">
    <div class="container-page py-8 text-sm">
      <p class="font-extrabold">ساعدني</p>
      <nav class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-white/75" aria-label="حسابات ساعدني">
        <a href="https://www.instagram.com/saedniksa/" rel="noopener noreferrer" target="_blank">إنستغرام ساعدني</a>
        <a href="https://www.youtube.com/@saedni" rel="noopener noreferrer" target="_blank">قناة ساعدني على يوتيوب</a>
      </nav>
      <nav class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-white/75">
        <a href="/services">المهن</a>
        <a href="/blog">المدونة</a>
        <a href="/about">عن ساعدني</a>
        <a href="/contact">تواصل</a>
        <a href="/privacy">الخصوصية</a>
        <a href="/terms">شروط الاستخدام</a>
      </nav>
    </div>
  </footer>
</div>`
}

function saHref(city, serviceSlug, indexableKeys) {
  const key = `${city.slug}/${serviceSlug}`
  if (indexableKeys && indexableKeys.has(key)) {
    return `/sa/${city.slug}/${serviceSlug}`
  }
  return `/services/${serviceSlug}`
}

export function homeBody({ services, cities, articles, saLinks = [], page } = {}) {
  const topGuides = (services.filter((s) => s.popular).slice(0, 3).length
    ? services.filter((s) => s.popular).slice(0, 3)
    : services.slice(0, 3)
  )
    .map(
      (s) =>
        `<li><a href="/services/${esc(s.slug)}"><strong>${esc(s.nameAr)}</strong></a> — ${esc(clamp(s.shortAr, 90))}</li>`,
    )
    .join('')
  const serviceLinks = services
    .map(
      (s) =>
        `<li><a href="/services/${esc(s.slug)}">${esc(s.nameAr)}</a></li>`,
    )
    .join('')
  const cityLinks = cities
    .map(
      (c) =>
        `<li><a href="/locations/${esc(c.slug)}">${esc(c.nameAr)}</a></li>`,
    )
    .join('')
  const localLinks = (saLinks || [])
    .slice(0, 8)
    .map(
      (p) =>
        `<li><a href="/sa/${esc(p.citySlug)}/${esc(p.serviceSlug)}">${esc(p.serviceNameAr || p.serviceSlug)} في ${esc(p.cityNameAr || p.citySlug)}</a></li>`,
    )
    .join('')
  const articleLinks = articles
    .slice(0, 6)
    .map(
      (a) =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleAr)}</a></li>`,
    )
    .join('')

  const hero = absoluteImage(versionImageUrl('/images/hero/hero-home.webp'))
  const heroJpg = absoluteImage(
    versionImageUrl(page?.image || '/images/hero/hero-11-contracting-desktop.jpg'),
  )
  const h1 = page?.title || 'خدمات منزلية في السعودية'
  const lead =
    String(page?.body || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() ||
    'أدلة خدمات المنزل في السعودية: الدهانات، التشطيب، كشف التسرب، النظافة، تجميع الأثاث، وصيانة الأجهزة. افهم نطاق الشغل قبل الاتفاق.'

  return siteChrome(
    `<section class="border-b border-line bg-surface">
    <div class="container-page section-pad">
      <picture>
        <source srcset="${esc(hero)}" type="image/webp" />
        <img src="${esc(heroJpg)}" alt="أعمال مقاولات وتشطيب منازل في السعودية" width="1200" height="675" fetchpriority="high" decoding="async" class="aspect-[16/9] w-full object-cover rounded-md border border-line" />
      </picture>
      <p class="eyebrow mt-6">ساعدني</p>
      <h1 class="heading-display">${esc(h1)}</h1>
      <p class="body-lead mt-4">${esc(lead)}</p>
      <p class="mt-3 text-base leading-relaxed text-muted">تصفّح أدلة الخدمات المنزلية، صفحات المدن، والأدلة المحلية ثم اقرأ المقالات العملية قبل التنفيذ.</p>
      <p class="mt-4"><a class="text-brand" href="/services">استكشف كل المهن</a> · <a class="text-brand" href="/locations">صفحات المدن</a> · <a class="text-brand" href="/blog">المدونة</a> · <a class="text-brand" href="/about">عن ساعدني</a> · <a class="text-brand" href="/contact">تواصل</a></p>
    </div>
  </section>
  <section class="container-page section-pad">
    <h2 class="heading-section">أحدث الأدلة المختارة</h2>
    <ul class="mt-4 space-y-2">${topGuides}</ul>
  </section>
  ${
    localLinks
      ? `<section class="container-page section-pad border-t border-line"><h2 class="heading-section">أدلة محلية (مدينة × مهنة)</h2><ul class="mt-4 grid gap-2 sm:grid-cols-2">${localLinks}</ul><p class="mt-4"><a href="/locations">كل المدن</a></p></section>`
      : ''
  }
  <section class="container-page section-pad border-t border-line">
    <h2 class="heading-section">أدلة المهن (${services.length})</h2>
    <ul class="mt-4 grid gap-2 sm:grid-cols-2">${serviceLinks}</ul>
  </section>
  <section class="container-page section-pad border-t border-line">
    <h2 class="heading-section">مدن التغطية (${cities.length})</h2>
    <ul class="mt-4 grid gap-2 sm:grid-cols-3">${cityLinks}</ul>
  </section>
  ${
    articles.length
      ? `<section class="container-page section-pad border-t border-line"><h2 class="heading-section">من المدونة</h2><ul class="mt-4 space-y-2">${articleLinks}</ul></section>`
      : ''
  }`,
    { path: '/' },
  )
}

export function servicesIndexBody(services) {
  const links = services
    .map(
      (s) =>
        `<li class="rounded-md border border-line p-3"><a href="/services/${esc(s.slug)}"><strong>${esc(s.nameAr)}</strong></a><p class="text-sm text-muted mt-1">${esc(clamp(s.shortAr, 120))}</p></li>`,
    )
    .join('')
  return siteChrome(
    `<div class="container-page section-pad">
  <h1 class="heading-display">أدلة المهن والخدمات في السعودية</h1>
  <p class="body-lead mt-4">تصفّح ${services.length} دليلًا في التشييد والصيانة والنظافة والنقل والخدمات الأخرى — لفهم نطاق الشغل قبل التنفيذ.</p>
  <ul class="mt-8 grid gap-3 sm:grid-cols-2">${links}</ul>
  <p class="mt-8"><a href="/locations">صفحات المدن</a> · <a href="/blog">المدونة</a> · <a href="/about">عن ساعدني</a></p>
</div>`,
    { path: '/services' },
  )
}

export function locationsIndexBody(cities) {
  const links = cities
    .map(
      (c) =>
        `<li><a href="/locations/${esc(c.slug)}">${esc(c.nameAr)}</a> <span class="text-muted text-sm">(${esc(c.regionAr || '')})</span></li>`,
    )
    .join('')
  return siteChrome(
    `<div class="container-page section-pad">
  <h1 class="heading-display">صفحات المدن: مهن وخدمات في السعودية</h1>
  <p class="body-lead mt-4">صفحات لـ ${cities.length} مدينة تشرح سياق المهن محليًا مع روابط لأدلة المهن والمقالات.</p>
  <ul class="mt-8 grid gap-2 sm:grid-cols-3">${links}</ul>
  <p class="mt-8"><a href="/services">دليل المهن</a> · <a href="/blog">المدونة</a></p>
</div>`,
    { path: '/locations' },
  )
}

export function serviceDetailBody(
  service,
  { cities, related, articles, indexableKeys, priceGuide },
) {
  const faq = Array.isArray(service.faqAr) ? service.faqAr : []
  const faqHtml = faq
    .map(
      (item) =>
        `<details class="px-5 py-4 border-b border-line"><summary class="font-medium">${esc(item.q)}</summary><p class="mt-2 text-sm text-muted">${esc(item.a)}</p></details>`,
    )
    .join('')
  const relatedHtml = (related || [])
    .slice(0, 4)
    .map(
      (s) =>
        `<li><a href="/services/${esc(s.slug)}">${esc(s.nameAr)}</a></li>`,
    )
    .join('')
  const cityHtml = (cities || [])
    .slice(0, 8)
    .map((c) => {
      const href = saHref(c, service.slug, indexableKeys)
      return `<li><a href="/locations/${esc(c.slug)}">${esc(c.nameAr)}</a> · <a href="${esc(href)}">${esc(service.nameAr)} في ${esc(c.nameAr)}</a></li>`
    })
    .join('')
  const articleHtml = (articles || [])
    .filter((a) => a.serviceSlug === service.slug)
    .slice(0, 4)
    .map(
      (a) =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleAr)}</a></li>`,
    )
    .join('')
  const types = (service.typesAr || [])
    .map((t) => `<li class="rounded-md border border-line px-3 py-2 text-sm">${esc(t)}</li>`)
    .join('')
  const benefits = (service.benefitsAr || [])
    .map((b) => `<li class="rounded-md border border-line px-4 py-3 text-sm">${esc(b)}</li>`)
    .join('')
  const steps = (service.stepsAr || [])
    .map(
      (s, i) =>
        `<li class="flex gap-3 rounded-md border border-line px-4 py-3 text-sm"><span>${i + 1}</span><span>${esc(s)}</span></li>`,
    )
    .join('')

  const priceRows = (priceGuide?.rows || [])
    .map(
      (r) =>
        `<tr><td class="border border-line px-3 py-2">${esc(r.labelAr)}</td><td class="border border-line px-3 py-2 font-semibold text-brand">${esc(r.rangeAr)}</td></tr>`,
    )
    .join('')
  const priceHtml = priceRows
    ? `<section class="container-page pb-10">
  <h2 class="heading-section">${esc(priceGuide.titleAr || 'نطاقات سعرية تقديرية')}</h2>
  <p class="mt-3 text-sm text-muted">${esc(priceGuide.noteAr || 'الأرقام تقديرية وتختلف حسب المدينة والنطاق.')}</p>
  <table class="mt-5 w-full text-sm border-collapse">
    <thead><tr><th class="border border-line px-3 py-2 text-start">البند</th><th class="border border-line px-3 py-2 text-start">نطاق تقديري</th></tr></thead>
    <tbody>${priceRows}</tbody>
  </table>
</section>`
    : ''

  const alt = esc(service.imageAltAr || `${service.nameAr} في السعودية`)
  const heroImg = serviceHeroPictureHtml(service.image, {
    alt,
    width: 1024,
    height: 576,
    className: 'aspect-[16/9] w-full object-cover rounded-md border border-line',
    absoluteImage,
    esc,
  })

  return siteChrome(
    `<nav class="container-page pt-6 text-sm" aria-label="breadcrumb">
    <a href="/">الرئيسية</a> / <a href="/services">المهن</a> / <span>${esc(service.nameAr)}</span>
  </nav>
  <section class="container-page section-pad">
    ${heroImg}
    <h1 class="heading-display mt-6">${esc(service.nameAr)}</h1>
    <p class="body-lead mt-4">${esc(service.introAr || service.shortAr)}</p>
    <div class="prose-article mt-8 space-y-4 text-base leading-relaxed">${service.bodyAr || ''}</div>
  </section>
  ${priceHtml}
  ${benefits ? `<section class="container-page pb-10"><h2 class="heading-section">ما الذي يهمك عند تقييم العمل؟</h2><ul class="mt-4 grid gap-3 sm:grid-cols-2">${benefits}</ul></section>` : ''}
  ${steps ? `<section class="container-page pb-10"><h2 class="heading-section">مراحل الشغل باختصار</h2><ol class="mt-4 space-y-3">${steps}</ol></section>` : ''}
  ${types ? `<section class="container-page pb-10"><h2 class="heading-section">أنواع الأعمال ضمن هذه المهنة</h2><ul class="mt-4 grid grid-cols-2 gap-2">${types}</ul></section>` : ''}
  ${faqHtml ? `<section class="container-page pb-10"><h2 class="heading-section">أسئلة شائعة</h2><div class="mt-4 rounded-md border border-line divide-y divide-line">${faqHtml}</div></section>` : ''}
  ${relatedHtml ? `<section class="container-page pb-10"><h2 class="heading-section">مهن ذات صلة</h2><ul class="mt-4 space-y-2">${relatedHtml}</ul></section>` : ''}
  ${cityHtml ? `<section class="container-page pb-10"><h2 class="heading-section">صفحات مدن مرتبطة</h2><ul class="mt-4 space-y-2">${cityHtml}</ul></section>` : ''}
  ${articleHtml ? `<section class="container-page pb-12"><h2 class="heading-section">مقالات المهنة</h2><ul class="mt-4 space-y-2">${articleHtml}</ul></section>` : ''}`,
    { path: `/services/${service.slug}` },
  )
}

export function cityBody(city, { services, articles, indexableKeys }) {
  const top = (services || []).slice(0, 8)
  const serviceLinks = top
    .map((s) => {
      const href = saHref(city, s.slug, indexableKeys)
      return `<li><a href="/services/${esc(s.slug)}">${esc(s.nameAr)}</a> · <a href="${esc(href)}">${esc(s.nameAr)} في ${esc(city.nameAr)}</a></li>`
    })
    .join('')
  const articleLinks = (articles || [])
    .filter((a) => !a.citySlug || a.citySlug === city.slug)
    .slice(0, 4)
    .map(
      (a) =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleAr)}</a></li>`,
    )
    .join('')
  const bodyExtra = city.bodyAr
    ? renderPageCopy(city.bodyAr, 'mt-6 space-y-3 text-base leading-relaxed text-muted')
    : ''

  return siteChrome(
    `<nav class="container-page pt-6 text-sm" aria-label="breadcrumb">
    <a href="/">الرئيسية</a> / <a href="/locations">المدن</a> / <span>${esc(city.nameAr)}</span>
  </nav>
  <section class="container-page section-pad">
    <img src="${esc(absoluteImage(city.image))}" alt="${esc(city.title || `خدمات ومهن في ${city.nameAr}`)}" width="1200" height="800" fetchpriority="high" decoding="async" class="aspect-[16/9] w-full object-cover rounded-md border border-line" />
    <h1 class="heading-display mt-6">${esc(city.title || `خدمات ${city.nameAr}`)}</h1>
    <p class="body-lead mt-4">${esc(city.descriptionAr)}</p>
    ${bodyExtra}
  </section>
  <section class="container-page pb-10">
    <h2 class="heading-section">أدلة المهن الأهم في ${esc(city.nameAr)}</h2>
    <ul class="mt-4 space-y-2">${serviceLinks}</ul>
  </section>
  ${articleLinks ? `<section class="container-page pb-12"><h2 class="heading-section">مقالات ذات صلة</h2><ul class="mt-4 space-y-2">${articleLinks}</ul></section>` : ''}
  <p class="container-page pb-12"><a href="/services">كل المهن</a> · <a href="/blog">المدونة</a> · <a href="/locations">كل المدن</a></p>`,
    { path: `/locations/${city.slug}` },
  )
}

export function blogIndexBody(articles) {
  const links = articles
    .map(
      (a) =>
        `<li class="rounded-md border border-line p-4"><a href="/blog/${esc(a.slug)}"><strong>${esc(a.titleAr)}</strong></a><p class="text-sm text-muted mt-1">${esc(clamp(a.excerptAr, 140))}</p></li>`,
    )
    .join('')
  return siteChrome(
    `<div class="container-page section-pad">
  <h1 class="heading-display">مدونة ساعدني: مقالات عن الشغل والتنفيذ</h1>
  <p class="body-lead mt-4">مقالات عملية عن التشطيب والمقاولات والصيانة والنظافة في السعودية، مع روابط لأدلة المهن وصفحات المدن.</p>
  <ul class="mt-8 grid gap-3 sm:grid-cols-2">${links || '<li>لا توجد مقالات منشورة حاليًا.</li>'}</ul>
  <p class="mt-8"><a href="/services">دليل المهن</a> · <a href="/locations">المدن</a> · <a href="/about">عن ساعدني</a></p>
</div>`,
    { path: '/blog' },
  )
}

export function articleBody(article, { related = [] } = {}) {
  const body =
    article.contentHtmlAr ||
    (article.contentAr || []).map((p) => `<p>${esc(p)}</p>`).join('')
  const relatedHtml = (related || []).slice(0, 2).length
    ? `<section class="mt-10"><h2 class="heading-section">مقالات ذات صلة</h2><ul class="mt-4 space-y-2">${related
        .slice(0, 2)
        .map(
          (r) =>
            `<li><a href="/blog/${esc(r.slug)}">${esc(r.titleAr || r.slug)}</a></li>`,
        )
        .join('')}</ul></section>`
    : ''
  return siteChrome(
    `<div class="container-page section-pad max-w-3xl">
  <nav class="text-sm" aria-label="breadcrumb"><a href="/">الرئيسية</a> / <a href="/blog">المدونة</a> / <span>${esc(article.titleAr)}</span></nav>
  <h1 class="heading-display mt-4">${esc(article.titleAr)}</h1>
  <p class="mt-3 text-sm text-muted">نُشر في ${esc(article.publishedAt || '')}</p>
  <p class="body-lead mt-4">${esc(article.excerptAr)}</p>
  ${article.image ? `<img src="${esc(absoluteImage(article.image))}" alt="${esc(article.imageAltAr || article.titleAr)}" width="1200" height="675" class="mt-8 aspect-[16/9] w-full object-cover rounded-md border border-line" decoding="async" fetchpriority="high" />` : ''}
  <div class="prose-article mt-8 space-y-4 text-base leading-relaxed ssr-body">${body}</div>
  ${article.serviceSlug ? `<p class="mt-8"><a href="/services/${esc(article.serviceSlug)}">دليل المهنة المرتبط</a> · <a href="/blog">كل المقالات</a></p>` : `<p class="mt-8"><a href="/blog">كل المقالات</a></p>`}
  ${relatedHtml}
</div>`,
    { path: `/blog/${article.slug}` },
  )
}

export function staticPageBody(path, title, paragraphs, links = [], htmlBody = '') {
  const ps = htmlBody
    ? renderPageCopy(htmlBody)
    : paragraphs.map((p) => `<p class="mt-4 text-base leading-relaxed text-muted">${esc(p)}</p>`).join('')
  const ls = links
    .map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`)
    .join('')
  const defaults = [
    { href: '/services', label: 'أدلة المهن' },
    { href: '/blog', label: 'المدونة' },
    { href: '/about', label: 'عن ساعدني' },
    { href: '/contact', label: 'تواصل' },
    { href: '/privacy', label: 'الخصوصية' },
    { href: '/terms', label: 'شروط الاستخدام' },
  ]
  const merged = [...links, ...defaults.filter((d) => !links.some((l) => l.href === d.href) && d.href !== path)]
  const all = merged
    .map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`)
    .join('')
  return siteChrome(
    `<div class="container-page section-pad">
  <h1 class="heading-display">${esc(title)}</h1>
  ${ps}
  ${ls}
  <ul class="mt-6 space-y-2">${all}</ul>
</div>`,
    { path },
  )
}

export function saLocationBody({ city, service, unique, relatedInCity = [] }) {
  const points = (unique?.pointsAr || [])
    .map((p) => `<li>${esc(p)}</li>`)
    .join('')
  // Price tables live only on /services/:slug — identical city copies are doorway risk.
  const cityExtra = city.bodyAr
    ? `<div class="prose-article mt-8 space-y-4 text-base leading-relaxed">${city.bodyAr}</div>`
    : city.descriptionAr
      ? `<p class="mt-6 text-base leading-relaxed text-muted">${esc(city.descriptionAr)}</p>`
      : ''
  const serviceExtra = service.introAr || service.shortAr
    ? `<p class="mt-6 text-base leading-relaxed">${esc(service.introAr || service.shortAr)}</p>`
    : ''
  const relatedHtml = (relatedInCity || [])
    .slice(0, 8)
    .map((p) => {
      const href = `/sa/${esc(p.citySlug)}/${esc(p.serviceSlug)}`
      const label = esc(p.serviceNameAr || p.serviceSlug)
      return `<li><a href="${href}">${label} في ${esc(city.nameAr)}</a></li>`
    })
    .join('')
  return siteChrome(
    `<div class="container-page section-pad">
  <nav class="text-sm" aria-label="breadcrumb">
    <a href="/">الرئيسية</a> / <a href="/locations/${esc(city.slug)}">${esc(city.nameAr)}</a> / <span>${esc(service.nameAr)}</span>
  </nav>
  ${serviceHeroPictureHtml(service.image, {
    alt: esc(`${service.nameAr} في ${city.nameAr}`),
    width: 960,
    height: 540,
    className: 'mt-6 aspect-[16/9] w-full object-cover rounded-md border border-line',
    absoluteImage,
    esc,
  })}
  <h1 class="heading-display mt-6">${esc(unique?.title || `دليل ${service.nameAr} في ${city.nameAr}`)}</h1>
  ${renderPageCopy(unique?.body || unique?.introAr || '', 'body-lead mt-4')}
  ${points ? `<h2 class="heading-section mt-8">ما يهم في ${esc(city.nameAr)} قبل التنفيذ</h2><ul class="mt-4 list-disc space-y-2 pe-5">${points}</ul>` : ''}
  ${serviceExtra}
  ${cityExtra}
  <p class="mt-8 text-base leading-relaxed">لنطاقات الأسعار التقديرية راجع <a href="/services/${esc(service.slug)}">دليل ${esc(service.nameAr)} الكامل</a> — الأرقام هناك تقديرية وتختلف حسب المدينة والنطاق.</p>
  ${
    relatedHtml
      ? `<section class="mt-8"><h2 class="heading-section">مهن تانية في ${esc(city.nameAr)}</h2><ul class="mt-4 space-y-2">${relatedHtml}</ul></section>`
      : ''
  }
  <p class="mt-4"><a href="/services/${esc(service.slug)}">دليل ${esc(service.nameAr)} الكامل</a> · <a href="/locations/${esc(city.slug)}">خدمات في ${esc(city.nameAr)}</a> · <a href="/blog">المدونة</a></p>
</div>`,
    { path: `/sa/${city.slug}/${service.slug}` },
  )
}

export function itemListJsonLd(name, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: absoluteUrl(it.path),
    })),
  }
}

export function serviceFaqJsonLd(service) {
  const faq = Array.isArray(service.faqAr) ? service.faqAr : []
  if (!faq.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ساعدني',
    url: SITE,
    logo: `${SITE}/logo.png`,
    sameAs: [
      'https://www.instagram.com/saedniksa/',
      'https://www.youtube.com/@saedni',
    ],
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ساعدني',
    alternateName: 'Saedni',
    url: SITE,
    inLanguage: 'ar-SA',
  }
}

export function articleJsonLd(article) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.titleAr,
    description: article.metaDescriptionAr || article.excerptAr || article.titleAr,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    image: article.image ? [absoluteImage(article.image)] : undefined,
    author: { '@type': 'Organization', name: 'ساعدني' },
    publisher: {
      '@type': 'Organization',
      name: 'ساعدني',
      url: SITE,
      logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` },
    },
    mainEntityOfPage: absoluteUrl(`/blog/${article.slug}`),
    inLanguage: 'ar-SA',
  }
}
