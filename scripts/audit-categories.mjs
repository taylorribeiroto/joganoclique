// Auditoria sistemática de categorias dos 5000 jogos.
//
// Problema encontrado: as tags do feed GameMonetize são frequentemente
// spam de SEO (listas com 20-69 tags genéricas: ".io, 2D, 3D, Action,
// Adventure, Animal, Anime, Arcade, Army, Baby, Barbie, ... Football,
// ... Gun, ... Moto"). As regras antigas aceitavam qualquer tag, por isso
// um jogo de carros aparecia em moda, um de futebol em tiro, etc.
//
// Método (evidência ponderada, sem inventar nada):
//   título (palavra/frase inteira) ......... +10
//   categoria de origem do feed ............ +6
//   tag (só listas curtas, <=18 tags) ...... +4
//   descrição original ..................... +2 (só categorias específicas)
// Categoria entra com score >= 6 (título sozinho, origem sozinha, ou
// tag+descrição). Listas de tags spam (>18) são ignoradas por completo.
// Conflitos clássicos são podados: bubble shooter não é tiro, penalty
// shootout não é tiro, maquiagem/moda no título derruba esporte/violência
// que só veio de tag/origem, etc.
//
// Preserva: slugs/URLs, editorRank (Top 200 / melhores-jogos), coleção
// jogos-leves, featured, ordem do catálogo. Coleções derivadas
// (tiro-3d, futebol-2-jogadores, mesmo-teclado, sinuca, mahjong,
// paciência, obby, vestir, princesa, colorir, cozinhar, celular,
// pc-fraco) são recalculadas das categorias corrigidas.
// Descrições PT geradas por template são regeneradas quando a categoria
// principal muda; descrições curadas do Top 200 nunca são tocadas.
//
// Uso: node scripts/audit-categories.mjs [--dry-run]
import { readFileSync, writeFileSync } from 'node:fs'

const DRY = process.argv.includes('--dry-run')
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const hasPhrase = (text, phrases) => phrases.some(p => {
  const esc = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[^a-z0-9]+')
  return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, 'i').test(text)
})

// [slug, palavras-chave, fontes do feed que contam como evidência]
const RULES = [
  ['maquiagem', ['makeup', 'make over', 'makeover', 'beauty salon', 'hair salon', 'nail salon', 'nail art', 'nails', 'lipstick', 'facial', 'hairstyle', 'barber shop', 'glamour', 'salon', 'beauty', 'manicure', 'pedicure', 'spa day'], []],
  ['moda', ['dress up', 'dressup', 'fashion', 'outfit', 'wardrobe', 'boutique', 'stylist', 'fashion show', 'wedding dress', 'clothes', 'model dress', 'fashionista'], []],
  ['futebol', ['soccer', 'football', 'futsal', 'goalkeeper', 'free kick', 'penalty', 'world cup', 'worldcup', 'champions league', 'head soccer', 'penalty shootout', 'goal kick'], ['Soccer']],
  ['penaltis', ['penalty', 'penalties', 'free kick', 'penalty shootout', 'goal kick'], []],
  ['tiro', ['shooter', 'shooting', 'sniper', 'fps', 'gun', 'guns', 'rifle', 'pistol', 'blaster', 'bullet', 'gunner', 'tank', 'shoot them', 'shooting game', 'gun game', 'first person shooter', 'target shooting', 'archery king'], ['Shooting']],
  ['carros', ['car', 'cars', 'driving', 'driver', 'drift', 'drifting', 'taxi', 'formula', 'rally', 'highway', 'vehicle', 'supercar', 'supercars', 'monster truck', 'car simulator', 'car game', 'car racing', 'stunt car'], []],
  ['motos', ['motorcycle', 'motocross', 'motorbike', 'moto', 'dirt bike', 'superbike', 'atv', 'scooter', 'bike racing', 'moto racing'], []],
  ['caminhoes', ['truck', 'trucks', 'lorry', 'monster truck', 'cargo truck', 'truck simulator'], []],
  ['onibus', ['bus simulator', 'bus driver', 'bus driving', 'coach bus', 'city bus', 'school bus', 'bus game'], []],
  ['estacionamento', ['parking', 'park my', 'car parking', 'parking simulator', 'parking master'], []],
  ['policia', ['police', 'cop chase', 'police chase', 'police car', 'swat', 'officer'], []],
  ['bicicleta', ['bicycle', 'bmx', 'cycling', 'bike stunt', 'mountain bike', 'bike rider', 'bike game'], []],
  ['corrida', ['racing', 'race', 'racer', 'kart', 'endless runner', 'runner', 'run', 'parkour', 'subway surfers', 'running game', 'race game'], ['Racing']],
  ['esportes', ['basketball', 'tennis', 'golf', 'baseball', 'volleyball', 'boxing', 'skateboard', 'skateboarding', 'fishing', 'bowling', 'billiards', 'archery', 'arrow', 'cricket', 'rugby', 'hockey', 'table tennis', 'badminton', 'snooker', 'pool game', '8 ball'], ['Sports']],
  ['acao', ['fight', 'fighting', 'fighter', 'battle', 'combat', 'warrior', 'ninja', 'karate', 'superhero', 'stickman fight', 'brawl', 'arena', 'attack', 'warriors', 'kung fu', 'boxing'], ['Action', 'Fighting']],
  ['aventura', ['adventure', 'quest', 'rpg', 'explore', 'journey', 'treasure', 'dungeon', 'escape room', 'hidden object', 'pirate', 'knight', 'wizard', 'dragon', 'magic', 'mystery'], ['Adventure']],
  ['terror', ['horror', 'scary', 'ghost', 'haunted', 'creepy', 'nightmare', 'spooky', 'five nights', 'fnaf', 'granny', 'evil nun', 'scary teacher', 'dark house'], []],
  ['zumbis', ['zombie', 'zombies', 'undead', 'dead zone'], []],
  ['sobrevivencia', ['survival', 'survive', 'survivor', 'surviving', 'apocalypse', 'wasteland', 'last day'], []],
  ['guerra', ['war', 'army', 'soldier', 'military', 'world war', 'battlefield', 'tank battle', 'commando', 'tank war'], []],
  ['perseguicao', ['chase', 'pursuit', 'police chase', 'car chase', 'highway chase', 'escape police', 'getaway'], []],
  ['mundo-aberto', ['open world', 'sandbox', 'free roam', 'grand city', 'city simulator', 'life simulator', 'city crime', 'gta'], []],
  ['plataforma', ['platformer', 'platform game', 'obby', 'parkour', 'jump and run', 'jumping game', 'platform', 'sonic', 'mario'], []],
  ['dinossauros', ['dinosaur', 'dinosaurs', 'dino', 'jurassic', 't rex', 'trex', 'raptor'], []],
  ['fazenda', ['farm', 'farming', 'farmer', 'harvest', 'tractor'], []],
  ['estrategia', ['chess', 'checkers', 'tower defense', 'towerdefense', 'strategy', 'tactics', 'commander', 'empire', 'defense', 'defence'], []],
  ['construcao', ['builder', 'building', 'minecraft', 'construction', 'craft', 'crafting', 'sandbox', 'city builder', 'build'], []],
  ['simuladores', ['simulator', 'simulation', 'driving school', 'flight sim', 'sim'], []],
  ['cartas', ['solitaire', 'poker', 'blackjack', 'card game', 'cards', 'rummy', 'mahjong', 'klondike', 'uno'], []],
  ['memoria', ['memory', 'memorize', 'matching pairs', 'match pairs', 'concentration', 'memory game'], []],
  ['quebra-cabeca', ['puzzle', 'match 3', 'match-3', 'jigsaw', 'logic puzzle', 'merge', 'bubble shooter', 'tile', 'word puzzle', 'crossword', 'sudoku', 'sort', 'connect', 'block puzzle', 'brain test'], ['Puzzles']],
  ['raciocinio', ['logic', 'brain', 'quiz', 'trivia', 'word game', 'riddle', 'sudoku', 'crossword', 'chess', 'math'], []],
  ['matematica', ['math', 'maths', 'mathematics', 'number game', 'counting', 'addition', 'subtraction', 'multiplication', 'times tables', 'numbers'], []],
  ['educativos', ['educational', 'learning', 'abc', 'alphabet', 'preschool', 'kindergarten', 'school game', 'learn', 'education'], []],
  ['infantis', ['kids', 'kid', 'children', 'baby', 'toddler', 'preschool', 'kindergarten', 'coloring', 'for kids', 'baby games'], []],
  ['classicos', ['classic', 'retro', 'snake', 'tetris', 'pinball', 'minesweeper', 'arcade', 'pacman', 'pac man'], ['Arcade']],
  ['jogos-3d', ['3d'], ['3D']],
  ['dois-jogadores', ['2 player', 'two player', '2 players', '2player', 'versus', 'split screen', '2 player games'], ['2 Player']],
  ['multiplayer', ['multiplayer', 'io game', 'battle royale', 'pvp', 'online game', 'io'], ['Multiplayer']],
]
// Categorias em que a descrição original conta como evidência fraca (+2).
const DESC_OK = new Set(['futebol', 'tiro', 'maquiagem', 'moda', 'carros', 'motos', 'terror', 'zumbis', 'dinossauros', 'fazenda', 'cartas', 'memoria', 'matematica', 'caminhoes', 'policia', 'bicicleta'])

const ORDER = ['maquiagem', 'moda', 'futebol', 'carros', 'motos', 'corrida', 'esportes', 'acao', 'aventura', 'tiro',
  'estrategia', 'cartas', 'memoria', 'quebra-cabeca', 'raciocinio', 'construcao', 'simuladores', 'jogos-3d', 'infantis',
  'dois-jogadores', 'multiplayer', 'classicos', 'terror', 'sobrevivencia', 'mundo-aberto', 'caminhoes', 'estacionamento',
  'policia', 'onibus', 'fazenda', 'plataforma', 'dinossauros', 'zumbis', 'bicicleta', 'matematica', 'educativos',
  'guerra', 'perseguicao', 'penaltis']

function scoreGame(g) {
  const title = norm(g.title)
  const spamTags = g.tags.length > 18
  const tagsText = spamTags ? '' : norm(g.tags.join(' | '))
  const desc = norm(g.descriptionOriginal).slice(0, 600)
  const scores = {}
  for (const [slug, words, sources] of RULES) {
    let s = 0
    const squashed = title.replace(/[^a-z0-9]/g, '')
    if (hasPhrase(title, words) || words.some(w => w.length >= 6 && !w.includes(' ') && squashed.includes(w))) s += 10
    if (sources.includes(g.sourceCategory)) s += 6
    // Tag exata (a tag inteira é a palavra-chave) é evidência forte;
    // palavra dentro de uma tag composta é evidência média.
    if (!spamTags && g.tags.some(t => words.includes(norm(t).trim()))) s += 6
    else if (tagsText && hasPhrase(tagsText, words)) s += 4
    if (DESC_OK.has(slug) && hasPhrase(desc, words)) s += 2
    if (s) scores[slug] = s
  }
  // --- Podas de conflito (os erros que o utilizador viu) ---
  const drop = (...c) => c.forEach(x => delete scores[x])
  const titleHas = (...w) => hasPhrase(title, w)
  // Bubble shooter / match / connect é quebra-cabeça, não tiro.
  if (titleHas('bubble', 'match 3', 'match-3', 'connect', 'jigsaw', 'mahjong', 'solitaire') && !titleHas('gun', 'sniper', 'fps'))
    drop('tiro')
  // Pênalti/futebol: "shootout" não é jogo de tiro.
  if ((scores.futebol || 0) >= 10 && !titleHas('gun', 'sniper', 'fps', 'rifle', 'pistol'))
    drop('tiro')
  if (titleHas('basketball', 'baseball', 'tennis', 'golf', 'volleyball', 'hockey') && !titleHas('soccer', 'football'))
    drop('futebol', 'penaltis')
  // Tiro no título derruba futebol que só veio de tag/origem fraca.
  if (titleHas('shooter', 'shooting', 'sniper', 'gun', 'fps') && (scores.futebol || 0) < 10)
    drop('futebol', 'penaltis')
  // Maquiagem/moda no título: esporte/violência só de tag/origem sai.
  if (titleHas('makeup', 'makeover', 'make over', 'dress up', 'dressup', 'fashion', 'beauty', 'salon', 'nail', 'princess')) {
    for (const c of ['futebol', 'tiro', 'carros', 'motos', 'guerra', 'zumbis', 'terror', 'corrida', 'caminhoes', 'policia'])
      if ((scores[c] || 0) < 10) delete scores[c]
  }
  // Futebol americano não é futebol (soccer) para o público BR.
  if (titleHas('american football', 'nfl', 'touchdown')) drop('futebol', 'penaltis')
  // "World Cup" de maquiagem/arte não é futebol sem soccer/football no título.
  if (!titleHas('soccer', 'football', 'futsal') && (scores.maquiagem || scores.moda) && titleHas('world cup', 'eye art', 'makeup'))
    drop('futebol')
  // Carro de futebol (rocket league) mantém os dois; moto em título de
  // bicicleta e vice-versa: quem está no título manda.
  if (titleHas('bicycle', 'bmx') && !titleHas('moto', 'motorcycle', 'motocross')) drop('motos')
  if (titleHas('motocross', 'motorcycle') && !titleHas('bicycle', 'bmx')) drop('bicicleta')
  // Infantis: fonte Girls/Cooking sozinha não basta (inflava para 1625).
  if ((scores.infantis || 0) < 10 && !titleHas('kids', 'kid', 'baby', 'children', 'coloring', 'toddler')) {
    const tagKids = tagsText && hasPhrase(tagsText, ['kids', 'kid', 'baby', 'children'])
    if (!tagKids) delete scores.infantis
  }
  // Aventura genérica de tag (magic/dragon) sem título/fonte: fora.
  if ((scores.aventura || 0) === 4) delete scores.aventura
  if ((scores.acao || 0) === 4 && !titleHas('fight', 'battle', 'attack', 'arena')) delete scores.acao
  // Categoria específica sem evidência no título (<10: só fonte/tag) cai
  // quando o título declara outro gênero específico incompatível.
  // Ex.: "TOP DRIFT RACING" com fonte Soccer não é futebol; "Karate
  // Fighter" com tag Gun não é tiro; bicicleta com tag Bike não é moto.
  const SPECIFIC = ['futebol', 'tiro', 'maquiagem', 'moda', 'motos', 'caminhoes', 'policia', 'onibus',
    'estacionamento', 'bicicleta', 'dinossauros', 'fazenda', 'cartas', 'memoria', 'matematica', 'terror', 'zumbis', 'carros']
  const COMPAT = {
    carros: ['caminhoes', 'estacionamento', 'policia', 'onibus'],
    caminhoes: ['carros', 'estacionamento'], estacionamento: ['carros', 'caminhoes', 'policia'],
    policia: ['carros', 'estacionamento'], onibus: ['carros'], motos: [],
    futebol: [], tiro: ['guerra', 'zumbis', 'terror'], maquiagem: ['moda'], moda: ['maquiagem'],
    bicicleta: [], dinossauros: ['zumbis', 'terror'], fazenda: [], cartas: ['memoria', 'matematica'],
    memoria: ['cartas', 'matematica'], matematica: ['cartas', 'memoria'],
    terror: ['zumbis', 'tiro', 'dinossauros'], zumbis: ['terror', 'tiro', 'dinossauros'],
  }
  const titleCats = SPECIFIC.filter(c => (scores[c] || 0) >= 10)
  if (titleCats.length) {
    for (const c of SPECIFIC) {
      if ((scores[c] || 0) >= 10 || !scores[c]) continue
      const compat = titleCats.some(t => t === c || (COMPAT[t] || []).includes(c) || (COMPAT[c] || []).includes(t))
      if (!compat) delete scores[c]
    }
  }
  // Carro/moto/caminhão só de tag em jogo de moda/maquiagem/cozinha/
  // infantil é spam de tag (Barbie com tag Cars, bolo com tag Moto).
  if ((scores.moda || scores.maquiagem || titleHas('cake', 'cooking', 'barbie', 'baby', 'doll', 'princess', 'fashion', 'makeup'))) {
    for (const c of ['carros', 'motos', 'caminhoes']) if ((scores[c] || 0) < 10) delete scores[c]
  }
  // Luta no título sem arma no título: tiro de tag sai.
  if (titleHas('karate', 'boxing', 'kung fu', 'fighter', 'fighting') && !titleHas('gun', 'shooter', 'shooting', 'sniper', 'rifle'))
    drop('tiro')
  return scores
}

const FALLBACK = {
  Racing: 'corrida', Soccer: 'futebol', Sports: 'esportes', Action: 'acao', Adventure: 'aventura',
  Shooting: 'tiro', Puzzles: 'quebra-cabeca', Arcade: 'classicos', '3D': 'jogos-3d',
  Multiplayer: 'multiplayer', '2 Player': 'dois-jogadores', Fighting: 'acao', Girls: 'moda',
  Boys: 'acao', Cooking: 'jogos-de-cozinhar', Clicker: 'classicos', Hypercasual: 'classicos',
}

function newCategories(g) {
  const scores = scoreGame(g)
  let cats = Object.entries(scores).filter(([, s]) => s >= 6)
    .sort((a, b) => b[1] - a[1] || ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]))
    .map(([c]) => c)
  // Implicações seguras
  const add = c => { if (!cats.includes(c)) cats.push(c) }
  if (cats.includes('futebol')) add('esportes')
  if (cats.includes('penaltis') && !cats.includes('futebol')) cats = cats.filter(c => c !== 'penaltis')
  if (cats.includes('tiro')) add('acao')
  if (cats.some(c => ['quebra-cabeca', 'memoria', 'matematica'].includes(c))) add('raciocinio')
  if (cats.includes('caminhoes') || cats.includes('onibus')) add('carros')
  if (cats.includes('estacionamento')) add('carros')
  if (cats.length === 0) cats = [FALLBACK[g.sourceCategory] || 'aventura']
  cats = cats.slice(0, 8)
  // Coleções derivadas recalculadas
  const title = norm(g.title)
  const spamTags = g.tags.length > 18
  const tagsText = spamTags ? '' : norm(g.tags.join(' | '))
  const hay = `${title} ${tagsText}`
  const col = c => { if (!cats.includes(c)) cats.push(c) }
  // "8 Ball Pool" é tag spam em dezenas de jogos que não são sinuca:
  // só título ou tag exata Billiard/Pool/Snooker conta.
  const exactTag = (...ws) => !spamTags && g.tags.some(t => ws.includes(norm(t).trim()))
  if ((hasPhrase(title, ['billiard', 'billiards', 'billard', 'snooker', 'pool', 'sinuca', '8 ball'])) && !hasPhrase(title, ['pool party', 'pool float'])) col('jogos-de-sinuca')
  if (hasPhrase(title, ['mahjong']) || exactTag('mahjong')) col('jogos-de-mahjong')
  if (hasPhrase(hay, ['solitaire', 'klondike'])) col('jogos-de-paciencia')
  if (hasPhrase(hay, ['obby'])) col('jogos-de-obby')
  if (cats.includes('tiro') && cats.includes('jogos-3d')) col('jogos-de-tiro-3d')
  if (cats.includes('futebol') && cats.includes('dois-jogadores')) col('jogos-de-futebol-2-jogadores')
  const instr = `${g.instructionsOriginal} ${g.instructionsPt}`
  if (cats.includes('dois-jogadores') && /wasd/i.test(instr) && /arrow|seta/i.test(instr))
    col('jogos-para-dois-jogadores-no-mesmo-teclado')
  if (hasPhrase(title, ['dress up', 'dressup'])) col('jogos-de-vestir')
  if (hasPhrase(title, ['princess', 'princesa'])) col('jogos-de-princesa')
  if (hasPhrase(title, ['coloring', 'colorir', 'color book', 'glow paint', 'paint game'])) col('jogos-de-colorir')
  if (hasPhrase(title, ['cooking', 'cook', 'chef', 'restaurant', 'kitchen', 'burger', 'pizza', 'cake maker']) || exactTag('cooking') || g.sourceCategory === 'Cooking')
    col('jogos-de-cozinhar')
  // Celular / PC fraco: só tags reais de listas curtas (spam fora).
  if (!spamTags) {
    const tags = g.tags.map(t => t.toLowerCase())
    if (tags.includes('mobile') || tags.includes('android')) col('jogos-para-celular')
    const light = tags.some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t))
      || ['Hypercasual', 'Clicker'].includes(g.sourceCategory)
    const heavy = tags.some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t))
    if (light && !heavy) col('jogos-para-pc-fraco')
  }
  // Preservadas exatamente: curadoria Top 200 e coleção jogos-leves.
  if (g.editorRank) col('melhores-jogos')
  if (g.categories.includes('jogos-leves')) col('jogos-leves')
  return cats
}

// Descrição PT de template: regenerar só se a principal mudou e o texto
// segue o template conhecido (Top 200 curado nunca é tocado).
const CAT_PT = { carros: 'jogo de carros', motos: 'jogo de motos', corrida: 'jogo de corrida', futebol: 'jogo de futebol', esportes: 'jogo de esportes', acao: 'jogo de ação', aventura: 'jogo de aventura', tiro: 'jogo de tiro', estrategia: 'jogo de estratégia', cartas: 'jogo de cartas', memoria: 'jogo de memória', 'quebra-cabeca': 'jogo de quebra-cabeça', raciocinio: 'jogo de raciocínio', construcao: 'jogo de construção', simuladores: 'jogo simulador', 'jogos-3d': 'jogo 3D', infantis: 'jogo infantil', maquiagem: 'jogo de maquiagem', moda: 'jogo de moda e vestir', 'dois-jogadores': 'jogo para dois jogadores', multiplayer: 'jogo multiplayer', classicos: 'jogo clássico', terror: 'jogo de terror', sobrevivencia: 'jogo de sobrevivência', 'mundo-aberto': 'jogo de mundo aberto', caminhoes: 'jogo de caminhão', estacionamento: 'jogo de estacionamento', policia: 'jogo de polícia', onibus: 'jogo de ônibus', fazenda: 'jogo de fazenda', plataforma: 'jogo de plataforma', dinossauros: 'jogo de dinossauros', zumbis: 'jogo de zumbis', bicicleta: 'jogo de bicicleta', matematica: 'jogo de matemática', educativos: 'jogo educativo', guerra: 'jogo de guerra', perseguicao: 'jogo de perseguição', penaltis: 'jogo de pênaltis', 'jogos-de-cozinhar': 'jogo de cozinhar' }
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const isTemplate = (g) => !g.editorRank && (
  g.descriptionPt.startsWith(`${g.title} é um `) ||
  g.descriptionPt.startsWith(`Jogue ${g.title} grátis`) ||
  g.descriptionPt.startsWith(`Entre em ${g.title},`))
function regenDescription(g, cats) {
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

const before = {}, after = {}, removed = {}, added = {}
let changed = 0, primaryChanged = 0, descRegen = 0
const examples = []
for (const g of games) {
  for (const c of g.categories) before[c] = (before[c] || 0) + 1
  const cats = newCategories(g)
  for (const c of cats) after[c] = (after[c] || 0) + 1
  const oldSet = new Set(g.categories), newSet = new Set(cats)
  for (const c of oldSet) if (!newSet.has(c)) removed[c] = (removed[c] || 0) + 1
  for (const c of newSet) if (!oldSet.has(c)) added[c] = (added[c] || 0) + 1
  if (JSON.stringify(cats) !== JSON.stringify(g.categories)) {
    changed++
    if (cats[0] !== g.categories[0]) {
      primaryChanged++
      if (examples.length < 40 && (oldSet.has('futebol') !== newSet.has('futebol') || oldSet.has('tiro') !== newSet.has('tiro') || primaryChanged % 97 === 0))
        examples.push(`${g.title} | ${g.categories.join(',')} -> ${cats.join(',')}`)
      if (isTemplate(g)) { g.descriptionPt = regenDescription(g, cats); descRegen++ }
    }
    g.categories = cats
  }
}
// Integridade: sem duplicados, todos com categoria, coleções preservadas.
for (const key of ['id', 'slug', 'thumbUrl']) {
  const s = new Set(games.map(g => String(g[key])))
  if (s.size !== games.length) throw new Error(`duplicados em ${key}`)
}
if (games.some(g => !g.categories.length)) throw new Error('jogo sem categoria')
const top200 = games.filter(g => g.editorRank)
if (top200.length !== 200 || top200.some(g => !g.categories.includes('melhores-jogos')))
  throw new Error('Top 200 / melhores-jogos quebrado')
if (games.filter(g => g.categories.includes('jogos-leves')).length !== (before['jogos-leves'] || 0))
  throw new Error('jogos-leves alterado')

const allCats = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()
console.log(`jogos: ${games.length} | categorias alteradas: ${changed} | principal mudou: ${primaryChanged} | descrições regeneradas: ${descRegen}`)
console.log('categoria | antes -> depois | removidos | adicionados')
for (const c of allCats)
  console.log(`${c} | ${before[c] || 0} -> ${after[c] || 0} | -${removed[c] || 0} | +${added[c] || 0}`)
console.log('\nexemplos:\n' + examples.join('\n'))
if (!DRY) {
  writeFileSync('src/data/games.json', JSON.stringify(games, null, 1) + '\n')
  console.log('\nsrc/data/games.json atualizado')
} else console.log('\n(dry-run, nada gravado)')
