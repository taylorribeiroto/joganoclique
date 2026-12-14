import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {test} from 'node:test'

const html=(path='')=>readFileSync('dist/'+path+'index.html','utf8')
const old='/jogo/vida-de-craque/'
const full='/vida-de-craque/'
const site='dist/'
test('a URL antiga redireciona, sem script de jogo nem presença no sitemap',()=>{
 const redirect=html('jogo/vida-de-craque/')
 assert.match(redirect,/location\.replace\("[^"]*\/vida-de-craque\/" \+ location\.search \+ location\.hash\)/)
 assert.match(redirect,/<link rel="canonical" href="https?:\/\/[^"]+\/vida-de-craque\/">/)
 assert.match(redirect,/http-equiv="refresh" content="0;url=[^"]*\/vida-de-craque\//)
 assert.doesNotMatch(redirect,/application\/ld\+json|\/assets\/|alvo verde/)
 const sitemaps=readdirSync(site).filter(f=>/^sitemap(?:-[\w-]+)?\.xml$/.test(f))
 assert.ok(sitemaps.length)
 const urls=sitemaps.map(f=>readFileSync(site+f,'utf8')).join('\n')
 assert.ok(urls.includes(full+'</loc>'))
 assert.ok(!urls.includes(old+'</loc>'))
})

test('home, Futebol e guias levam diretamente à carreira completa',()=>{
 for(const path of ['','categoria/futebol/','guias/simulador-de-carreira-de-jogador-online/','guias/vida-de-jogador-de-futebol-online/','guias/jogo-de-futebol-virtual/']){
  const doc=html(path)
  assert.ok(doc.includes('href="'+full+'"'),path)
  assert.ok(!doc.includes('href="'+old+'"'),path)
  assert.doesNotMatch(doc,/alvo verde|3 ou mais gols em 5|3 gols em 5 chutes/,path)
 }
 assert.match(html('vida-de-craque/'),/Simulador de Carreira de Futebol/)
 assert.match(html('vida-de-craque/'),/estadio-carreira\.webp/)
 assert.match(html('categoria/penaltis/'),/Jogos de [Pp]ênaltis/)
})

test('a carreira publica intro acessível, título claro e a URL canônica indexável',()=>{
 const doc=html('vida-de-craque/')
 const copy=JSON.parse(readFileSync('src/vida-de-craque/career-page-copy.json','utf8'))
 assert.ok(doc.includes('<title>'+copy.title+'</title>'))
 assert.match(doc,/<meta name="robots" content="index,follow"/)
 assert.match(doc,/<link rel="canonical" href="https?:\/\/[^"]+\/vida-de-craque\/"\/>/)
 for(const text of [copy.heading,copy.intro,copy.freePlay,...copy.topics.map(x=>x.text)]) assert.ok(doc.includes(text),text)
 const preloads=doc.match(/<link rel="preload" as="image" href="[^"]*estadio-carreira\.webp"/g)
 assert.equal(preloads?.length,1)
})
