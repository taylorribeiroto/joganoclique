// Expande o catálogo para N jogos reais do feed oficial GameMonetize.
// Mantém os jogos atuais primeiro, mapeia categorias PT por regras,
// gera textos PT-BR honestos (título/categoria/controles confirmados no feed)
// e valida embed+thumb de todos os selecionados, substituindo falhas.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const TARGET = Number(process.argv.find(a => a.startsWith('--target='))?.split('=')[1] || 500)
const FEED_CATS = ['Racing','Soccer','Sports','Action','Adventure','Shooting','Puzzles','Arcade','3D','Multiplayer','2 Player','Fighting','Girls','Boys','Cooking','Clicker','Hypercasual']
const existing = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const existingIds = new Set(existing.map(g => String(g.id)))
const existingThumbs = new Set(existing.map(g => g.thumbUrl))

async function fetchCat(cat, amount) {
  const url = `https://rss.gamemonetize.com/rssfeed.php?format=json&category=${encodeURIComponent(cat)}&type=html5&amount=${amount}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`${cat}: HTTP ${res.status}`)
  return res.json()
}

const CACHE = '/tmp/gamemonetize-pool.json'
const pool = new Map()
if (existsSync(CACHE)) {
  for (const g of JSON.parse(readFileSync(CACHE, 'utf8'))) pool.set(String(g.id), g)
  console.log('pool do cache:', pool.size)
} else {
  for (const cat of FEED_CATS) {
    const games = await fetchCat(cat, 220)
    for (const g of games) if (!pool.has(String(g.id))) pool.set(String(g.id), g)
    console.log(cat, games.length, 'pool:', pool.size)
  }
  for (const g of await fetchCat('All', 900)) if (!pool.has(String(g.id))) pool.set(String(g.id), g)
  writeFileSync(CACHE, JSON.stringify([...pool.values()]))
  console.log('pool total:', pool.size)
}

// ---------- mapeamento de categorias PT ----------
const has = (text, words) => words.some(w => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`, 'i').test(text))
function mapCategories(g) {
  const title = (g.title || '').toLowerCase()
  const tags = (g.tags || '').toLowerCase()
  const text = `${title} ${tags}` // título+tags: descrição gera falsos positivos
  const src = g.category
  const cats = new Set()
  const add = (...c) => c.forEach(x => cats.add(x))

  if (has(text, ['memory','memorize','matching pairs','match pairs','pairs','concentration','brain train','remember'])) add('memoria','raciocinio')
  if (has(text, ['solitaire','poker','blackjack','card game','cards','uno','rummy','hearts','spades','bridge card','mahjong'])) add('cartas','raciocinio')
  if (has(text, ['chess','checkers','draughts','tower defense','strategy','strategic','tactics','tactical','commander','empire','kingdom defense','war strategy','battle simulator','army commander'])) add('estrategia')
  if (has(text, ['build','builder','building','construct','construction','bridge builder','city builder','craft','crafting','sandbox','create your','design your','house builder','tower builder','block builder'])) add('construcao')
  if (has(text, ['simulator','simulation','sim ','driving school','parking simulator','flight sim','farm simulator','truck simulator','bus simulator','train simulator','job simulator','life simulator'])) add('simuladores')
  if (has(text, ['kids','kid','children','child','baby','toddler','preschool','kindergarten','coloring','colouring','drawing for kids','educational','abc learning','princess dress','dress up','makeup','salon','cooking for kids','puppy','kitten','pony','unicorn'])) add('infantis')
  if (has(text, ['classic','retro','old school','vintage','arcade classic','snake','tetris','pac','pong','breakout','pinball','minesweeper','solitaire classic'])) add('classicos')
  if (has(text, ['motorcycle','motocross','motorbike','moto','dirt bike','superbike','bike racing','biker','quad bike','atv','scooter','bicycle','cycling','bmx'])) add('motos','corrida')
  if (has(text, ['soccer','football','penalty','goalkeeper','striker','futsal','world cup','champions league','free kick','goal kick'])) add('futebol','esportes')
  if (has(text, ['car','cars','racing car','driving','driver','truck','bus','taxi','parking','drift','drifting','stunt car','monster truck','formula','grand prix','rally','nascar','highway','vehicle'])) add('carros')
  if (src === 'Racing' || has(text, ['race','racing','racer','speed','lap','track racing','kart','go kart','championship racing'])) add('corrida')
  if (src === 'Soccer') add('futebol','esportes')
  if (src === 'Sports' || has(text, ['basketball','tennis','golf','baseball','volleyball','boxing','wrestling','skateboard','snowboard','ski','surf','fishing','hunting sport','table tennis','ping pong','badminton','bowling','pool billiard','billiards','snooker','archery','darts','olympic','athletics','gym','fitness','cricket','rugby','hockey','handball'])) add('esportes')
  if (src === 'Shooting' || has(text, ['shoot','shooter','shooting','gun','sniper','fps','first person','rifle','pistol','weapon','aim','target shooting','war shooter','zombie shooter','tank battle'])) add('tiro','acao')
  if (src === 'Action' || src === 'Fighting' || has(text, ['fight','fighting','fighter','battle','combat','warrior','ninja','samurai','zombie','monster','survival','shoot em','beat em','boxing fight','karate','kung fu','stickman fight','superhero','robot battle','tank battle','army','soldier','run and gun','platformer action'])) add('acao')
  if (src === 'Adventure' || has(text, ['adventure','quest','rpg','role playing','explore','exploration','journey','treasure','dungeon','magic','wizard','dragon','knight','pirate','island adventure','story','mystery','escape room','hidden object','point and click'])) add('aventura')
  if (src === 'Puzzles' || has(text, ['puzzle','match 3','match-3','jigsaw','block puzzle','slide puzzle','logic puzzle','brain puzzle','sort','sorting','connect','merge','bubble shooter','candy match','tile','tiles','word puzzle','crossword','sudoku','nonogram','hexa','tetris block'])) add('quebra-cabeca','raciocinio')
  if (has(text, ['logic','brain','thinking','math','mathematics','quiz','trivia','word game','number game','counting game','memory brain','iq','riddle','find the difference','spot the difference','hidden objects'])) add('raciocinio')
  if (src === '3D' || has(text, ['3d']) || (g.tags || '').includes('3D')) add('jogos-3d')
  if (src === '2 Player' || has(text, ['2 player','two player','2 players','two players','versus','vs mode','local multiplayer','hot seat','split screen'])) add('dois-jogadores')
  if (src === 'Multiplayer' || has(text, ['multiplayer','online multiplayer','io game','\\.io','battle royale','online players','pvp'])) add('multiplayer')
  if (src === 'Cooking' || src === 'Girls') add('infantis')
  if (src === 'Arcade' || src === 'Hypercasual' || src === 'Clicker') add('classicos')
  if (cats.size === 0) {
    const fallback = { Racing:'corrida', Soccer:'futebol', Sports:'esportes', Action:'acao', Adventure:'aventura', Shooting:'tiro', Puzzles:'quebra-cabeca', Arcade:'classicos', '3D':'jogos-3d', Multiplayer:'multiplayer', '2 Player':'dois-jogadores', Fighting:'acao', Girls:'infantis', Boys:'acao', Cooking:'infantis', Clicker:'classicos', Hypercasual:'classicos' }
    add(fallback[src] || 'aventura')
  }
  // ordem estável pela lista oficial de categorias do site
  const ORDER = ['carros','motos','corrida','futebol','esportes','acao','aventura','tiro','estrategia','cartas','memoria','quebra-cabeca','raciocinio','construcao','simuladores','jogos-3d','infantis','dois-jogadores','multiplayer','classicos']
  return ORDER.filter(c => cats.has(c)).slice(0, 5)
}

// ---------- textos PT-BR honestos ----------
const CAT_PT = { carros:'jogo de carros', motos:'jogo de motos', corrida:'jogo de corrida', futebol:'jogo de futebol', esportes:'jogo de esportes', acao:'jogo de ação', aventura:'jogo de aventura', tiro:'jogo de tiro', estrategia:'jogo de estratégia', cartas:'jogo de cartas', memoria:'jogo de memória', 'quebra-cabeca':'jogo de quebra-cabeça', raciocinio:'jogo de raciocínio', construcao:'jogo de construção', simuladores:'jogo simulador', 'jogos-3d':'jogo 3D', infantis:'jogo infantil', 'dois-jogadores':'jogo para dois jogadores', multiplayer:'jogo multiplayer', classicos:'jogo clássico' }
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
function descriptionPt(g, cats) {
  const kind = CAT_PT[cats[0]] || 'jogo online'
  const extra = cats[1] ? `, com elementos de ${CAT_PT[cats[1]].replace('jogo de ','').replace('jogo ','')}` : ''
  const templates = [
    `${g.title} é um ${kind}${extra} para jogar online grátis, sem baixar nada. Abra no celular, tablet ou computador, clique em jogar e divirta-se direto no navegador.`,
    `Jogue ${g.title} grátis no navegador: um ${kind}${extra} sem download e sem cadastro. Funciona no celular e no computador, é só clicar e começar.`,
    `${g.title} é um ${kind}${extra} gratuito para jogar agora, sem instalar. Ideal para partidas rápidas no celular, tablet ou computador.`,
    `Entre em ${g.title}, um ${kind}${extra} online e grátis. Sem baixar, sem cadastro: clique em “Jogar agora” e comece a partida no navegador.`,
  ]
  return templates[hash(g.id) % templates.length]
}
function instructionsPt(g) {
  const orig = (g.instructions || '').toLowerCase()
  const parts = []
  if (/wasd/.test(orig)) parts.push('teclas WASD')
  if (/arrow/.test(orig)) parts.push('setas do teclado')
  if (/space|spacebar/.test(orig)) parts.push('barra de espaço')
  if (/mouse/.test(orig)) parts.push('mouse')
  if (/click/.test(orig)) parts.push('cliques do mouse')
  if (/touch|tap|swipe|drag/.test(orig)) parts.push('toques e arrastar na tela')
  if (/keyboard|key/.test(orig) && !parts.length) parts.push('teclado')
  if (parts.length) return `Controles indicados pelo jogo: ${parts.join(', ')}. No celular ou tablet, use os controles na tela quando o jogo os mostrar. Siga também as instruções exibidas dentro do próprio jogo.`
  return 'Use o teclado, o mouse ou os toques na tela, conforme as instruções exibidas dentro do próprio jogo. No celular ou tablet, toque nos controles na tela para jogar.'
}

const slugify = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'jogo'

// ---------- candidatos + seleção gulosa por cobertura de categorias ----------
const candidates = [...pool.values()]
  .filter(g => !existingIds.has(String(g.id)) && !existingThumbs.has(g.thumb) && g.title && g.url && g.thumb)
  .map(g => ({ raw: g, cats: mapCategories(g) }))
const seenThumbs = new Set(existingThumbs)
const deduped = candidates.filter(c => !seenThumbs.has(c.raw.thumb) && seenThumbs.add(c.raw.thumb))
console.log('candidatos novos:', deduped.length)

const counts = {}
for (const g of existing) for (const c of g.categories) counts[c] = (counts[c] || 0) + 1
const need = TARGET - existing.length
const selected = []
const remaining = [...deduped]
while (selected.length < need + 160 && remaining.length) {
  let bestIdx = 0, bestScore = -1
  for (let i = 0; i < remaining.length; i++) {
    const score = remaining[i].cats.reduce((s, c) => s + 1 / (1 + (counts[c] || 0)), 0)
    if (score > bestScore) { bestScore = score; bestIdx = i }
  }
  const [pick] = remaining.splice(bestIdx, 1)
  selected.push(pick)
  for (const c of pick.cats) counts[c] = (counts[c] || 0) + 1
}
console.log('selecionados p/ validação:', selected.length)

// ---------- validação HTTP concorrente ----------
async function check(url) {
  try {
    let r = await fetch(url, { method: 'HEAD', headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' })
    if (r.status !== 200) {
      // embed recusa HEAD (403); GET leve: lê só os headers e aborta o corpo
      const ctrl = new AbortController()
      r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow', signal: ctrl.signal })
      const status = r.status
      ctrl.abort()
      return status
    }
    return r.status
  } catch { return 0 }
}
async function validateAll(items, concurrency = 24) {
  const results = new Array(items.length)
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      const it = items[idx]
      const [embed, thumb] = [await check(it.embedUrl), await check(it.thumbUrl)]
      const okStatus = s => s === 200 || s === 206 // 206 = GET com Range aceite (embed recusa HEAD com 403)
      results[idx] = { embed, thumb, ok: okStatus(embed) && okStatus(thumb) }
      if (idx % 100 === 0) console.log('validando', idx, '/', items.length)
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  return results
}

const today = new Date().toISOString().slice(0, 10)
// valida os existentes também
const existingCheck = existing.map(g => ({ embedUrl: g.embedUrl, thumbUrl: g.thumbUrl }))
const existingResults = await validateAll(existingCheck)
existing.forEach((g, i) => {
  g.embedHttpStatus = existingResults[i].embed
  g.thumbHttpStatus = existingResults[i].thumb
  g.validatedAt = today
  g.status = existingResults[i].ok ? 'approved' : g.status
})
console.log('existentes OK:', existingResults.filter(r => r.ok).length, '/', existing.length)

const candItems = selected.map(({ raw }) => ({ embedUrl: raw.url, thumbUrl: raw.thumb }))
const candResults = await validateAll(candItems)
const valid = selected.filter((_, i) => candResults[i].ok)
const failed = selected.length - valid.length
console.log('candidatos válidos:', valid.length, 'falharam:', failed)
if (valid.length < need) throw new Error(`Só ${valid.length} válidos, preciso de ${need}`)

const usedSlugs = new Set(existing.map(g => g.slug))
const newGames = valid.slice(0, need).map(({ raw, cats }, i) => {
  let slug = slugify(raw.title)
  if (usedSlugs.has(slug)) slug = `${slug}-${raw.id}`
  usedSlugs.add(slug)
  const res = candResults[selected.indexOf(valid[i])]
  return {
    id: String(raw.id), slug, title: raw.title.trim(),
    descriptionPt: descriptionPt(raw, cats),
    descriptionOriginal: (raw.description || '').trim(),
    instructionsPt: instructionsPt(raw),
    instructionsOriginal: (raw.instructions || '').trim(),
    source: 'gamemonetize', sourceCategory: raw.category,
    tags: (raw.tags || '').split(',').map(t => t.trim()).filter(Boolean),
    categories: cats, embedUrl: raw.url, thumbUrl: raw.thumb,
    width: Number(raw.width) || 960, height: Number(raw.height) || 540,
    status: 'approved', featured: false,
    feedOrder: existing.length + i + 1, validatedAt: today,
    embedHttpStatus: res.embed, thumbHttpStatus: res.thumb,
  }
})

const finalGames = [...existing, ...newGames]
writeFileSync('src/data/games.json', JSON.stringify(finalGames, null, 1) + '\n')
const dist = {}
for (const g of finalGames) for (const c of g.categories) dist[c] = (dist[c] || 0) + 1
writeFileSync('VALIDATION.json', JSON.stringify({
  validatedAt: new Date().toISOString(), total: finalGames.length,
  ok: finalGames.filter(g => [200,206].includes(g.embedHttpStatus) && [200,206].includes(g.thumbHttpStatus)).length,
  candidatesChecked: selected.length, candidatesFailed: failed,
  games: finalGames.map(g => ({ id: g.id, title: g.title, slug: g.slug, embedUrl: g.embedUrl, embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, ok: [200,206].includes(g.embedHttpStatus) && [200,206].includes(g.thumbHttpStatus) })),
}, null, 1))
console.log('FINAL:', finalGames.length)
console.log('distribuição:', JSON.stringify(dist))
console.log('falhas substituídas:', failed)
