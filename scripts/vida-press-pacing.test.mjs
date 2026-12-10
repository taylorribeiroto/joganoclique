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
