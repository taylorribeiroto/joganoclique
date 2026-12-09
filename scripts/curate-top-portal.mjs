// Curadoria "Top Portal" do Joga no Clique (reproduzível, sem dados inventados).
//
// O que faz:
// 1. Pontua os 2.500 jogos com critérios transparentes e elege o Top 200
//    ("Seleção da casa / Escolhas do editor" — NÃO é ranking de popularidade:
//    não temos dados de audiência por jogo; é curadoria editorial).
// 2. Cria coleções de cauda longa (categorias novas) só quando há >= 12
//    jogos reais que correspondem por título/tags/categorias do feed.
// 3. Enriquece o conteúdo dos Top 200: descrição PT mais rica, dicas por
//    género e FAQ curta, derivados apenas de título/categoria/controles do
//    feed — sem inventar mecânicas específicas não confirmadas.
//
// Critérios de pontuação (editoriais, auditáveis neste ficheiro):
// - featured atual e lista "famosos" (nomes muito conhecidos) pesam mais;
// - descrição/instruções completas no feed (sinal de jogo bem documentado);
// - compatibilidade mobile declarada nas tags; resolução maior;
// - título apelativo (comprimento legível, sem caixa alta excessiva);
// - penaliza temas repetidos (ganância com penalidade por categoria-fonte
//   e por categoria principal já representada) para garantir variedade.
import { readFileSync, writeFileSync } from 'node:fs'

const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))

const FAMOUS = ['mario-vs-luigi', 'paper-minecraft', 'sonic-hidden-diamonds-game',
  'plants-vs-zombies-merge-defense', 'fifa-world-cup-2021-free-kick',
  'minecraft-towerdefense', 'snake-2048-cube-merge', 'stickman-archero-fight',
  'top-drift-racing', 'klondike-solitaire-game', 'chess-master-king', 'mahjong-tasty-pairs']
const STRONG = new Set(['carros', 'corrida', 'futebol', 'acao', 'aventura', 'tiro',
  'maquiagem', 'moda', 'infantis', 'dois-jogadores', 'plataforma', 'quebra-cabeca',
  'terror', 'zumbis', 'estacionamento', 'caminhoes', 'motos', 'esportes'])
const isMobile = g => g.tags.some(t => ['mobile', 'android'].includes(t.toLowerCase()))
const isLight = g => {
  const tags = g.tags.map(t => t.toLowerCase())
  return (tags.some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t))
    || ['Hypercasual', 'Clicker'].includes(g.sourceCategory))
    && !tags.some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t))
}
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

function score(g) {
  let s = 0
  if (g.featured) s += 60
  if (FAMOUS.includes(g.slug)) s += 55
  s += Math.min(30, g.descriptionPt.length / 12)          // descrição completa
  s += Math.min(18, g.instructionsPt.length / 8)          // controles documentados
  if (isMobile(g)) s += 16                                // joga bem no celular
  if (g.width >= 960) s += 8; else if (g.width >= 800) s += 4
  s += Math.min(10, g.tags.length)                        // bem classificado no feed
  s += g.categories.filter(c => STRONG.has(c)).length * 5 // categorias fortes
  const t = g.title
  if (t.length >= 8 && t.length <= 34) s += 10            // título legível
  if (t === t.toUpperCase() && t.length > 6) s -= 8       // caixa alta excessiva
  if (/\b(2|3|4|5|part \d|episode \d)\b/i.test(t)) s -= 3 // sequela/clone numerado
  if (g.feedOrder <= 20) s += 12                          // validados à mão no arranque
  return s
}

// Seleção gananciosa com penalidade de repetição (variedade de géneros).
const scored = games.map(g => ({ g, s: score(g) })).sort((a, b) => b.s - a.s || a.g.feedOrder - b.g.feedOrder)
const top = []
const srcCount = {}, mainCount = {}
for (const { g, s } of scored) {
  if (top.length >= 200) break
  const penalty = (srcCount[g.sourceCategory] || 0) * 2.2 + (mainCount[g.categories[0]] || 0) * 1.6
  if (top.length >= 40 && s - penalty < 38) continue // mantém qualidade mínima
  top.push(g)
  srcCount[g.sourceCategory] = (srcCount[g.sourceCategory] || 0) + 1
  mainCount[g.categories[0]] = (mainCount[g.categories[0]] || 0) + 1
}
// Segunda passagem se a penalidade tiver travado antes dos 200.
for (const { g } of scored) {
  if (top.length >= 200) break
  if (!top.includes(g)) top.push(g)
}
const topSlugs = new Set(top.map(g => g.slug))
top.forEach((g, i) => { g.editorRank = i + 1 })
for (const g of games) if (!topSlugs.has(g.slug)) delete g.editorRank

// ---- Coleções de cauda longa (só >= 12 jogos reais) ----
const hay = g => norm(g.title + ' ' + g.tags.join(' '))
const COLLECTIONS = [
  { slug: 'melhores-jogos', label: 'Melhores Jogos', seo: 'melhores jogos online grátis',
    intro: 'A Seleção da casa do Joga no Clique: 200 jogos escolhidos pelo editor entre corrida, futebol, ação, maquiagem, aventura e muito mais. Curadoria editorial — não é ranking de audiência. Clicou, jogou, se divertiu.',
    match: g => topSlugs.has(g.slug) },
  { slug: 'jogos-de-sinuca', label: 'Jogos de Sinuca', seo: 'jogos de sinuca online grátis',
    intro: 'Encaçape todas as bolas em jogos de sinuca online grátis: bilhar, snooker e pool direto no navegador, sem baixar, no celular ou computador.',
    match: g => /billiard|snooker|\bpool\b|sinuca/.test(hay(g)) },
  { slug: 'jogos-de-mahjong', label: 'Jogos de Mahjong', seo: 'jogos de mahjong online grátis',
    intro: 'Combine as peças iguais e limpe o tabuleiro em jogos de mahjong online grátis, relaxantes e sem baixar.',
    match: g => /mahjong/.test(hay(g)) },
  { slug: 'jogos-de-paciencia', label: 'Jogos de Paciência', seo: 'jogos de paciência online grátis',
    intro: 'O clássico jogo de cartas: jogos de paciência online grátis (Klondike e variantes) para jogar no celular ou computador, sem baixar.',
    match: g => /solitaire|paciencia|klondike/.test(hay(g)) },
  { slug: 'jogos-de-obby', label: 'Jogos de Obby', seo: 'jogos de obby online grátis',
    intro: 'Pule de plataforma em plataforma sem cair: jogos de obby e parkour online grátis, direto no navegador.',
    match: g => /obby/.test(hay(g)) },
  { slug: 'jogos-de-tiro-3d', label: 'Jogos de Tiro 3D', seo: 'jogos de tiro 3D online grátis',
    intro: 'FPS e batalhas em três dimensões: jogos de tiro 3D online grátis para jogar no navegador, sem baixar.',
    match: g => g.categories.includes('tiro') && g.categories.includes('jogos-3d') },
  { slug: 'jogos-de-futebol-2-jogadores', label: 'Futebol para 2 Jogadores', seo: 'jogos de futebol para 2 jogadores online grátis',
    intro: 'Desafie um amigo no mesmo aparelho: jogos de futebol para 2 jogadores online grátis, sem baixar e sem cadastro.',
    match: g => g.categories.includes('futebol') && g.categories.includes('dois-jogadores') },
  { slug: 'jogos-para-dois-jogadores-no-mesmo-teclado', label: 'Dois Jogadores no Mesmo Teclado', seo: 'jogos para dois jogadores no mesmo teclado grátis',
    intro: 'Um usa WASD, o outro usa as setas: jogos para dois jogadores no mesmo teclado, grátis e sem baixar. Perfeito para jogar com um amigo no mesmo computador.',
    match: g => g.categories.includes('dois-jogadores')
      && /wasd/i.test(g.instructionsOriginal + ' ' + g.instructionsPt)
      && /arrow|seta/i.test(g.instructionsOriginal + ' ' + g.instructionsPt) },
  { slug: 'jogos-de-vestir', label: 'Jogos de Vestir', seo: 'jogos de vestir online grátis',
    intro: 'Monte looks, escolha roupas e acessórios em jogos de vestir online grátis para meninas, sem baixar nada.',
    match: g => /dress ?up/.test(norm(g.title)) },
  { slug: 'jogos-de-princesa', label: 'Jogos de Princesa', seo: 'jogos de princesa online grátis',
    intro: 'Vestidos, coroas e salões reais: jogos de princesa online grátis de vestir, maquiagem e aventura, sem baixar.',
    match: g => /princess|princesa/.test(norm(g.title)) },
  { slug: 'jogos-de-colorir', label: 'Jogos de Colorir', seo: 'jogos de colorir online grátis',
    intro: 'Pinte desenhos e solte a criatividade em jogos de colorir online grátis para crianças, no celular ou computador.',
    match: g => /coloring|colorir|color book/.test(hay(g)) },
  { slug: 'jogos-de-cozinhar', label: 'Jogos de Cozinhar', seo: 'jogos de cozinhar online grátis',
    intro: 'Prepare bolos, pizzas e pratos deliciosos em jogos de cozinhar online grátis, direto no navegador.',
    match: g => /cooking|cook|chef|restaurant|kitchen|burger|pizza|cake maker/.test(hay(g)) },
  { slug: 'jogos-leves', label: 'Jogos Leves', seo: 'jogos leves online grátis para celular e PC fraco',
    intro: 'Seleção editorial de jogos leves (2D, hipercasuais e clickers, sem 3D pesado) para celular fraco, notebook antigo e internet lenta. Grátis e sem baixar.',
    match: g => isLight(g), cap: 200 },
]

const report = []
for (const col of COLLECTIONS) {
  let members = games.filter(col.match)
  if (col.cap) members = members.sort((a, b) => score(b) - score(a)).slice(0, col.cap)
  if (members.length < 12) { report.push(`${col.slug}: DESCARTADA (${members.length} < 12)`); continue }
  const memberSlugs = new Set(members.map(g => g.slug))
  for (const g of games) {
    const has = g.categories.includes(col.slug)
    if (memberSlugs.has(g.slug) && !has) g.categories.push(col.slug)
    if (!memberSlugs.has(g.slug) && has) g.categories = g.categories.filter(c => c !== col.slug)
  }
  if (!cats.some(c => c.slug === col.slug))
    cats.push({ slug: col.slug, label: col.label, seo: col.seo, intro: col.intro, collection: true })
  else Object.assign(cats.find(c => c.slug === col.slug),
    { label: col.label, seo: col.seo, intro: col.intro, collection: true })
  report.push(`${col.slug}: ${members.length} jogos`)
}

// ---- Conteúdo único dos Top 200 (dicas por género + FAQ honesta) ----
const TIPS = {
  corrida: ['Faça as curvas por fora e acelere na saída para não perder velocidade.', 'Use o freio de mão (quando houver) só nas curvas fechadas; frear demais custa tempo.'],
  carros: ['Olhe para onde quer ir, não para o obstáculo: o carro segue o seu olhar.', 'Domine primeiro o traçado devagar; velocidade vem depois de conhecer a pista.'],
  futebol: ['Mire nos cantos do gol: chutes no meio são os mais fáceis de defender.', 'Varie a força do chute para enganar o goleiro.'],
  acao: ['Não avance no impulso: observe o padrão dos inimigos antes de atacar.', 'Guarde os movimentos especiais para quando estiver cercado.'],
  tiro: ['Mire na altura da cabeça e atire em rajadas curtas para manter a precisão.', 'Use cobertura entre um tiro e outro; ficar exposto é o erro mais comum.'],
  aventura: ['Explore os cantos do mapa: itens úteis costumam estar fora do caminho principal.', 'Se travar numa fase, volte e procure o que ficou para trás.'],
  plataforma: ['Pule no último momento da borda para alcançar plataformas distantes.', 'Estude o ritmo dos obstáculos móveis antes de atravessar.'],
  'quebra-cabeca': ['Comece pelas bordas e pelos cantos; o centro fica mais fácil depois.', 'Separe as peças por cor antes de montar.'],
  raciocinio: ['Leia o objetivo com calma antes do primeiro movimento.', 'Se uma tentativa falhar, mude só uma coisa de cada vez para aprender o padrão.'],
  maquiagem: ['Combine a maquiagem com o tom da roupa para um look harmonioso.', 'Experimente cores ousadas: dá para refazer quantas vezes quiser, é grátis.'],
  moda: ['Monte o look por camadas: roupa, sapato, cabelo e acessórios por último.', 'Teste combinações diferentes antes de finalizar o visual.'],
  infantis: ['Toque nos elementos coloridos da tela: quase tudo é interativo.', 'Sem pressa: estes jogos foram feitos para explorar e aprender brincando.'],
  'dois-jogadores': ['Combinem os controles antes de começar: um fica com WASD, o outro com as setas.', 'Jogue no mesmo aparelho com um amigo — não precisa de internet para o versus local.'],
  estrategia: ['Defenda a base antes de atacar: perder cedo custa a partida inteira.', 'Invista em recursos no início para ter vantagem no fim.'],
  simuladores: ['Respeite os limites da pista/cidade para evitar multas e batidas.', 'Use a câmera que te dá mais visão ao manobrar.'],
  terror: ['Jogue com fones de ouvido: o som avisa antes do susto.', 'Economize recursos e avance devagar em áreas novas.'],
  zumbis: ['Mantenha distância e mire na cabeça para gastar menos munição.', 'Nunca fique encurralado: sempre tenha uma rota de fuga.'],
}
const DEFAULT_TIPS = ['Leia os controles antes de começar e faça uma primeira partida de teste.', 'Se travar, use o botão Reiniciar do Joga no Clique e tente outra estratégia.']
for (const g of top) {
  const main = g.categories.find(c => TIPS[c]) || g.categories[0]
  g.tipsPt = TIPS[main] || DEFAULT_TIPS
  g.faqPt = [
    { q: `${g.title} é grátis?`, a: `Sim. ${g.title} é grátis no Joga no Clique, sem baixar e sem cadastro. Anúncios dentro do jogo, quando aparecem, são do fornecedor.` },
    { q: `Posso jogar ${g.title} no celular?`, a: isMobile(g)
      ? 'Sim, o fornecedor marca este jogo como compatível com celular. Toque em JOGAR AGORA e use a tela cheia para aproveitar o ecrã todo.'
      : 'Funciona no navegador do celular e do computador. Em jogos pensados para teclado, o computador costuma dar a melhor experiência; no celular, use a tela cheia.' },
    { q: `Como jogo ${g.title}?`, a: g.instructionsPt },
  ]
  // Descrição enriquecida só quando a atual é curta/genérica.
  if (g.descriptionPt.length < 220) {
    const catLabel = cats.find(c => c.slug === main)?.label.replace(/^Jogos (de |para )?/, '') || 'online'
    g.descriptionPt = `${g.descriptionPt} É um dos jogos de ${catLabel.toLowerCase()} selecionados pela curadoria do Joga no Clique (Escolhas do editor): jogue grátis, sem baixar, no celular ou no computador — clicou, jogou, se divertiu.`
  }
}
for (const g of games) if (!topSlugs.has(g.slug)) { delete g.tipsPt; delete g.faqPt }

writeFileSync('src/data/games.json', JSON.stringify(games, null, 1) + '\n')
writeFileSync('src/data/categories.json', JSON.stringify(cats, null, 1) + '\n')
console.log('Top 200 (Seleção da casa) — primeiros 15:')
top.slice(0, 15).forEach((g, i) => console.log(` ${i + 1}. ${g.title} [${g.categories[0]}] score=${Math.round(score(g))}`))
const dist = {}
top.forEach(g => { dist[g.sourceCategory] = (dist[g.sourceCategory] || 0) + 1 })
console.log('Distribuição por categoria-fonte:', dist)
console.log('Coleções:\n ' + report.join('\n '))
console.log(`Categorias totais: ${cats.length}`)
