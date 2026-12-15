import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { extractCities, extractSaUnique } from './seo-catalog.mjs'

const SERVICE_NAMES = {
  plumbing: 'السباكة',
  painting: 'الدهانات',
  'air-conditioning': 'التكييف',
  'home-cleaning': 'تنظيف المنازل',
  'furniture-moving': 'نقل العفش',
  'apartment-finishing': 'تشطيب الشقق',
  'general-contracting': 'المقاولات العامة',
  'pest-control': 'مكافحة الحشرات',
  'water-tank-cleaning': 'تنظيف خزانات المياه',
  'leak-detection': 'كشف التسرب',
  renovation: 'الترميم',
  'office-cleaning': 'نظافة المكاتب',
  'post-construction-cleaning': 'نظافة ما بعد البناء',
  'furniture-assembly': 'تجميع الأثاث',
  'upholstery-cleaning': 'تنظيف المفروشات',
  'appliance-repair': 'صيانة الأجهزة',
  'marble-porcelain': 'الرخام والبورسلان',
  'facility-management': 'إدارة المرافق',
}

export function cityPageId(citySlug) {
  return `city-${citySlug}`
}

export function saPageId(citySlug, serviceSlug) {
  return `sa-${citySlug}-${serviceSlug}`
}

export function buildDefaultPages(root, services = []) {
  const core = JSON.parse(readFileSync(join(root, 'src/data/corePageDefaults.json'), 'utf8'))
  const cities = extractCities(readFileSync(join(root, 'src/data/cities.ts'), 'utf8'))
  const saUnique = extractSaUnique(readFileSync(join(root, 'src/data/saUniqueContent.ts'), 'utf8'))
  const serviceBySlug = new Map(services.map((service) => [service.slug, service]))
  const cityBySlug = new Map(cities.map((city) => [city.slug, city]))

  const pages = [core.home, core.about, core.contact]
  for (const city of cities) {
    pages.push({
      id: cityPageId(city.slug),
      kind: 'city',
      path: `/locations/${city.slug}`,
      title: `خدمات ${city.nameAr}`,
      titleEn: `Services in ${city.nameEn}`,
      metaTitle: `خدمات ${city.nameAr}: أدلة المهن والخدمات | ساعدني`.slice(0, 60),
      metaTitleEn: `Services in ${city.nameEn}: local trade guides | Saedni`,
      metaDescription: String(city.descriptionAr || '').replace(/\s+/g, ' ').trim().slice(0, 155),
      metaDescriptionEn: String(city.descriptionEn || '').replace(/\s+/g, ' ').trim().slice(0, 155),
      body: city.bodyAr || city.descriptionAr || '',
      image: city.image || '',
      status: 'published',
      updatedAt: city.updatedAt || '2026-12-07',
      citySlug: city.slug,
    })
  }
  for (const page of saUnique) {
    const city = cityBySlug.get(page.citySlug)
    const service = serviceBySlug.get(page.serviceSlug)
    const serviceName = service?.nameAr || SERVICE_NAMES[page.serviceSlug] || page.serviceSlug
    const cityName = city?.nameAr || page.citySlug
    const title = `دليل ${serviceName} في ${cityName}`
    pages.push({
      id: saPageId(page.citySlug, page.serviceSlug),
      kind: 'sa',
      path: `/sa/${page.citySlug}/${page.serviceSlug}`,
      title,
      titleEn: `${service?.nameEn || page.serviceSlug} guide in ${city?.nameEn || page.citySlug}`,
      metaTitle: `${title} | ساعدني`.slice(0, 60),
      metaTitleEn: `${service?.nameEn || page.serviceSlug} guide in ${city?.nameEn || page.citySlug} | Saedni`,
      metaDescription: String(page.introAr || '').replace(/\s+/g, ' ').trim().slice(0, 155),
      metaDescriptionEn: String(page.introEn || '').replace(/\s+/g, ' ').trim().slice(0, 155),
      body: page.introAr || '',
      image: service?.image || city?.image || '',
      status: 'published',
      updatedAt: page.updatedAt || '2026-12-08',
      citySlug: page.citySlug,
      serviceSlug: page.serviceSlug,
    })
  }
  return pages
}

export function mergePages(defaults, remote) {
  const byId = new Map(defaults.map((page) => [page.id, { ...page }]))
  for (const page of remote || []) {
    if (!page?.id) continue
    const base = byId.get(page.id) || page
    byId.set(page.id, {
      ...base,
      ...page,
      id: page.id,
      status: page.status === 'draft' ? 'draft' : 'published',
    })
  }
  return [...byId.values()]
}
