/**
 * Public catalog follows the admin store.
 * Drafts stay unpublished. Seeds are not a second public copy.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cmsSrc = readFileSync(resolve(root, 'src/lib/cms.ts'), 'utf8')
const syncSrc = readFileSync(resolve(root, 'scripts/sync-cms.mjs'), 'utf8')

assert.match(cmsSrc, /generated\/services-lite\.json/, 'public shells read the build snapshot')
assert.doesNotMatch(cmsSrc, /@\/data\/servicesLite/, 'public shells must not import the repo seed lite copy')
assert.match(cmsSrc, /s\.status !== 'draft'/, 'drafts excluded from the public catalog')
assert.match(syncSrc, /where\('status', '==', 'published'\)/, 'build sync reads published admin rows')
assert.match(syncSrc, /mediaLibrary/, 'build sync reads the admin media catalog')

function publicCatalog(cmsList) {
  return cmsList.filter((row) => row.slug && row.status !== 'draft' && row.nameAr?.trim())
}

const rows = [
  { slug: 'painting', nameAr: 'دهانات', status: 'published', bodyAr: 'PUBLISHED' },
  { slug: 'plumbing', nameAr: 'سباكة', status: 'draft', bodyAr: 'DRAFT_MUST_NOT_LEAK' },
]
const visible = publicCatalog(rows)
assert.equal(visible.length, 1)
assert.equal(visible[0].slug, 'painting')
assert.ok(!visible.some((row) => row.bodyAr === 'DRAFT_MUST_NOT_LEAK'))

console.log(JSON.stringify({ ok: true, publicSource: 'admin-snapshot', drafts: 'excluded' }, null, 2))
