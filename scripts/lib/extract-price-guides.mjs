/**
 * Extract servicePriceGuides from TypeScript source for prerender HTML.
 */
export function extractPriceGuides(src) {
  const out = {}
  const re =
    /(?:'([a-z0-9-]+)'|([a-z0-9-]+))\s*:\s*\{([\s\S]*?)\n\s*\},?\n(?=\s*(?:'|[a-z]|}|export))/g
  let match
  while ((match = re.exec(src))) {
    const slug = match[1] || match[2]
    const block = match[3] || ''
    if (!slug || !block.includes('titleAr')) continue
    const titleAr = field(block, 'titleAr')
    const noteAr = field(block, 'noteAr')
    const rows = []
    const rowRe =
      /\{\s*labelAr:\s*'((?:\\'|[^'])*)'\s*,\s*labelEn:\s*'((?:\\'|[^'])*)'\s*,\s*rangeAr:\s*'((?:\\'|[^'])*)'\s*,\s*rangeEn:\s*'((?:\\'|[^'])*)'\s*,?\s*\}/g
    let row
    while ((row = rowRe.exec(block))) {
      rows.push({
        labelAr: row[1].replace(/\\'/g, "'"),
        rangeAr: row[3].replace(/\\'/g, "'"),
      })
    }
    if (titleAr && rows.length) {
      out[slug] = { titleAr, noteAr, rows }
    }
  }
  return out
}

function field(block, key) {
  const m =
    block.match(new RegExp(`${key}:\\s*'((?:\\\\'|[^'])*)'`)) ||
    block.match(new RegExp(`${key}:\\s*"((?:\\\\"|[^"])*)"`))
  return m?.[1]?.replace(/\\'/g, "'") || ''
}
