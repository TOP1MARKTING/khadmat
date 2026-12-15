import pagesFile from '@/data/generated/pages.json'
import corePageDefaults from '@/data/corePageDefaults.json'
import { cities } from '@/data/cities'
import { saUniquePages } from '@/data/saUniqueContent'
import { getCity } from '@/data/cities'

export type PageKind = 'home' | 'about' | 'contact' | 'city' | 'sa'
export type PageStatus = 'published' | 'draft'

export type CmsPage = {
  id: string
  kind: PageKind
  path: string
  title: string
  titleEn: string
  metaTitle: string
  metaTitleEn: string
  metaDescription: string
  metaDescriptionEn: string
  body: string
  image: string
  status: PageStatus
  updatedAt: string
  citySlug?: string
  serviceSlug?: string
}

const SERVICE_NAMES: Record<string, { ar: string; en: string }> = {
  plumbing: { ar: 'السباكة', en: 'Plumbing' },
  painting: { ar: 'الدهانات', en: 'Painting' },
  'air-conditioning': { ar: 'التكييف', en: 'Air conditioning' },
  'home-cleaning': { ar: 'تنظيف المنازل', en: 'Home cleaning' },
  'furniture-moving': { ar: 'نقل العفش', en: 'Furniture moving' },
  'apartment-finishing': { ar: 'تشطيب الشقق', en: 'Apartment finishing' },
  'general-contracting': { ar: 'المقاولات العامة', en: 'General contracting' },
  'pest-control': { ar: 'مكافحة الحشرات', en: 'Pest control' },
  'water-tank-cleaning': { ar: 'تنظيف خزانات المياه', en: 'Water tank cleaning' },
  'leak-detection': { ar: 'كشف التسرب', en: 'Leak detection' },
  renovation: { ar: 'الترميم', en: 'Renovation' },
  'office-cleaning': { ar: 'نظافة المكاتب', en: 'Office cleaning' },
  'post-construction-cleaning': { ar: 'نظافة ما بعد البناء', en: 'Post-construction cleaning' },
  'furniture-assembly': { ar: 'تجميع الأثاث', en: 'Furniture assembly' },
  'upholstery-cleaning': { ar: 'تنظيف المفروشات', en: 'Upholstery cleaning' },
  'appliance-repair': { ar: 'صيانة الأجهزة', en: 'Appliance repair' },
  'marble-porcelain': { ar: 'الرخام والبورسلان', en: 'Marble and porcelain' },
  'facility-management': { ar: 'إدارة المرافق', en: 'Facility management' },
}

type SnapshotFile = {
  pages?: CmsPage[]
}

function asPage(raw: Partial<CmsPage> | undefined, fallback: CmsPage): CmsPage {
  if (!raw) return fallback
  return {
    ...fallback,
    ...raw,
    id: fallback.id,
    kind: fallback.kind,
    path: fallback.path,
    title: String(raw.title || fallback.title),
    titleEn: String(raw.titleEn || fallback.titleEn),
    metaTitle: String(raw.metaTitle || fallback.metaTitle),
    metaTitleEn: String(raw.metaTitleEn || fallback.metaTitleEn),
    metaDescription: String(raw.metaDescription || fallback.metaDescription),
    metaDescriptionEn: String(raw.metaDescriptionEn || fallback.metaDescriptionEn),
    body: String(raw.body || fallback.body),
    image: String(raw.image || fallback.image),
    status: raw.status === 'draft' ? 'draft' : 'published',
    updatedAt: String(raw.updatedAt || fallback.updatedAt),
    citySlug: raw.citySlug || fallback.citySlug,
    serviceSlug: raw.serviceSlug || fallback.serviceSlug,
  }
}

function corePage(id: 'home' | 'about' | 'contact'): CmsPage {
  return corePageDefaults[id] as CmsPage
}

export function cityPageId(citySlug: string) {
  return `city-${citySlug}`
}

export function saPageId(citySlug: string, serviceSlug: string) {
  return `sa-${citySlug}-${serviceSlug}`
}

export function defaultPages(): CmsPage[] {
  const core = [corePage('home'), corePage('about'), corePage('contact')]
  const cityPages = cities.map((city) => {
    const title = `خدمات ${city.nameAr}`
    return {
      id: cityPageId(city.slug),
      kind: 'city' as const,
      path: `/locations/${city.slug}`,
      title,
      titleEn: `Services in ${city.nameEn}`,
      metaTitle: `خدمات ${city.nameAr}: أدلة المهن والخدمات | ساعدني`.slice(0, 60),
      metaTitleEn: `Services in ${city.nameEn}: local trade guides | Saedni`,
      metaDescription: city.descriptionAr.replace(/\s+/g, ' ').trim().slice(0, 155),
      metaDescriptionEn: city.descriptionEn.replace(/\s+/g, ' ').trim().slice(0, 155),
      body: city.bodyAr || city.descriptionAr,
      image: city.image,
      status: 'published' as const,
      updatedAt: city.updatedAt || '2026-12-07',
      citySlug: city.slug,
    }
  })
  const saPages = saUniquePages
    .filter((page) => page.introAr.trim().length >= 120)
    .map((page) => {
      const city = getCity(page.citySlug)
      const service = SERVICE_NAMES[page.serviceSlug] || {
        ar: page.serviceSlug,
        en: page.serviceSlug,
      }
      const cityName = city?.nameAr || page.citySlug
      const title = `دليل ${service.ar} في ${cityName}`
      return {
        id: saPageId(page.citySlug, page.serviceSlug),
        kind: 'sa' as const,
        path: `/sa/${page.citySlug}/${page.serviceSlug}`,
        title,
        titleEn: `${service.en} guide in ${city?.nameEn || page.citySlug}`,
        metaTitle: `${title} | ساعدني`.slice(0, 60),
        metaTitleEn: `${service.en} guide in ${city?.nameEn || page.citySlug} | Saedni`,
        metaDescription: page.introAr.replace(/\s+/g, ' ').trim().slice(0, 155),
        metaDescriptionEn: page.introEn.replace(/\s+/g, ' ').trim().slice(0, 155),
        body: page.introAr,
        image: city?.image || '/images/hero/hero-11-contracting-desktop.jpg',
        status: 'published' as const,
        updatedAt: page.updatedAt || '2026-12-08',
        citySlug: page.citySlug,
        serviceSlug: page.serviceSlug,
      }
    })
  return [...core, ...cityPages, ...saPages]
}

function snapshotPages(): CmsPage[] {
  const payload = pagesFile as SnapshotFile
  return Array.isArray(payload.pages) ? payload.pages : []
}

export function publicPages(): CmsPage[] {
  const defaults = defaultPages()
  const snap = new Map(snapshotPages().map((page) => [page.id, page]))
  return defaults.map((page) => {
    const remote = snap.get(page.id)
    if (!remote || remote.status === 'draft') return page
    return asPage(remote, page)
  })
}

export function getSitePage(id: string): CmsPage | undefined {
  return publicPages().find((page) => page.id === id)
}

export function getCityPage(citySlug: string): CmsPage | undefined {
  return getSitePage(cityPageId(citySlug))
}

export function getSaPage(citySlug: string, serviceSlug: string): CmsPage | undefined {
  return getSitePage(saPageId(citySlug, serviceSlug))
}

export function pageKindLabel(kind: PageKind) {
  if (kind === 'home') return 'الرئيسية'
  if (kind === 'about') return 'عن ساعدني'
  if (kind === 'contact') return 'تواصل'
  if (kind === 'city') return 'مدينة'
  return 'مدينة × مهنة'
}
