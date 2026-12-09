// Expande o catálogo para 5000 jogos reais do feed oficial GameMonetize,
// recategoriza os existentes nas novas categorias estratégicas (terror,
// sobrevivência, mundo aberto, caminhões, estacionamento, polícia, ônibus,
// fazenda, plataforma, dinossauros, zumbis, bicicleta, matemática,
// educativos, guerra, perseguição, pênaltis) e coleções (celular / PC fraco
// por tags reais do feed). Sem duplicar id/slug/thumb/título; valida
// embed+thumb (HTTP 200) e substitui falhas pela reserva validada.
// Uso: node scripts/expand-to-2500.mjs --target=5000
import { readFileSync, writeFileSync } from 'node:fs'

const TARGET = Number(process.argv.find(a => a.startsWith('--target='))?.split('=')[1] || 5000)
const existing = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const need = TARGET - existing.length
if (need <= 0) { console.log('Catálogo já tem', existing.length); process.exit(0) }

const has = (text, words) => words.filter(w =>
  new RegExp(`(^|[^a-z0-9])${w.replace(/ /g, '[^a-z0-9]+')}([^a-z0-9]|$)`, 'i').test(text)).length

// Regras das categorias novas/estratégicas: [slug, palavras título/tags]
const NEW_RULES = [
  ['terror', ['horror', 'scary', 'ghost', 'haunted', 'creepy', 'nightmare', 'spooky', 'halloween horror', 'five nights', 'fnaf', 'granny', 'evil nun', 'dark house', 'scary teacher']],
  ['sobrevivencia', ['survival', 'survive', 'survivor', 'surviving', 'last day', 'apocalypse', 'wasteland']],
  ['mundo-aberto', ['open world', 'sandbox', 'free roam', 'grand city', 'city simulator', 'life simulator', 'city crime']],
  ['caminhoes', ['truck', 'trucks', 'lorry', 'semi truck', 'monster truck', 'truck simulator', 'cargo truck']],
  ['estacionamento', ['parking', 'park my', 'car parking', 'parking simulator', 'parking master']],
  ['policia', ['police', 'cop chase', 'police chase', 'police car', 'swat', 'officer']],
  ['onibus', ['bus simulator', 'bus driver', 'bus driving', 'coach bus', 'city bus', 'school bus']],
  ['fazenda', ['farm', 'farming', 'farmer', 'harvest', 'tractor', 'farm simulator']],
  ['plataforma', ['platformer', 'platform game', 'obby', 'parkour', 'jump and run', 'jumping game']],
  ['dinossauros', ['dinosaur', 'dino', 'jurassic', 't rex', 'trex', 'raptor']],
  ['zumbis', ['zombie', 'zombies', 'undead', 'dead zone']],
  ['bicicleta', ['bicycle', 'bmx', 'cycling', 'bike stunt', 'mountain bike', 'bike rider']],
  ['matematica', ['math', 'maths', 'mathematics', 'number game', 'counting', 'addition', 'subtraction', 'multiplication', 'times tables']],
  ['educativos', ['educational', 'learning', 'abc', 'alphabet', 'preschool', 'kindergarten', 'school game', 'quiz for kids', 'learn']],
  ['guerra', ['war', 'army', 'soldier', 'military', 'world war', 'battlefield', 'tank battle', 'commando']],
  ['perseguicao', ['chase', 'pursuit', 'police chase', 'car chase', 'highway chase', 'escape police', 'getaway']],
  ['penaltis', ['penalty', 'penalties', 'free kick', 'penalty shootout', 'goal kick']],
]
const newCatsFor = (title, tagsText) => {
  const text = `${title} ${tagsText}`.toLowerCase()
  return NEW_RULES.filter(([, words]) => has(text, words) > 0).map(([slug]) => slug)
}
const collectionsFor = (tagsArr, sourceCategory) => {
  const tags = tagsArr.map(t => t.toLowerCase())
  const out = []
  // Coleção celular: só com tag real do feed (Mobile/Android)
  if (tags.includes('mobile') || tags.includes('android')) out.push('jogos-para-celular')
  // Coleção PC fraco: critério editorial transparente — jogos 2D/hipercasuais/
  // clicker/casuais sem tags 3D/WebGL/Unity (tendencialmente leves no navegador)
  const light = tags.some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t))
    || ['Hypercasual', 'Clicker'].includes(sourceCategory)
  const heavy = tags.some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t))
  if (light && !heavy) out.push('jogos-para-pc-fraco')
  return out
}

const recategorized = 0 // existentes intocados: URLs/curadoria preservadas

// 2) Pool do feed oficial
async function fetchCat(cat, amount) {
  const url = `https://rss.gamemonetize.com/rssfeed.php?format=json&category=${encodeURIComponent(cat)}&type=html5&amount=${amount}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`${cat}: HTTP ${res.status}`)
  return res.json()
}
const FEED = [['All', 6000], ['Racing', 2500], ['Soccer', 1500], ['Sports', 2000], ['Action', 2500],
  ['Adventure', 2500], ['Shooting', 2000], ['Puzzles', 2500], ['Arcade', 2500], ['3D', 2500],
  ['Multiplayer', 2000], ['2 Player', 2000], ['Fighting', 1500], ['Girls', 2000], ['Boys', 2000],
  ['Cooking', 1200], ['Clicker', 1500], ['Hypercasual', 2500]]
const pool = new Map()
for (const [cat, amount] of FEED) {
  const games = await fetchCat(cat, amount)
  for (const g of games) if (!pool.has(String(g.id))) pool.set(String(g.id), g)
  console.log(cat, games.length, 'pool:', pool.size)
}

// 3) Mapeamento base (categorias originais) — regras concisas título/tags/fonte
const MAKEUP = ['makeup', 'make over', 'makeover', 'beauty salon', 'hair salon', 'nail salon', 'nail art', 'nails', 'salon', 'beauty', 'lipstick', 'facial', 'hairstyle', 'barber', 'glamour', 'glam']
const FASHION = ['dress up', 'dressup', 'fashion', 'outfit', 'wardrobe', 'boutique', 'stylist', 'fashion show', 'model dress', 'clothes', 'wedding dress']
const KIDS = ['kids', 'kid', 'children', 'baby', 'toddler', 'preschool', 'kindergarten', 'coloring', 'educational', 'learning', 'puppy', 'kitten', 'unicorn', 'cake', 'ice cream', 'candy', 'cute', 'cartoon']
const ORDER = ['carros','motos','corrida','futebol','esportes','acao','aventura','tiro','estrategia','cartas','memoria','quebra-cabeca','raciocinio','construcao','simuladores','jogos-3d','infantis','maquiagem','moda','dois-jogadores','multiplayer','classicos',
  ...NEW_RULES.map(([s]) => s), 'jogos-para-celular', 'jogos-para-pc-fraco']
function mapCategories(g) {
  const title = (g.title || '').toLowerCase(), tags = (g.tags || '').toLowerCase(), text = `${title} ${tags}`, src = g.category
  const cats = new Set(); const add = (...c) => c.forEach(x => cats.add(x))
  const makeup = has(title, MAKEUP) * 3 + has(tags, MAKEUP)
  const fashion = has(title, FASHION) * 3 + has(tags, FASHION)
  if (makeup > 0) add('maquiagem')
  if (fashion > 0) add('moda')
  if (has(text, ['memory', 'memorize', 'matching pairs', 'match pairs', 'concentration'])) add('memoria', 'raciocinio')
  if (has(text, ['solitaire', 'poker', 'blackjack', 'card game', 'cards', 'rummy', 'mahjong'])) add('cartas', 'raciocinio')
  if (has(text, ['chess', 'checkers', 'tower defense', 'strategy', 'tactics', 'commander', 'empire'])) add('estrategia')
  if (has(text, ['builder', 'building', 'construction', 'craft', 'crafting', 'sandbox', 'city builder'])) add('construcao')
  if (has(text, ['simulator', 'simulation', 'driving school', 'flight sim'])) add('simuladores')
  if (has(text, KIDS) || src === 'Cooking' || src === 'Girls') add('infantis')
  if (has(text, ['classic', 'retro', 'snake', 'tetris', 'pinball', 'minesweeper'])) add('classicos')
  if (has(text, ['motorcycle', 'motocross', 'motorbike', 'moto', 'dirt bike', 'superbike', 'atv', 'scooter'])) add('motos', 'corrida')
  if (has(text, ['soccer', 'football', 'penalty', 'goalkeeper', 'striker', 'futsal', 'world cup', 'free kick'])) add('futebol', 'esportes')
  if (has(text, ['car', 'cars', 'driving', 'driver', 'truck', 'bus', 'taxi', 'parking', 'drift', 'monster truck', 'formula', 'rally', 'highway', 'vehicle'])) add('carros')
  if (src === 'Racing' || has(text, ['race', 'racing', 'racer', 'kart', 'endless runner', 'runner', 'parkour', 'subway'])) add('corrida')
  if (src === 'Soccer') add('futebol', 'esportes')
  if (src === 'Sports' || has(text, ['basketball', 'tennis', 'golf', 'baseball', 'volleyball', 'boxing', 'skateboard', 'fishing', 'bowling', 'billiards', 'archery', 'cricket', 'rugby', 'hockey'])) add('esportes')
  if (src === 'Shooting' || has(text, ['shoot', 'shooter', 'shooting', 'gun', 'sniper', 'fps', 'rifle', 'pistol', 'weapon'])) add('tiro', 'acao')
  if (src === 'Action' || src === 'Fighting' || has(text, ['fight', 'fighting', 'battle', 'combat', 'warrior', 'ninja', 'zombie', 'monster', 'survival', 'karate', 'superhero', 'army', 'soldier'])) add('acao')
  if (src === 'Adventure' || has(text, ['adventure', 'quest', 'rpg', 'explore', 'journey', 'treasure', 'dungeon', 'magic', 'wizard', 'dragon', 'knight', 'pirate', 'mystery', 'escape room', 'hidden object'])) add('aventura')
  if (src === 'Puzzles' || has(text, ['puzzle', 'match 3', 'jigsaw', 'logic puzzle', 'merge', 'bubble shooter', 'tile', 'word puzzle', 'crossword', 'sudoku', 'sort'])) add('quebra-cabeca', 'raciocinio')
  if (has(text, ['logic', 'brain', 'math', 'quiz', 'trivia', 'word game', 'riddle'])) add('raciocinio')
  if (src === '3D' || has(text, ['3d'])) add('jogos-3d')
  if (src === '2 Player' || has(text, ['2 player', 'two player', '2 players', 'versus', 'split screen'])) add('dois-jogadores')
  if (src === 'Multiplayer' || has(text, ['multiplayer', 'io game', 'battle royale', 'pvp'])) add('multiplayer')
  if (src === 'Arcade' || src === 'Hypercasual' || src === 'Clicker') add('classicos')
  for (const c of newCatsFor(g.title, g.tags || '')) add(c)
  for (const c of collectionsFor((g.tags || '').split(',').map(t => t.trim()), src)) add(c)
  if (cats.size === 0) {
    const fb = { Racing: 'corrida', Soccer: 'futebol', Sports: 'esportes', Action: 'acao', Adventure: 'aventura', Shooting: 'tiro', Puzzles: 'quebra-cabeca', Arcade: 'classicos', '3D': 'jogos-3d', Multiplayer: 'multiplayer', '2 Player': 'dois-jogadores', Fighting: 'acao', Girls: 'infantis', Boys: 'acao', Cooking: 'infantis', Clicker: 'classicos', Hypercasual: 'classicos' }
    add(fb[src] || 'aventura')
  }
  if ((makeup > 0 || fashion > 0) && !title.includes('simulat')) cats.delete('simuladores')
  const ordered = ORDER.filter(c => cats.has(c))
  if (makeup > 0 || fashion > 0) {
    const primary = makeup >= fashion && makeup > 0 ? 'maquiagem' : 'moda'
    return [primary, ...ordered.filter(c => c !== primary)].slice(0, 7)
  }
  return ordered.slice(0, 7)
}

const CAT_PT = { carros: 'jogo de carros', motos: 'jogo de motos', corrida: 'jogo de corrida', futebol: 'jogo de futebol', esportes: 'jogo de esportes', acao: 'jogo de ação', aventura: 'jogo de aventura', tiro: 'jogo de tiro', estrategia: 'jogo de estratégia', cartas: 'jogo de cartas', memoria: 'jogo de memória', 'quebra-cabeca': 'jogo de quebra-cabeça', raciocinio: 'jogo de raciocínio', construcao: 'jogo de construção', simuladores: 'jogo simulador', 'jogos-3d': 'jogo 3D', infantis: 'jogo infantil', maquiagem: 'jogo de maquiagem', moda: 'jogo de moda e vestir', 'dois-jogadores': 'jogo para dois jogadores', multiplayer: 'jogo multiplayer', classicos: 'jogo clássico',
  terror: 'jogo de terror', sobrevivencia: 'jogo de sobrevivência', 'mundo-aberto': 'jogo de mundo aberto', caminhoes: 'jogo de caminhão', estacionamento: 'jogo de estacionamento', policia: 'jogo de polícia', onibus: 'jogo de ônibus', fazenda: 'jogo de fazenda', plataforma: 'jogo de plataforma', dinossauros: 'jogo de dinossauros', zumbis: 'jogo de zumbis', bicicleta: 'jogo de bicicleta', matematica: 'jogo de matemática', educativos: 'jogo educativo', guerra: 'jogo de guerra', perseguicao: 'jogo de perseguição', penaltis: 'jogo de pênaltis', 'jogos-para-celular': 'jogo para celular', 'jogos-para-pc-fraco': 'jogo leve para PC fraco' }
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
function descriptionPt(g, cats) {
  const kind = CAT_PT[cats[0]] || 'jogo online'
  const extra = cats[1] && CAT_PT[cats[1]] ? `, com elementos de ${CAT_PT[cats[1]].replace('jogo de ', '').replace('jogo ', '')}` : ''
  const templates = [
    `${g.title} é um ${kind}${extra} para jogar online grátis, sem baixar nada. Abra no celular, tablet ou computador, clique em jogar e divirta-se direto no navegador.`,
    `Jogue ${g.title} grátis no navegador: um ${kind}${extra} sem download e sem cadastro. Funciona no celular e no computador, é só clicar e começar.`,
    `${g.title} é um ${kind}${extra} gratuito para jogar agora, sem instalar. Ideal para partidas rápidas no celular, tablet ou computador.`,
    `Entre em ${g.title}, um ${kind}${extra} online e grátis. Sem baixar, sem cadastro: clique em “Jogar agora” e comece a partida no navegador.`,
  ]
  return templates[hash(g.id) % templates.length]
}
function instructionsPt(g) {
  const orig = (g.instructions || '').toLowerCase(); const parts = []
  if (/wasd/.test(orig)) parts.push('teclas WASD')
  if (/arrow/.test(orig)) parts.push('setas do teclado')
  if (/space/.test(orig)) parts.push('barra de espaço')
  if (/mouse/.test(orig)) parts.push('mouse')
  if (/click/.test(orig)) parts.push('cliques do mouse')
  if (/touch|tap|swipe|drag/.test(orig)) parts.push('toques, deslizar e arrastar na tela')
  if (/keyboard|key/.test(orig) && !parts.length) parts.push('teclado')
  if (parts.length) return `Controles indicados pelo jogo: ${parts.join(', ')}. No celular ou tablet, use os controles na tela quando o jogo os mostrar. Siga também as instruções exibidas dentro do próprio jogo.`
  return 'Use o teclado, o mouse ou os toques na tela, conforme as instruções exibidas dentro do próprio jogo. No celular ou tablet, toque nos controles na tela para jogar.'
}
const slugify = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'jogo'

// 4) Candidatos + seleção gulosa (categorias novas e menos povoadas pesam mais)
const existingIds = new Set(existing.map(g => String(g.id)))
const seenThumbs = new Set(existing.map(g => g.thumbUrl))
const seenTitles = new Set(existing.map(g => g.title.trim().toLowerCase()))
const candidates = [...pool.values()]
  .filter(g => g.title && g.url && g.thumb && !existingIds.has(String(g.id))
    && !seenThumbs.has(g.thumb) && seenThumbs.add(g.thumb)
    && !seenTitles.has(g.title.trim().toLowerCase()) && seenTitles.add(g.title.trim().toLowerCase()))
  .map(g => ({ raw: g, cats: mapCategories(g),
    quality: Math.min(3, (g.description || '').length / 120) + Math.min(2, (g.tags || '').split(',').length / 5) }))
console.log('candidatos novos:', candidates.length)
const counts = {}
for (const g of existing) for (const c of g.categories) counts[c] = (counts[c] || 0) + 1
const NEW_SET = new Set([...NEW_RULES.map(([s]) => s), 'jogos-para-celular', 'jogos-para-pc-fraco'])
const want = need + 700 // reserva p/ falhas de validação
const picked = []
const remaining = [...candidates]
while (picked.length < want && remaining.length) {
  let bestIdx = 0, bestScore = -1
  for (let i = 0; i < remaining.length; i++) {
    const c = remaining[i]
    const score = c.cats.reduce((s, cat) => s + (NEW_SET.has(cat) ? 3 : 1) / (1 + (counts[cat] || 0) / 40), 0) + c.quality * 0.15
    if (score > bestScore) { bestScore = score; bestIdx = i }
  }
  const [pick] = remaining.splice(bestIdx, 1)
  picked.push(pick)
  for (const cat of pick.cats) counts[cat] = (counts[cat] || 0) + 1
}
console.log('selecionados p/ validação:', picked.length)

// 5) Validação HTTP concorrente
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
const results = new Array(picked.length); let idx = 0
async function worker() {
  while (idx < picked.length) {
    const i = idx++
    const [embed, thumb] = [await check(picked[i].raw.url), await check(picked[i].raw.thumb)]
    const ok = s => s === 200 || s === 206
    results[i] = { embed, thumb, ok: ok(embed) && ok(thumb) }
    if (i % 200 === 0) console.log('validando', i, '/', picked.length)
  }
}
await Promise.all(Array.from({ length: 40 }, worker))
picked.forEach((c, i) => { c.res = results[i] })
const valid = picked.filter(c => c.res.ok)
console.log('válidos:', valid.length, 'falharam:', picked.length - valid.length)
if (valid.length < need) throw new Error(`Só ${valid.length} válidos, preciso de ${need}`)
const finalPick = valid.slice(0, need)

const today = new Date().toISOString().slice(0, 10)
const maxOrder = Math.max(...existing.map(g => g.feedOrder))
const usedSlugs = new Set(existing.map(g => g.slug))
const newGames = finalPick.map(({ raw, cats, res }, i) => {
  let slug = slugify(raw.title)
  if (usedSlugs.has(slug)) slug = `${slug}-${raw.id}`
  usedSlugs.add(slug)
  return {
    id: String(raw.id), slug, title: raw.title.trim(),
    descriptionPt: descriptionPt(raw, cats), descriptionOriginal: (raw.description || '').trim(),
    instructionsPt: instructionsPt(raw), instructionsOriginal: (raw.instructions || '').trim(),
    source: 'gamemonetize', sourceCategory: raw.category,
    tags: (raw.tags || '').split(',').map(t => t.trim()).filter(Boolean),
    categories: cats, embedUrl: raw.url, thumbUrl: raw.thumb,
    width: Number(raw.width) || 960, height: Number(raw.height) || 540,
    status: 'approved', featured: false, feedOrder: maxOrder + i + 1, validatedAt: today,
    embedHttpStatus: res.embed, thumbHttpStatus: res.thumb,
  }
})

// Coleções de cauda longa para os novos (mesmas regras da curadoria; melhores-jogos/jogos-leves intocadas)
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
for (const g of newGames) {
  const hay = norm(g.title + ' ' + g.tags.join(' ')), title = norm(g.title)
  const addCol = c => { if (!g.categories.includes(c)) g.categories.push(c) }
  if (/billiard|snooker|\bpool\b|sinuca/.test(hay)) addCol('jogos-de-sinuca')
  if (/mahjong/.test(hay)) addCol('jogos-de-mahjong')
  if (/solitaire|paciencia|klondike/.test(hay)) addCol('jogos-de-paciencia')
  if (/obby/.test(hay)) addCol('jogos-de-obby')
  if (g.categories.includes('tiro') && g.categories.includes('jogos-3d')) addCol('jogos-de-tiro-3d')
  if (g.categories.includes('futebol') && g.categories.includes('dois-jogadores')) addCol('jogos-de-futebol-2-jogadores')
  if (g.categories.includes('dois-jogadores') && /wasd/i.test(g.instructionsOriginal + ' ' + g.instructionsPt) && /arrow|seta/i.test(g.instructionsOriginal + ' ' + g.instructionsPt)) addCol('jogos-para-dois-jogadores-no-mesmo-teclado')
  if (/dress ?up/.test(title)) addCol('jogos-de-vestir')
  if (/princess|princesa/.test(title)) addCol('jogos-de-princesa')
  if (/coloring|colorir|color book/.test(hay)) addCol('jogos-de-colorir')
  if (/cooking|cook|chef|restaurant|kitchen|burger|pizza|cake maker/.test(hay)) addCol('jogos-de-cozinhar')
}
const finalGames = [...existing, ...newGames]
for (const key of ['id', 'slug', 'thumbUrl']) {
  const s = new Set(finalGames.map(g => String(g[key])))
  if (s.size !== finalGames.length) throw new Error(`duplicados em ${key}`)
}
writeFileSync('src/data/games.json', JSON.stringify(finalGames, null, 1) + '\n')
const dist = {}
for (const g of finalGames) for (const c of g.categories) dist[c] = (dist[c] || 0) + 1
writeFileSync('VALIDATION.json', JSON.stringify({
  validatedAt: new Date().toISOString(), total: finalGames.length,
  ok: finalGames.filter(g => [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus)).length,
  addedTo5000: newGames.length, candidatesChecked: picked.length, candidatesFailed: picked.length - valid.length,
  recategorizedExisting: recategorized,
  games: finalGames.map(g => ({ id: g.id, title: g.title, slug: g.slug, embedUrl: g.embedUrl, embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, ok: [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus) })),
}, null, 1))
console.log('FINAL:', finalGames.length, '| novos:', newGames.length)
console.log('distribuição:', JSON.stringify(dist, null, 1))
