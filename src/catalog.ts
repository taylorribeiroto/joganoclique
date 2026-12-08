import rawGames from './data/games.json'

export interface Game {
  id: string; slug: string; title: string
  descriptionPt: string; descriptionOriginal: string
  instructionsPt: string; instructionsOriginal: string
  source: string; sourceCategory: string; tags: string[]
  categories: string[]; embedUrl: string; thumbUrl: string
  width: number; height: number; status: string; featured: boolean
  feedOrder: number; validatedAt: string; embedHttpStatus: number; thumbHttpStatus: number
}
export const games = rawGames as Game[]

export interface Category { slug: string; label: string; seo: string }
export const categories: Category[] = [
  ['carros','Jogos de Carros','jogos de carros online grátis'],
  ['motos','Jogos de Motos','jogos de moto online grátis'],
  ['corrida','Jogos de Corrida','jogos de corrida online grátis'],
  ['futebol','Jogos de Futebol','jogos de futebol online grátis'],
  ['esportes','Jogos de Esportes','jogos de esportes online grátis'],
  ['acao','Jogos de Ação','jogos de ação online grátis'],
  ['aventura','Jogos de Aventura','jogos de aventura online grátis'],
  ['tiro','Jogos de Tiro','jogos de tiro online grátis'],
  ['estrategia','Jogos de Estratégia','jogos de estratégia online grátis'],
  ['cartas','Jogos de Cartas','jogos de cartas online grátis'],
  ['memoria','Jogos de Memória','jogos de memória online grátis'],
  ['quebra-cabeca','Jogos de Quebra-Cabeça','jogos de quebra-cabeça online grátis'],
  ['raciocinio','Jogos de Raciocínio','jogos de raciocínio online grátis'],
  ['construcao','Jogos de Construção','jogos de construção online grátis'],
  ['simuladores','Jogos Simuladores','jogos simuladores online grátis'],
  ['jogos-3d','Jogos 3D','jogos 3D online grátis'],
  ['infantis','Jogos Infantis','jogos infantis online grátis'],
  ['maquiagem','Jogos de Maquiagem','jogos de maquiagem online grátis'],
  ['moda','Jogos de Moda','jogos de moda e vestir online grátis'],
  ['dois-jogadores','Jogos para Dois Jogadores','jogos para dois jogadores online grátis'],
  ['multiplayer','Jogos Multiplayer','jogos multiplayer online grátis'],
  ['classicos','Jogos Clássicos','jogos clássicos online grátis'],
].map(([slug,label,seo])=>({slug,label,seo}))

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

export const categoryLabel = (slug:string)=>categories.find(c=>c.slug===slug)?.label ?? slug
export const gamesIn = (slug:string, list:Game[]=games)=>list.filter(g=>g.categories.includes(slug))
export const SITE_URL = (import.meta.env.VITE_SITE_URL as string|undefined) || 'https://joganoclique.top'
export const isAllowedEmbed = (url:string)=>{
  try { const h=new URL(url).hostname; return h==='html5.gamemonetize.co'||h.endsWith('.gamemonetize.com')||h==='gamemonetize.com' }
  catch { return false }
}
