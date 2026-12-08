// Adiciona jogos temáticos reais do feed oficial GameMonetize:
// maquiagem/beleza, moda/vestir (dress-up) e corrida infinita (endless runner,
// estilo Subway Surfers). Sem duplicar existentes; valida embed+thumb (HTTP 200)
// e descarta os que falharem. Uso: node scripts/add-themed-games.mjs --target=100
import { readFileSync, writeFileSync } from 'node:fs'

const TARGET = Number(process.argv.find(a => a.startsWith('--target='))?.split('=')[1] || 100)
const existing = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const existingIds = new Set(existing.map(g => String(g.id)))
const existingThumbs = new Set(existing.map(g => g.thumbUrl))
const existingSlugs = new Set(existing.map(g => g.slug))

async function fetchCat(cat, amount) {
  const url = `https://rss.gamemonetize.com/rssfeed.php?format=json&category=${encodeURIComponent(cat)}&type=html5&amount=${amount}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`${cat}: HTTP ${res.status}`)
  return res.json()
}

const pool = new Map()
for (const [cat, amount] of [['Girls', 700], ['Arcade', 700], ['Hypercasual', 700], ['3D', 500], ['Racing', 400], ['All', 1000]]) {
  const games = await fetchCat(cat, amount)
  for (const g of games) if (!pool.has(String(g.id))) pool.set(String(g.id), g)
  console.log(cat, games.length, 'pool:', pool.size)
}

// ---------- temas por palavras-chave (título pesa mais que tags) ----------
const THEMES = {
  maquiagem: ['makeup', 'make over', 'makeover', 'beauty salon', 'hair salon', 'nail salon', 'nail art', 'nails', 'salon', 'beauty', 'lipstick', 'spa day', 'facial', 'hairstyle', 'hair style', 'barber', 'glamour', 'glam'],
  moda: ['dress up', 'dressup', 'fashion', 'outfit', 'wardrobe', 'boutique', 'princess dress', 'doll dress', 'stylist', 'style challenge', 'fashion show', 'model dress', 'shopping mall fashion', 'clothes', 'costume party dress'],
  runner: ['subway surfer', 'subway surfers', 'subway runner', 'endless runner', 'endless run', 'runner', 'parkour', 'train surfer', 'surfer run', 'dash runner', 'running game'],
}
const has = (text, words) => words.filter(w => new RegExp(`(^|[^a-z0-9])${w.replace(/ /g, '[^a-z0-9]+')}([^a-z0-9]|$)`, 'i').test(text)).length
function themeScores(g) {
  const title = (g.title || '').toLowerCase()
  const tags = (g.tags || '').toLowerCase()
  const scores = {}
  for (const [theme, words] of Object.entries(THEMES))
    scores[theme] = has(title, words) * 3 + has(tags, words)
  // Girls sem palavra-chave clara ainda pode ser moda/beleza genérica: não forçar.
  return scores
}

const ORDER = ['carros','motos','corrida','futebol','esportes','acao','aventura','tiro','estrategia','cartas','memoria','quebra-cabeca','raciocinio','construcao','simuladores','jogos-3d','infantis','maquiagem','moda','dois-jogadores','multiplayer','classicos']
function mapCategories(g, scores) {
  const cats = new Set()
  const text = `${(g.title || '').toLowerCase()} ${(g.tags || '').toLowerCase()}`
  if (scores.maquiagem > 0) cats.add('maquiagem')
  if (scores.moda > 0) cats.add('moda')
  if (scores.maquiagem > 0 && scores.moda === 0 && has(text, ['princess', 'girl', 'doll'])) cats.add('moda')
  if (scores.runner > 0) { cats.add('corrida'); cats.add('acao') }
  if (g.category === 'Girls' || has(text, ['princess', 'girl', 'doll', 'kids', 'baby', 'unicorn', 'pony'])) cats.add('infantis')
  if (g.category === '3D' || has(text, ['3d']) || (g.tags || '').includes('3D')) cats.add('jogos-3d')
  if (has(text, ['2 player', 'two player', '2 players'])) cats.add('dois-jogadores')
  if (cats.size === 0) cats.add('infantis')
  // categoria temática primeiro (é o que o utilizador procurou)
  const primary = scores.runner > 0 && scores.maquiagem === 0 && scores.moda === 0 ? 'corrida'
    : scores.maquiagem >= scores.moda && scores.maquiagem > 0 ? 'maquiagem' : 'moda'
  return [primary, ...ORDER.filter(c => cats.has(c) && c !== primary)].slice(0, 5)
}

// ---------- textos PT-BR honestos ----------
const CAT_PT = { maquiagem: 'jogo de maquiagem', moda: 'jogo de moda e vestir', corrida: 'jogo de corrida infinita', acao: 'jogo de ação', infantis: 'jogo infantil', 'jogos-3d': 'jogo 3D', 'dois-jogadores': 'jogo para dois jogadores' }
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
function descriptionPt(g, cats) {
  const kind = CAT_PT[cats[0]] || 'jogo online'
  const templates = [
    `${g.title} é um ${kind} para jogar online grátis, sem baixar nada. Abra no celular, tablet ou computador, clique em jogar e divirta-se direto no navegador.`,
    `Jogue ${g.title} grátis no navegador: um ${kind} sem download e sem cadastro. Funciona no celular e no computador, é só clicar e começar.`,
    `${g.title} é um ${kind} gratuito para jogar agora, sem instalar. Ideal para partidas rápidas no celular, tablet ou computador.`,
    `Entre em ${g.title}, um ${kind} online e grátis. Sem baixar, sem cadastro: clique em “Jogar agora” e comece a partida no navegador.`,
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

// ---------- candidatos por tema com quotas ----------
const seenThumbs = new Set(existingThumbs)
const candidates = [...pool.values()]
  .filter(g => !existingIds.has(String(g.id)) && g.title && g.url && g.thumb && !seenThumbs.has(g.thumb) && seenThumbs.add(g.thumb))
  .map(g => ({ raw: g, scores: themeScores(g) }))
  .filter(c => Math.max(...Object.values(c.scores)) > 0)
  .map(c => ({ ...c, cats: mapCategories(c.raw, c.scores),
    theme: c.scores.runner > 0 && c.scores.maquiagem === 0 && c.scores.moda === 0 ? 'runner'
      : c.scores.maquiagem >= c.scores.moda && c.scores.maquiagem > 0 ? 'maquiagem' : 'moda',
    score: Math.max(...Object.values(c.scores)) + (c.raw.category === 'Girls' ? 1 : 0) }))
console.log('candidatos temáticos novos:', candidates.length,
  Object.fromEntries(['maquiagem', 'moda', 'runner'].map(t => [t, candidates.filter(c => c.theme === t).length])))

const QUOTAS = { maquiagem: Math.round(TARGET * 0.32), moda: Math.round(TARGET * 0.38), runner: TARGET }
const selected = []
for (const theme of ['maquiagem', 'moda', 'runner']) {
  const sorted = candidates.filter(c => c.theme === theme).sort((a, b) => b.score - a.score)
  const take = theme === 'runner' ? TARGET - selected.length + 50 : QUOTAS[theme] + 25
  selected.push(...sorted.slice(0, take))
}
console.log('selecionados p/ validação:', selected.length,
  Object.fromEntries(['maquiagem', 'moda', 'runner'].map(t => [t, selected.filter(c => c.theme === t).length])))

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
async function validateAll(items, concurrency = 24) {
  const results = new Array(items.length)
  let i = 0
  async function worker() {
    while (i < items.length) {
      const idx = i++
      const [embed, thumb] = [await check(items[idx].embedUrl), await check(items[idx].thumbUrl)]
      const okStatus = s => s === 200 || s === 206
      results[idx] = { embed, thumb, ok: okStatus(embed) && okStatus(thumb) }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  return results
}
const results = await validateAll(selected.map(({ raw }) => ({ embedUrl: raw.url, thumbUrl: raw.thumb })))
const valid = selected.filter((_, i) => results[i].ok)
console.log('válidos:', valid.length, 'falharam:', selected.length - valid.length,
  Object.fromEntries(['maquiagem', 'moda', 'runner'].map(t => [t, valid.filter(c => c.theme === t).length])))

// quota final por tema, preenchendo com o que houver de válido
const finalPick = []
for (const theme of ['maquiagem', 'moda', 'runner']) {
  const sorted = valid.filter(c => c.theme === theme)
  const want = theme === 'runner' ? TARGET - finalPick.length : Math.min(QUOTAS[theme], sorted.length)
  finalPick.push(...sorted.slice(0, Math.max(0, want)))
}
if (finalPick.length < TARGET) {
  const rest = valid.filter(c => !finalPick.includes(c))
  finalPick.push(...rest.slice(0, TARGET - finalPick.length))
}
console.log('a adicionar:', finalPick.length,
  Object.fromEntries(['maquiagem', 'moda', 'runner'].map(t => [t, finalPick.filter(c => c.theme === t).length])))

// recategoriza existentes com título claramente temático (sem tocar nos restantes)
let recategorized = 0
for (const g of existing) {
  const title = g.title.toLowerCase()
  const add = []
  if (has(title, THEMES.maquiagem)) add.push('maquiagem')
  if (has(title, THEMES.moda)) add.push('moda')
  const fresh = add.filter(c => !g.categories.includes(c))
  if (fresh.length) { g.categories = [...fresh, ...g.categories].slice(0, 5); recategorized++ }
}
console.log('existentes recategorizados:', recategorized)

const today = new Date().toISOString().slice(0, 10)
const maxOrder = Math.max(...existing.map(g => g.feedOrder))
const newGames = finalPick.map(({ raw, cats }, i) => {
  let slug = slugify(raw.title)
  if (existingSlugs.has(slug)) slug = `${slug}-${raw.id}`
  existingSlugs.add(slug)
  const res = results[selected.indexOf(finalPick[i])]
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
writeFileSync('src/data/games.json', JSON.stringify(finalGames, null, 1) + '\n')
const dist = {}
for (const g of finalGames) for (const c of g.categories) dist[c] = (dist[c] || 0) + 1
writeFileSync('VALIDATION.json', JSON.stringify({
  validatedAt: new Date().toISOString(), total: finalGames.length,
  ok: finalGames.filter(g => [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus)).length,
  themedAdded: newGames.length,
  games: finalGames.map(g => ({ id: g.id, title: g.title, slug: g.slug, embedUrl: g.embedUrl, embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, ok: [200, 206].includes(g.embedHttpStatus) && [200, 206].includes(g.thumbHttpStatus) })),
}, null, 1))
console.log('FINAL:', finalGames.length, '| novos:', newGames.length)
console.log('distribuição:', JSON.stringify(dist))
console.log('exemplos novos:', newGames.slice(0, 12).map(g => `${g.title} [${g.categories[0]}]`).join(' | '))
