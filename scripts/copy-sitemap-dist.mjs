import { copyFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'public/sitemap.xml')
const dest = join(root, 'dist/sitemap.xml')
if (!existsSync(src) || !existsSync(join(root, 'dist'))) {
  console.error('copy-sitemap-dist: missing public/sitemap.xml or dist/')
  process.exit(1)
}
copyFileSync(src, dest)
copyFileSync(join(root, 'public/sitemap-static.json'), join(root, 'dist/sitemap-static.json'))
console.log('copy-sitemap-dist → dist/sitemap.xml')
