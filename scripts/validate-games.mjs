// Valida HTTP de embed + thumbnail de cada jogo do catálogo (concorrente).
// Uso: node scripts/validate-games.mjs [--sample=200] [--max-failures=0]
// Sai com código 1 se as falhas passarem de --max-failures (padrão: 2% do
// total verificado), para o workflow semanal sinalizar jogos quebrados.
import { readFileSync, writeFileSync } from 'node:fs'
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')))
const all = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const sample = Number(args.sample || 0)
const games = sample > 0 && sample < all.length
  ? [...all].sort(() => Math.random() - 0.5).slice(0, sample)
  : all
async function check(url) {
  try {
    let r = await fetch(url, { method: 'HEAD', headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow', signal: AbortSignal.timeout(10000) })
    if (r.status !== 200) {
      const ctrl = new AbortController()
      r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow', signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(10000)]) })
      const status = r.status; ctrl.abort(); return status
    }
    return r.status
  } catch { return 0 }
}
const rows = new Array(games.length); let idx = 0
async function worker() {
  while (idx < games.length) {
    const i = idx++; const g = games[i]
    const [embed, thumb] = [await check(g.embedUrl), await check(g.thumbUrl)]
    const ok = s => s === 200 || s === 206
    rows[i] = { id: g.id, title: g.title, slug: g.slug, embedUrl: g.embedUrl, embedHttpStatus: embed, thumbHttpStatus: thumb, ok: ok(embed) && ok(thumb) }
    if (i % 250 === 0) console.log('validando', i, '/', games.length)
  }
}
await Promise.all(Array.from({ length: 32 }, worker))
const failed = rows.filter(r => !r.ok)
writeFileSync('VALIDATION.json', JSON.stringify({
  validatedAt: new Date().toISOString(), total: rows.length,
  ok: rows.length - failed.length, sampled: games.length < all.length, games: rows,
}, null, 1))
console.log(`${rows.length - failed.length}/${rows.length} OK -> VALIDATION.json`)
for (const f of failed.slice(0, 30)) console.log('FALHOU:', f.title, f.embedHttpStatus, f.thumbHttpStatus)
const maxFailures = args['max-failures'] !== undefined ? Number(args['max-failures']) : Math.floor(rows.length * 0.02)
if (failed.length > maxFailures) {
  console.error(`Falhas (${failed.length}) acima do limite (${maxFailures}).`)
  process.exit(1)
}
