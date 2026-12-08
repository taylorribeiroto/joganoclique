// Auditoria SEO do dist/: títulos/descrições únicos, canonical no domínio
// oficial, links internos sem quebra, sitemap coerente.
// Uso: npm run build && node scripts/audit-seo.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const SITE = process.env.VITE_SITE_URL || 'https://joganoclique.top'
const htmlFiles = []
;(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name === 'index.html') htmlFiles.push(p)
  }
})('dist')
const titles = new Map(), descs = new Map()
let broken = 0, checkedLinks = 0, badCanonical = 0, indexable = 0
const brokenExamples = []
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  const noindex = html.includes('name="robots" content="noindex')
  if (noindex) continue
  indexable++
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] || ''
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || ''
  titles.set(title, (titles.get(title) || 0) + 1)
  descs.set(desc, (descs.get(desc) || 0) + 1)
  const canon = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || ''
  if (!canon.startsWith(SITE + '/') && canon !== SITE + '/') badCanonical++
  for (const m of html.matchAll(/href="(\/[^"#]*)"/g)) {
    const href = m[1]
    if (href.startsWith('/assets/') || href === '/manifest.webmanifest' || href === '/favicon.svg' || href.startsWith('/icon-')) continue
    checkedLinks++
    const target = href.endsWith('/') ? join('dist', href, 'index.html') : join('dist', href)
    if (!existsSync(target) && !existsSync(join('dist', href, 'index.html'))) {
      broken++; if (brokenExamples.length < 10) brokenExamples.push(`${file} -> ${href}`)
    }
  }
}
const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
const dupTitles = [...titles.entries()].filter(([, n]) => n > 1)
const dupDescs = [...descs.entries()].filter(([, n]) => n > 1)
console.log(JSON.stringify({
  htmlFiles: htmlFiles.length, indexable,
  uniqueTitles: titles.size, duplicateTitles: dupTitles.length,
  uniqueDescriptions: descs.size, duplicateDescriptions: dupDescs.length,
  badCanonical, checkedInternalLinks: checkedLinks, brokenInternalLinks: broken,
  brokenExamples, sitemapLocs: locs.length, sitemapUnique: new Set(locs).size,
  sitemapAllOfficialDomain: locs.every(u => u.startsWith(SITE + '/')),
}, null, 1))
if (broken || badCanonical || dupTitles.length) process.exit(1)
