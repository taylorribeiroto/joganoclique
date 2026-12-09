// Prerender/SSG: gera HTML estático por rota (home, categorias com jogos,
// jogos, páginas institucionais) com title/meta/canonical/OG/JSON-LD +
// conteúdo de fallback para crawlers. Categorias vazias e /admin: noindex,
// fora do sitemap. Também gera dist/data/index.json (índice leve) e
// dist/data/details.json, buscados de forma preguiçosa pelo app — o
// catálogo completo NÃO entra no bundle JS inicial.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { getPcControls, pcControlFallback } from './pc-controls.mjs'
import { computeRelatedGames } from './related-games.mjs'
const daily = JSON.parse(readFileSync('src/data/daily-challenge.json', 'utf8'))
const racing = JSON.parse(readFileSync('src/data/racing-picks.json', 'utf8'))
const shortcuts = JSON.parse(readFileSync('src/data/home-shortcuts.json', 'utf8'))
const mobile = JSON.parse(readFileSync('src/data/mobile-picks.json', 'utf8'))
const mobileBySlug = new Map(mobile.games.map(entry => [entry.slug, entry]))
const duo = JSON.parse(readFileSync('src/data/local-duo.json', 'utf8'))
const duoBySlug = new Map(duo.games.map(entry => [entry.slug, entry]))
const football = JSON.parse(readFileSync('src/data/football.json', 'utf8'))
const footballExcluded = new Set(football.excludeFromFootball)
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8')).map(game => {
  if (!footballExcluded.has(game.slug) || !game.categories.includes('futebol')) return game
  const remaining = game.categories.filter(category => category !== 'futebol')
  return { ...game, categories: remaining.length ? remaining : game.categories }
})
const gameBySlug = new Map(games.map(game => [game.slug, game]))
const relatedBySlug = computeRelatedGames(games, racing.groups.map(group => group.games.map(game => game.slug)))
const pcBySlug = Object.fromEntries(games.map(g => [g.slug, getPcControls(g)]))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const SITE = process.env.VITE_SITE_URL || 'https://joganoclique.top'
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const template = readFileSync('dist/index.html', 'utf8')
const urls = []
function page(path, title, desc, body, jsonld, noindex = false, ogImage = null) {
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(desc)}"/>`)
    .replace('</head>', `<link rel="canonical" href="${SITE}${path}"/>`
      + `<meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(desc)}"/>`
      + `<meta property="og:type" content="website"/><meta property="og:url" content="${SITE}${path}"/>`
      + (ogImage ? `<meta property="og:image" content="${esc(ogImage)}"/>` : '')
      + (noindex ? '<meta name="robots" content="noindex,nofollow"/>' : '<meta name="robots" content="index,follow"/>')
      + (jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '') + '</head>')
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = path === '/' ? 'dist/index.html' : join('dist', path, 'index.html')
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html)
  if (!noindex) urls.push(SITE + path)
}
const card = g => `<article><a href="/jogo/${g.slug}/"><img src="${g.thumbUrl}" alt="Jogar ${esc(g.title)} online grátis" width="512" height="384" loading="lazy"/><h3>${esc(g.title)}</h3></a></article>`
const duoKeys = entry => `<p><strong>Jogador 1:</strong> ${esc(entry.players[0])}</p><p><strong>Jogador 2:</strong> ${esc(entry.players[1])}</p>`
const catLinks = cats.filter(c => games.some(g => g.categories.includes(c.slug)))
  .map(c => `<a href="/categoria/${c.slug}/">${esc(c.label)}</a>`).join(' ')
const homeShortcuts = '<nav aria-label="Escolha o que jogar"><h2>Escolha o que jogar</h2><ul>'
  + shortcuts.map(item => `<li><a href="/categoria/${item.slug}/">${esc(item.label)}</a><p>${esc(item.tip)}</p></li>`).join('')
  + '</ul></nav>'
page('/', 'Joga no Clique — Jogos Online Grátis Sem Baixar',
  'Jogue jogos online grátis sem baixar: corrida, futebol, ação, aventura, jogos para celular e computador. Clicou, jogou, se divertiu.',
  `<h1>Jogos online grátis, sem baixar</h1><p>Clicou, jogou, se divertiu.</p>${homeShortcuts}<section><h2>${esc(daily.name)}</h2><p>${esc(daily.intro)}</p><a href="${daily.path}">Jogar desafio diário</a></section><nav>${catLinks}</nav>${games.slice(0, 120).map(card).join('')}`,
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Joga no Clique', url: SITE + '/', slogan: 'Clicou, jogou, se divertiu.' })
let catsWithGames = 0
for (const c of cats) {
  const list = games.filter(g => g.categories.includes(c.slug))
  const priority = new Map((football.first[c.slug] || []).map((slug, i) => [slug, i]))
  if (priority.size) list.sort((a, b) => (priority.get(a.slug) ?? Infinity) - (priority.get(b.slug) ?? Infinity))
  const related = football.related[c.slug]
  const guide = related ? `<aside><p>${esc(related.tip)}</p><a href="/categoria/${related.slug}/">${esc(related.label)}</a></aside>` : ''
  if (list.length) catsWithGames++
  const samePc = c.slug === 'dois-jogadores'
  const playable = new Map(list.map(game => [game.slug, game]))
  const local = samePc ? duo.games.filter(item => playable.has(item.slug)) : []
  const phone = c.slug === 'jogos-para-celular' ? mobile.games.filter(item => playable.has(item.slug)) : []
  const race = c.slug === 'corrida'
  const raceGroups = race ? racing.groups.map(group => ({
    ...group, picks: group.games.filter(entry => playable.has(entry.slug)),
  })).filter(group => group.picks.length) : []
  const shown = new Set([...local, ...phone, ...raceGroups.flatMap(group => group.picks)].map(item => item.slug))
  const raceBlock = raceGroups.length
    ? `<section aria-labelledby="escolha-corrida"><h2 id="escolha-corrida">Escolha sua corrida</h2><nav aria-label="Tipos de corrida">${raceGroups.map(group => `<a href="#${group.id}">${esc(group.title)}</a>`).join(' ')}</nav>${raceGroups.map(group => `<section><h3 id="${group.id}">${esc(group.title)}</h3><p>${esc(group.intro)}</p><ul>${group.picks.map(entry => `<li><a href="/jogo/${entry.slug}/">${esc(playable.get(entry.slug).title)}</a><p>${esc(entry.tip)}</p></li>`).join('')}</ul></section>`).join('')}</section><h2>Mais jogos de corrida</h2>`
    : ''
  const intro = race ? racing.intro : c.intro
  const mobileBlock = phone.length
    ? `<section aria-labelledby="jogos-de-toque"><h2 id="jogos-de-toque">${esc(mobile.title)}</h2><p>${esc(mobile.intro)}</p>${phone.map(entry => `<article><h3><a href="/jogo/${entry.slug}/">${esc(playable.get(entry.slug).title)}</a></h3><p>${esc(entry.kind)}</p><p>${esc(entry.touch)}</p></article>`).join('')}</section><h2>Mais jogos para celular</h2>`
    : ''
  const duoBlock = local.length
    ? `<section aria-labelledby="mesmo-pc"><h2 id="mesmo-pc">${esc(duo.title)}</h2><p>${esc(duo.intro)}</p>${local.map(entry => `<article><h3><a href="/jogo/${entry.slug}/">${esc(playable.get(entry.slug).title)}</a></h3><p>${esc(entry.kind)}</p>${duoKeys(entry)}</article>`).join('')}</section><h2>Mais jogos para dois</h2>`
    : ''
  const categoryTitle = race ? racing.title : phone.length ? 'Jogos para Celular Grátis Sem Baixar — Joga no Clique' : samePc ? 'Jogos para 2 Jogadores Online Grátis — Joga no Clique' : `${c.label} Online Grátis — Joga no Clique`
  page('/categoria/' + c.slug + '/', categoryTitle,
    race ? intro : `${intro} Clicou, jogou, se divertiu.`.slice(0, 300),
    `<h1>${esc(c.label)}</h1><p>${esc(intro)}</p>${raceBlock}${guide}${duoBlock}${mobileBlock}${list.length ? list.filter(g => !shown.has(g.slug)).slice(0, 160).map(card).join('') : '<p>Novos jogos em breve.</p>'}`,
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.label, url: SITE + '/categoria/' + c.slug + '/', description: intro },
    list.length === 0, list[0]?.thumbUrl)
}
for (const g of games) {
  const pc = pcBySlug[g.slug]
  const mobileEntry = mobileBySlug.get(g.slug)
  const phoneHelp = mobileEntry ? `<section><h2>Como jogar no celular</h2><p>${esc(mobileEntry.touch)}</p><a href="/categoria/jogos-para-celular/#jogos-de-toque">Mais jogos de toque para celular</a></section>` : ''
  const duoEntry = duoBySlug.get(g.slug)
  const samePcHelp = duoEntry ? `<section><h2>Como jogar em dupla no mesmo PC</h2>${duoKeys(duoEntry)}<a href="/categoria/dois-jogadores/#mesmo-pc">Mais jogos para dois no mesmo computador</a></section>` : ''
  const computerHelp = pc.description || (pc.labels.length
    ? 'Controles informados: ' + pc.labels.join(' · ') + '. Confira a função de cada comando no tutorial do jogo.'
    : pcControlFallback)
  const similar = relatedBySlug.get(g.slug).map(slug => gameBySlug.get(slug))
  page('/jogo/' + g.slug + '/', `${g.title} — Jogar Online Grátis | Joga no Clique`,
    `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0, 300),
    `<h1>${esc(g.title)}</h1><img src="${g.thumbUrl}" alt="Imagem do jogo ${esc(g.title)}" width="512" height="384"/><p>${esc(g.descriptionPt)}</p><h2>Como jogar no computador</h2><p>${esc(computerHelp)}</p><h2>Instruções do jogo</h2><p>${esc(g.instructionsPt)}</p>${samePcHelp}${phoneHelp}`
    + `<nav>${g.categories.map(c => `<a href="/categoria/${c}/">${esc(cats.find(x => x.slug === c)?.label || c)}</a>`).join(' ')}</nav>`
    + `<section id="jogos-semelhantes"><h2>Jogos semelhantes</h2>${similar.map(card).join('')}</section>`,
    { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'] },
    false, g.thumbUrl)
}
page(daily.path, daily.title, daily.intro,
  `<article><h1>${esc(daily.name)}: desafio diário de memória</h1><p>${esc(daily.intro)}</p><h2>Como jogar</h2><p>Vire duas cartas por vez para encontrar os pares. São 1.000 pontos se você resolver em seis jogadas; cada jogada extra tira 75 pontos. O melhor resultado fica no seu navegador. A partida muda à meia-noite no horário de Brasília.</p><a href="/">Ver todos os jogos</a></article>`,
  { '@context': 'https://schema.org', '@type': 'VideoGame', name: daily.name, url: SITE + daily.path, description: daily.intro, genre: 'Jogo da memória', gamePlatform: 'Web browser', inLanguage: 'pt-BR', isAccessibleForFree: true })
const institutional = [['/sobre/', 'Sobre'], ['/contato/', 'Contato'], ['/privacidade/', 'Política de Privacidade'], ['/cookies/', 'Política de Cookies'], ['/termos/', 'Termos de Uso'], ['/direitos-autorais/', 'Direitos Autorais']]
for (const [path, title] of institutional)
  page(path, `${title} — Joga no Clique`, `${title} do portal Joga no Clique.`, `<h1>${title}</h1>`, null)
page('/admin/', 'Admin — Joga no Clique', 'Painel administrativo.', '<h1>Painel Administrativo</h1>', null, true)
page('/favoritos/', 'Meus Favoritos — Joga no Clique', 'Seus jogos favoritos.', '<h1>Meus Favoritos</h1>', null, true)
page('/historico/', 'Histórico — Joga no Clique', 'Jogos que você jogou neste aparelho.', '<h1>Histórico</h1>', null, true)
page('/perfil/', 'Meu Perfil — Joga no Clique', 'Seus dados de jogador salvos neste aparelho.', '<h1>Meu Perfil</h1>', null, true)
// 404 profissional (GitHub Pages serve /404.html em rotas desconhecidas)
{
  const html = template
    .replace(/<title>.*?<\/title>/, '<title>Página não encontrada — Joga no Clique</title>')
    .replace('</head>', '<meta name="robots" content="noindex,nofollow"/></head>')
    .replace('<div id="root"></div>', '<div id="root"><h1>Página não encontrada</h1><p>O jogo ou a página que você procura não existe ou foi removido.</p><p><a href="/">Voltar aos jogos</a></p></div>')
  writeFileSync('dist/404.html', html)
}
// Dados preguiçosos do catálogo (fora do bundle JS)
mkdirSync('dist/data', { recursive: true })
const isMobile = g => g.tags.some(t => ['mobile', 'android'].includes(t.toLowerCase()))
const isLight = g => (g.tags.some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t.toLowerCase()))
  || ['Hypercasual', 'Clicker'].includes(g.sourceCategory))
  && !g.tags.some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t.toLowerCase()))
writeFileSync('dist/data/index.json', JSON.stringify({
  games: games.map(g => ({
    id: g.id, slug: g.slug, title: g.title, thumbUrl: g.thumbUrl, categories: g.categories,
    featured: g.featured, feedOrder: g.feedOrder, sourceCategory: g.sourceCategory,
    mobile: isMobile(g), light: isLight(g),
  })),
}))
mkdirSync('dist/data/game', { recursive: true })
const details = Object.fromEntries(games.map(g => [g.slug, {
    descriptionPt: g.descriptionPt, instructionsPt: g.instructionsPt, embedUrl: g.embedUrl, pcControls: pcBySlug[g.slug], relatedSlugs: relatedBySlug.get(g.slug),
    width: g.width, height: g.height, tags: g.tags,
    embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, validatedAt: g.validatedAt,
  }]))
for (const [slug, detail] of Object.entries(details)) {
  writeFileSync(join('dist/data/game', slug + '.json'), JSON.stringify(detail))
}
writeFileSync('dist/data/details.json', JSON.stringify({ games: details }))
// Sitemap: um arquivo até 5000 URLs; acima disso, índice + partes.
const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`
if (urls.length <= 5000) {
  writeFileSync('dist/sitemap.xml', urlset(urls))
} else {
  const parts = []
  for (let i = 0; i < urls.length; i += 5000) {
    const name = `sitemap-${parts.length + 1}.xml`
    writeFileSync('dist/' + name, urlset(urls.slice(i, i + 5000)))
    parts.push(name)
  }
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.map(n => `<sitemap><loc>${SITE}/${n}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`)
}
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Prerender: ${urls.length} URLs públicas indexáveis (1 home + ${catsWithGames} categorias com jogos + ${games.length} jogos do catálogo + 1 desafio diário + ${institutional.length} institucionais)`)
