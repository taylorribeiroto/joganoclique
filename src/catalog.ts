import rawCategories from './data/categories.json'
import { slugifyTitle } from './slug.mjs'
import rawGuides from './data/guides.json'

export interface Game {
  id: string; slug: string; title: string
  descriptionPt: string; descriptionOriginal: string
  instructionsPt: string; instructionsOriginal: string
  source: string; sourceCategory: string; tags: string[]
  categories: string[]; embedUrl: string; thumbUrl: string
  width: number; height: number; status: string; featured: boolean
  editorRank?: number; tipsPt?: string[]; faqPt?: { q: string; a: string }[]
  feedOrder: number; validatedAt: string; embedHttpStatus: number; thumbHttpStatus: number
}
// Item leve do índice (listagens/busca): sem descrições nem embed.
export interface GameLight {
  id: string; slug: string; title: string; thumbUrl: string
  categories: string[]; featured: boolean; feedOrder: number; editorRank?: number
  sourceCategory: string; mobile: boolean; light: boolean
}
export interface GameDetail {
  descriptionPt: string; instructionsPt: string; embedUrl: string
  width: number; height: number; tags: string[]
  embedHttpStatus: number; thumbHttpStatus: number; validatedAt: string
  tipsPt?: string[]; faqPt?: { q: string; a: string }[]
}

export interface Category { slug: string; label: string; seo: string; intro: string; body?: string[]; collection?: boolean; metaTitle?: string; metaDescription?: string }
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

// Guias editoriais indexáveis (/guias/<slug>/): texto PT original + lista
// real de jogos das categorias do tema, curadoria primeiro. Fonte única
// partilhada entre app e prerender (src/data/guides.json).
export interface Guide {
  slug: string; title: string; metaTitle: string; description: string; intro: string
  categories: string[]; related: string[]; prefer: 'curated' | 'mobile' | 'light'
  sections: { h: string; p: string }[]; tips: string[]; faq: { q: string; a: string }[]
}
export const guides = rawGuides as Guide[]
export const guideGames = (guide: Guide, list: GameLight[], n = 24): GameLight[] => {
  const pool = list.filter(g => g.categories.some(c => guide.categories.includes(c)))
  const preferred = guide.prefer === 'mobile' ? pool.filter(g => g.mobile)
    : guide.prefer === 'light' ? pool.filter(g => g.light) : []
  const seen = new Set<string>()
  return [...curatedFirst(preferred), ...curatedFirst(pool)]
    .filter(g => !seen.has(g.slug) && seen.add(g.slug)).slice(0, n)
}

// Categorias prioritárias para visibilidade (buscas mais disputadas no BR):
// recebem links internos descritivos na home, rodapé e "Explore também".
export const PRIORITY_CATEGORIES = [
  'carros', 'futebol', 'corrida', 'motos', 'dois-jogadores', 'acao', 'infantis',
  'maquiagem', 'moda', 'terror', 'zumbis', 'jogos-para-celular', 'jogos-para-pc-fraco',
]
// Âncora descritiva PT a partir do campo seo ("jogos de carros online
// grátis" -> "Jogos de carros online grátis"), sem keyword stuffing.
export const categoryAnchor = (slug: string) => {
  const seo = categories.find(c => c.slug === slug)?.seo
  return seo ? seo.charAt(0).toUpperCase() + seo.slice(1) : categoryLabel(slug)
}
// Categorias relacionadas (ligação interna temática entre páginas).
export const RELATED_CATEGORIES: Record<string, string[]> = {
  carros: ['corrida', 'estacionamento', 'caminhoes', 'policia', 'jogos-3d', 'simuladores'],
  motos: ['corrida', 'bicicleta', 'carros', 'jogos-3d'],
  corrida: ['carros', 'motos', 'jogos-3d', 'jogos-leves', 'jogos-para-celular'],
  futebol: ['penaltis', 'jogos-de-futebol-2-jogadores', 'esportes', 'dois-jogadores'],
  'dois-jogadores': ['jogos-para-dois-jogadores-no-mesmo-teclado', 'jogos-de-futebol-2-jogadores', 'futebol', 'multiplayer'],
  acao: ['tiro', 'jogos-de-tiro-3d', 'guerra', 'aventura', 'zumbis'],
  infantis: ['educativos', 'jogos-de-colorir', 'jogos-de-cozinhar', 'maquiagem', 'matematica'],
  maquiagem: ['moda', 'jogos-de-vestir', 'jogos-de-princesa', 'infantis'],
  moda: ['maquiagem', 'jogos-de-vestir', 'jogos-de-princesa'],
  terror: ['zumbis', 'sobrevivencia', 'acao', 'aventura'],
  zumbis: ['terror', 'sobrevivencia', 'tiro', 'guerra'],
  'jogos-para-celular': ['jogos-leves', 'jogos-para-pc-fraco', 'melhores-jogos', 'corrida'],
  'jogos-para-pc-fraco': ['jogos-leves', 'jogos-para-celular', 'quebra-cabeca', 'classicos'],
  'melhores-jogos': ['jogos-para-celular', 'jogos-leves', 'carros', 'futebol', 'acao'],
}
export const relatedCategories = (slug: string): string[] =>
  (RELATED_CATEGORIES[slug] || []).filter(s => s !== slug && categories.some(c => c.slug === s))
export const gamesIn = <T extends { categories: string[] }>(slug: string, list: T[]): T[] =>
  list.filter(g => g.categories.includes(slug))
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
    indexPromise = fetch(`${BASE}/data/index.json`)
      .then(r => { if (!r.ok) throw new Error('index ' + r.status); return r.json() })
      .then(d => {
        if (d.v !== 2 && d.v !== 3) return d.games as GameLight[] // formato antigo
        const cats = d.cats as string[]
        const toLight = (id: string, slug: string, title: string, thumb: string, catIdx: number[], flags: number, editorRank: number, i: number): GameLight => ({
          id, slug, title,
          thumbUrl: thumb.startsWith('http') ? thumb : `https://img.gamemonetize.com/${thumb}/512x384.jpg`,
          categories: catIdx.map(x => cats[x]),
          featured: !!(flags & 1), mobile: !!(flags & 2), light: !!(flags & 4),
          feedOrder: i + 1, sourceCategory: '',
          ...(editorRank ? { editorRank } : {}),
        })
        // v3: [título, thumb, categorias, flags, editorRank, slug?] — slug omitido quando = slugifyTitle(título).
        if (d.v === 3) return (d.games as [string, string, number[], number, number, string?][]).map(
          ([title, thumb, catIdx, flags, editorRank, slug], i) => { const s = slug ?? slugifyTitle(title); return toLight(s, s, title, thumb, catIdx, flags, editorRank, i) })
        return (d.games as [string, string, string, string, number[], number, number][]).map(
          ([id, slug, title, thumb, catIdx, flags, editorRank], i) => toLight(id, slug, title, thumb, catIdx, flags, editorRank, i))
      })
      .catch(e => { indexPromise = null; throw e })
  }
  return indexPromise
}
export function loadCatalogDetails(): Promise<Record<string, GameDetail>> {
  if (!detailsPromise) {
    detailsPromise = fetch(`${BASE}/data/details.json`)
      .then(r => { if (!r.ok) throw new Error('details ' + r.status); return r.json() })
      .then(d => d.games as Record<string, GameDetail>)
      .catch(e => { detailsPromise = null; throw e })
  }
  return detailsPromise
}

// Curadoria editorial (Seleção da casa): editorRank 1..200 gerado por
// scripts/curate-top-portal.mjs. Não é ranking de audiência/popularidade.
export const byEditorRank = <T extends { editorRank?: number; feedOrder: number }>(a: T, b: T) =>
  (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder
export const curatedFirst = <T extends { editorRank?: number; feedOrder: number }>(list: T[]): T[] =>
  [...list].sort(byEditorRank)

// SEO CTR: título/meta próprios das categorias prioritárias ({count} =
// nº real de jogos). Sem meta próprio, usa label/intro.
export const categoryMeta = (c: Category, count: number) => ({
  title: c.metaTitle || `${c.label} Online Grátis — Joga no Clique`,
  desc: (c.metaDescription || `${c.intro} Clicou, jogou, se divertiu.`).replace('{count}', String(count)).slice(0, 300),
})
// Busca interna: sinónimos PT -> termos/categorias reais do catálogo.
export const SEARCH_ALIASES: Record<string, string[]> = {
  'mario': ['mario'], 'minecraft': ['minecraft'], 'sonic': ['sonic'],
  'carro': ['carros', 'corrida'], 'carros': ['carros'], 'moto': ['motos'],
  'futebol': ['futebol'], 'penalti': ['penaltis', 'futebol'], 'penaltis': ['penaltis'],
  'maquiagem': ['maquiagem'], 'moda': ['moda', 'jogos-de-vestir'], 'vestir': ['jogos-de-vestir', 'moda'],
  'princesa': ['jogos-de-princesa'], 'colorir': ['jogos-de-colorir'], 'cozinhar': ['jogos-de-cozinhar'],
  'terror': ['terror'], 'zumbi': ['zumbis'], 'zumbis': ['zumbis'],
  'tiro': ['tiro', 'jogos-de-tiro-3d'], 'sinuca': ['jogos-de-sinuca'], 'bilhar': ['jogos-de-sinuca'],
  'paciencia': ['jogos-de-paciencia'], 'cartas': ['cartas'], 'xadrez': ['chess'],
  'celular': ['jogos-para-celular'], 'pc fraco': ['jogos-para-pc-fraco', 'jogos-leves'],
  'leve': ['jogos-leves'], 'leves': ['jogos-leves'], 'crianca': ['infantis'], 'criancas': ['infantis'],
  'menina': ['maquiagem', 'moda', 'jogos-de-vestir'], 'meninas': ['maquiagem', 'moda'],
  'dois jogadores': ['dois-jogadores'], '2 jogadores': ['dois-jogadores'],
  'caminhao': ['caminhoes'], 'caminhoes': ['caminhoes'], 'policia': ['policia'],
  'estacionar': ['estacionamento'], 'estacionamento': ['estacionamento'],
  'corrida infinita': ['corrida'], 'obby': ['jogos-de-obby'], 'parkour': ['jogos-de-obby', 'plataforma'],
}

// A página de jogo pede só os dados do título aberto (≈1 KB) em vez do
// details.json completo (centenas de KB); o arquivo completo fica só para o admin.
const gameDetails = new Map<string, Promise<GameDetail>>()
export function loadGameDetail(slug: string): Promise<GameDetail> {
  const cached = gameDetails.get(slug)
  if (cached) return cached
  const entry = fetch(`${BASE}/data/game/${encodeURIComponent(slug)}.json`)
    .then(r => { if (!r.ok) throw new Error('game ' + r.status); return r.json() as Promise<GameDetail> })
    .catch(e => { gameDetails.delete(slug); throw e })
  gameDetails.set(slug, entry)
  return entry
}
