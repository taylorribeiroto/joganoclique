// Prerender/SSG: gera HTML estático por rota (home, categorias com jogos, jogos,
// páginas institucionais) com title/meta/canonical/OG/JSON-LD + conteúdo de
// fallback para crawlers. Categorias vazias e /admin: noindex, fora do sitemap.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
const games = JSON.parse(readFileSync('src/data/games.json','utf8'))
const SITE = process.env.VITE_SITE_URL || 'https://joganoclique.top'
const cats = [['carros','Jogos de Carros'],['motos','Jogos de Motos'],['corrida','Jogos de Corrida'],['futebol','Jogos de Futebol'],['esportes','Jogos de Esportes'],['acao','Jogos de Ação'],['aventura','Jogos de Aventura'],['tiro','Jogos de Tiro'],['estrategia','Jogos de Estratégia'],['cartas','Jogos de Cartas'],['memoria','Jogos de Memória'],['quebra-cabeca','Jogos de Quebra-Cabeça'],['raciocinio','Jogos de Raciocínio'],['construcao','Jogos de Construção'],['simuladores','Jogos Simuladores'],['jogos-3d','Jogos 3D'],['infantis','Jogos Infantis'],['maquiagem','Jogos de Maquiagem'],['moda','Jogos de Moda'],['dois-jogadores','Jogos para Dois Jogadores'],['multiplayer','Jogos Multiplayer'],['classicos','Jogos Clássicos']]
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const template = readFileSync('dist/index.html','utf8')
const urls = []
function page(path,title,desc,body,jsonld,noindex=false){
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(desc)}"/>`)
    .replace('</head>', `<link rel="canonical" href="${SITE}${path}"/>`
      + `<meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(desc)}"/>`
      + `<meta property="og:type" content="website"/><meta property="og:url" content="${SITE}${path}"/>`
      + (noindex?'<meta name="robots" content="noindex,nofollow"/>':'<meta name="robots" content="index,follow"/>')
      + (jsonld?`<script type="application/ld+json">${JSON.stringify(jsonld)}</script>`:'') + '</head>')
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = path==='/' ? 'dist/index.html' : join('dist', path, 'index.html')
  mkdirSync(dirname(file),{recursive:true}); writeFileSync(file,html)
  if(!noindex) urls.push(SITE+path)
}
const card = g => `<article><a href="/jogo/${g.slug}/"><img src="${g.thumbUrl}" alt="Jogar ${esc(g.title)} online grátis" width="512" height="384" loading="lazy"/><h3>${esc(g.title)}</h3></a></article>`
page('/','Joga no Clique — Jogos Online Grátis Sem Baixar',
  'Jogue jogos online grátis sem baixar: corrida, futebol, ação, aventura, jogos para celular e computador. Clicou, jogou, se divertiu.',
  `<h1>Jogos online grátis, sem baixar</h1><p>Clicou, jogou, se divertiu.</p>${games.map(card).join('')}`,
  {'@context':'https://schema.org','@type':'WebSite',name:'Joga no Clique',url:SITE+'/',slogan:'Clicou, jogou, se divertiu.'})
for (const [slug,label] of cats){
  const list = games.filter(g=>g.categories.includes(slug))
  page('/categoria/'+slug+'/', `${label} Online Grátis — Joga no Clique`,
    `Jogue ${label.toLowerCase()} online grátis sem baixar, no celular ou computador.`,
    `<h1>${label}</h1>${list.length?list.map(card).join(''):'<p>Novos jogos em breve.</p>'}`,
    {'@context':'https://schema.org','@type':'CollectionPage',name:label,url:SITE+'/categoria/'+slug+'/'},
    list.length===0)
}
for (const g of games){
  page('/jogo/'+g.slug+'/', `${g.title} — Jogar Online Grátis | Joga no Clique`,
    `Jogue ${g.title} online grátis sem baixar. ${g.descriptionPt}`.slice(0,300),
    `<h1>${esc(g.title)}</h1><img src="${g.thumbUrl}" alt="Imagem do jogo ${esc(g.title)}" width="512" height="384"/><p>${esc(g.descriptionPt)}</p><h2>Como jogar</h2><p>${esc(g.instructionsPt)}</p>`,
    {'@context':'https://schema.org','@type':'VideoGame',name:g.title,url:SITE+'/jogo/'+g.slug+'/',image:g.thumbUrl,description:g.descriptionPt,genre:g.sourceCategory,gamePlatform:['Web browser','Mobile']})
}
for (const [path,title] of [['/sobre/','Sobre'],['/contato/','Contato'],['/privacidade/','Política de Privacidade'],['/cookies/','Política de Cookies'],['/termos/','Termos de Uso']])
  page(path, `${title} — Joga no Clique`, `${title} do portal Joga no Clique.`, `<h1>${title}</h1>`, null)
page('/admin/','Admin — Joga no Clique','Painel administrativo.','<h1>Painel Administrativo</h1>',null,true)
page('/favoritos/','Meus Favoritos — Joga no Clique','Seus jogos favoritos.','<h1>Meus Favoritos</h1>',null,true)
page('/historico/','Histórico — Joga no Clique','Jogos que você jogou neste aparelho.','<h1>Histórico</h1>',null,true)
// 404 profissional (GitHub Pages serve /404.html em rotas desconhecidas)
{
  const html = template
    .replace(/<title>.*?<\/title>/, '<title>Página não encontrada — Joga no Clique</title>')
    .replace('</head>', '<meta name="robots" content="noindex,nofollow"/></head>')
    .replace('<div id="root"></div>', '<div id="root"><h1>Página não encontrada</h1><p>O jogo ou a página que você procura não existe ou foi removido.</p><p><a href="/">Voltar aos jogos</a></p></div>')
  writeFileSync('dist/404.html', html)
}
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Prerender: ${urls.length} URLs públicas indexáveis (1 home + ${cats.filter(([s])=>games.some(g=>g.categories.includes(s))).length} categorias com jogos + ${games.length} jogos + 5 institucionais)`)
