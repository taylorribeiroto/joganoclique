import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, acknowledgeNews, playerOverall, validCareer } from '../src/vida-de-craque/engine.ts'
import { createProfessionalCareer, professionalDecision, applyProfessionalChoice, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { collectEditorialFacts, currentEditorialStory, stampDecisionPresentation } from '../src/vida-de-craque/press-pacing.ts'
import { collectPressFacts } from '../src/vida-de-craque/press-facts.ts'

const fixture=()=>createCareer('Alex','Meia central','lenda',81,'ALEX','Direita',10,'santos','Brasil')
const story=(id,eventId,choice,opts={})=>({id,age:17,eventId,club:'Santos',choice,headline:choice,summary:'Registro da decisão.',future:'',tone:'mista',impacts:[],injury:false,...opts})
const add=(s,n,extras={})=>({...s,...extras,pendingNews:n,newsArchive:[...(s.newsArchive??[]),n,...(extras.newsQueue??[])]})
const take=(s,n,extras)=>stampDecisionPresentation(s,add(s,n,extras))

test('consequência vem de números reais, sem converter rotina, proposta rejeitada ou treinador em jornal',()=>{
 let c=fixture()
 const routine=story('a','fut-var-goleiro-ajuste','Ajustar a posição')
 const result=take(c,routine,{money:c.money+300,stats:{...c.stats,talento:c.stats.talento+10}})
 assert.equal(result.decisionPresentation.at,1)
 assert.equal(result.decisionPresentation.impacts.find(x=>x.key==='cash').delta,300)
 const ovr=result.decisionPresentation.impacts.find(x=>x.key==='rating')
 assert.equal(ovr.before,playerOverall(c))
 assert.equal(ovr.after,playerOverall(result))
 assert.equal(currentEditorialStory(result,routine),undefined)
 assert.ok(collectPressFacts(result).some(f=>f.news?.id==='a'))
 assert.ok(!collectEditorialFacts(result).some(f=>f.news?.id==='a'))
 for(const n of [story('b','transferencia','Continuar no Santos'),story('c','agente-conflito','Renovar a confiança no agente'),story('d','patrocinio','Recusar as propostas'),story('x','podcast-invite-x','Aceitar o convite'),story('y','naturalizacao-esportiva','Manter a nacionalidade: Brasil',{edition:'selecao'})]){
  const before=acknowledgeNews(c)
  c=take(before,n)
  assert.equal(currentEditorialStory(c,n),undefined,n.eventId)
 }
})

test('no máximo uma manchete em duas decisões e por bloco, sem apagar histórias sobre fatos importantes',()=>{
 const neutral=story('a','rotina','Escolher como treinar')
 const prize=story('premio-a','premio-individual','Receber prêmio',{edition:'premio'})
 const transfer=story('b','transferencia','Assinar com Ajax',{edition:'mercado',club:'Ajax'})
 const injury=story('c','lesao','Seguir recuperação',{injury:true})
 const declined=story('d','transferencia','Recusar e continuar no Ajax',{edition:'mercado'})
 let c=take(fixture(),neutral,{newsQueue:[prize,transfer]})
 assert.equal(currentEditorialStory(c,neutral).news.id,transfer.id,'escolhe um caso do bloco')
 assert.ok(collectEditorialFacts(c).some(f=>f.news?.id===prize.id))
 const stamped=c.decisionPresentation
 c=acknowledgeNews(c)
 assert.equal(c.decisionPresentation,stamped,'ler não conta como decisão')
 c=take(c,injury)
 assert.equal(currentEditorialStory(c,injury),undefined,'não repete logo na decisão seguinte')
 assert.ok(collectEditorialFacts(c).some(f=>f.news?.id===injury.id),'continua no histórico')
 c=acknowledgeNews(c)
 const call=story('convocacao-x','convocacao-selecao','Atender convocação',{edition:'selecao'})
 c=take(c,declined,{newsQueue:[call]})
 const restored=JSON.parse(JSON.stringify(c))
 assert.ok(validCareer(restored))
 assert.equal(currentEditorialStory(restored,restored.pendingNews).news.id,call.id)
 assert.equal(collectEditorialFacts(restored).some(f=>f.news?.id===declined.id),false)
 assert.ok(collectPressFacts(restored).some(f=>f.news?.id===declined.id))
})

test('o fim da temporada pode destacar o título confirmado sem inventar manchete da rotina',()=>{
 const c=fixture()
 const normal=story('next','fut-var-ataque-rebote','Trabalhar rebotes')
 const result=take(c,normal,{year:1,age:17,seasonHistory:[{
  season:1,age:16,club:'Santos',matches:25,goals:8,assists:4,champion:true,salary:12000,
 }]})
 const feature=currentEditorialStory(result,normal)
 assert.equal(feature.id,'season-1')
 assert.equal(feature.kind,'title')
 assert.match(feature.headline,/título/)
})

test('em um save antigo em resultado, encara primeiro a consequência e oferece só manchetes válidas',()=>{
 const o=story('a','vida-amigos','Conversar com amigo')
 const t=story('b','aposentadoria','Encerrar a carreira')
 assert.equal(currentEditorialStory(add(fixture(),o),o),undefined)
 assert.equal(currentEditorialStory(add(fixture(),t),t).kind,'retirement')
})

test('Profissional registra a consequência de cada ação em save válido, sem contar a leitura',()=>{
 let s=createProfessionalCareer(fixture(),true)
 for(let i=1;i<=15;i++){
  const p=professionalDecision(s)
  const choice=p.choices[0]
  const before=s
  s=applyProfessionalChoice(s,choice.id,true)
  assert.equal(s.decisionCount,before.decisionCount+1)
  assert.equal(s.lastOutcome.title,choice.label)
  assert.equal(s.career.decisionPresentation.at,s.decisionCount)
  assert.ok(s.lastOutcome.summary)
  assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
  if(currentEditorialStory(s.career)){
   assert.ok(s.career.decisionPresentation.storyKey)
   assert.ok(s.decisionCount-(before.career.decisionPresentation?.lastAt??-2)>=2)
  }
 }
})

const result=(overrides={})=>({
 season:1,round:5,club:'Santos',opponent:'Palmeiras',scoreUs:1,scoreThem:1,points:1,playerGoals:0,playerAssists:0,
 press:{season:1,round:5,scope:'match',country:'Brasil'},...overrides,
})
const nextMatch=(c,m)=>({...c,pressMatches:[...(c.pressMatches??[]),m]})
const decision=(id='rotina-prensa')=>story(id,'fut-var-goleiro-ajuste','Ajustar a posição')

test('clássico registrado ganha a manchete da decisão sem simular jogo nem mudar estatísticas',()=>{
 const c=fixture(),n=decision()
 const m=result()
 const pending={...c,pendingFixture:{season:1,round:5,club:'Santos',opponent:'Palmeiras',scoreUs:0,scoreThem:0}}
 assert.ok(!collectEditorialFacts(pending).some(f=>f.category==='Partidas'))
 const after=take(c,n,{pressMatches:[m],phase:c.phase+1})
 const press=currentEditorialStory(after,n)
 assert.equal(press.kind,'match-draw')
 assert.equal(press.details.rivalry,'Clássico da Saudade')
 assert.deepEqual(press.details.score,{home:1,away:1})
 assert.equal(press.headline,'Clássico da Saudade: Santos 1 x 1 Palmeiras')
 assert.equal(after.goals,c.goals)
 assert.equal(after.assists,c.assists)
 assert.equal(after.trophies,c.trophies)
 assert.equal(after.year,c.year)
})
test('o arquivo preserva clássico, goleada e participações decisivas, mas não vitória rotineira',()=>{
 const c=fixture(),n=decision()
 const ordinary=result({opponent:'Flamengo',scoreUs:1,scoreThem:0,points:3})
 const blowout=result({round:6,opponent:'Fluminense',scoreUs:0,scoreThem:3,points:0})
 const influential=result({round:7,opponent:'Vasco',scoreUs:2,scoreThem:1,points:3,playerGoals:1,playerAssists:1})
 const quiet=take(c,n,{pressMatches:[ordinary]})
 assert.equal(currentEditorialStory(quiet,n),undefined)
 const archive=collectEditorialFacts({...quiet,pressMatches:[ordinary,blowout,influential]})
 assert.deepEqual(archive.filter(x=>x.category==='Partidas').map(x=>x.opponent).sort(),['Fluminense','Vasco'])
 assert.ok(collectPressFacts(quiet).some(x=>x.opponent==='Flamengo'))
 const noReplay=stampDecisionPresentation(quiet,{...quiet,newsArchive:[...quiet.newsArchive,decision('depois')],pendingNews:decision('depois')},true)
 assert.equal(currentEditorialStory(noReplay),undefined)
})
test('duas rodadas contra o mesmo adversário preservam os dois resultados sem duplicar histórico espelhado',()=>{
 const c=fixture(),m=result(),returnLeg=result({round:21,press:{...m.press,round:21}})
 const oldShape={season:1,opponent:m.opponent,scoreUs:m.scoreUs,scoreThem:m.scoreThem,points:m.points,playerGoals:0,playerAssists:0,line:[],standings:[]}
 const version={...c,phase:1,matchHistory:[oldShape,{...m,line:[],standings:[]}],pressMatches:[m,returnLeg]}
 const news=collectEditorialFacts(version).filter(f=>f.opponent==='Palmeiras')
 assert.equal(news.length,2)
 assert.deepEqual(news.map(f=>f.round).sort((a,b)=>a-b),[5,21])
 const direct=stampDecisionPresentation(c,nextMatch(c,m))
 assert.equal(currentEditorialStory(direct)?.round,5)
 const immediate=stampDecisionPresentation(direct,nextMatch(direct,returnLeg))
 assert.equal(currentEditorialStory(immediate),undefined,'preserva espaçamento mesmo com outro clássico')
 assert.equal(collectEditorialFacts(immediate).filter(f=>f.category==='Partidas').length,2)
})
test('balanço de destaque exige nota excepcional numa amostra real',()=>{
 const sample={season:1,age:16,club:'Santos',matches:12,goals:4,assists:1,champion:false,salary:12000}
 const annual={season:1,age:16,club:'Santos',stage:'Sub-17',minutes:680,averageRating:8.2,competitions:[],awards:[],
  calledUp:false,headline:'Temporada concluída',squadRole:'titular'}
 const c=fixture(),n=decision('virada')
 const strong=take(c,n,{year:1,age:17,seasonHistory:[sample],seasonReports:[annual]})
 assert.equal(currentEditorialStory(strong,n)?.kind,'strong-form')
 const small=take(c,n,{year:1,age:17,seasonHistory:[{...sample,matches:2}],seasonReports:[{...annual,minutes:180}]})
 assert.equal(currentEditorialStory(small,n),undefined)
})

test('escolher e concluir jogo destacado rende manchete com placar, à frente de prêmios da mesma virada',()=>{
 const c=fixture(),n=decision(),sameKind={...c,decisionPresentation:{at:3,lastAt:1,lastKind:'match-win'}}
 const featured=result({opponent:'Flamengo',scoreUs:1,scoreThem:0,points:3,featured:true})
 const prize=story('premio-a','premio-individual','Receber prêmio',{edition:'premio'})
 const call=story('convocacao-x','convocacao-selecao','Atender convocação',{edition:'selecao'})
 const next=take(sameKind,n,{year:1,pressMatches:[featured],newsQueue:[prize,call]})
 const first=currentEditorialStory(next,n)
 assert.equal(first.headline,'Santos 1 x 0 Flamengo')
 assert.equal(first.details.featured,true)
 assert.ok(collectEditorialFacts(next).some(f=>f.news?.id===prize.id))
 assert.ok(collectEditorialFacts(next).some(f=>f.news?.id===call.id))
})

test('chuteiras só viram notícia com bônus confirmado; cobranças e entrevistas precisam ser públicas e auditadas',()=>{
 const c=fixture()
 const press={season:1,impacts:[{key:'reputation',label:'Reputação',before:40,after:46,delta:6,unit:'pts',direction:'up'}]}
 const n1=story('assinou','patrocinio-chuteira','Raiz FG',{sponsorBonus:3200})
 const n2=story('recusou','patrocinio-chuteira','Recusar contrato de chuteiras')
 const n3=story('falou','dil-contrato-salario-atrasado','Cobrar publicamente',{press})
 const n4=story('privado','dil-contrato-salario-atrasado','Negociar com o elenco em reunião',{press})
 const n5=story('explicou','story-vida-publica-entrevista-tradutor','Gravar uma nova explicação em vídeo',{press})
 const n6=story('sem-audit','story-vida-publica-entrevista-tradutor','Gravar uma nova explicação em vídeo')
 assert.equal(currentEditorialStory(take(c,n1),n1).details.bonus,3200)
 assert.equal(currentEditorialStory(take(c,n2),n2),undefined)
 assert.equal(currentEditorialStory(take(c,n3),n3).impacts[0].delta,6)
 assert.equal(currentEditorialStory(take(c,n4),n4),undefined)
 assert.equal(currentEditorialStory(take(c,n5),n5)?.news?.id,n5.id)
 assert.equal(currentEditorialStory(take(c,n6),n6),undefined)
})
