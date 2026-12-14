import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const HASH_RE = /^[a-f0-9]{16}$/

export function imageBuildHash() {
  const file = join(root, 'src/lib/generated/image-hash.json')
  if (!existsSync(file)) return ''
  try {
    const hash = String(JSON.parse(readFileSync(file, 'utf8')).hash || '')
    return HASH_RE.test(hash) ? hash : ''
  } catch {
    return ''
  }
}

export function canonicalImagePath(src) {
  const path = String(src || '').split('?')[0]
  return path.replace(/^\/images\/[a-f0-9]{16}\//, '/images/')
}

export function versionImageUrl(src) {
  const raw = String(src || '')
  if (!raw || /^https?:\/\//i.test(raw) || raw.startsWith('data:')) return raw
  const path = canonicalImagePath(raw)
  const hash = imageBuildHash()
  if (!hash || !path.startsWith('/images/')) return path
  return path.replace(/^\/images\//, `/images/${hash}/`)
}
