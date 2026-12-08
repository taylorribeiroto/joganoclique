// Importa jogos do feed oficial GameMonetize para um arquivo de staging.
// Uso: node scripts/import-gamemonetize.mjs --amount=500 --category=All --out=src/data/staging.json
// Parâmetros CONFIRMADOS no feed (2026-12-08): format=json (obrigatório),
// category=<Categoria|All>, type=html5, amount=N (retorna N+1 itens).
// 'page'/'num' foram testados e NÃO paginam neste feed; para escalar,
// importe por categoria e deduplique por id (ver README).
import { writeFileSync } from 'node:fs'
const args = Object.fromEntries(process.argv.slice(2).map(a=>a.replace(/^--/,'').split('=')))
const amount = Number(args.amount||500), category = args.category||'All', out = args.out||'src/data/staging.json'
const cats = category==='All'
  ? ['Racing','Soccer','Sports','Action','Adventure','Shooting','Puzzles','Arcade','3D','Multiplayer','2 Player']
  : [category]
const per = Math.ceil(amount/cats.length), pool = new Map()
for (const c of cats){
  const url = `https://rss.gamemonetize.com/rssfeed.php?format=json&category=${encodeURIComponent(c)}&type=html5&amount=${per}`
  const res = await fetch(url); if(!res.ok) throw new Error(`${c}: HTTP ${res.status}`)
  for (const g of await res.json()) if(!pool.has(g.id)) pool.set(g.id,g)
  console.log(c, 'pool:', pool.size)
}
const games=[...pool.values()].slice(0,amount)
writeFileSync(out, JSON.stringify(games,null,2))
console.log(`Staging: ${games.length} jogos reais -> ${out}. Revise/traduza/valide antes de promover ao catálogo.`)
