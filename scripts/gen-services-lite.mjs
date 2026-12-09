import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractServices } from './lib/seo-catalog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(join(root, 'src/data/services.ts'), 'utf8')
const services = extractServices(src)
const lite = services.map((s) => ({
  slug: s.slug,
  categorySlug: s.categorySlug,
  nameAr: s.nameAr,
  nameEn: s.nameEn,
  shortAr: s.shortAr,
  shortEn: s.shortEn,
  introAr: String(s.introAr || '').slice(0, 180),
  introEn: String(s.introEn || '').slice(0, 180),
  typesAr: (s.typesAr || []).slice(0, 3),
  typesEn: (s.typesEn || []).slice(0, 3),
  faqAr: [],
  faqEn: [],
  image: s.image,
  popular: Boolean(s.popular),
}))

const outTs = `/** Auto-generated slim service seeds for public shells (home/blog). Full bodies live in services.ts. */
import type { Service } from './services'

export const servicesLite = ${JSON.stringify(lite, null, 2)} as unknown as Service[]
`

writeFileSync(join(root, 'src/data/servicesLite.ts'), outTs, 'utf8')
console.log(
  JSON.stringify({
    count: lite.length,
    bytes: Buffer.byteLength(outTs),
  }),
)
