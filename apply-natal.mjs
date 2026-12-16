// Pacote Jogos de Natal — Joga no Clique (2026-12-16)
// Uso: node apply-natal.mjs [caminho-do-repo]   (padrão: diretório atual)
// Aditivo e idempotente: só acrescenta categoria/guia/sinônimos/links e a
// categoria 'jogos-de-natal' a 30 jogos EXISTENTES. Não remove nada, não
// toca em Vida de Craque, firebase, account files nem package.json.
// Se uma âncora de código não existir na main atual, avisa e segue — a
// categoria/guia/sitemap funcionam só com os JSONs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] || '.'
const warn = []
const read = p => readFileSync(join(root, p), 'utf8')
const write = (p, s) => writeFileSync(join(root, p), s)

// Família/crianças primeiro, ação/corrida depois. Terror/zumbis FORA:
// zombie-christmas-jigsaw..., new-year-santa-claus-outside-the-window,
// santacraft, flappy-zombie-santa-christmas-game.
export const NATAL_ORDER = [
  'santa-matching-game', 'santa-cooking', 'christmas-girls-dress-up',
  'fashion-girls-christmas-party', 'christmas-coloring-game-2',
  'hippo-christmas-calendar', 'cooking-golden-santa-bread', 'baking-with-santa',
  'christmas-cupcake-maker', 'pony-sisters-christmas',
  'baby-taylor-christmas-reindeer-fun', 'santa-match-game', 'xmas-memory-match',
  'christmas-girl-dressup', 'christmas-fashion-nail', 'fashion-box-christmas-diva',
  'christmas-onet-connect', 'duo-family-santa',
  'mr-santa-run-2', 'christmas-bridge-runner', 'christmas-furious', 'ski-xmas',
  'christmas-truck-run-festive-endless-racing-fun', 'huggybros-christmas',
  'xmas-rooftop-battles', 'santa-fiity-special', 'grench-vs-santa',
  'xmas-candy-survival-game', 'kick-the-snowman-xmas', 'xmas-war-multiplayer',
]

const CATEGORY = {
  slug: 'jogos-de-natal',
  label: 'Jogos de Natal',
  seo: 'jogos de Natal online grátis',
  collection: true,
  intro: 'Jogos de Natal online grátis para entrar no clima: jogo do Papai Noel, memória, colorir, cozinhar, vestir e corrida na neve, sem baixar, no celular ou no computador.',
  body: [
    'Reunimos os jogos de Natal que já estavam espalhados pelo catálogo do Joga no Clique numa coleção só. Para as crianças, comece pelos jogos de memória do Papai Noel, de colorir a árvore, de cozinhar biscoitos e cupcakes natalinos e de vestir para a festa. São partidas curtas, coloridas e fáceis de jogar no toque, perfeitas para a véspera e para as férias de dezembro.',
    'Quem prefere ação também tem vez: corrida infinita com o Papai Noel, ponte de Natal, esqui na neve, caminhão natalino e batalhas de neve para dois jogadores. Todos rodam direto no navegador, sem baixar e sem cadastro — use o filtro Celular para ver só os compatíveis com o seu aparelho e compartilhe a categoria com a família pelo WhatsApp.',
  ],
  metaTitle: 'Jogos de Natal Online Grátis — Jogo do Papai Noel Sem Baixar | Joga no Clique',
  metaDescription: '{count} jogos de natal online grátis: Papai Noel, memória, colorir, cozinhar e corrida na neve para crianças e família. Sem baixar, no celular ou PC.',
  faq: [
    { q: 'Os jogos de Natal são grátis?', a: 'Sim, todos os jogos desta categoria são gratuitos, sem baixar e sem cadastro, direto no navegador do celular ou do computador.' },
    { q: 'Tem jogo do Papai Noel para crianças?', a: 'Tem vários: memória do Papai Noel, colorir, cozinhar biscoitos e cupcakes de Natal e vestir para a festa, todos no topo da lista.' },
    { q: 'Dá para jogar no celular?', a: 'Sim. Use o filtro Celular nesta página para ver só os jogos de Natal compatíveis com toque.' },
  ],
}

const GUIDE = {
  slug: 'jogos-de-natal-online-gratis',
  title: 'Jogos de Natal Online Grátis: Papai Noel, Memória e Corrida na Neve',
  metaTitle: 'Jogos de Natal Online Grátis Sem Baixar — Papai Noel | Joga no Clique',
  description: 'Os melhores jogos de natal online grátis do Joga no Clique: jogo do Papai Noel, memória, colorir, cozinhar e corrida na neve, sem baixar, para crianças e família.',
  intro: 'Procurando jogos de Natal para jogar agora, sem baixar nada? Reunimos os títulos natalinos do catálogo do Joga no Clique: jogo do Papai Noel de memória, colorir a árvore, cozinhar para a ceia, vestir para a festa e corrida na neve. É só tocar em Jogar agora — abre no navegador, no celular ou no computador, sem cadastro.',
  categories: ['jogos-de-natal'],
  related: ['infantis', 'educativos', 'jogos-de-colorir', 'jogos-de-cozinhar'],
  prefer: 'curated',
  sections: [
    { h: 'Jogos de Natal para crianças', p: 'Para os pequenos, os mais pedidos são os de memória com o Papai Noel, os de colorir desenhos natalinos e os de cozinhar biscoitos e cupcakes da ceia. São jogos calmos, coloridos e com controles simples de toque, bons para jogar junto com a família na véspera de Natal.' },
    { h: 'Papai Noel em ação: corrida e neve', p: 'Quem quer movimento pode correr com o Papai Noel em pistas infinitas, atravessar a ponte de Natal, esquiar, dirigir o caminhão natalino ou disputar batalhas de neve com um amigo no mesmo aparelho. Veja a lista completa na categoria Jogos de Natal e use o filtro Celular se estiver no telefone.' },
  ],
  tips: [
    'Comece pelos jogos de memória e colorir se for jogar com crianças pequenas.',
    'Use o filtro Celular na categoria para só ver jogos compatíveis com toque.',
    'Compartilhe a categoria no WhatsApp da família para todo mundo jogar junto.',
  ],
  faq: [
    { q: 'Preciso baixar algum aplicativo para jogar?', a: 'Não. Todos os jogos desta lista rodam direto no navegador, sem download e sem cadastro.' },
    { q: 'Os jogos de Natal são grátis mesmo?', a: 'Sim, jogar é gratuito. Alguns jogos exibem anúncios do fornecedor entre uma partida e outra.' },
    { q: 'Tem jogo do Papai Noel para dois jogadores?', a: 'Tem opções de batalha de neve e aventura em dupla na categoria Jogos de Natal, ideais para irmãos jogarem no mesmo aparelho.' },
  ],
}

// 1) categories.json — acrescenta a categoria (se ainda não existir)
const catsPath = 'src/data/categories.json'
const cats = JSON.parse(read(catsPath))
if (!cats.some(c => c.slug === 'jogos-de-natal')) { cats.push(CATEGORY); write(catsPath, JSON.stringify(cats, null, 2) + '\n'); console.log('+ categoria jogos-de-natal') }
else console.log('= categoria já existe')

// 2) games.json — acrescenta a categoria aos 30 jogos existentes
const gamesPath = 'src/data/games.json'
const games = JSON.parse(read(gamesPath))
const bySlug = new Map(games.map(g => [g.slug, g]))
let tagged = 0
for (const slug of NATAL_ORDER) {
  const g = bySlug.get(slug)
  if (!g) { warn.push('jogo não encontrado no catálogo: ' + slug); continue }
  if (!g.categories.includes('jogos-de-natal')) { g.categories.push('jogos-de-natal'); tagged++ }
}
write(gamesPath, JSON.stringify(games, null, 2) + '\n')
console.log(`+ jogos-de-natal em ${tagged} jogos (${NATAL_ORDER.length} na lista)`)

// 3) guides.json — acrescenta o guia
const guidesPath = 'src/data/guides.json'
const guides = JSON.parse(read(guidesPath))
if (!guides.some(g => g.slug === GUIDE.slug)) { guides.push(GUIDE); write(guidesPath, JSON.stringify(guides, null, 2) + '\n'); console.log('+ guia ' + GUIDE.slug) }
else console.log('= guia já existe')

// 4) catalog.ts — sinônimos, relacionados, ordem da categoria, faq no tipo
const patch = (path, pairs) => {
  if (!existsSync(join(root, path))) { warn.push(path + ' não existe'); return }
  let s = read(path)
  for (const [anchor, insert, marker] of pairs) {
    if (s.includes(marker)) continue
    if (!s.includes(anchor)) { warn.push(`${path}: âncora não encontrada (${marker})`); continue }
    s = s.replace(anchor, insert)
    console.log(`+ ${path}: ${marker}`)
  }
  write(path, s)
}

patch('src/catalog.ts', [
  ["export interface Category { slug: string; label: string; seo: string; intro: string; body?: string[]; collection?: boolean; metaTitle?: string; metaDescription?: string }",
   "export interface Category { slug: string; label: string; seo: string; intro: string; body?: string[]; collection?: boolean; metaTitle?: string; metaDescription?: string; faq?: { q: string; a: string }[] }",
   'faq?: { q: string'],
  ["  infantis: ['educativos', 'jogos-de-colorir', 'jogos-de-cozinhar', 'maquiagem', 'matematica'],",
   "  infantis: ['jogos-de-natal', 'educativos', 'jogos-de-colorir', 'jogos-de-cozinhar', 'maquiagem', 'matematica'],\n  'jogos-de-natal': ['infantis', 'educativos', 'jogos-de-colorir', 'jogos-de-cozinhar', 'memoria'],",
   "'jogos-de-natal': ['infantis'"],
  ["export const gamesIn = <T extends { categories: string[] }>(slug: string, list: T[]): T[] =>\n  list.filter(g => g.categories.includes(slug))",
   `// Ordem editorial por categoria (família/crianças primeiro no Natal).
export const CATEGORY_GAME_ORDER: Record<string, string[]> = {
  'jogos-de-natal': ${JSON.stringify(NATAL_ORDER)},
}
export const gamesIn = <T extends { categories: string[]; slug: string }>(slug: string, list: T[]): T[] => {
  const found = list.filter(g => g.categories.includes(slug))
  const order = CATEGORY_GAME_ORDER[slug]
  return order ? [...found].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug)) : found
}`,
   'CATEGORY_GAME_ORDER'],
  ["  'educativo': ['educativos'], 'escola': ['educativos'], 'infantil': ['infantis'],",
   "  'educativo': ['educativos'], 'escola': ['educativos'], 'infantil': ['infantis'],\n  'natal': ['jogos-de-natal'], 'papai noel': ['jogos-de-natal'], 'noel': ['jogos-de-natal'],\n  'christmas': ['jogos-de-natal'], 'santa': ['jogos-de-natal'], 'xmas': ['jogos-de-natal'], 'neve': ['jogos-de-natal'],",
   "'natal': ['jogos-de-natal']"],
])

// 5) App.tsx — ícone da categoria + chip sazonal na home
patch('src/App.tsx', [
  ['Sparkles, SquareParking,', 'Sparkles, SquareParking, TreePine,', 'TreePine,'],
  ["  'jogos-de-cozinhar': ChefHat, 'jogos-leves': Feather,",
   "  'jogos-de-cozinhar': ChefHat, 'jogos-leves': Feather, 'jogos-de-natal': TreePine,",
   "'jogos-de-natal': TreePine"],
  ['<Link to="/categoria/dois-jogadores" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Users className="w-4 h-4 text-[#22E6A0]" /> Dois jogadores</Link>',
   '<Link to="/categoria/dois-jogadores" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><Users className="w-4 h-4 text-[#22E6A0]" /> Dois jogadores</Link>\n        <Link to="/categoria/jogos-de-natal" className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/[.06] border border-white/10 px-4 py-2 min-h-11 text-sm font-bold hover:border-[#22E6A0]/60"><TreePine className="w-4 h-4 text-[#22E6A0]" /> Jogos de Natal</Link>',
   '> Jogos de Natal</Link>'],
])

// 6) prerender.mjs — relacionados + ordem família-primeiro na página estática
patch('scripts/prerender.mjs', [
  ["  infantis: ['educativos','jogos-de-colorir','jogos-de-cozinhar','maquiagem','matematica'],",
   "  infantis: ['jogos-de-natal','educativos','jogos-de-colorir','jogos-de-cozinhar','maquiagem','matematica'],\n  'jogos-de-natal': ['infantis','educativos','jogos-de-colorir','jogos-de-cozinhar','memoria'],",
   "'jogos-de-natal': ['infantis'"],
  ['const list = games.filter(g => g.categories.includes(c.slug)).sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)',
   `const NATAL_ORDER = ${JSON.stringify(NATAL_ORDER)}
  const list = games.filter(g => g.categories.includes(c.slug)).sort((a, b) => c.slug === 'jogos-de-natal'
    ? NATAL_ORDER.indexOf(a.slug) - NATAL_ORDER.indexOf(b.slug)
    : (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)`,
   'NATAL_ORDER'],
])

if (warn.length) { console.log('\nAVISOS (revisar na main atual):'); warn.forEach(w => console.log('- ' + w)) }
console.log('\nPronto. Rode o build e confira o diff antes de publicar.')
