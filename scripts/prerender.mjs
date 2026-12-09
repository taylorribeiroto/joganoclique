// Prerender/SSG: gera HTML estático por rota (home, categorias com jogos,
// jogos, páginas institucionais) com title/meta/canonical/OG/JSON-LD +
// conteúdo de fallback para crawlers. Categorias vazias e /admin: noindex,
// fora do sitemap. Também gera dist/data/index.json (índice leve) e
// dist/data/details.json, buscados de forma preguiçosa pelo app — o
// catálogo completo NÃO entra no bundle JS inicial.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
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
const catLinks = cats.filter(c => games.some(g => g.categories.includes(c.slug)))
  .map(c => `<a href="/categoria/${c.slug}/">${esc(c.label)}</a>`).join(' ')
const curated = [...games].filter(g => g.editorRank).sort((a, b) => a.editorRank - b.editorRank)
page('/', 'Joga no Clique — Jogos Online Grátis Sem Baixar',
  'Jogue jogos online grátis sem baixar no Joga no Clique: corrida, futebol, ação, aventura, maquiagem e a Seleção da casa com as Escolhas do editor. Clicou, jogou, se divertiu.',
  `<h1>Jogos online grátis, sem baixar</h1><p><strong>Joga no Clique</strong> — clicou, jogou, se divertiu.</p><h2>Melhores jogos — Seleção da casa</h2><p>Escolhas do editor: curadoria de qualidade, não ranking de audiência.</p><nav>${catLinks}</nav>${curated.slice(0, 120).map(card).join('')}`,
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Joga no Clique', url: SITE + '/', slogan: 'Clicou, jogou, se divertiu.' })
let catsWithGames = 0
for (const c of cats) {
  const list = games.filter(g => g.categories.includes(c.slug)).sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder)
  if (list.length) catsWithGames++
  page('/categoria/' + c.slug + '/', `${c.label} Online Grátis — Joga no Clique`,
    `${c.intro} Clicou, jogou, se divertiu.`.slice(0, 300),
    `<h1>${esc(c.label)}</h1><p>${esc(c.intro)}</p>${list.length ? list.slice(0, 160).map(card).join('') : '<p>Novos jogos em breve.</p>'}`,
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.label, url: SITE + '/categoria/' + c.slug + '/', description: c.intro },
    list.length === 0, list[0]?.thumbUrl)
}
for (const g of games) {
  const similar = games.filter(x => x.slug !== g.slug && x.categories.some(c => g.categories.includes(c) && !['melhores-jogos', 'jogos-leves'].includes(c)))
    .sort((a, b) => (a.editorRank ?? 9999) - (b.editorRank ?? 9999) || a.feedOrder - b.feedOrder).slice(0, 8)
  page('/jogo/' + g.slug + '/', `${g.title} — Jogar Online Grátis | Joga no Clique`,
    `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0, 300),
    `<h1>${esc(g.title)}</h1>${g.editorRank ? `<p>Escolha do editor — Seleção da casa do Joga no Clique #${g.editorRank}.</p>` : ''}<img src="${g.thumbUrl}" alt="Imagem do jogo ${esc(g.title)}" width="512" height="384"/><p>${esc(g.descriptionPt)}</p><h2>Como jogar</h2><p>${esc(g.instructionsPt)}</p>`
    + (g.tipsPt?.length ? `<h2>Dicas para jogar melhor</h2><ul>${g.tipsPt.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + (g.faqPt?.length ? `<h2>Perguntas frequentes</h2>${g.faqPt.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : '')
    + `<nav>${g.categories.map(c => `<a href="/categoria/${c}/">${esc(cats.find(x => x.slug === c)?.label || c)}</a>`).join(' ')}</nav>`
    + `<h2>Jogos semelhantes</h2>${similar.map(card).join('')}`,
    g.faqPt?.length
      ? { '@context': 'https://schema.org', '@graph': [
          { '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'] },
          { '@type': 'FAQPage', mainEntity: g.faqPt.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        ] }
      : { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.title, url: SITE + '/jogo/' + g.slug + '/', image: g.thumbUrl, description: g.descriptionPt, genre: g.sourceCategory, gamePlatform: ['Web browser', 'Mobile'] },
    false, g.thumbUrl)
}
const institutional = [['/sobre/', 'Sobre'], ['/compartilhar/', 'Compartilhe o Joga no Clique'], ['/contato/', 'Contato'], ['/privacidade/', 'Política de Privacidade'], ['/cookies/', 'Política de Cookies'], ['/termos/', 'Termos de Uso'], ['/direitos-autorais/', 'Direitos Autorais']]
for (const [path, title] of institutional)
  page(path, `${title} — Joga no Clique`, path === '/compartilhar' ? 'Compartilhe o Joga no Clique com amigos: jogos online grátis, sem baixar. Clicou, jogou, se divertiu.' : `${title} do Joga no Clique — jogos online grátis, sem baixar. Clicou, jogou, se divertiu.`, `<h1>${title}</h1><p>Joga no Clique — clicou, jogou, se divertiu.</p>`, null)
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
    ...(g.editorRank ? { editorRank: g.editorRank } : {}),
    mobile: isMobile(g), light: isLight(g),
  })),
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
console.log(`Prerender: ${urls.length} URLs públicas indexáveis (1 home + ${catsWithGames} categorias com jogos + ${games.length} jogos + ${institutional.length} institucionais)`)
