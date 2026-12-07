/**
 * Rewrite data:image embeds in article objects to /images/blog/... files.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

function extFromMime(mime) {
  if (/png/i.test(mime)) return 'png'
  if (/webp/i.test(mime)) return 'webp'
  if (/gif/i.test(mime)) return 'gif'
  return 'jpg'
}

function safeSlug(slug) {
  return (
    String(slug || 'article')
      .replace(/[^\w\u0600-\u06FF-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'article'
  )
}

function saveDataUrl(root, dataUrl, outPathNoExt) {
  const m = String(dataUrl).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s)
  if (!m) return null
  const ext = extFromMime(m[1])
  const outPath = `${outPathNoExt}.${ext}`
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, Buffer.from(m[2], 'base64'))
  const rel = outPath.slice(join(root, 'public').length).replace(/\\/g, '/')
  return rel.startsWith('/') ? rel : `/${rel}`
}

export function extractArticleImages(root, articles) {
  let filesWritten = 0
  let articlesTouched = 0

  for (const article of articles) {
    const folder = join(
      root,
      'public',
      'images',
      'blog',
      safeSlug(article.slug || article.id),
    )
    let changed = false

    if (article.image && /^data:image\//i.test(article.image)) {
      const rel = saveDataUrl(root, article.image, join(folder, 'cover'))
      if (rel) {
        article.image = rel
        filesWritten += 1
        changed = true
      }
    }

    if (article.companyLogo && /^data:image\//i.test(article.companyLogo)) {
      const rel = saveDataUrl(root, article.companyLogo, join(folder, 'logo'))
      if (rel) {
        article.companyLogo = rel
        filesWritten += 1
        changed = true
      }
    }

    for (const key of ['contentHtmlAr', 'contentHtmlEn']) {
      if (!article[key] || !/data:image\//i.test(article[key])) continue
      let i = 0
      const prefix = key === 'contentHtmlEn' ? 'inline-en' : 'inline'
      article[key] = article[key].replace(
        /src=(["'])(data:image\/[a-zA-Z0-9.+-]+;base64,[^"']+)\1/gi,
        (_full, quote, dataUrl) => {
          i += 1
          const rel = saveDataUrl(root, dataUrl, join(folder, `${prefix}-${i}`))
          if (!rel) return `src=${quote}${dataUrl}${quote}`
          filesWritten += 1
          changed = true
          return `src=${quote}${rel}${quote} loading="lazy" decoding="async"`
        },
      )
    }

    if (changed) articlesTouched += 1
  }

  return { filesWritten, articlesTouched }
}
