import rawCategories from './data/categories.json'
export { default as racingPicks } from './data/racing-picks.json'
export { default as homeShortcuts } from './data/home-shortcuts.json'
import football from './data/football.json'
export { default as localDuo } from './data/local-duo.json'
export { default as mobilePicks } from './data/mobile-picks.json'

export interface Game {
  id: string; slug: string; title: string
  descriptionPt: string; descriptionOriginal: string
  instructionsPt: string; instructionsOriginal: string
  source: string; sourceCategory: string; tags: string[]
  categories: string[]; embedUrl: string; thumbUrl: string
  width: number; height: number; status: string; featured: boolean
  feedOrder: number; validatedAt: string; embedHttpStatus: number; thumbHttpStatus: number
}
// Item leve do índice (listagens/busca): sem descrições nem embed.
export interface GameLight {
  id: string; slug: string; title: string; thumbUrl: string
  categories: string[]; featured: boolean; feedOrder: number
  sourceCategory: string; mobile: boolean; light: boolean
}
export interface PcControls { labels: string[]; description: string; partial: boolean }
export interface GameDetail {
  pcControls?: PcControls
  relatedSlugs?: string[]
  descriptionPt: string; instructionsPt: string; embedUrl: string
  width: number; height: number; tags: string[]
  embedHttpStatus: number; thumbHttpStatus: number; validatedAt: string
}

export interface Category { slug: string; label: string; seo: string; intro: string }
export const categories = rawCategories as Category[]

// Curadoria editorial da secção "Jogos famosos" da página inicial:
// jogos reais do catálogo com nomes muito conhecidos (versões de fãs/clones
// do GameMonetize, não jogos oficiais das marcas). Ordem por apelo.
export const FAMOUS_SLUGS: string[] = [
  'mario-vs-luigi',
  'paper-minecraft',
  'sonic-hidden-diamonds-game',
  'plants-vs-zombies-merge-defense',
  'fifa-world-cup-2021-free-kick',
  'minecraft-towerdefense',
  'snake-2048-cube-merge',
  'stickman-archero-fight',
  'top-drift-racing',
  'klondike-solitaire-game',
  'chess-master-king',
  'mahjong-tasty-pairs',
]

export const categoryLabel = (slug: string) => categories.find(c => c.slug === slug)?.label ?? slug
export const footballGuide = football.related as Record<string, { slug: string; label: string; tip: string }>
const footballFirst = football.first as Record<string, string[]>
export const gamesIn = <T extends { slug: string; categories: string[] }>(slug: string, list: T[]): T[] => {
  const result = list.filter(g => g.categories.includes(slug))
  const order = footballFirst[slug]
  if (!order) return result
  const ranks = new Map(order.map((value, index) => [value, index]))
  return result.sort((a, b) => (ranks.get(a.slug) ?? Infinity) - (ranks.get(b.slug) ?? Infinity))
}
export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://joganoclique.top'
export const isAllowedEmbed = (url: string) => {
  try { const h = new URL(url).hostname; return h === 'html5.gamemonetize.co' || h.endsWith('.gamemonetize.com') || h === 'gamemonetize.com' }
  catch { return false }
}

// Catálogo preguiçoso: o índice leve e os detalhes são JSON estáticos
// gerados no build (scripts/prerender.mjs -> dist/data/*.json) e buscados
// de forma assíncrona, fora do bundle JS inicial. Cache em memória + HTTP.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
let indexPromise: Promise<GameLight[]> | null = null
let detailsPromise: Promise<Record<string, GameDetail>> | null = null
export function loadCatalogIndex(): Promise<GameLight[]> {
  if (!indexPromise) {
    indexPromise = fetch(`${BASE}/data/index.json?v=football1`)
      .then(r => { if (!r.ok) throw new Error('index ' + r.status); return r.json() })
      .then(d => d.games as GameLight[])
      .catch(e => { indexPromise = null; throw e })
  }
  return indexPromise
}
export function loadCatalogDetails(): Promise<Record<string, GameDetail>> {
  if (!detailsPromise) {
    detailsPromise = fetch(`${BASE}/data/details.json?v=pc1`)
      .then(r => { if (!r.ok) throw new Error('details ' + r.status); return r.json() })
      .then(d => d.games as Record<string, GameDetail>)
      .catch(e => { detailsPromise = null; throw e })
  }
  return detailsPromise
}

// A página pública pede somente os dados do título escolhido; o arquivo
// completo continua disponível separadamente para o painel administrativo.
const gameDetails = new Map<string, Promise<GameDetail>>()
export function loadGameDetail(slug: string): Promise<GameDetail> {
  const cached = gameDetails.get(slug)
  if (cached) return cached
  const entry = fetch(`${BASE}/data/game/${encodeURIComponent(slug)}.json?v=related1`, { cache: 'no-cache' })
    .then(async response => {
      if (!response.ok) throw new Error('game ' + response.status)
      const detail = await response.json() as GameDetail
      if (!isAllowedEmbed(detail.embedUrl)) throw new Error('invalid game embed')
      return detail
    })
    .catch(error => { gameDetails.delete(slug); throw error })
  gameDetails.set(slug, entry)
  return entry
}
