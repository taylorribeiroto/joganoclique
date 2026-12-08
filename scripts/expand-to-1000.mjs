// Expande o catálogo para 1000 jogos reais do feed oficial GameMonetize.
// Prioridade do utilizador: jogos de menina (maquiagem/moda/vestir/princesas)
// e de crianças (infantis), completando com distribuição equilibrada pelas
// restantes categorias. Sem duplicar id/slug/thumb/título; valida embed+thumb
// (HTTP 200) de todos os candidatos e substitui falhas pela reserva validada.
// Uso: node scripts/expand-to-1000.mjs --target=1000
import { readFileSync, writeFileSync } from 'node:fs'

const TARGET = Number(process.argv.find(a => a.startsWith('--target='))?.split('=')[1] || 1000)
const existing = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const need = TARGET - existing.length
if (need <= 0) { console.log('Catálogo já tem', existing.length); process.exit(0) }
const existingIds = new Set(existing.map(g => String(g.id)))
const existingThumbs = new Set(existing.map(g => g.thumbUrl))
const existingTitles = new Set(existing.map(g => g.title.trim().toLowerCase()))

async function fetchCat(cat, amount) {
  const url = `https://rss.gamemonetize.com/rssfeed.php?format=json&category=${encodeURIComponent(cat)}&type=html5&amount=${amount}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`${cat}: HTTP ${res.status}`)
  return res.json()
}

// pool grande: Girls reforçado (meninas), restantes categorias + All
const FEED = [['Girls', 1200], ['Boys', 500], ['Cooking', 500], ['Arcade', 700], ['Hypercasual', 700],
  ['Puzzles', 600], ['Racing', 600], ['Action', 600], ['Adventure', 600], ['Sports', 500],
  ['Soccer', 400], ['Shooting', 500], ['3D', 600], ['Multiplayer', 500], ['2 Player', 500],
  ['Fighting', 400], ['Clicker', 400], ['All', 1500]]
const pool = new Map()
for (const [cat, amount] of FEED) {
  const games = await fetchCat(cat, amount)
  for (const g of games) if (!pool.has(String(g.id))) pool.set(String(g.id), g)
  console.log(cat, games.length, 'pool:', pool.size)
}

// ---------- palavras-chave ----------
const has = (text, words) => words.filter(w =>
  new RegExp(`(^|[^a-z0-9])${w.replace(/ /g, '[^a-z0-9]+')}([^a-z0-9]|$)`, 'i').test(text)).length
const GIRLS_WORDS = ['makeup', 'make over', 'makeover', 'beauty salon', 'hair salon', 'nail salon', 'nail art', 'nails', 'salon', 'beauty', 'lipstick', 'spa', 'facial', 'hairstyle', 'glamour', 'glam', 'dress up', 'dressup', 'fashion', 'outfit', 'wardrobe', 'boutique', 'stylist', 'fashion show', 'model dress', 'princess', 'doll', 'girl', 'girls', 'unicorn', 'pony', 'mermaid', 'fairy', 'wedding dress', 'shopping']
const KIDS_WORDS = ['kids', 'kid', 'children', 'child', 'baby', 'toddler', 'preschool', 'kindergarten', 'coloring', 'colouring', 'educational', 'abc', 'learning', 'puppy', 'kitten', 'pony', 'unicorn', 'cooking', 'cake', 'ice cream', 'candy', 'animal', 'farm animals', 'dinosaur for kids', 'cartoon', 'cute', 'baby care', 'doctor kids', 'school']
function themeScore(g, words) {
  return has((g.title || '').toLowerCase(), words) * 3 + has((g.tags || '').toLowerCase(), words)
}

// ---------- mapeamento de categorias PT (22 categorias do site) ----------
const ORDER = ['carros','motos','corrida','futebol','esportes','acao','aventura','tiro','estrategia','cartas','memoria','quebra-cabeca','raciocinio','construcao','simuladores','jogos-3d','infantis','maquiagem','moda','dois-jogadores','multiplayer','classicos']
const MAKEUP = ['makeup', 'make over', 'makeover', 'beauty salon', 'hair salon', 'nail salon', 'nail art', 'nails', 'salon', 'beauty', 'lipstick', 'spa day', 'facial', 'hairstyle', 'hair style', 'barber', 'glamour', 'glam']
const FASHION = ['dress up', 'dressup', 'fashion', 'outfit', 'wardrobe', 'boutique', 'princess dress', 'doll dress', 'stylist', 'style challenge', 'fashion show', 'model dress', 'clothes', 'wedding dress']
function mapCategories(g) {
  const title = (g.title || '').toLowerCase()
  const tags = (g.tags || '').toLowerCase()
  const text = `${title} ${tags}`
  const src = g.category
  const cats = new Set()
  const add = (...c) => c.forEach(x => cats.add(x))
  const makeup = has(title, MAKEUP) * 3 + has(tags, MAKEUP)
  const fashion = has(title, FASHION) * 3 + has(tags, FASHION)
  if (makeup > 0) add('maquiagem')
  if (fashion > 0) add('moda')
  if ((makeup > 0 || fashion > 0 || src === 'Girls') && has(text, ['princess', 'girl', 'girls', 'doll', 'unicorn', 'pony', 'mermaid'])) add('infantis')
  if (has(text, ['memory', 'memorize', 'matching pairs', 'match pairs', 'concentration', 'remember'])) add('memoria', 'raciocinio')
  if (has(text, ['solitaire', 'poker', 'blackjack', 'card game', 'cards', 'uno', 'rummy', 'hearts', 'spades', 'mahjong'])) add('cartas', 'raciocinio')
  if (has(text, ['chess', 'checkers', 'draughts', 'tower defense', 'strategy', 'strategic', 'tactics', 'tactical', 'commander', 'empire', 'kingdom defense', 'war strategy', 'battle simulator', 'army commander'])) add('estrategia')
  if (has(text, ['build', 'builder', 'building', 'construct', 'construction', 'bridge builder', 'city builder', 'craft', 'crafting', 'sandbox', 'create your', 'design your', 'house builder', 'tower builder', 'block builder'])) add('construcao')
  if (has(text, ['simulator', 'simulation', 'driving school', 'parking simulator', 'flight sim', 'farm simulator', 'truck simulator', 'bus simulator', 'train simulator', 'job simulator', 'life simulator'])) add('simuladores')
  if (has(text, KIDS_WORDS) || src === 'Cooking' || src === 'Girls') add('infantis')
  if (has(text, ['classic', 'retro', 'old school', 'vintage', 'snake', 'tetris', 'pac', 'pong', 'breakout', 'pinball', 'minesweeper'])) add('classicos')
  if (has(text, ['motorcycle', 'motocross', 'motorbike', 'moto', 'dirt bike', 'superbike', 'bike racing', 'biker', 'quad bike', 'atv', 'scooter', 'bicycle', 'cycling', 'bmx'])) add('motos', 'corrida')
  if (has(text, ['soccer', 'football', 'penalty', 'goalkeeper', 'striker', 'futsal', 'world cup', 'champions league', 'free kick', 'goal kick'])) add('futebol', 'esportes')
  if (has(text, ['car', 'cars', 'racing car', 'driving', 'driver', 'truck', 'bus', 'taxi', 'parking', 'drift', 'drifting', 'stunt car', 'monster truck', 'formula', 'grand prix', 'rally', 'nascar', 'highway', 'vehicle'])) add('carros')
  if (src === 'Racing' || has(text, ['race', 'racing', 'racer', 'speed', 'lap', 'track racing', 'kart', 'go kart', 'championship racing', 'endless runner', 'runner', 'parkour', 'subway'])) add('corrida')
  if (src === 'Soccer') add('futebol', 'esportes')
  if (src === 'Sports' || has(text, ['basketball', 'tennis', 'golf', 'baseball', 'volleyball', 'boxing', 'wrestling', 'skateboard', 'snowboard', 'ski', 'surf', 'fishing', 'table tennis', 'ping pong', 'badminton', 'bowling', 'billiards', 'snooker', 'archery', 'darts', 'olympic', 'athletics', 'gym', 'fitness', 'cricket', 'rugby', 'hockey', 'handball'])) add('esportes')
  if (src === 'Shooting' || has(text, ['shoot', 'shooter', 'shooting', 'gun', 'sniper', 'fps', 'first person', 'rifle', 'pistol', 'weapon', 'aim', 'target shooting', 'war shooter', 'zombie shooter', 'tank battle'])) add('tiro', 'acao')
  if (src === 'Action' || src === 'Fighting' || has(text, ['fight', 'fighting', 'fighter', 'battle', 'combat', 'warrior', 'ninja', 'samurai', 'zombie', 'monster', 'survival', 'beat em', 'karate', 'kung fu', 'stickman fight', 'superhero', 'robot battle', 'army', 'soldier', 'run and gun'])) add('acao')
  if (src === 'Adventure' || has(text, ['adventure', 'quest', 'rpg', 'role playing', 'explore', 'exploration', 'journey', 'treasure', 'dungeon', 'magic', 'wizard', 'dragon', 'knight', 'pirate', 'story', 'mystery', 'escape room', 'hidden object', 'point and click'])) add('aventura')
  if (src === 'Puzzles' || has(text, ['puzzle', 'match 3', 'match-3', 'jigsaw', 'block puzzle', 'slide puzzle', 'logic puzzle', 'brain puzzle', 'sort', 'sorting', 'connect', 'merge', 'bubble shooter', 'candy match', 'tile', 'tiles', 'word puzzle', 'crossword', 'sudoku', 'nonogram', 'hexa'])) add('quebra-cabeca', 'raciocinio')
  if (has(text, ['logic', 'brain', 'thinking', 'math', 'mathematics', 'quiz', 'trivia', 'word game', 'number game', 'counting game', 'iq', 'riddle', 'find the difference', 'spot the difference', 'hidden objects'])) add('raciocinio')
  if (src === '3D' || has(text, ['3d']) || (g.tags || '').includes('3D')) add('jogos-3d')
  if (src === '2 Player' || has(text, ['2 player', 'two player', '2 players', 'two players', 'versus', 'vs mode', 'local multiplayer', 'hot seat', 'split screen'])) add('dois-jogadores')
  if (src === 'Multiplayer' || has(text, ['multiplayer', 'online multiplayer', 'io game', 'battle royale', 'online players', 'pvp'])) add('multiplayer')
  if (src === 'Arcade' || src === 'Hypercasual' || src === 'Clicker') add('classicos')
  if (cats.size === 0) {
    const fallback = { Racing: 'corrida', Soccer: 'futebol', Sports: 'esportes', Action: 'acao', Adventure: 'aventura', Shooting: 'tiro', Puzzles: 'quebra-cabeca', Arcade: 'classicos', '3D': 'jogos-3d', Multiplayer: 'multiplayer', '2 Player': 'dois-jogadores', Fighting: 'acao', Girls: 'infantis', Boys: 'acao', Cooking: 'infantis', Clicker: 'classicos', Hypercasual: 'classicos' }
    add(fallback[src] || 'aventura')
  }
  // tags "simulation" dos jogos de salão/moda inflam simuladores: só manter
  // se o título for mesmo de simulador
  if ((makeup > 0 || fashion > 0) && !title.includes('simulat')) cats.delete('simuladores')
  // categoria temática (maquiagem/moda) primeiro quando é o tema do jogo
  const ordered = ORDER.filter(c => cats.has(c))
  if (makeup > 0 || fashion > 0) {
    const primary = makeup >= fashion && makeup > 0 ? 'maquiagem' : 'moda'
    return [primary, ...ordered.filter(c => c !== primary)].slice(0, 5)
  }
  return ordered.slice(0, 5)
}

// ---------- textos PT-BR honestos ----------
const CAT_PT = { carros: 'jogo de carros', motos: 'jogo de motos', corrida: 'jogo de corrida', futebol: 'jogo de futebol', esportes: 'jogo de esportes', acao: 'jogo de ação', aventura: 'jogo de aventura', tiro: 'jogo de tiro', estrategia: 'jogo de estratégia', cartas: 'jogo de cartas', memoria: 'jogo de memória', 'quebra-cabeca': 'jogo de quebra-cabeça', raciocinio: 'jogo de raciocínio', construcao: 'jogo de construção', simuladores: 'jogo simulador', 'jogos-3d': 'jogo 3D', infantis: 'jogo infantil', maquiagem: 'jogo de maquiagem', moda: 'jogo de moda e vestir', 'dois-jogadores': 'jogo para dois jogadores', multiplayer: 'jogo multiplayer', classicos: 'jogo clássico' }
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
function descriptionPt(g, cats) {
  const kind = CAT_PT[cats[0]] || 'jogo online'
  const extra = cats[1] ? `, com elementos de ${CAT_PT[cats[1]].replace('jogo de ', '').replace('jogo ', '')}` : ''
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
  if (/touch|tap|swipe|drag/.test(orig)) parts.push('toques, deslizar e arrastar na tela')
  if (/keyboard|key/.test(orig) && !parts.length) parts.push('teclado')
  if (parts.length) return `Controles indicados pelo jogo: ${parts.join(', ')}. No celular ou tablet, use os controles na tela quando o jogo os mostrar. Siga também as instruções exibidas dentro do próprio jogo.`
  return 'Use o teclado, o mouse ou os toques na tela, conforme as instruções exibidas dentro do próprio jogo. No celular ou tablet, toque nos controles na tela para jogar.'
}
const slugify = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'jogo'

// ---------- candidatos ----------
const seenThumbs = new Set(existingThumbs)
const seenTitles = new Set(existingTitles)
const candidates = [...pool.values()]
  .filter(g => g.title && g.url && g.thumb && !existingIds.has(String(g.id))
    && !seenThumbs.has(g.thumb) && seenThumbs.add(g.thumb)
    && !seenTitles.has(g.title.trim().toLowerCase()) && seenTitles.add(g.title.trim().toLowerCase()))
  .map(g => ({ raw: g, cats: mapCategories(g), girls: themeScore(g, GIRLS_WORDS) + (g.category === 'Girls' ? 4 : 0), kids: themeScore(g, KIDS_WORDS) + (g.category === 'Cooking' ? 3 : 0) }))
console.log('candidatos novos:', candidates.length,
  '| meninas(score>0):', candidates.filter(c => c.girls > 0).length,
  '| crianças(score>0):', candidates.filter(c => c.kids > 0).length)

// seleção em fases com reserva p/ validação: meninas 150, crianças 100, equilíbrio resto
const counts = {}
for (const g of existing) for (const c of g.categories) counts[c] = (counts[c] || 0) + 1
const picked = new Map() // id -> {cand, phase}
function takePhase(phase, sorted, quota) {
  let n = 0
  for (const c of sorted) {
    if (n >= quota) break
    if (picked.has(String(c.raw.id))) continue
    picked.set(String(c.raw.id), { ...c, phase })
    for (const cat of c.cats) counts[cat] = (counts[cat] || 0) + 1
    n++
  }
  return n
}
const byGirls = [...candidates].filter(c => c.girls > 0).sort((a, b) => b.girls - a.girls)
const byKids = [...candidates].filter(c => c.kids > 0).sort((a, b) => b.kids - a.kids)
console.log('fase meninas:', takePhase('meninas', byGirls, 160))
console.log('fase crianças:', takePhase('criancas', byKids, 110))
// equilíbrio: guloso por cobertura das categorias menos povoadas
const restQuota = need + 180 - picked.size
const remaining = candidates.filter(c => !picked.has(String(c.raw.id)))
let taken = 0
while (taken < restQuota && remaining.length) {
  let bestIdx = 0, bestScore = -1
  for (let i = 0; i < remaining.length; i++) {
    const score = remaining[i].cats.reduce((s, c) => s + 1 / (1 + (counts[c] || 0)), 0)
    if (score > bestScore) { bestScore = score; bestIdx = i }
  }
  const [pick] = remaining.splice(bestIdx, 1)
  picked.set(String(pick.raw.id), { ...pick, phase: 'equilibrio' })
  for (const cat of pick.cats) counts[cat] = (counts[cat] || 0) + 1
  taken++
}
const selected = [...picked.values()]
console.log('selecionados p/ validação:', selected.length,
  Object.fromEntries(['meninas', 'criancas', 'equilibrio'].map(p => [p, selected.filter(c => c.phase === p).length])))

// ---------- validação HTTP concorrente ----------
async function check(url) {
  try {
    let r = await fetch(url, { method: 'HEAD', headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' })
    if (r.status !== 200) {
      const ctrl = new AbortController()
      r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow', signal: ctrl.signal })
      const status = r.status
      ctrl.abort()
      return status
    }
    return r.status
  } catch { return 0 }
}
async function validateAll(items, concurrency = 28) {
  const results = new Array(items.length)
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      const [embed, thumb] = [await check(items[idx].embedUrl), await check(items[idx].thumbUrl)]
      const okStatus = s => s === 200 || s === 206
      results[idx] = { embed, thumb, ok: okStatus(embed) && okStatus(thumb) }
      if (idx % 100 === 0) console.log('validando', idx, '/', items.length)
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  return results
}
const results = await validateAll(selected.map(({ raw }) => ({ embedUrl: raw.url, thumbUrl: raw.thumb })))
selected.forEach((c, i) => { c.res = results[i] })
const valid = selected.filter(c => c.res.ok)
console.log('válidos:', valid.length, 'falharam:', selected.length - valid.length,
  Object.fromEntries(['meninas', 'criancas', 'equilibrio'].map(p => [p, valid.filter(c => c.phase === p).length])))
if (valid.length < need) throw new Error(`Só ${valid.length} válidos, preciso de ${need}`)

// escolha final: quotas por fase, preenchendo falhas com a reserva validada
const QUOTAS = { meninas: 130, criancas: 90, equilibrio: need }
const finalPick = []
for (const phase of ['meninas', 'criancas', 'equilibrio']) {
  const sorted = valid.filter(c => c.phase === phase)
  const want = phase === 'equilibrio' ? need - finalPick.length : Math.min(QUOTAS[phase], sorted.length)
  finalPick.push(...sorted.slice(0, Math.max(0, want)))
}
if (finalPick.length < need) finalPick.push(...valid.filter(c => !finalPick.includes(c)).slice(0, need - finalPick.length))
console.log('a adicionar:', finalPick.length,
  Object.fromEntries(['meninas', 'criancas', 'equilibrio'].map(p => [p, finalPick.filter(c => c.phase === p).length])))

const today = new Date().toISOString().slice(0, 10)
const maxOrder = Math.max(...existing.map(g => g.feedOrder))
const usedSlugs = new Set(existing.map(g => g.slug))
const newGames = finalPick.map(({ raw, cats, res }, i) => {
  let slug = slugify(raw.title)
  if (usedSlugs.has(slug)) slug = `${slug}-${raw.id}`
  usedSlugs.add(slug)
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
    feedOrder: maxOrder + i + 1, validatedAt: today,
    embedHttpStatus: res.embed, thumbHttpStatus: res.thumb,
  }
})

const finalGames = [...existing, ...newGames]
// sanidade: sem duplicados
for (const key of ['id', 'slug', 'thumbUrl']) {
  const s = new Set(finalGames.map(g => String(g[key])))
  if (s.size !== finalGames.length) throw new Error(`duplicados em ${key}`)
}
writeFileSync('src/data/games.json', JSON.stringify(finalGames, null, 1) + '\n')
const dist = {}
for (const g of finalGames) for (const c of g.categories) dist[c] = (dist[c] || 0) + 1
const newDist = {}
for (const g of newGames) for (const c of g.categories) newDist[c] = (newDist[c] || 0) + 1
writeFileSync('VALIDATION.json', JSON.stringify({
  validatedAt: new Date().toISOString(), total: finalGames.length,
  ok: finalGames.filter(g => [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus)).length,
  addedTo1000: newGames.length,
  candidatesChecked: selected.length, candidatesFailed: selected.length - valid.length,
  games: finalGames.map(g => ({ id: g.id, title: g.title, slug: g.slug, embedUrl: g.embedUrl, embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, ok: [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus) })),
}, null, 1))
console.log('FINAL:', finalGames.length, '| novos:', newGames.length)
console.log('distribuição total:', JSON.stringify(dist))
console.log('distribuição novos:', JSON.stringify(newDist))
console.log('exemplos meninas:', finalPick.filter(c => c.phase === 'meninas').slice(0, 8).map(c => c.raw.title).join(' | '))
console.log('exemplos crianças:', finalPick.filter(c => c.phase === 'criancas').slice(0, 8).map(c => c.raw.title).join(' | '))
