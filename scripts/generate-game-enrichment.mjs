// Onda 2 SEO (jogos top): gera src/data/game-enrichment.json com dicas/FAQ
// para os próximos jogos depois dos 200 editorRank (que já têm tipsPt/faqPt
// em games.json). NÃO edita games.json (8,5 MB): o enriquecimento vive num
// arquivo leve à parte e é fundido no build por scripts/prerender.mjs
// (HTML estático + FAQPage + dist/data/details.json, que o App já renderiza).
//
// Seleção (auditável, sem dados de audiência inventados):
// - pool: jogos sem editorRank/tipsPt em pelo menos uma categoria
//   prioritária (PRIORITY_CATEGORIES de src/catalog.ts);
// - quota por categoria prioritária principal proporcional à raiz quadrada
//   do tamanho do pool da categoria (equilibra categorias grandes/pequenas
//   sem esgotar as pequenas), top por pontuação dentro de cada quota;
// - pontuação editorial: descrição completa, instruções específicas (não
//   genéricas), tag mobile, jogo leve, resolução, nº de tags/categorias
//   prioritárias, título legível. Empate: feedOrder.
//
// Conteúdo: derivado SÓ de campos reais do jogo (título, categorias,
// descriptionPt sem o sufixo boilerplate, instructionsPt, tags, dimensões).
// Dicas de gênero são condicionais ("quando o jogo tiver…") para não
// inventar mecânicas. Determinístico: mesmo games.json => mesmo arquivo.
//
// Uso: node scripts/generate-game-enrichment.mjs [--target=800]
import { readFileSync, writeFileSync } from 'node:fs'

const target = Number((process.argv.find(a => a.startsWith('--target=')) || '--target=800').split('=')[1])
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const label = s => cats.find(c => c.slug === s)?.label || s

const PRIORITY = ['carros', 'futebol', 'corrida', 'motos', 'dois-jogadores', 'acao',
  'infantis', 'maquiagem', 'moda', 'terror', 'zumbis', 'jogos-para-celular', 'jogos-para-pc-fraco']

const SUFFIXES = [
  'Ideal para partidas rápidas no celular, tablet ou computador.',
  'Sem baixar, sem cadastro: clique em “Jogar agora” e comece a partida no navegador.',
  'Abra no celular, tablet ou computador, clique em jogar e divirta-se direto no navegador.',
  'Funciona no celular e no computador, é só clicar e começar.',
]
const coreDesc = d => {
  let s = String(d || '').trim()
  for (const suf of SUFFIXES) if (s.endsWith(suf)) s = s.slice(0, -suf.length).trim()
  return s && !/[.!?…]$/.test(s) ? s + '.' : s
}
const tagsLow = g => g.tags.map(t => t.toLowerCase())
const isMobile = g => tagsLow(g).some(t => ['mobile', 'android'].includes(t)) || g.categories.includes('jogos-para-celular')
const isLight = g => (tagsLow(g).some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t))
  || ['Hypercasual', 'Clicker'].includes(g.sourceCategory))
  && !tagsLow(g).some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t))
const isGenericInstr = g => /^(Controles indicados|Use o teclado, o mouse ou os toques)/.test(g.instructionsPt)
const mainCat = g => g.categories.find(c => PRIORITY.includes(c))

function score(g) {
  let s = Math.min(24, coreDesc(g.descriptionPt).length / 8)
  s += isGenericInstr(g) ? Math.min(10, g.instructionsPt.length / 25) : 14
  if (isMobile(g)) s += 12
  if (isLight(g)) s += 6
  s += g.width >= 960 ? 6 : g.width >= 800 ? 3 : 0
  s += Math.min(8, g.tags.length)
  s += 4 * g.categories.filter(c => PRIORITY.includes(c)).length
  if (g.title.length >= 8 && g.title.length <= 34) s += 8
  if (g.title === g.title.toUpperCase() && g.title.length > 6) s -= 8
  if (g.feedOrder <= 100) s += 6 // validados/documentados no arranque
  return s
}

// ---- Seleção por quota (raiz quadrada do pool por categoria principal) ----
const pool = games.filter(g => !g.editorRank && !g.tipsPt && mainCat(g))
const byCat = Object.fromEntries(PRIORITY.map(c => [c,
  pool.filter(g => mainCat(g) === c).sort((a, b) => score(b) - score(a) || a.feedOrder - b.feedOrder)]))
const weights = PRIORITY.map(c => Math.sqrt(byCat[c].length))
const weightSum = weights.reduce((a, b) => a + b, 0)
const quotas = Object.fromEntries(PRIORITY.map((c, i) =>
  [c, Math.min(byCat[c].length, Math.round(target * weights[i] / weightSum))]))
const selected = []
const seen = new Set()
for (const c of PRIORITY)
  for (const g of byCat[c].slice(0, quotas[c])) { selected.push(g); seen.add(g.slug) }
// Ajuste fino até ao alvo exato pelo resto global mais bem pontuado.
const rest = pool.filter(g => !seen.has(g.slug)).sort((a, b) => score(b) - score(a) || a.feedOrder - b.feedOrder)
while (selected.length < target && rest.length) { const g = rest.shift(); selected.push(g); seen.add(g.slug) }
while (selected.length > target) selected.pop()
selected.sort((a, b) => score(b) - score(a) || a.feedOrder - b.feedOrder)
const distribution = Object.fromEntries(PRIORITY.map(c =>
  [c, selected.filter(g => mainCat(g) === c).length]).filter(([, n]) => n > 0))

// ---- Geração de dicas/FAQ a partir de campos reais ----
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) } return Math.abs(h) }
const pick = (arr, seed) => arr[seed % arr.length]

// Dicas de gênero: 3 variantes por categoria prioritária, condicionais
// quando a mecânica não está confirmada nos dados do jogo.
const GENRE_TIPS = {
  carros: [
    'Olhe para onde quer ir, não para o obstáculo: em jogos de carros, o veículo tende a seguir o seu olhar.',
    'Domine primeiro o traçado devagar; a velocidade vem depois de conhecer bem o percurso.',
    'Trave antes da curva e acelere à saída: entrar rápido demais costuma custar mais tempo do que travar cedo.',
  ],
  corrida: [
    'Guarde o turbo/nitro (quando o jogo tiver) para retas longas e saídas de curva.',
    'Nas primeiras tentativas, priorize terminar o percurso sem bater; o desempenho melhora quando o trajeto fica memorizado.',
    'Em telas sensíveis ao toque, faça toques curtos para corrigir a trajetória sem girar demais.',
  ],
  futebol: [
    'Treine primeiro a mira e a força em chutes simples antes de tentar jogadas difíceis.',
    'Observe o posicionamento do goleiro/adversário antes de decidir onde chutar.',
    'Comece nos modos ou níveis mais simples, quando existirem, para dominar os comandos sem pressão.',
  ],
  motos: [
    'Nas subidas, alivie o acelerador no topo para não empinar e perder o controle.',
    'Em jogos de moto, pequenas correções de equilíbrio valem mais do que acelerar a fundo o tempo todo.',
    'Aborde rampas e obstáculos com velocidade controlada até conhecer o salto.',
  ],
  'dois-jogadores': [
    'Combinem os lados do teclado/tela antes de começar, para ninguém se atrapalhar no meio da partida.',
    'Façam uma primeira rodada curta só para cada jogador testar os seus comandos.',
    'Se um dos jogadores for iniciante, comecem devagar: a graça do modo a dois está na disputa equilibrada.',
  ],
  acao: [
    'Não avance no impulso: observe o padrão dos inimigos antes de atacar.',
    'Guarde os movimentos especiais (quando existirem) para quando estiver cercado.',
    'Use o cenário a seu favor e não fique parado em áreas abertas.',
  ],
  infantis: [
    'Jogue junto com um adulto nas primeiras vezes para descobrir todas as interações.',
    'Sem pressa: em jogos infantis, explorar cada canto da tela costuma revelar surpresas.',
    'Se a criança travar, aponte para os elementos que piscam ou se mexem: costumam ser o próximo passo.',
  ],
  maquiagem: [
    'Comece pela pele e pelos olhos; batom e acessórios fecham o visual.',
    'Teste uma combinação de cores de cada vez para perceber o que combina melhor.',
    'Guarde os acessórios para o fim: são eles que dão o toque final ao look.',
  ],
  moda: [
    'Escolha uma peça principal e monte o resto do look em volta dela.',
    'Combine no máximo duas cores fortes por visual para não poluir o resultado.',
    'Experimente trocar só um acessório de cada vez e compare o antes/depois.',
  ],
  terror: [
    'Se o caminho parecer óbvio demais, procure uma rota alternativa.',
    'Preste atenção aos sons e sinais visuais: em jogos de terror, eles avisam antes do susto.',
    'Avance devagar em áreas novas e memorize onde ficam as saídas.',
  ],
  zumbis: [
    'Priorize os inimigos mais rápidos e mantenha sempre uma saída livre.',
    'Não deixe que o cerquem: recue para espaços abertos quando a horda apertar.',
    'Guarde os recursos mais fortes (quando existirem) para as ondas maiores de inimigos.',
  ],
  'jogos-para-celular': [
    'Use a tela cheia do Joga no Clique para ver melhor e tocar com mais precisão.',
    'Toques curtos e precisos costumam funcionar melhor do que arrastar sem parar.',
    'Se o jogo parecer lento, feche outras abas/apps pesados antes de jogar.',
  ],
  'jogos-para-pc-fraco': [
    'Feche abas e programas pesados antes de jogar: ajuda qualquer PC fraco ou celular simples.',
    'Se notar lentidão, reduza a qualidade gráfica dentro do jogo, quando essa opção existir.',
    'Jogue com o aparelho ligado à tomada em sessões longas para evitar quedas de desempenho por bateria fraca.',
  ],
}
const FALLBACK_TIPS = [
  'Faça uma primeira partida curta só para aprender os comandos, sem se preocupar com o resultado.',
  'Observe como o jogo reage aos seus comandos antes de tentar jogar rápido.',
  'Se travar, volte às instruções acima: o próximo passo costuma estar descrito nelas.',
]

function controlsMentioned(g) {
  const t = g.instructionsPt.toLowerCase()
  const list = []
  if (t.includes('wasd')) list.push('WASD')
  if (t.includes('setas') || t.includes('seta ')) list.push('setas do teclado')
  if (t.includes('mouse')) list.push('mouse')
  if (t.includes('clique') || t.includes('clicar')) list.push('clique')
  if (t.includes('arrast') || t.includes('desliz')) list.push('arrastar/deslizar')
  if (t.includes('toque') || t.includes('toques') || t.includes('tocar')) list.push('toque na tela')
  if (t.includes('espaço')) list.push('tecla Espaço')
  return list
}
function controlsTip(g, seed) {
  const list = controlsMentioned(g)
  if (!list.length) return pick([
    `Siga as instruções exibidas dentro de ${g.title}: são elas que indicam os comandos certos em cada momento.`,
    `Antes de valer, abra ${g.title} e teste os comandos indicados nas instruções acima numa partida curta.`,
  ], seed)
  const joined = list.join(', ')
  return pick([
    `Antes de valer, faça uma partida curta de ${g.title} só para testar os comandos indicados (${joined}) e ver como o jogo responde.`,
    `Se um comando não responder como espera, confira as instruções de ${g.title} acima: os controles indicados são ${joined}.`,
    `Comece devagar em ${g.title} até os comandos (${joined}) ficarem automáticos; depois acelere o ritmo.`,
  ], seed)
}
function contextTip(g, seed) {
  const opts = []
  if (g.categories.includes('dois-jogadores'))
    opts.push(`Para jogar ${g.title} a dois no mesmo aparelho, combinem os lados do teclado/tela antes de começar.`)
  if (isMobile(g))
    opts.push(g.height > g.width
      ? `${g.title} é indicado para celular: jogue na vertical e use a tela cheia do Joga no Clique para aproveitar a tela toda.`
      : `${g.title} é indicado para celular: vire o aparelho na horizontal e use a tela cheia do Joga no Clique para ver melhor.`)
  if (isLight(g) || g.categories.includes('jogos-para-pc-fraco'))
    opts.push(`${g.title} é um jogo leve, indicado também para celular simples e PC antigo: feche abas pesadas e jogue sem baixar nada.`)
  opts.push(pick([
    `Use o botão de tela cheia do Joga no Clique para jogar ${g.title} com a imagem maior e sem distrações.`,
    `A tela cheia do Joga no Clique ajuda em ${g.title}: imagem maior, sem barras nem distrações.`,
  ], seed >> 2))
  opts.push(pick([
    `Toque no coração para favoritar ${g.title} e voltar a ele num clique, sem procurar de novo.`,
    `Favoritou ${g.title}? Ele fica guardado neste aparelho para você voltar quando quiser.`,
  ], seed >> 4))
  return pick(opts, seed)
}
const catLabels = g => {
  const ordered = [mainCat(g), ...g.categories.filter(c => c !== mainCat(g) && !['melhores-jogos', 'jogos-leves'].includes(c))]
  const names = [...new Set(ordered)].slice(0, 3).map(label)
  return names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names.at(-1) : names[0]
}
function faq(g, seed) {
  const out = [
    { q: `O que é ${g.title}?`,
      a: `${coreDesc(g.descriptionPt)} No Joga no Clique, ${g.title} está nas categorias ${catLabels(g)}.` },
    { q: `Como jogar ${g.title}?`,
      a: controlsMentioned(g).length
        ? `Os controles indicados para ${g.title} são: ${controlsMentioned(g).join(', ')}. As instruções completas estão na seção Como jogar acima; toque em JOGAR AGORA para começar, sem baixar e sem cadastro.`
        : `${g.instructionsPt} Toque em JOGAR AGORA para começar, sem baixar e sem cadastro.` },
    { q: `${g.title} é grátis? Precisa baixar ou instalar?`,
      a: `Sim, é grátis e abre direto no navegador pelo Joga no Clique: sem baixar, sem instalar e sem cadastro.` },
  ]
  const fourth = []
  if (g.categories.includes('dois-jogadores'))
    fourth.push({ q: `Dá para jogar ${g.title} a dois?`,
      a: `Sim: ${g.title} está na categoria ${label('dois-jogadores')} do Joga no Clique. Combinem os comandos de cada jogador nas instruções acima e joguem no mesmo aparelho.` })
  if (isMobile(g))
    fourth.push({ q: `Posso jogar ${g.title} no celular?`,
      a: `Sim. ${g.title} é indicado para celular e funciona no navegador, sem baixar: abra a página, toque em JOGAR AGORA e use a tela cheia para jogar melhor.` })
  if (isLight(g) || g.categories.includes('jogos-para-pc-fraco'))
    fourth.push({ q: `${g.title} funciona em PC fraco ou celular simples?`,
      a: `É um jogo leve do catálogo, indicado para PC fraco e celular simples. Se notar lentidão, feche outras abas pesadas e tente de novo no navegador.` })
  fourth.push({ q: `Onde encontro jogos parecidos com ${g.title}?`,
    a: `Veja as categorias ${catLabels(g)} no Joga no Clique e a seção de jogos semelhantes no fim desta página: são jogos reais do mesmo gênero, grátis e sem baixar.` })
  out.push(pick(fourth, seed))
  return out
}

const enrichment = {
  version: 1,
  note: 'Onda 2: dicas/FAQ dos próximos jogos após os 200 editorRank. Gerado por scripts/generate-game-enrichment.mjs a partir de campos reais de games.json (sem editar games.json); fundido no build por scripts/prerender.mjs. Curadoria editorRank (tipsPt/faqPt em games.json) tem sempre prioridade.',
  target,
  count: selected.length,
  distributionByMainCategory: distribution,
  games: Object.fromEntries(selected.map(g => {
    const seed = hash(g.slug)
    const tipsPt = [...new Set([
      pick(GENRE_TIPS[mainCat(g)] || FALLBACK_TIPS, seed),
      controlsTip(g, seed >> 3),
      contextTip(g, seed >> 5),
    ])]
    return [g.slug, { tipsPt, faqPt: faq(g, seed >> 7) }]
  })),
}
const { games: enrichedGames, ...meta } = enrichment
const body = Object.entries(enrichedGames).map(([slug, v]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(v)}`).join(',\n')
writeFileSync('src/data/game-enrichment.json',
  JSON.stringify(meta, null, 1).replace(/\n\}$/, '') + `,\n "games": {\n${body}\n }\n}\n`)
console.log(`Enriquecimento onda 2: ${selected.length} jogos (alvo ${target}) de um pool de ${pool.length} sem editorRank em categorias prioritárias`)
console.log('Distribuição por categoria principal:', distribution)
