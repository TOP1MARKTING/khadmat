/**
 * Build-time readers for CMS snapshots generated from the admin store.
 * These files are produced by scripts/sync-cms.mjs and are not source content.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

function readJson(file) {
  if (!existsSync(file)) {
    throw new Error(`CMS snapshot missing: ${file}. Run node scripts/sync-cms.mjs`)
  }
  return JSON.parse(readFileSync(file, 'utf8'))
}

export function loadGeneratedServices(root) {
  const payload = readJson(join(root, 'src/data/generated/services.json'))
  const services = Array.isArray(payload.services) ? payload.services : []
  if (!services.length) {
    throw new Error('CMS snapshot has no published professions')
  }
  return services.map((service) => {
    const bodyAr = String(service.bodyAr || '')
    const bodyText = bodyAr.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    return {
      slug: service.slug,
      categorySlug: service.categorySlug || '',
      nameAr: service.nameAr || service.slug,
      nameEn: service.nameEn || service.nameAr || service.slug,
      shortAr: service.shortAr || '',
      shortEn: service.shortEn || '',
      introAr: service.introAr || '',
      introEn: service.introEn || '',
      metaTitleAr: service.metaTitleAr || '',
      metaDescriptionAr: service.metaDescriptionAr || '',
      image: service.image || '',
      imageAltAr: service.imageAltAr || service.nameAr || service.slug,
      bodyAr,
      bodyEn: service.bodyEn || '',
      benefitsAr: Array.isArray(service.benefitsAr) ? service.benefitsAr : [],
      stepsAr: Array.isArray(service.stepsAr) ? service.stepsAr : [],
      typesAr: Array.isArray(service.typesAr) ? service.typesAr : [],
      faqAr: Array.isArray(service.faqAr) ? service.faqAr : [],
      popular: Boolean(service.popular),
      bodyLen: bodyText.length,
      updatedAt: service.updatedAt || service.seoUpdatedAt || '',
    }
  })
}

export function loadGeneratedArticles(root) {
  const payload = readJson(join(root, 'src/data/generated/articles.json'))
  return Array.isArray(payload.articles) ? payload.articles : []
}

export function loadGeneratedMedia(root) {
  const payload = readJson(join(root, 'src/data/generated/media.json'))
  return Array.isArray(payload.media) ? payload.media : []
}

export function loadGeneratedPages(root) {
  const payload = readJson(join(root, 'src/data/generated/pages.json'))
  return Array.isArray(payload.pages) ? payload.pages : []
}
