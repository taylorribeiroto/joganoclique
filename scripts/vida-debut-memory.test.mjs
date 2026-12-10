import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, activateStoryPack, createCareer, currentEvent, decide, resolveDebutMemory, resolveMarket, resolveRivalWindow, resolveRoleDecision, rivalWindowFor, validCareer } from '../src/vida-de-craque/engine.ts'
import { DEBUT_MEMORY_EVENT, debutMemoryEvent, recordDebutMemory } from '../src/vida-de-craque/debut-memory.ts'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const fixture=()=>createCareer('Alex','Meia central','lenda',81,'ALEX','Direita',10,'santos','Brasil')
const noNews=c=>acknowledgeNews(c)
function toDebut(){
 let c=activateStoryPack(fixture())
 c=noNews(resolveRoleDecision(c,'reserva'))
 for(let i=0;i<36&&!c.debutMemory;i++){
  if(c.pendingMarket)c=noNews(resolveMarket(c,(c.pendingMarket.offers.find(o=>o.isStay)??c.pendingMarket.offers[0]).id))
  if(rivalWindowFor(c))c=noNews(resolveRivalWindow(c,'decline'))
  const event=currentEvent(c)
  assert.ok(event)
  const index=event.choices.findIndex(x=>(x.money??0)>=-c.money)
  const preview=decide(c,index,{capture:true})
  if(preview.pendingFixture)assert.equal(preview.debutMemory,undefined,'prévia não cria recordação')
  const after=decide(c,index)
  if(after.debutMemory)return after
  c=noNews(after)
 }
 throw Error('Nenhuma estreia ocorreu na trajetória completa')
}
test('estreia surge só após participação profissional e guarda a mesma camisa através do save',()=>{
 assert.equal(debutMemoryEvent(fixture()),undefined)
 const full=toDebut()
 const {season,age,club}=full.debutMemory
 assert.equal(full.seasonReports.find(x=>x.season===season).stage,'Profissional')
 assert.ok(full.seasonReports.find(x=>x.season===season).minutes>0)
 assert.ok(full.seasonHistory.find(x=>x.season===season).matches>0)
 assert.equal(full.seasonReports.find(x=>x.season===season).club,club)
 assert.ok(full.milestones.some(m=>m.title==='Estreia profissional'&&m.season===season))
 assert.equal(full.pendingFixture,undefined)
 assert.throws(()=>resolveDebutMemory(full,0))
 const c=JSON.parse(JSON.stringify(noNews(full)))
 const event=debutMemoryEvent(c)
 assert.equal(event.id,DEBUT_MEMORY_EVENT)
 assert.equal(event.choices.length,4)
 assert.match(event.story,new RegExp(club))
 assert.doesNotMatch(event.story,/\d+ x \d+|Rodada \d+/)
 for(const index of [0,1,2,3]){
  const next=JSON.parse(JSON.stringify(resolveDebutMemory(c,index)))
  assert.equal(validCareer(next),true)
  assert.equal(next.age,c.age)
  assert.equal(next.phase,c.phase)
  assert.equal(next.year,c.year)
  assert.equal(next.money,c.money)
  assert.deepEqual(next.seasonHistory,c.seasonHistory)
  assert.deepEqual(next.matchHistory,c.matchHistory)
  assert.deepEqual(next.pendingMarket,c.pendingMarket)
  assert.equal(next.pendingNews.press.season,season)
  assert.equal(next.pendingNews.age,age)
  assert.equal(next.pendingNews.club,club)
  assert.equal(next.history.filter(x=>x.title.startsWith('Memória da estreia')).length,1)
  assert.equal(next.newsArchive.filter(x=>x.eventId===DEBUT_MEMORY_EVENT).length,1)
  assert.equal(debutMemoryEvent(noNews(next)),undefined)
  assert.throws(()=>resolveDebutMemory(noNews(next),index))
 }
 const chosen=resolveDebutMemory(c,1)
 assert.equal(chosen.stats.familia,Math.min(100,c.stats.familia+2))
 const donated=resolveDebutMemory(c,3)
 assert.equal(donated.fanAffinity,Math.min(100,(c.fanAffinity??50)+2))
 assert.equal(validCareer({...donated,debutMemory:{...donated.debutMemory,choice:'revender'}}),false)
})
test('não cria estreia retroativa, não basta ganhar promoção ou ficar no banco a temporada toda',()=>{
 const c=fixture()
 const report={season:4,age:19,club:'Santos',stage:'Profissional',minutes:0}
 const novice={...c,year:4,seasonReports:[report],seasonHistory:[{season:4,age:19,club:'Santos',matches:0}]}
 assert.equal(recordDebutMemory(c,novice),undefined)
 const played={...novice,seasonReports:[{...report,minutes:700}],seasonHistory:[{...novice.seasonHistory[0],matches:8}]}
 assert.equal(debutMemoryEvent(played),undefined)
 assert.equal(recordDebutMemory(played,{...played,year:5}),undefined)
 const secondReport={...report,season:5,age:20,minutes:300}
 const playedLater={...played,year:5,seasonHistory:[...novice.seasonHistory,{season:5,age:20,club:'Santos',matches:4}],
  seasonReports:[report,secondReport],milestones:[{season:4,age:19,title:'Estreia profissional'}]}
 const waived=recordDebutMemory({...novice,milestones:playedLater.milestones},playedLater)
 assert.equal(waived?.season,5,'a promoção no banco não impede a recordação da primeira participação posterior')
})
test('Profissional confirma a partida e entrega a memória em decisão própria sem gastar o bloco',()=>{
 let save=createProfessionalCareer(fixture(),true)
 for(let i=0;i<350&&!save.career.debutMemory;i++){
  const decision=professionalDecision(save)
  assert.ok(decision)
  const option=(decision.match&&decision.match.status==='pre')?(decision.choices.find(x=>!x.id.endsWith(':automatico'))??decision.choices[0]):decision.choices[0]
  const before=save
  save=applyProfessionalChoice(save,option.id,true)
  if(save.pendingMatch)assert.equal(save.career.debutMemory,undefined)
  if(save.career.debutMemory)assert.equal(save.career.year,before.career.year+1)
 }
 assert.ok(save.career.debutMemory)
 let restored=JSON.parse(JSON.stringify(save))
 assert.ok(validProfessionalSave(restored))
 if(restored.pendingCelebration)restored=applyProfessionalChoice(restored,professionalDecision(restored).choices[0].id,true)
 if(restored.career.pendingPostMatchPress)restored=applyProfessionalChoice(restored,professionalDecision(restored).choices[0].id,true)
 const memory=professionalDecision(restored)
 assert.match(memory.id,/memoria-da-estreia$/)
 const answer=applyProfessionalChoice(restored,memory.choices[2].id,true)
 assert.equal(answer.seasonProgress,restored.seasonProgress)
 assert.equal(answer.career.phase,restored.career.phase)
 assert.deepEqual(answer.seasonRoutine,restored.seasonRoutine)
 assert.deepEqual(answer.routine,restored.routine)
 assert.equal(answer.decisionCount,restored.decisionCount+1)
 assert.equal(answer.career.debutMemory.choice,'tecnico-base')
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(answer))))
 assert.doesNotMatch(professionalDecision(answer).id,/memoria-da-estreia/)
})
