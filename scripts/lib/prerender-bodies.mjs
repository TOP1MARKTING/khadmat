/**
 * Build crawler-visible HTML bodies matching app section structure/classes.
 */
import { absoluteUrl, absoluteImage, SITE } from './seo-catalog.mjs'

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

export function serviceTitle(nameAr) {
  const base = `${nameAr} في السعودية: الأنواع قبل التنفيذ | ساعدني`
  return clamp(base, 60)
}

export function serviceDescription(service) {
  const raw =
    service.metaDescriptionAr ||
    service.shortAr ||
    `دليل ${service.nameAr}: الأنواع ونطاق الشغل وعلامات الجودة قبل الاتفاق في السعودية.`
  return clamp(raw, 155)
}

export function cityTitle(nameAr) {
  return clamp(`خدمات ${nameAr}: أدلة المهن والخدمات | ساعدني`, 60)
}

export function articleTitle(article) {
  const kw = article.metaTitleAr || article.titleAr
  return clamp(`${kw} | ساعدني`, 60)
}

export function jsonLdScript(data) {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`
}

export function homeBody({ services, cities, articles }) {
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
  const articleLinks = articles
    .slice(0, 6)
    .map(
      (a) =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleAr)}</a></li>`,
    )
    .join('')

  return `<div class="prerender-page" data-path="/">
  <section class="border-b border-line bg-surface">
    <div class="container-page section-pad">
      <p class="eyebrow">ساعدني</p>
      <h1 class="heading-display">تحتاج خدمة لمنزلك؟ ابدأ بفهمها قبل التنفيذ.</h1>
      <p class="body-lead mt-4">أدلة عربية تفهمك طبيعة الشغل ونطاقه وعلامات الجودة قبل ما تتفق مع أي حد في السعودية.</p>
      <p class="mt-4"><a class="text-brand" href="/services">استكشف كل المهن</a> · <a class="text-brand" href="/locations">صفحات المدن</a> · <a class="text-brand" href="/blog">المدونة</a></p>
    </div>
  </section>
  <section class="container-page section-pad">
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
  }
</div>`
}

export function servicesIndexBody(services) {
  const links = services
    .map(
      (s) =>
        `<li class="rounded-md border border-line p-3"><a href="/services/${esc(s.slug)}"><strong>${esc(s.nameAr)}</strong></a><p class="text-sm text-muted mt-1">${esc(clamp(s.shortAr, 120))}</p></li>`,
    )
    .join('')
  return `<div class="prerender-page container-page section-pad" data-path="/services">
  <h1 class="heading-display">أدلة المهن والخدمات في السعودية</h1>
  <p class="body-lead mt-4">تصفّح ${services.length} دليلًا في التشييد والصيانة والنظافة والنقل والخدمات الأخرى — لفهم نطاق الشغل قبل التنفيذ.</p>
  <ul class="mt-8 grid gap-3 sm:grid-cols-2">${links}</ul>
  <p class="mt-8"><a href="/locations">صفحات المدن</a> · <a href="/blog">المدونة</a></p>
</div>`
}

export function locationsIndexBody(cities) {
  const links = cities
    .map(
      (c) =>
        `<li><a href="/locations/${esc(c.slug)}">${esc(c.nameAr)}</a> <span class="text-muted text-sm">(${esc(c.regionAr || '')})</span></li>`,
    )
    .join('')
  return `<div class="prerender-page container-page section-pad" data-path="/locations">
  <h1 class="heading-display">صفحات المدن: مهن وخدمات في السعودية</h1>
  <p class="body-lead mt-4">صفحات لـ ${cities.length} مدينة تشرح سياق المهن محليًا مع روابط لأدلة المهن والمقالات.</p>
  <ul class="mt-8 grid gap-2 sm:grid-cols-3">${links}</ul>
  <p class="mt-8"><a href="/services">دليل المهن</a> · <a href="/blog">المدونة</a></p>
</div>`
}

export function serviceDetailBody(service, { cities, related, articles }) {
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
    .map(
      (c) =>
        `<li><a href="/locations/${esc(c.slug)}">${esc(c.nameAr)}</a> · <a href="/sa/${esc(c.regionSlug)}/${esc(c.slug)}/${esc(service.slug)}">${esc(service.nameAr)} في ${esc(c.nameAr)}</a></li>`,
    )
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

  const img = absoluteImage(service.image)
  const alt = esc(service.imageAltAr || `${service.nameAr} في السعودية`)

  return `<div class="prerender-page" data-path="/services/${esc(service.slug)}">
  <nav class="container-page pt-6 text-sm" aria-label="breadcrumb">
    <a href="/">الرئيسية</a> / <a href="/services">المهن</a> / <span>${esc(service.nameAr)}</span>
  </nav>
  <section class="container-page section-pad">
    <img src="${esc(img)}" alt="${alt}" width="1024" height="576" fetchpriority="high" decoding="async" class="aspect-[16/9] w-full object-cover rounded-md border border-line" />
    <h1 class="heading-display mt-6">${esc(service.nameAr)}</h1>
    <p class="body-lead mt-4">${esc(service.introAr || service.shortAr)}</p>
    <div class="prose-article mt-8 space-y-4 text-base leading-relaxed">${service.bodyAr || ''}</div>
  </section>
  ${benefits ? `<section class="container-page pb-10"><h2 class="heading-section">ما الذي يهمك عند تقييم العمل؟</h2><ul class="mt-4 grid gap-3 sm:grid-cols-2">${benefits}</ul></section>` : ''}
  ${steps ? `<section class="container-page pb-10"><h2 class="heading-section">مراحل الشغل باختصار</h2><ol class="mt-4 space-y-3">${steps}</ol></section>` : ''}
  ${types ? `<section class="container-page pb-10"><h2 class="heading-section">أنواع الأعمال ضمن هذه المهنة</h2><ul class="mt-4 grid grid-cols-2 gap-2">${types}</ul></section>` : ''}
  ${faqHtml ? `<section class="container-page pb-10"><h2 class="heading-section">أسئلة شائعة</h2><div class="mt-4 rounded-md border border-line divide-y divide-line">${faqHtml}</div></section>` : ''}
  ${relatedHtml ? `<section class="container-page pb-10"><h2 class="heading-section">مهن ذات صلة</h2><ul class="mt-4 space-y-2">${relatedHtml}</ul></section>` : ''}
  ${cityHtml ? `<section class="container-page pb-10"><h2 class="heading-section">صفحات مدن مرتبطة</h2><ul class="mt-4 space-y-2">${cityHtml}</ul></section>` : ''}
  ${articleHtml ? `<section class="container-page pb-12"><h2 class="heading-section">مقالات المهنة</h2><ul class="mt-4 space-y-2">${articleHtml}</ul></section>` : ''}
</div>`
}

export function cityBody(city, { services, articles }) {
  const top = (services || []).slice(0, 8)
  const serviceLinks = top
    .map(
      (s) =>
        `<li><a href="/services/${esc(s.slug)}">${esc(s.nameAr)}</a> · <a href="/sa/${esc(city.regionSlug)}/${esc(city.slug)}/${esc(s.slug)}">${esc(s.nameAr)} في ${esc(city.nameAr)}</a></li>`,
    )
    .join('')
  const articleLinks = (articles || [])
    .filter((a) => !a.citySlug || a.citySlug === city.slug)
    .slice(0, 4)
    .map(
      (a) =>
        `<li><a href="/blog/${esc(a.slug)}">${esc(a.titleAr)}</a></li>`,
    )
    .join('')

  return `<div class="prerender-page" data-path="/locations/${esc(city.slug)}">
  <nav class="container-page pt-6 text-sm" aria-label="breadcrumb">
    <a href="/">الرئيسية</a> / <a href="/locations">المدن</a> / <span>${esc(city.nameAr)}</span>
  </nav>
  <section class="container-page section-pad">
    <img src="${esc(absoluteImage(city.image))}" alt="${esc(`خدمات ومهن في ${city.nameAr}`)}" width="1200" height="800" fetchpriority="high" decoding="async" class="aspect-[16/9] w-full object-cover rounded-md border border-line" />
    <h1 class="heading-display mt-6">خدمات في ${esc(city.nameAr)}</h1>
    <p class="body-lead mt-4">${esc(city.descriptionAr)}</p>
  </section>
  <section class="container-page pb-10">
    <h2 class="heading-section">أدلة المهن الأهم في ${esc(city.nameAr)}</h2>
    <ul class="mt-4 space-y-2">${serviceLinks}</ul>
  </section>
  ${articleLinks ? `<section class="container-page pb-12"><h2 class="heading-section">مقالات ذات صلة</h2><ul class="mt-4 space-y-2">${articleLinks}</ul></section>` : ''}
  <p class="container-page pb-12"><a href="/services">كل المهن</a> · <a href="/blog">المدونة</a> · <a href="/locations">كل المدن</a></p>
</div>`
}

export function blogIndexBody(articles) {
  const links = articles
    .map(
      (a) =>
        `<li class="rounded-md border border-line p-4"><a href="/blog/${esc(a.slug)}"><strong>${esc(a.titleAr)}</strong></a><p class="text-sm text-muted mt-1">${esc(clamp(a.excerptAr, 140))}</p></li>`,
    )
    .join('')
  return `<div class="prerender-page container-page section-pad" data-path="/blog">
  <h1 class="heading-display">مدونة ساعدني: مقالات عن الشغل والتنفيذ</h1>
  <p class="body-lead mt-4">مقالات عملية عن التشطيب والمقاولات والصيانة والنظافة في السعودية، مع روابط لأدلة المهن وصفحات المدن.</p>
  <ul class="mt-8 grid gap-3 sm:grid-cols-2">${links || '<li>لا توجد مقالات منشورة حاليًا.</li>'}</ul>
  <p class="mt-8"><a href="/services">دليل المهن</a> · <a href="/locations">المدن</a></p>
</div>`
}

export function articleBody(article) {
  const body =
    article.contentHtmlAr ||
    (article.contentAr || []).map((p) => `<p>${esc(p)}</p>`).join('')
  return `<div class="prerender-page container-page section-pad max-w-3xl" data-path="/blog/${esc(article.slug)}">
  <nav class="text-sm" aria-label="breadcrumb"><a href="/">الرئيسية</a> / <a href="/blog">المدونة</a> / <span>${esc(article.titleAr)}</span></nav>
  <h1 class="heading-display mt-4">${esc(article.titleAr)}</h1>
  <p class="mt-3 text-sm text-muted">نُشر في ${esc(article.publishedAt || '')}</p>
  <p class="body-lead mt-4">${esc(article.excerptAr)}</p>
  ${article.image ? `<img src="${esc(absoluteImage(article.image))}" alt="${esc(article.imageAltAr || article.titleAr)}" width="1200" height="675" class="mt-8 aspect-[16/9] w-full object-cover rounded-md border border-line" decoding="async" />` : ''}
  <div class="prose-article mt-8 space-y-4 text-base leading-relaxed ssr-body">${body}</div>
  ${article.serviceSlug ? `<p class="mt-8"><a href="/services/${esc(article.serviceSlug)}">دليل المهنة المرتبط</a> · <a href="/blog">كل المقالات</a></p>` : `<p class="mt-8"><a href="/blog">كل المقالات</a></p>`}
</div>`
}

export function staticPageBody(path, title, paragraphs, links = []) {
  const ps = paragraphs.map((p) => `<p class="mt-4 text-base leading-relaxed text-muted">${esc(p)}</p>`).join('')
  const ls = links
    .map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`)
    .join('')
  return `<div class="prerender-page container-page section-pad" data-path="${esc(path)}">
  <h1 class="heading-display">${esc(title)}</h1>
  ${ps}
  ${ls ? `<ul class="mt-6 space-y-2">${ls}</ul>` : ''}
</div>`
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
    sameAs: ['https://www.instagram.com/saedniksa/'],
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
