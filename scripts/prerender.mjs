// Prerender/SSG: gera HTML estático por rota (home, categorias com jogos,
// jogos, páginas institucionais) com title/meta/canonical/OG/JSON-LD +
// conteúdo de fallback para crawlers. Categorias vazias e /admin: noindex,
// fora do sitemap. Também gera dist/data/index.json (índice leve) e
// dist/data/details.json, buscados de forma preguiçosa pelo app — o
// catálogo completo NÃO entra no bundle JS inicial.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { gameMetaDescription, gamePageTitle } from '../src/seo-meta.mjs'
import { slugifyTitle } from '../src/slug.mjs'
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const guides = JSON.parse(readFileSync('src/data/guides.json', 'utf8'))
const SITE = process.env.VITE_SITE_URL || 'https://joganoclique.top'
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const template = readFileSync('dist/index.html', 'utf8')
const urls = []
function page(path, title, desc, body, jsonld, noindex = false, ogImage = null) {
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(desc)}"/>`)
    .replace('</head>', `<link rel="canonical" href="${SITE}${path}"/>`
      // O app sempre busca o índice leve no mount; começar o download já no HTML
      // (em paralelo ao JS) tira esse request do caminho crítico. Página de jogo
      // também antecipa o arquivo pequeno do próprio jogo.
      + `<link rel="preload" as="fetch" href="/data/index.json" crossorigin="anonymous" fetchpriority="low"/>`
      + (path.startsWith('/jogo/') ? `<link rel="preload" as="fetch" href="/data/game/${path.split('/')[2]}.json" crossorigin="anonymous"/>` : '')
      + `<meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(desc)}"/>`
      + `<meta property="og:type" content="website"/><meta property="og:url" content="${SITE}${path}"/>`
      + `<meta property="og:site_name" content="Joga no Clique"/><meta property="og:locale" content="pt_BR"/>`
      + `<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${esc(title)}"/><meta name="twitter:description" content="${esc(desc)}"/>`
      + (ogImage ? `<meta name="twitter:image" content="${esc(ogImage)}"/>` : '')
      + (ogImage ? `<meta property="og:image" content="${esc(ogImage)}"/><meta property="og:image:alt" content="${esc(title)}"/><link rel="preload" as="image" href="${esc(ogImage)}" fetchpriority="high"/>` : '')
      + (noindex ? '<meta name="robots" content="noindex,nofollow"/>' : '<meta name="robots" content="index,follow"/>')
      + (jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '') + '</head>')
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = path === '/' ? 'dist/index.html' : join('dist', path, 'index.html')
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html)
  if (!noindex) urls.push(SITE + path)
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
  infantis: ['educativos','jogos-de-colorir','jogos-de-cozinhar','maquiagem','matematica'],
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
page('/', 'Joga no Clique — Jogos Online Grátis Sem Baixar',
  'Jogue jogos online grátis sem baixar no Joga no Clique: corrida, futebol, ação, aventura, maquiagem e a Seleção da casa com as Escolhas do editor. Clicou, jogou, se divertiu.',
  `<h1>Jogos online grátis, sem baixar</h1><p><strong>Joga no Clique</strong> — portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar e sem cadastro, no celular ou no computador.</p><h2>Vida de Craque: jogo de carreira de futebol</h2><p><a href="/vida-de-craque/">Jogar Vida de Craque gratuitamente</a></p><h2>Melhores jogos — Seleção da casa</h2><p>Escolhas do editor: curadoria de qualidade, não ranking de audiência.</p><h2>Guias de jogos</h2><nav><a href="/guias/">Todos os guias</a> ${guideLinks}</nav><h2>Jogos online grátis por categoria</h2><nav>${exploreLinks(PRIORITY)}</nav><nav>${catLinks}</nav>${curated.slice(0, 120).map(card).join('')}`,
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'Joga no Clique', url: SITE + '/', slogan: 'Clicou, jogou, se divertiu.', inLanguage: 'pt-BR' },
    { '@type': 'Organization', name: 'Joga no Clique', url: SITE + '/', slogan: 'Clicou, jogou, se divertiu.', logo: SITE + '/icon-512.png' },
  ] }, false, curated[0]?.thumbUrl)
// Página própria indexável, sem alterar o catálogo de embeds existente.
page('/vida-de-craque/', 'Vida de Craque — Simulador de Carreira de Futebol Grátis | Joga no Clique',
  'Vida de Craque: jogo gratuito de escolhas no futebol. Comece na base, negocie contratos, administre a fama e construa um legado. Sem cadastro ou download.',
  '<nav aria-label="Trilha"><a href="/">Início</a> &gt; Vida de Craque</nav><h1>Vida de Craque — Cada escolha escreve sua história</h1><p>Simulador original de carreira de futebol, grátis e sem cadastro. Crie seu jogador, escolha entre três modos de carreira, tome decisões sobre treinamento, família, contratos e futuro, e chegue à aposentadoria com um legado único.</p><p><a href="/vida-de-craque/">Jogar Vida de Craque agora</a></p><p><a href="/categoria/futebol/">Mais jogos de futebol</a></p>',
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'VideoGame', name: 'Vida de Craque', url: SITE + '/vida-de-craque/', image: SITE + '/vida-de-craque-media/cover-social.jpg', description: 'Jogo original de escolhas e simulação de carreira de futebol, gratuito no navegador.', inLanguage: 'pt-BR', isAccessibleForFree: true, gamePlatform: ['Web browser','Mobile'], genre: ['Simulação','Esporte','Escolhas'] },
    breadcrumb([['Início', '/'], ['Vida de Craque','/vida-de-craque/']]),
  ] }, false, SITE + '/vida-de-craque-media/cover-social.jpg')
let catsWithGames = 0
for (const c of cats) {
  const list = games.filter(g => g.categories.includes(c.slug)).sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)
  if (list.length) catsWithGames++
  page('/categoria/' + c.slug + '/', c.metaTitle || `${c.label} Online Grátis — Joga no Clique`,
    (c.metaDescription || `${c.intro} Clicou, jogou, se divertiu.`).replace('{count}', String(list.length)).slice(0, 300),
    `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <span>${esc(c.label)}</span></nav><h1>${esc(c.label)}</h1><p>${esc(c.intro)}</p>${list.length ? list.slice(0, 160).map(card).join('') : '<p>Novos jogos em breve.</p>'}`
    + (c.body?.length ? `<h2>${esc(anchor(c))} no Joga no Clique</h2>${c.body.map(p => `<p>${esc(p)}</p>`).join('')}` : '')
    + `<h2>Explore também</h2><nav>${exploreLinks([...(RELATED[c.slug] || []), ...cats.filter(x => x.collection && x.slug !== c.slug).map(x => x.slug)])}</nav>`,
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', name: c.label, url: SITE + '/categoria/' + c.slug + '/', description: c.intro, inLanguage: 'pt-BR' },
      breadcrumb([['Início', '/'], [c.label, '/categoria/' + c.slug + '/']]),
    ] },
    list.length === 0, list[0]?.thumbUrl)
}
for (const g of games) {
  const similar = games.filter(x => x.slug !== g.slug && x.categories.some(c => g.categories.includes(c) && !['melhores-jogos', 'jogos-leves'].includes(c)))
    .sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder).slice(0, 8)
  page('/jogo/' + g.slug + '/', gamePageTitle(g.title),
    gameMetaDescription(g.title, g.descriptionPt),
    `<h1>${esc(g.title)}</h1>${g.editorRank ? `<p>Escolha do editor — Seleção da casa do Joga no Clique #${g.editorRank}.</p>` : ''}<img src="${g.thumbUrl}" alt="Imagem do jogo ${esc(g.title)}" width="512" height="384"/><p>${esc(g.descriptionPt)}</p><h2>Como jogar</h2><p>${esc(g.instructionsPt)}</p>`
    + (g.tipsPt?.length ? `<h2>Dicas para jogar melhor</h2><ul>${g.tipsPt.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + (g.faqPt?.length ? `<h2>Perguntas frequentes</h2>${g.faqPt.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : '')
    + `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <a href="/categoria/${g.categories[0]}/">${esc(catBySlug[g.categories[0]]?.label || g.categories[0])}</a> &gt; <span>${esc(g.title)}</span></nav>`
    + `<nav>${g.categories.map(c => `<a href="/categoria/${c}/">${esc(catBySlug[c] ? anchor(catBySlug[c]) : c)}</a>`).join(' ')}</nav>`
    + `<h2>Jogos semelhantes</h2>${similar.map(card).join('')}`
    + `<h2>Explore também</h2><nav>${exploreLinks([...g.categories, ...g.categories.flatMap(c => RELATED[c] || [])])}</nav>`,
    g.faqPt?.length
      ? { '@context': 'https://schema.org', '@graph': [
          { '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'] },
          { '@type': 'FAQPage', mainEntity: g.faqPt.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
          breadcrumb([['Início', '/'], [catBySlug[g.categories[0]]?.label || g.categories[0], '/categoria/' + g.categories[0] + '/'], [g.title, '/jogo/' + g.slug + '/']]),
        ] }
      : { '@context': 'https://schema.org', '@graph': [
          { '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'] },
          breadcrumb([['Início', '/'], [catBySlug[g.categories[0]]?.label || g.categories[0], '/categoria/' + g.categories[0] + '/'], [g.title, '/jogo/' + g.slug + '/']]),
        ] },
    false, g.thumbUrl)
}
page('/guias/', 'Guias de Jogos Online Grátis — Joga no Clique',
  'Guias do Joga no Clique: melhores jogos de carros para celular, dois jogadores no mesmo teclado, PC fraco, maquiagem, terror e mais. Clicou, jogou, se divertiu.',
  `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <span>Guias de jogos</span></nav><h1>Guias de jogos online grátis</h1><p>Não sabe o que jogar? Os guias do <strong>Joga no Clique</strong> juntam texto direto ao ponto com listas reais de jogos de cada tema — todos grátis, sem baixar. Clicou, jogou, se divertiu.</p>`
  + guides.map(g => `<article><h2><a href="/guias/${g.slug}/">${esc(g.title)}</a></h2><p>${esc(g.intro)}</p></article>`).join(''),
  { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'Guias de jogos online grátis', url: SITE + '/guias/', inLanguage: 'pt-BR' },
    { '@type': 'ItemList', itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/guias/' + g.slug + '/' })) },
    breadcrumb([['Início', '/'], ['Guias de jogos', '/guias/']]),
  ] }, false, guideGames(guides[0], 1)[0]?.thumbUrl)
for (const guide of guides) {
  const list = guideGames(guide)
  page('/guias/' + guide.slug + '/', guide.metaTitle, guide.description,
    `<nav aria-label="Trilha"><a href="/">Início</a> &gt; <a href="/guias/">Guias</a> &gt; <span>${esc(guide.title)}</span></nav>`
    + `<h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p>`
    + `<h2>Jogos recomendados</h2><p>Seleção real do catálogo do Joga no Clique, Escolhas do editor primeiro. Todos grátis e sem baixar.</p>${list.map(card).join('')}`
    + guide.sections.map(sec => `<h2>${esc(sec.h)}</h2><p>${esc(sec.p)}</p>`).join('')
    + `<h2>Dicas rápidas</h2><ul>${guide.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
    + `<h2>Perguntas frequentes</h2>${guide.faq.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`
    + `<h2>Explore também</h2><nav>${exploreLinks([...guide.categories, ...guide.related])}</nav>`
    + `<h2>Outros guias</h2><nav>${guides.filter(g => g.slug !== guide.slug).map(g => `<a href="/guias/${g.slug}/">${esc(g.title)}</a>`).join(' ')}</nav>`,
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: guide.title, description: guide.description, inLanguage: 'pt-BR',
        url: SITE + '/guias/' + guide.slug + '/', dateModified: TODAY,
        author: { '@type': 'Organization', name: 'Joga no Clique', url: SITE + '/' },
        publisher: { '@type': 'Organization', name: 'Joga no Clique', url: SITE + '/', logo: SITE + '/icon-512.png' } },
      { '@type': 'ItemList', name: guide.title, itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + '/jogo/' + g.slug + '/' })) },
      { '@type': 'FAQPage', mainEntity: guide.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      breadcrumb([['Início', '/'], ['Guias', '/guias/'], [guide.title, '/guias/' + guide.slug + '/']]),
    ] }, false, list[0]?.thumbUrl)
}
const institutional = [['/sobre/', 'Sobre'], ['/compartilhar/', 'Compartilhe o Joga no Clique'], ['/contato/', 'Contato'], ['/privacidade/', 'Política de Privacidade'], ['/cookies/', 'Política de Cookies'], ['/termos/', 'Termos de Uso'], ['/direitos-autorais/', 'Direitos Autorais']]
const institutionalBody = {
  '/sobre/': '<p>O Joga no Clique (joganoclique.top) é um portal brasileiro de jogos online gratuitos. Clicou, jogou, se divertiu: sem baixar, sem instalar e sem cadastro, direto no navegador do celular ou do computador.</p><p>São milhares de jogos reais organizados por categoria e uma Seleção da casa com as Escolhas do editor. Os jogos são fornecidos pela GameMonetize e por seus desenvolvedores, incorporados por embed oficial.</p>',
  '/compartilhar/': '<p>Conhece alguém que adora jogar? Envie o Joga no Clique: jogos online grátis, sem baixar, no celular ou no computador. Clicou, jogou, se divertiu.</p>',
}
for (const [path, title] of institutional)
  page(path, `${title} — Joga no Clique`, path === '/compartilhar/' ? 'Compartilhe o Joga no Clique com amigos: jogos online grátis, sem baixar. Clicou, jogou, se divertiu.' : `${title} do Joga no Clique — jogos online grátis, sem baixar. Clicou, jogou, se divertiu.`,
    `<h1>${title}</h1>${institutionalBody[path] || '<p>Joga no Clique — clicou, jogou, se divertiu.</p>'}`
    + (institutionalBody[path] ? `<h2>Jogos online grátis por categoria</h2><nav>${exploreLinks(PRIORITY.slice(0, 8))}</nav>` : ''),
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: title, url: SITE + path, inLanguage: 'pt-BR' },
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
// Índice compacto v3: tuplos [título, thumb, categorias, flags, editorRank(, slug)].
// O slug só vai no tuplo quando difere de slugifyTitle(título) (hoje: nenhum
// dos 5.000), e o id foi removido (o app usa o slug) — ≈25% menos bytes que a v2.
// Dicionário de categorias + só o hash da thumb padrão GameMonetize.
// feedOrder = posição no array. flags: 1 featured, 2 mobile, 4 light.
const catIndex = new Map(cats.map((c, i) => [c.slug, i]))
writeFileSync('dist/data/index.json', JSON.stringify({
  v: 3, cats: cats.map(c => c.slug),
  games: games.map(g => {
    const row = [
      g.title,
      g.thumbUrl.match(/^https:\/\/img\.gamemonetize\.com\/([a-z0-9]+)\/512x384\.jpg$/)?.[1] || g.thumbUrl,
      g.categories.map(c => catIndex.get(c)),
      (g.featured ? 1 : 0) | (isMobile(g) ? 2 : 0) | (isLight(g) ? 4 : 0),
      g.editorRank || 0,
    ]
    if (g.slug !== slugifyTitle(g.title)) row.push(g.slug)
    return row
  }),
}))
// details.json completo (só admin) + um arquivo pequeno por jogo em
// dist/data/game/<slug>.json, que é o que a página de jogo realmente baixa.
mkdirSync('dist/data/game', { recursive: true })
const details = Object.fromEntries(games.map(g => [g.slug, {
  descriptionPt: g.descriptionPt, instructionsPt: g.instructionsPt, embedUrl: g.embedUrl,
  width: g.width, height: g.height, tags: g.tags,
  embedHttpStatus: g.embedHttpStatus, thumbHttpStatus: g.thumbHttpStatus, validatedAt: g.validatedAt,
  ...(g.tipsPt ? { tipsPt: g.tipsPt, faqPt: g.faqPt } : {}),
}]))
for (const [slug, detail] of Object.entries(details)) writeFileSync(join('dist/data/game', slug + '.json'), JSON.stringify(detail))
writeFileSync('dist/data/details.json', JSON.stringify({ games: details }))
// Sitemap: um arquivo até 5000 URLs; acima disso, índice + partes.
const urlset = list => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map(u => `<url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`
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
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Prerender: ${urls.length} URLs públicas indexáveis (1 home + ${catsWithGames} categorias com jogos + ${games.length} jogos + ${guides.length + 1} guias + ${institutional.length} institucionais)`)
