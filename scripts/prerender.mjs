// Prerender/SSG: gera HTML estático por rota (home, categorias com jogos,
// jogos, páginas institucionais) com title/meta/canonical/OG/JSON-LD +
// conteúdo de fallback para crawlers. Categorias vazias e /admin: noindex,
// fora do sitemap. Também gera dist/data/index.json (índice leve) e
// dist/data/details.json, buscados de forma preguiçosa pelo app — o
// catálogo completo NÃO entra no bundle JS inicial.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
const rawGames = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
// Onda 2 SEO: dicas/FAQ em src/data/game-enrichment.json, sem editar games.json; editorRank tem prioridade.
const enrichment = existsSync('src/data/game-enrichment.json') ? JSON.parse(readFileSync('src/data/game-enrichment.json', 'utf8')).games || {} : {}
let enrichedCount = 0
const games = rawGames.map(g => { if (g.tipsPt?.length || !enrichment[g.slug]) return g; enrichedCount++; return { ...g, tipsPt: enrichment[g.slug].tipsPt, faqPt: enrichment[g.slug].faqPt } })
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const guides = JSON.parse(readFileSync('src/data/guides.json', 'utf8'))
const careerCopy = JSON.parse(readFileSync('src/vida-de-craque/career-page-copy.json', 'utf8'))
const SITE = process.env.VITE_SITE_URL || 'https://joganoclique.top'
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
// Preload da fonte principal (subset latin, o usado em pt-BR): o nome
// tem hash e só existe após o vite build, por isso entra aqui e não no
// index.html. Sem o arquivo, segue sem preload (nunca quebra o build).
const fontFile = readdirSync('dist/assets').find(f => /^plus-jakarta-sans-latin-wght-normal-.*\.woff2$/.test(f))
const template = readFileSync('dist/index.html', 'utf8')
  .replace('</head>', (fontFile ? `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${fontFile}"/>` : '') + '</head>')
const urls = []
// preloadImage=false mantém og:image mas não disputa banda com o LCP
// real (ex.: guias, cuja página no app não tem imagem hero).
// lastmod=null omite <lastmod> no sitemap: sem data real conhecida,
// não inventar a data do build.
function page(path, title, desc, body, jsonld, noindex = false, ogImage = null, lastmod = null, preloadImage = true, extraHead = '') {
  page.lastmod = lastmod
  const preloadSrc = path === '/vida-de-craque/'
    ? (process.env.BASE_PATH || '/').replace(/\/?$/, '/') + 'vida-de-craque-media/estadio-carreira.webp'
    : (preloadImage ? ogImage : null)
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(desc)}"/>`)
    .replace('</head>', `<link rel="canonical" href="${SITE}${path}"/>`
      + `<meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(desc)}"/>`
      + `<meta property="og:type" content="website"/><meta property="og:url" content="${SITE}${path}"/>`
      + `<meta property="og:site_name" content="Joga no Clique"/><meta property="og:locale" content="pt_BR"/>`
      + `<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${esc(title)}"/><meta name="twitter:description" content="${esc(desc)}"/>`
      + (ogImage ? `<meta name="twitter:image" content="${esc(ogImage)}"/>` : '')
      + (ogImage ? `<meta property="og:image" content="${esc(ogImage)}"/><meta property="og:image:width" content="512"/><meta property="og:image:height" content="384"/><meta property="og:image:alt" content="${esc(title)}"/>` + (preloadImage ? `<link rel="preload" as="image" href="${esc(ogImage)}" fetchpriority="high"/>` : '') : '')
      + extraHead
                   + (preloadSrc ? '<link rel="preload" as="image" href="' + esc(preloadSrc) + '" fetchpriority="high"/>' : '')
      + (noindex ? '<meta name="robots" content="noindex,nofollow"/>' : '<meta name="robots" content="index,follow"/>')
      + (jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '') + '</head>')
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = path === '/' ? 'dist/index.html' : join('dist', path, 'index.html')
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html)
  if (!noindex) urls.push([SITE + path, page.lastmod])
}
const TODAY = new Date().toISOString().slice(0, 10)
const anchor = c => c.seo ? c.seo.charAt(0).toUpperCase() + c.seo.slice(1) : c.label
const catBySlug = Object.fromEntries(cats.map(c => [c.slug, c]))
const PRIORITY = ['carros','futebol','corrida','motos','dois-jogadores','acao','infantis','maquiagem','moda','terror','zumbis','jogos-para-celular','jogos-para-pc-fraco']
const RELATED = {
  carros: ['corrida','estacionamento','caminhoes','policia','jogos-3d','simuladores'],
  motos: ['corrida','bicicleta','carros','jogos-3d'],
  corrida: ['carros','motos','jogos-3d','jogos-leves','jogos-para-celular'],
  futebol: ['penaltis','jogos-de-futebol-2-jogadores','esportes','dois-jogadores'],
  'dois-jogadores': ['jogos-para-dois-jogadores-no-mesmo-teclado','jogos-de-futebol-2-jogadores','futebol','multiplayer'],
  acao: ['tiro','jogos-de-tiro-3d','guerra','aventura','zumbis'],
  infantis: ['jogos-de-natal','educativos','jogos-de-colorir','jogos-de-cozinhar','maquiagem','matematica'],
  'jogos-de-natal': ['infantis','educativos','jogos-de-colorir','jogos-de-cozinhar','memoria'],
  maquiagem: ['moda','jogos-de-vestir','jogos-de-princesa','infantis'],
  moda: ['maquiagem','jogos-de-vestir','jogos-de-princesa'],
  terror: ['zumbis','sobrevivencia','acao','aventura'],
  zumbis: ['terror','sobrevivencia','tiro','guerra'],
  'jogos-para-celular': ['jogos-leves','jogos-para-pc-fraco','melhores-jogos','corrida'],
  'jogos-para-pc-fraco': ['jogos-leves','jogos-para-celular','quebra-cabeca','classicos'],
  'melhores-jogos': ['jogos-para-celular','jogos-leves','carros','futebol','acao'],
}
const exploreLinks = slugs => [...new Set(slugs)].filter(x => catBySlug[x])
  .slice(0, 10).map(x => `<a href="/categoria/${x}/">${esc(anchor(catBySlug[x]))}</a>`).join(' ')
const breadcrumb = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) =>
  ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) })
const card = g => `<article><a href="/jogo/${g.slug}/"><img src="${g.thumbUrl}" alt="Jogar ${esc(g.title)} online grátis" width="512" height="384" loading="lazy" decoding="async"/><h3>${esc(g.title)}</h3></a></article>`
const catLinks = cats.filter(c => games.some(g => g.categories.includes(c.slug)))
  .map(c => `<a href="/categoria/${c.slug}/">${esc(anchor(c))}</a>`).join(' ')
const curated = [...games].filter(g => g.editorRank).sort((a, b) => a.editorRank - b.editorRank)
const isMobileTag = g => g.tags.some(t => ['mobile', 'android'].includes(t.toLowerCase()))
const isLightTag = g => (g.tags.some(t => ['2d', 'hypercasual', 'clicker', 'casual'].includes(t.toLowerCase())) || ['Hypercasual', 'Clicker'].includes(g.sourceCategory)) && !g.tags.some(t => ['3d', '3d games', 'webgl', 'unity3d', 'unity'].includes(t.toLowerCase()))
const byRank = (a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder
const guideGames = (guide, n = 24) => {
  const pool = games.filter(g => g.categories.some(c => guide.categories.includes(c)))
  const preferred = guide.prefer === 'mobile' ? pool.filter(isMobileTag) : guide.prefer === 'light' ? pool.filter(isLightTag) : []
  const seen = new Set()
  return [...preferred.sort(byRank), ...pool.sort(byRank)].filter(g => !seen.has(g.slug) && seen.add(g.slug)).slice(0, n)
}
const guideLinks = guides.map(g => `<a href="/guias/${g.slug}/">${esc(g.title)}</a>`).join(' ')
// Guias relacionados/de categoria: mesmo critério de src/catalog.ts
// (relatedGuides/guidesForCategory/guidesForCategories) — sincronia manual.
const relatedGuides = (guide, n = 6) => {
  const mine = new Set([...guide.categories, ...guide.related])
  return guides.map((g, i) => ({ g, i, score: g.categories.filter(c => guide.categories.includes(c)).length * 3
      + [...g.categories, ...g.related].filter(c => mine.has(c)).length }))
    .filter(x => x.g.slug !== guide.slug && x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i).slice(0, n).map(x => x.g)
}
const guidesForCategories = (slugs, n = 4) => guides
  .map((g, i) => ({ g, i, score: slugs.reduce((sum, slug) => sum + (g.categories.includes(slug) ? 2 : g.related.includes(slug) ? 1 : 0), 0) }))
  .filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, n).map(x => x.g)
const guideNav = list => list.map(g => `<a href="/guias/${g.slug}/">${esc(g.title)}</a>`).join(' ')
const ORG = { '@type': 'Organization', '@id': SITE + '/#organization', name: 'Joga no Clique', url: SITE + '/',
  logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 } }
page('/', 'Jogos Online Grátis Sem Baixar — 5.000 Jogos | Joga no Clique',
  '5.000 jogos online grátis sem baixar e sem cadastro: corrida, futebol, ação, maquiagem, jogos para celular e PC fraco. Clicou, jogou, se divertiu.',
  `<h1>Jogos online grátis, sem baixar</h1><p><strong>Joga no Clique</strong> — portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar e sem cadastro, no celular ou no computador.</p><h2>Vida de Craque: simulador de carreira de jogador</h2><p>Crie seu atleta e faça escolhas dentro e fora de campo até a aposentadoria, grátis e sem baixar. <a href="/vida-de-craque/">Jogar Vida de Craque online grátis</a> ou leia o <a href="/guias/simulador-de-carreira-de-jogador-online/">guia do simulador de carreira de jogador</a>.</p><h2>Melhores jogos — Seleção da casa</h2><p>Escolhas do editor: curadoria de qualidade, não ranking de audiência.</p><h2>Guias de jogos</h2><nav><a href="/guias/">Todos os guias</a> ${guideLinks}</nav><h2>Jogos online grátis por categoria</h2><nav>${exploreLinks(PRIORITY)}</nav><nav>${catLinks}</nav>${curated.slice(0, 120).map(card).join('')}`,
  // Sem SearchAction: a busca interna é estado da SPA, sem URL própria
  // verificável (sem ?q= nem rota /buscar) — declarar seria inventar.
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Joga no Clique', url: SITE + '/', slogan: 'Clicou, jogou, se divertiu.', inLanguage: 'pt-BR', publisher: { '@id': SITE + '/#organization' } },
    { ...ORG, slogan: 'Clicou, jogou, se divertiu.', image: SITE + '/icon-512.png' },
    { '@type': 'ItemList', name: 'Melhores jogos online grátis — Seleção da casa', itemListElement: curated.slice(0, 20).map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/jogo/' + g.slug + '/' })) },
  ] }, false, curated[0]?.thumbUrl)
let catsWithGames = 0
for (const c of cats) {
  const NATAL_ORDER = ["santa-matching-game","santa-cooking","christmas-girls-dress-up","fashion-girls-christmas-party","christmas-coloring-game-2","hippo-christmas-calendar","cooking-golden-santa-bread","baking-with-santa","christmas-cupcake-maker","pony-sisters-christmas","baby-taylor-christmas-reindeer-fun","santa-match-game","xmas-memory-match","christmas-girl-dressup","christmas-fashion-nail","fashion-box-christmas-diva","christmas-onet-connect","duo-family-santa","mr-santa-run-2","christmas-bridge-runner","christmas-furious","ski-xmas","christmas-truck-run-festive-endless-racing-fun","huggybros-christmas","xmas-rooftop-battles","santa-fiity-special","grench-vs-santa","xmas-candy-survival-game","kick-the-snowman-xmas","xmas-war-multiplayer"]
  const list = games.filter(g => g.categories.includes(c.slug)).sort((a, b) => c.slug === 'jogos-de-natal'
    ? NATAL_ORDER.indexOf(a.slug) - NATAL_ORDER.indexOf(b.slug)
    : (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)
  if (list.length) catsWithGames++
  // Mesma FAQ no corpo visível, no app (CategoryPage) e no schema:
  // FAQPage sem conteúdo visível correspondente viola a diretriz do Google.
  const catFaq = c.faq?.length ? c.faq : [
    { q: c.label + ' são grátis?', a: 'Sim, todos os jogos desta categoria são gratuitos, sem baixar e sem cadastro, direto no navegador.' },
    { q: 'Dá para jogar no celular?', a: 'Sim. Use o filtro Celular nesta página para ver só os jogos compatíveis com toque, ou o filtro PC fraco para aparelhos mais simples.' },
  ]
  const catGuides = guidesForCategories([c.slug], 4)
  page('/categoria/' + c.slug + '/', c.metaTitle || `${c.label} Online Grátis — Joga no Clique`,
    (c.metaDescription || `${c.intro} Clicou, jogou, se divertiu.`).replace('{count}', String(list.length)).slice(0, 300),
    `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <span>${esc(c.label)}</span></nav><h1>${esc(anchor(c))} sem baixar</h1><p>${esc(c.intro)}</p>${list.length ? list.slice(0, 160).map(card).join('') : '<p>Novos jogos em breve.</p>'}`
    + (c.body?.length ? `<h2>${esc(anchor(c))} no Joga no Clique</h2>${c.body.map(p => `<p>${esc(p)}</p>`).join('')}` : '')
    + (c.slug === 'futebol' ? `<h2>Vida de Craque: simulador de carreira de jogador</h2><p>Quer viver a vida de jogador de futebol? <a href="/vida-de-craque/">Jogue Vida de Craque online grátis</a>, o jogo original do Joga no Clique: da criação do atleta à aposentadoria, sem baixar. Veja também o <a href="/guias/simulador-de-carreira-de-jogador-online/">guia do simulador de carreira de jogador</a>.</p>` : '')
    + (catGuides.length ? `<h2>Guias para escolher o que jogar</h2><nav>${guideNav(catGuides)}</nav>` : '')
    + `<h2>Perguntas frequentes</h2>${catFaq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`
    + `<h2>Explore também</h2><nav>${exploreLinks([...(RELATED[c.slug] || []), ...cats.filter(x => x.collection && x.slug !== c.slug).map(x => x.slug)])}</nav>`,
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', name: c.label, url: SITE + '/categoria/' + c.slug + '/', description: c.intro, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#website' } },
      { '@type': 'ItemList', name: anchor(c), itemListElement: list.slice(0, 20).map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/jogo/' + g.slug + '/' })) },
      { '@type': 'FAQPage', mainEntity: catFaq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      breadcrumb([['Início', '/'], [c.label, '/categoria/' + c.slug + '/']]),
    ] },
    list.length === 0, list[0]?.thumbUrl)
}
for (const g of games) {
  const similar = games.filter(x => x.slug !== g.slug && x.categories.some(c => g.categories.includes(c) && !['melhores-jogos', 'jogos-leves'].includes(c)))
    .sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder).slice(0, 8)
  page('/jogo/' + g.slug + '/', g.title.length <= 38 ? `${g.title} — Jogar Online Grátis Sem Baixar | Joga no Clique` : `${g.title} — Jogar Online Grátis | Joga no Clique`,
    `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0, 300),
    `<h1>${esc(g.title)}</h1>${g.editorRank ? `<p>Escolha do editor — Seleção da casa do Joga no Clique #${g.editorRank}.</p>` : ''}<img src="${g.thumbUrl}" alt="Imagem do jogo ${esc(g.title)}" width="512" height="384"/><p>${esc(g.descriptionPt)}</p><h2>Como jogar</h2><p>${esc(g.instructionsPt)}</p>`
    + (g.tipsPt?.length ? `<h2>Dicas para jogar melhor</h2><ul>${g.tipsPt.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + (g.faqPt?.length ? `<h2>Perguntas frequentes</h2>${g.faqPt.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : '')
    + `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <a href="/categoria/${g.categories[0]}/">${esc(catBySlug[g.categories[0]]?.label || g.categories[0])}</a> &gt; <span>${esc(g.title)}</span></nav>`
    + `<nav>${g.categories.map(c => `<a href="/categoria/${c}/">${esc(catBySlug[c] ? anchor(catBySlug[c]) : c)}</a>`).join(' ')}</nav>`
    + `<h2>Jogos semelhantes</h2>${similar.map(card).join('')}`
    + (guidesForCategories(g.categories, 3).length ? `<h2>Guias para escolher o próximo jogo</h2><nav>${guideNav(guidesForCategories(g.categories, 3))}</nav>` : '')
    + `<h2>Explore também</h2><nav>${exploreLinks([...g.categories, ...g.categories.flatMap(c => RELATED[c] || [])])}</nav>`,
    g.faqPt?.length
      ? { '@context': 'https://schema.org', '@graph': [
          { '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'], inLanguage: 'pt-BR', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', availability: 'https://schema.org/InStock' } },
          { '@type': 'FAQPage', mainEntity: g.faqPt.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
          breadcrumb([['Início', '/'], [catBySlug[g.categories[0]]?.label || g.categories[0], '/categoria/' + g.categories[0] + '/'], [g.title, '/jogo/' + g.slug + '/']]),
        ] }
      : { '@context': 'https://schema.org', '@graph': [
          { '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'], inLanguage: 'pt-BR', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', availability: 'https://schema.org/InStock' } },
          breadcrumb([['Início', '/'], [catBySlug[g.categories[0]]?.label || g.categories[0], '/categoria/' + g.categories[0] + '/'], [g.title, '/jogo/' + g.slug + '/']]),
        ] },
    false, g.thumbUrl, g.validatedAt || null, true, '<link rel="preconnect" href="https://html5.gamemonetize.co" crossorigin/>')
}

const careerInfo = `<section aria-labelledby="vc-about-career"><h2 id="vc-about-career">${esc(careerCopy.heading)}</h2><p>${esc(careerCopy.intro)}</p><ul>${careerCopy.topics.map(({label,text}) => `<li><strong>${esc(label)}:</strong> ${esc(text)}</li>`).join('')}</ul><p>${esc(careerCopy.freePlay)}</p></section>`
page('/vida-de-craque/', careerCopy.title, careerCopy.description,
  `<nav aria-label="Trilha"><a href="/">Início</a> &gt; Vida de Craque</nav><h1>Vida de Craque — Simulador de Carreira de Futebol</h1>${careerInfo}<p><a href="/categoria/futebol/">Mais jogos de futebol</a></p>`,
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'VideoGame', name: 'Vida de Craque', url: SITE + '/vida-de-craque/', image: SITE + '/vida-de-craque-media/cover-social.jpg', description: careerCopy.description, genre: ['Futebol', 'Simulador de carreira'], gamePlatform: 'Web browser', author: ORG, publisher: ORG, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', availability: 'https://schema.org/InStock' } },
    breadcrumb([['Início', '/'], ['Vida de Craque', '/vida-de-craque/']]),
  ] }, false, SITE + '/vida-de-craque-media/cover-social.jpg', null, false)
// GitHub Pages não oferece regras de redirect no servidor. A rota antiga
// não carrega o jogo nem entra no sitemap; conserva consultas e âncoras.
const retiredPenaltyPath = 'dist/jogo/vida-de-craque/index.html'
const careerPath = (process.env.BASE_PATH || '/').replace(/\/?$/, '/') + 'vida-de-craque/'
mkdirSync(dirname(retiredPenaltyPath), { recursive: true })
writeFileSync(retiredPenaltyPath, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Vida de Craque | Joga no Clique</title><link rel="canonical" href="${esc(SITE)}/vida-de-craque/">
<script>location.replace(${JSON.stringify(careerPath).replace(/</g, '\\u003c')} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${esc(careerPath)}"></noscript>
</head><body><a href="${esc(careerPath)}">Abrir o modo carreira do Vida de Craque</a></body></html>`)
page('/guias/', 'Guias de Jogos Online Grátis — Joga no Clique',
  'Guias do Joga no Clique: melhores jogos de carros para celular, dois jogadores no mesmo teclado, PC fraco, maquiagem, terror e mais. Clicou, jogou, se divertiu.',
  `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <span>Guias de jogos</span></nav><h1>Guias de jogos online grátis</h1><p>Não sabe o que jogar? Os guias do <strong>Joga no Clique</strong> juntam texto direto ao ponto com listas reais de jogos de cada tema — todos grátis, sem baixar. Clicou, jogou, se divertiu.</p>`
  + guides.map(g => `<article><h2><a href="/guias/${g.slug}/">${esc(g.title)}</a></h2><p>${esc(g.intro)}</p></article>`).join(''),
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'Guias de jogos online grátis', url: SITE + '/guias/', inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#website' } },
    { '@type': 'ItemList', itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/guias/' + g.slug + '/' })) },
    breadcrumb([['Início', '/'], ['Guias de jogos', '/guias/']]),
  ] }, false, guideGames(guides[0], 1)[0]?.thumbUrl, null, false)
for (const guide of guides) {
  const list = guideGames(guide)
  page('/guias/' + guide.slug + '/', guide.metaTitle, guide.description,
    `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <a href="/guias/">Guias</a> &gt; <span>${esc(guide.title)}</span></nav>`
    + `<h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p>`
    + (['simulador-de-carreira-de-jogador-online','vida-de-jogador-de-futebol-online','jogo-de-futebol-virtual'].includes(guide.slug)
      ? `<h2>Vida de Craque: viva a carreira de jogador</h2><p>Da criação do atleta à aposentadoria, sem baixar: <a href="/vida-de-craque/">jogar Vida de Craque online grátis</a>, o simulador de vida de jogador de futebol original do Joga no Clique.</p>` : '')
    + `<h2>Jogos recomendados</h2><p>Seleção real do catálogo do Joga no Clique, Escolhas do editor primeiro. Todos grátis e sem baixar.</p>${list.map(card).join('')}`
    + guide.sections.map(sec => `<h2>${esc(sec.h)}</h2><p>${esc(sec.p)}</p>`).join('')
    + `<h2>Dicas rápidas</h2><ul>${guide.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
    + `<h2>Perguntas frequentes</h2>${guide.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`
    + `<h2>Explore também</h2><nav>${exploreLinks([...guide.categories, ...guide.related])}</nav>`
    + `<h2>Guias relacionados</h2><nav>${guideNav(relatedGuides(guide, 6))}</nav>`,
    { '@context': 'https://schema.org', '@graph': [
      // Datas só se guides.json tiver publishedAt/updatedAt reais;
      // antes dateModified era sempre a data do build (frescura inventada).
      { '@type': 'Article', '@id': SITE + '/guias/' + guide.slug + '/#article',
        headline: guide.title, description: guide.description, inLanguage: 'pt-BR',
        url: SITE + '/guias/' + guide.slug + '/',
        mainEntityOfPage: SITE + '/guias/' + guide.slug + '/',
        ...(list[0] ? { image: list[0].thumbUrl } : {}),
        ...(guide.publishedAt ? { datePublished: guide.publishedAt } : {}),
        ...(guide.updatedAt || guide.publishedAt ? { dateModified: guide.updatedAt || guide.publishedAt } : {}),
        author: ORG, publisher: ORG, isPartOf: { '@id': SITE + '/#website' } },
      { '@type': 'ItemList', name: guide.title, itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/jogo/' + g.slug + '/' })) },
      { '@type': 'FAQPage', mainEntity: guide.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      breadcrumb([['Início', '/'], ['Guias', '/guias/'], [guide.title, '/guias/' + guide.slug + '/']]),
    ] }, false, list[0]?.thumbUrl, guide.updatedAt || guide.publishedAt || null, false)
}
const institutional = [['/sobre/', 'Sobre'], ['/compartilhar/', 'Compartilhe o Joga no Clique'], ['/contato/', 'Contato'], ['/privacidade/', 'Política de Privacidade'], ['/cookies/', 'Política de Cookies'], ['/termos/', 'Termos de Uso'], ['/direitos-autorais/', 'Direitos Autorais']]
const institutionalBody = {
  '/sobre/': '<p>O Joga no Clique (joganoclique.top) é um portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar e sem cadastro, direto no navegador do celular ou do computador.</p><p>São milhares de jogos reais organizados por categoria, uma Seleção da casa com as Escolhas do editor e o Vida de Craque, nosso simulador de carreira de jogador original. Os jogos são fornecidos pela GameMonetize e por seus desenvolvedores, incorporados por embed oficial.</p>',
  '/compartilhar/': '<p>Conhece alguém que adora jogar? Envie o Joga no Clique: jogos online grátis, sem baixar, no celular ou no computador. Clicou, jogou, se divertiu.</p>',
}
for (const [path, title] of institutional)
  page(path, `${title} — Joga no Clique`, path === '/compartilhar/' ? 'Compartilhe o Joga no Clique com amigos: jogos online grátis, sem baixar. Clicou, jogou, se divertiu.' : `${title} do Joga no Clique — jogos online grátis, sem baixar. Clicou, jogou, se divertiu.`,
    `<h1>${title}</h1>${institutionalBody[path] || '<p>Joga no Clique — clicou, jogou, se divertiu.</p>'}`
    + (institutionalBody[path] ? `<h2>Jogos online grátis por categoria</h2><nav>${exploreLinks(PRIORITY.slice(0, 8))}</nav>` : ''),
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: title, url: SITE + path, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#website' } },
      breadcrumb([['Início', '/'], [title, path]]),
    ] })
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
// Índice compacto v2 (tuplos + dicionário de categorias + só o hash da
// thumb padrão GameMonetize): metade do peso em mobile com 5000 jogos.
// feedOrder = posição no array. flags: 1 featured, 2 mobile, 4 light.
const catIndex = new Map(cats.map((c, i) => [c.slug, i]))
writeFileSync('dist/data/index.json', JSON.stringify({
  v: 2, cats: cats.map(c => c.slug),
  games: games.map(g => [
    g.id, g.slug, g.title,
    g.thumbUrl.match(/^https:\/\/img\.gamemonetize\.com\/([a-z0-9]+)\/512x384\.jpg$/)?.[1] || g.thumbUrl,
    g.categories.map(c => catIndex.get(c)),
    (g.featured ? 1 : 0) | (isMobile(g) ? 2 : 0) | (isLight(g) ? 4 : 0),
    g.editorRank || 0,
  ]),
}))
writeFileSync('dist/data/details.json', JSON.stringify({
  games: Object.fromEntries(games.map(g => [g.slug, {
    descriptionPt: g.descriptionPt, instructionsPt: g.instructionsPt, embedUrl: g.embedUrl,
    width: g.width, height: g.height, tags: g.tags,
    embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, validatedAt: g.validatedAt,
    ...(g.tipsPt ? { tipsPt: g.tipsPt, faqPt: g.faqPt } : {}),
  }])),
}))
// Sitemap: um arquivo até 5000 URLs; acima disso, índice + partes.
const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(([u, m]) => `<url><loc>${u}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`
if (urls.length <= 5000) {
  writeFileSync('dist/sitemap.xml', urlset(urls))
} else {
  const parts = []
  for (let i = 0; i < urls.length; i += 5000) {
    const name = `sitemap-${parts.length + 1}.xml`
    writeFileSync('dist/' + name, urlset(urls.slice(i, i + 5000)))
    parts.push(name)
  }
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.map(n => `<sitemap><loc>${SITE}/${n}</loc><lastmod>${TODAY}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`)
}
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /favoritos\nDisallow: /historico\nDisallow: /perfil\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Prerender: ${urls.length} URLs públicas indexáveis (1 home + ${catsWithGames} categorias com jogos + ${games.length} jogos + ${guides.length + 1} guias + ${institutional.length} institucionais)`)

console.log(`Enriquecimento onda 2: ${enrichedCount} jogos (+ editorRank = ${games.filter(g => g.tipsPt?.length).length} com dicas/FAQ)`)
