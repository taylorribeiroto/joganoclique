import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, validCareer } from '../src/vida-de-craque/engine.ts'
import { collectEditorialFacts, currentEditorialStory, opensEditorialStoryAutomatically, stampDecisionPresentation } from '../src/vida-de-craque/press-pacing.ts'
import { pressFactForNews } from '../src/vida-de-craque/press-facts.ts'
import { alreadyReadHeadline, rememberHeadline } from '../src/vida-de-craque/headline-receipt.ts'
import { localizedPressStory } from '../src/vida-de-craque/press-locales.ts'
import { pressBrandById } from '../src/vida-de-craque/press-brands.ts'

const career=()=>createCareer('Atleta de Teste','Centroavante','lenda',42,'TESTE','Direita',9,'santos','Brasil')
const news=(id,eventId,choice,extra={})=>({id,eventId,age:19,club:'Santos',choice,headline:choice,summary:'Resultado confirmado.',future:'',tone:'boa',impacts:[],injury:false,...extra})
const withResult=(before,n,extra={})=>stampDecisionPresentation(before,{...before,...extra,pendingNews:n,newsArchive:[...(before.newsArchive??[]),n]})
test('rotina, recusa e pequeno patrocinador não abrem a manchete; convocação e transferência real abrem',()=>{
 const before=career()
 const types=[
  [news('a','escolha-de-treino','Treinar de manhã'),false],
  [news('b','transferencia','Continuar no Santos',{edition:'mercado'}),false],
  [news('c','patrocinio-chuteira','Raiz FG',{sponsorBonus:3500}),false],
  [news('d','transferencia','Assinar com Ajax',{edition:'mercado',club:'Ajax'}),true],
  [news('e','convocacao-selecao','Convocação confirmada',{edition:'selecao'}),true],
 ]
 for(const [n,expected] of types)assert.equal(opensEditorialStoryAutomatically(pressFactForNews(before,n)),expected,n.eventId)
 const mid=withResult(before,types[3][0])
 const next=withResult(mid,types[4][0])
 assert.equal(next.decisionPresentation.at,mid.decisionPresentation.at+1)
 assert.equal(currentEditorialStory(next)?.kind,'selection','um segundo marco importante não é suprimido pela cadência')
})
test('primeira participação e primeiro gol saem de fatos distintos; sem inventar partida nem repetir',()=>{
 const c=career()
 const n=news('a','treino','Treinar de manhã')
 const history={season:4,age:19,club:'Santos',matches:8,goals:1,assists:0,champion:false,salary:1234}
 const justEnded=withResult({...c,age:19,year:3},n,{age:20,year:4,goals:1,seasonHistory:[history]})
 const story=currentEditorialStory(justEnded,n)
 assert.equal(story.kind,'first-goal')
 assert.equal(opensEditorialStoryAutomatically(story),true)
 assert.equal(story.season,4)
 assert.equal(story.opponent,undefined)
 assert.equal(story.round,undefined)
 assert.equal(story.details?.score,undefined)
 assert.match(localizedPressStory(story,pressBrandById('it'),c.name).headline,/primo gol/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(justEnded))))
 const later=withResult(justEnded,news('b','treino','Treinar à tarde'),{age:21,year:5,goals:2,seasonHistory:[history,{...history,season:5,age:20}]})
 assert.equal(currentEditorialStory(later),undefined)
 assert.equal(collectEditorialFacts(later).filter(f=>f.kind==='first-goal').length,1)
})
test('retorno factual de empréstimo preserva artigo na segunda tela sem reaproveitar manchete de outra decisão',()=>{
 const before=career()
 const competition=news('a','treino','Treinar antes da rodada')
 const loanArrival=news('b','transferencia','Retornar ao clube de origem',{
  clubArrival:{kind:'return',from:'Sport',club:'Santos'},
 })
 const after=withResult(before,competition)
 assert.equal(currentEditorialStory({...after,pendingNews:loanArrival},loanArrival)?.news?.id,loanArrival.id)
 assert.equal(currentEditorialStory({...after,pendingNews:{...loanArrival,clubArrival:undefined}},{...loanArrival,clubArrival:undefined}),undefined)
})
test('estreia e amistoso da seleção abrem com resultado confirmado; camisa e repercussão não viram convocação',()=>{
 const before=career()
 for(const id of ['estreia-pela-selecao-confirmada','amistoso-da-selecao','estreia-da-selecao','repercussao-da-selecao']){
  const confirmed=id==='estreia-pela-selecao-confirmada'||id==='amistoso-da-selecao'
  const n=news(id,id,confirmed?'Brasil 2 x 1 Alemanha':'Escolha da camisa',{edition:'selecao'})
  const fact=pressFactForNews(before,n)
  assert.equal(fact.category,'Seleção')
  assert.equal(fact.kind,confirmed?'national-match':'choice')
  assert.equal(opensEditorialStoryAutomatically(fact),confirmed)
  if(confirmed){
   const turned=withResult(before,news('conv','convocacao-selecao','Convocado',{edition:'selecao'}),{newsQueue:[n]})
   const second=currentEditorialStory({...turned,pendingNews:n},n)
   assert.equal(second?.headline,'Brasil 2 x 1 Alemanha')
   assert.equal(localizedPressStory(second,pressBrandById('gb'),before.name).deck,'Brasil 2 x 1 Alemanha')
  }
 }
})
test('recebimento da manchete não altera save e é separado por carreira e modo',()=>{
 const values=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)??null}})
 try{
  const before=career(),serialized=JSON.stringify(before)
  assert.equal(alreadyReadHeadline('offline',before,'call-1'),false)
  rememberHeadline('offline',before,'call-1')
  assert.equal(alreadyReadHeadline('offline',before,'call-1'),true)
  assert.equal(alreadyReadHeadline('professional',before,'call-1'),false)
  assert.equal(alreadyReadHeadline('offline',{...before,seed:123},'call-1'),false)
  assert.equal(alreadyReadHeadline('offline',before,'call-2'),false)
  assert.equal(JSON.stringify(before),serialized)
 }finally{
  delete globalThis.localStorage
 }
})
