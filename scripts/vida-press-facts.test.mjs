import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, decide, currentEvent, resolveRoleDecision, acknowledgeNews, resolveMarket, retireCareer, validCareer, totalSteps } from '../src/vida-de-craque/engine.ts'
import { collectPressFacts, pressDateLabel, pressFactForNews, stampPressTransition, capturePressChanges } from '../src/vida-de-craque/press-facts.ts'

const brandNew=()=>createCareer('Rafael Lima','Centroavante','rapido',1654,'RAFAEL','Direita',9,undefined,'Brasil',16)
const headline=(args={})=>({id:'fake-fixture-id',age:20,eventId:'treinador',club:'Corinthians',choice:'Pedir chance',headline:'Treinador atende o jogador',summary:'Atleta conversou com a comissão técnica.',future:'O treino segue na semana seguinte.',tone:'mista',injury:false,impacts:[],...args})

test('auditoria mede o antes/depois mesmo no limite e sobrevive à gravação da carreira',()=>{
 const raw=brandNew()
 const before={...raw,pendingRoleDecision:true,coachTrust:99,stats:{...raw.stats,disciplina:99,mental:100}}
 const after=stampPressTransition(before,resolveRoleDecision(before,'reserva'))
 const serialized=JSON.parse(JSON.stringify(after))
 assert.ok(validCareer(serialized))
 const f=pressFactForNews(serialized,serialized.pendingNews)
 assert.equal(f.kind,'coach')
 assert.equal(f.season,1)
 assert.deepEqual(f.impacts.find(x=>x.key==='coach'),{key:'coach',label:'Confiança do treinador',before:99,after:100,delta:1,unit:'pts',direction:'up'})
 assert.equal(f.impacts.some(x=>x.key==='mental'),false)
 assert.strictEqual(acknowledgeNews(serialized,true).newsArchive[0].press.impacts.find(x=>x.key==='coach').delta,1)
 assert.equal(pressDateLabel(f),'Temporada 1')
})
test('fama nas manchetes guarda pontos brutos do simulador, e mostra a diferença correta entre exposição e escala',()=>{
 const before={...brandNew(),fame:14}
 const after={...before,fame:15}
 assert.equal(capturePressChanges(before,after).find(x=>x.key==='fame').delta,1)
 assert.equal(capturePressChanges(before,after).find(x=>x.key==='exposure').delta,1)
 const fresh={...after,pendingNews:headline({age:16,id:'test-one'}),newsArchive:[headline({age:16,id:'test-one'})]}
 assert.equal(pressFactForNews(fresh,stampPressTransition(before,fresh).pendingNews).fame,15)
})
test('um salto anual não repete impactos de rodada, prêmio e convocação nas matérias individuais',()=>{
 const b=brandNew(),r={season:1,age:16,club:b.club,stage:'Sub-17',averageRating:7.8,minutes:208,competitions:[],awards:['Promessa da base'],calledUp:true,nationalTeam:'Brasil'}
 const s={season:1,age:16,club:b.club,champion:false,salary:0,matches:5,goals:1,assists:1}
 const original=headline({id:'1654-1',age:16,club:b.club})
 const call=headline({id:'1654-convocacao-1',age:16,club:b.club,eventId:'convocacao-selecao',edition:'selecao',headline:'Convocação para o Brasil'})
 const award=headline({id:'1654-premios-1',age:16,club:b.club,eventId:'premio-individual',edition:'premio',headline:'Prêmio da base'})
 const f=stampPressTransition(b,{...b,year:1,age:17,fame:15,stats:{...b.stats,reputacao:61},pendingNews:original,newsArchive:[original,call,award],seasonHistory:[s],seasonReports:[r]})
 const stories=collectPressFacts(f)
 for(const story of stories.filter(x=>x.news))assert.deepEqual(story.impacts,[])
 const annual=stories.find(x=>x.id==='season-1')
 assert.equal(annual.scope,'season')
 assert.equal(annual.impacts.find(x=>x.key==='reputation').after,61)
 assert.equal(stories.filter(x=>x.kind==='selection').length,1)
 assert.equal(stories.filter(x=>x.kind==='award').length,1)
})
test('mercado utiliza apenas propostas válidas não-stay, não confunde valor estimado e permite recusar transferência',()=>{
 const b=brandNew()
 const stay={id:'stay',club:b.club,isStay:true,country:'Brasil',league:'Brasileirão',level:2,salary:2000,bonus:0}
 const rival={id:'cuiaba',club:'Cuiabá',isStay:false,country:'Brasil',league:'Brasileirão',level:3,salary:9000,bonus:20000}
 const s={season:1,age:16,club:b.club,champion:false,salary:0,matches:5,goals:1,assists:1}
 const open=stampPressTransition(b,{...b,year:1,age:17,pendingMarket:{season:1,summary:s,offers:[stay,rival]},seasonHistory:[s],valueHistory:[{season:1,age:16,club:b.club,previousValue:20000,value:19000}]})
 const continued=stampPressTransition(open,resolveMarket(open,'stay'))
 const all=collectPressFacts(continued)
 const market=all.find(x=>x.kind==='offers')
 assert.deepEqual(market.offers,['Cuiabá'])
 assert.equal(market.impacts[0].delta,1)
 const signed=all.find(x=>x.kind==='transfer')
 assert.doesNotMatch(signed.headline,/contrata|novo destino/)
 assert.equal(signed.art,undefined)
 assert.equal(signed.urgent,false)
 const value=all.find(x=>x.kind==='market-value')
 assert.equal(value.impacts[0].delta,-1000)
 assert.match(value.summary,/Não se trata de valor de proposta/)
})
test('uma notícia registrada somente como status não inventa atributos, datas, taxa de transferência nem convocação',()=>{
 const b=brandNew()
 const old=headline({edition:'selecao',eventId:'naturalizacao-esportiva',summary:'Atleta decide manter nacionalidade.',future:'Ainda pode ser convocado.',age:20})
 const f=pressFactForNews(b,old)
 assert.equal(f.kind,'naturalization')
 assert.equal(f.urgent,false)
 assert.equal(f.impacts.length,0)
 assert.equal(f.art,undefined)
 const refusal=pressFactForNews(b,headline({eventId:'transferencia-primeiro-exterior',edition:'mercado',choice:'Recusar e continuar'}))
 assert.equal(refusal.art,undefined)
 assert.equal(refusal.urgent,false)
})
test('rodada reproduz placar, clubes e números reais, sem afirmar que atleta jogou mal quando não há registro individual',()=>{
 const base=brandNew()
 const one={season:3,opponent:'Palmeiras',scoreUs:0,scoreThem:3,points:0,playerGoals:0,playerAssists:0,round:9,club:'Corinthians',minutes:0,line:[],standings:[]}
 const two={season:4,opponent:'Flamengo',scoreUs:3,scoreThem:1,points:3,playerGoals:2,playerAssists:1,round:5,club:'Corinthians',minutes:84,line:[],standings:[]}
 const f=collectPressFacts({...base,year:4,matchHistory:[one,two]})
 const loss=f.find(x=>x.kind==='match-loss'),win=f.find(x=>x.kind==='match-win')
 assert.equal(loss.headline,'Derby Paulista: Corinthians 0 x 3 Palmeiras')
 assert.equal(loss.details.rivalry,'Derby Paulista')
 assert.match(loss.summary,/0 x 3/)
 assert.match(loss.summary,/0 minutos/)
 assert.equal(pressDateLabel(loss),'Temporada 3 · Rodada 9')
 assert.match(win.headline,/2 gols e 1 assistência/)
 assert.match(win.summary,/84 minutos/)
})
test('histórico preserva estreia, título de copa mesmo com rebaixamento, e aposentadoria',()=>{
 const b={...brandNew(),year:21,age:37}
 const retirement=stampPressTransition(b,retireCareer(b))
 const report={season:8,age:23,club:b.club,stage:'Profissional',averageRating:7.2,minutes:530,competitions:[{name:'Copa Nacional',champion:true}],awards:[],calledUp:false,leagueStatus:'Rebaixado'}
 const f=collectPressFacts({...retirement,seasonReports:[report],milestones:[{season:4,age:19,title:'Estreia profissional',detail:'Primeiro ano profissional'}]})
 assert.equal(f.filter(x=>x.kind==='retirement').length,1)
 assert.ok(f.some(x=>x.kind==='title'&&/Copa Nacional/.test(x.headline)))
 assert.ok(f.some(x=>x.kind==='relegation'))
 assert.ok(f.some(x=>x.kind==='debut'))
 assert.ok(f.some(x=>x.kind==='start'))
})

test('publicações preservam fato e as coberturas crescem com a fama daquele momento',async()=>{
 const {editionsForFact,headlineForEdition}=await import('../src/vida-de-craque/press-coverage.ts')
 const {PRESS_BRANDS}=await import('../src/vida-de-craque/press-brands.ts')
 const {COUNTRIES}=await import('../src/vida-de-craque/clubs.ts')
 assert.equal(new Set(PRESS_BRANDS.map(b=>b.layout)).size,16)
 assert.deepEqual(PRESS_BRANDS.map(b=>b.country).sort(),COUNTRIES.slice().sort())
 const base=brandNew()
 const reading=pressFactForNews(base,headline({id:'found',club:'Flamengo',edition:'polemica',tone:'mista',headline:'Atleta recusa o convite'}))
 assert.equal(editionsForFact({...reading,fame:0})[0].reach,'local')
 assert.equal(editionsForFact({...reading,fame:66})[0].reach,'nacional')
 const global=editionsForFact({...reading,fame:148})
 assert.equal(global.length,3)
 assert.equal(editionsForFact({...reading,fame:175}).length,5)
 assert.ok(global.slice(1).every(e=>e.reach==='internacional'))
 assert.ok(global.every(e=>headlineForEdition(reading,e).endsWith('Atleta recusa o convite')))
 assert.equal(new Set(global.map(e=>headlineForEdition(reading,e))).size,3)
})

test('bônus milionário é creditado e noticiado só se o veterano realmente assinar',async()=>{
 const {veteranEvent,decideVeteran,QUICK_EVENTS}=await import('../src/vida-de-craque/engine.ts')
 const c0=brandNew()
 let candidate
 for(let seed=1;seed<=300&&!candidate;seed++){
  const c={...c0,seed,age:36,year:20,phase:totalSteps(c0),fame:175,stats:{...c0.stats,reputacao:82},pendingRoleDecision:false,newsArchive:[headline({eventId:QUICK_EVENTS[0].id}),headline({id:'1-veterano-19-dec',eventId:'ctx-previous',club:c0.club})]}
  const e=veteranEvent(c)
  if(e?.title.includes('patrocínio de destaque'))candidate={c,e}
 }
 assert.ok(candidate)
 const {c,e}=candidate
 const paid=decideVeteran(c,0)
 assert.ok(paid.pendingNews.sponsorBonus>=1_000_000)
 assert.equal(paid.money-c.money,paid.pendingNews.sponsorBonus)
 assert.match(pressFactForNews(paid,paid.pendingNews).body,/R\$ 1\.000\.000/)
 const refused=decideVeteran(c,e.choices.length-1)
 assert.equal(refused.money,c.money)
 assert.equal(refused.pendingNews.sponsorBonus,undefined)
 assert.equal(refused.pendingNews.pressPremiumSponsor,true)
 assert.doesNotMatch(refused.pendingNews.headline,/assina patrocínio milionário/)
})

test('cada jornal tem um âncora fictício e uma posição distinta no atlas',async()=>{
 const {PRESS_BRANDS}=await import('../src/vida-de-craque/press-brands.ts')
 const {PRESS_ANCHORS,pressAnchorForBrand}=await import('../src/vida-de-craque/press-anchors.ts')
 assert.deepEqual(PRESS_ANCHORS.map(a=>a.brandId),PRESS_BRANDS.map(a=>a.id))
 assert.equal(new Set(PRESS_ANCHORS.map(a=>a.name)).size,16)
 assert.deepEqual(PRESS_ANCHORS.map(a=>a.index),[...Array(16).keys()])
 assert.equal(pressAnchorForBrand('it').name,'Giulio Ventresca')
 assert.equal(pressAnchorForBrand('local'),undefined)
})

test('o formato alterna por acontecimento e fica estável para a mesma notícia',async()=>{
 const {pressFormatForStory}=await import('../src/vida-de-craque/press-formats.ts')
 const ids=Array.from({length:150},(_,i)=>'noticia-'+i+'-treinador')
 const a=ids.map(id=>pressFormatForStory(1654,id))
 const b=ids.map(id=>pressFormatForStory(5395,id))
 assert.deepEqual(a,ids.map(id=>pressFormatForStory(1654,id)))
 assert.ok(a.filter(x=>x==='tv').length>45)
 assert.ok(a.filter(x=>x==='site').length>45)
 assert.ok(a.some((x,i)=>x!==b[i]))
})
