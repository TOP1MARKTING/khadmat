/**
 * lastmod from git history of the content that backs each URL —
 * not from build time. Cached per process.
 */
import { execFileSync } from 'node:child_process'

const cache = new Map()

function runGit(args, cwd) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

/** YYYY-MM-DD from git log, or '' */
export function gitFileDay(root, filePath) {
  const key = `file:${filePath}`
  if (cache.has(key)) return cache.get(key)
  const day = runGit(['log', '-1', '--format=%cs', '--', filePath], root)
  const out = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : ''
  cache.set(key, out)
  return out
}

/**
 * Last commit that added/removed `needle` in file (pickaxe).
 * Use for per-slug blocks inside a shared data file.
 */
export function gitPickaxeDay(root, filePath, needle) {
  const key = `S:${filePath}:${needle}`
  if (cache.has(key)) return cache.get(key)
  const day = runGit(
    ['log', '-1', '--format=%cs', '-S', needle, '--', filePath],
    root,
  )
  const out = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : ''
  cache.set(key, out)
  return out
}

export function maxDay(...days) {
  const ok = days.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d || ''))
  if (!ok.length) return ''
  return ok.sort().at(-1)
}

export function isoDay(value, fallback = '') {
  if (!value) return fallback
  const d = new Date(value)
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10)
  return fallback
}
