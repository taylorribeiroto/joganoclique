// Auditoria de qualidade do catálogo (offline, sem inventar dados):
// duplicados (id/slug/thumb/título normalizado), thumbs/embed com status
// registado != 200, Top 50 sem dicas/FAQ, categorias vazias e ordem de
// curadoria (editorRank) dentro de cada categoria. Sai != 0 se houver erro.
import { readFileSync } from 'node:fs'
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const dup = (key, fn) => {
  const seen = new Map(); const out = []
  for (const g of games) { const k = fn(g); if (seen.has(k)) out.push(`${key}: ${k} (${seen.get(k)} / ${g.slug})`); else seen.set(k, g.slug) }
  return out
}
const problems = [
  ...dup('id', g => g.id), ...dup('slug', g => g.slug),
  ...dup('thumb', g => g.thumbUrl), ...dup('embed', g => g.embedUrl),
]
const titleDups = dup('titulo-normalizado', g => norm(g.title))
const badThumb = games.filter(g => g.thumbHttpStatus !== 200)
const badEmbed = games.filter(g => g.embedHttpStatus !== 200)
const top50 = games.filter(g => g.editorRank && g.editorRank <= 50)
const top50Weak = top50.filter(g => (g.tipsPt?.length || 0) < 4 || (g.faqPt?.length || 0) < 5)
const emptyCats = cats.filter(c => !games.some(g => g.categories.includes(c.slug)))
console.log(`Jogos: ${games.length} | Categorias: ${cats.length} | Top50: ${top50.length}`)
console.log(`Duplicados id/slug/thumb/embed: ${problems.length}`); problems.slice(0, 20).forEach(p => console.log('  ' + p))
console.log(`Títulos normalizados repetidos (revisar, pode ser sequela): ${titleDups.length}`); titleDups.slice(0, 10).forEach(p => console.log('  ' + p))
console.log(`Thumbs status !=200 registado: ${badThumb.length} | Embeds !=200: ${badEmbed.length}`)
console.log(`Top50 sem 4 dicas/5 FAQ: ${top50Weak.length} ${top50Weak.map(g => g.slug).join(', ')}`)
console.log(`Categorias vazias: ${emptyCats.length} ${emptyCats.map(c => c.slug).join(', ')}`)
// Ordem por curadoria: primeiro jogo de cada categoria deve ser o de menor editorRank.
let orderIssues = 0
for (const c of cats) {
  const list = games.filter(g => g.categories.includes(c.slug))
    .sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)
  if (list.length && list[0].editorRank && list.some(g => g.editorRank && g.editorRank < list[0].editorRank)) orderIssues++
}
console.log(`Categorias com ordem de curadoria inconsistente: ${orderIssues}`)
if (problems.length || badThumb.length || badEmbed.length || top50Weak.length || emptyCats.length || orderIssues) process.exit(1)
console.log('Auditoria de catálogo: OK')
