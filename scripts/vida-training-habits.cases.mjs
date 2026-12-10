import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews, createCareer, currentEvent, decide, decideVeteran, finishAutomaticMatch, resolveMarket, resolveRoleDecision, totalSteps, validCareer, veteranEvent } from '../src/vida-de-craque/engine.ts'
import { TRAINING_EVENTS, adjustTrainingHabits, habitLabel, trainingMoment } from '../src/vida-de-craque/training-habits.ts'
const start=(seed,mode='carreira')=>createCareer('Felipe','Centroavante',mode,seed,'','Direita',9,'brasil-b2','Brasil',16,'independente')
const basic=[
 {age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'},
 {age:18,title:'Contrato de patrocínio',choice:'Recusar as propostas',outcome:''},
]
const base=(seed,phase=7)=>({...start(seed),phase,year:Math.floor(phase*17/19),age:16+Math.floor(phase*17/19),
 pendingRoleDecision:false,earlyForeignDecision:'declined',history:basic,coachTrust:62,squadRole:'disputa'})
function find(id,clean=false){
 for(let phase=3;phase<=15;phase++)for(let seed=0;seed<120;seed++){
  const c=base(seed,phase)
  if(currentEvent(c).id===id&&(!clean||currentEvent(c).choices.every((_,i)=>!decide(c,i).pendingNews.injury)))return c
 }
 throw Error('Dilema não encontrado: '+id)
}
test('chegar cedo, no horário ou por último muda preparação, confiança e o perfil salvo',()=>{
 const c=find('rotina-chegada',true)
 const results=[0,1,2].map(i=>decide(c,i))
 const [early,onTime,last]=results
 assert.ok(early.coachTrust>onTime.coachTrust&&onTime.coachTrust>last.coachTrust)
 assert.deepEqual(results.map(x=>x.trainingHabits.scores.arrival),[2,1,-2])
 for(const x of results){
  assert.ok(validCareer(JSON.parse(JSON.stringify(x))))
  assert.equal(x.trainingHabits.count,1)
  assert.match(x.pendingNews.summary,/Perfil em campo/)
 }
 assert.match(habitLabel('arrival',early.trainingHabits.scores.arrival),/cedo/)
 assert.match(last.pendingNews.headline,/limite/)
 assert.ok(!validCareer({...early,trainingHabits:{...early.trainingHabits,lastPhase:19}}))
 assert.ok(!validCareer({...early,trainingHabits:{...early.trainingHabits,scores:{...early.trainingHabits.scores,arrival:99}}}))
 assert.ok(validCareer(c))
})
test('extra, família e festa são decisões diferentes, e sair no horário não é falta',()=>{
 const c=find('rotina-saida',true)
 const [extra,family,party,short]=[0,1,2,3].map(i=>decide(c,i))
 assert.ok(extra.stats.talento>family.stats.talento)
 assert.ok(family.stats.familia>extra.stats.familia)
 assert.ok(family.stats.fisico>party.stats.fisico)
 assert.ok(family.coachTrust>party.coachTrust)
 assert.equal(family.trainingHabits.scores.arrival,0)
 assert.equal(family.trainingHabits.scores.balance,2)
 assert.equal(party.trainingHabits.scores.balance,-2)
 assert.equal(short.trainingHabits.scores.load,1)
 assert.match(family.pendingNews.headline,/cumpre o coletivo/)
 assert.match(party.pendingNews.headline,/festa/)
})
test('parceria e pontualidade mudam histórias futuras; não ferem os vetos de idade e lesão',()=>{
 const c=find('rotina-dupla'), withTeam=decide(c,0), solo=decide(c,1)
 assert.ok(withTeam.trainingHabits.scores.team>0&&solo.trainingHabits.scores.team<0)
 assert.ok(withTeam.stats.familia>solo.stats.familia)
 function samples(b,only){return Array.from({length:32},(_,i)=>trainingMoment({...b,seed:i,phase:12,age:b.age,year:10},e=>only.includes(e.id))?.id)}
 assert.ok(samples(withTeam,['rotina-parceria']).includes('rotina-parceria'))
 assert.ok(samples(solo,['rotina-parceria']).every(x=>x===undefined))
 assert.ok(samples({...c,age:17},['rotina-saida']).every(x=>x===undefined))
 assert.ok(samples({...c,recovery:{gamesRemaining:4,overallPenalty:3}},['rotina-carga']).every(x=>x===undefined))
 const late=decide(find('rotina-chegada'),2)
 assert.ok(samples(late,['rotina-atraso']).includes('rotina-atraso'))
 const chosen=TRAINING_EVENTS.find(e=>e.id==='rotina-chegada')
 let h
 for(let i=0;i<14;i++)h=adjustTrainingHabits({...c,trainingHabits:h},chosen,chosen.choices[0].habitShift)
 assert.equal(h.scores.arrival,8)
})
test('hábitos também são registrados em decisões de veteranos sem consumir uma temporada extra',()=>{
 const c={...base(4,19),year:18,age:34,veteranPreparationYear:18}
 const e=veteranEvent(c)
 assert.ok(e?.id.startsWith('rotina-'))
 const next=decideVeteran(c,0)
 assert.equal(next.year,19)
 assert.equal(next.phase,19)
 assert.equal(next.trainingHabits.count,1)
 assert.equal(next.trainingHabits.lastId,e.id)
 assert.ok(validCareer(next))
})
test('os três modos recebem decisões novas sem perder patrocinadores, relâmpagos e variedade',()=>{
 const found=new Set()
 for(const mode of ['rapido','carreira','lenda']) {
  let hits=0
  for(let seed=10;seed<52;seed++){
   let c=start(seed,mode)
   const seen=new Set()
   let quick=0,sponsor=0
   for(let i=0;i<160&&c.phase<totalSteps(c);i++){
    if(c.pendingNews){c=acknowledgeNews(c,true);continue}
    if(c.pendingRoleDecision){c=resolveRoleDecision(c,'disputar');continue}
    if(c.pendingFixture){c=finishAutomaticMatch(c);continue}
    if(c.pendingMarket){c=resolveMarket(c,c.pendingMarket.offers[0].id);continue}
    const e=currentEvent(c)
    if(e.quick)quick++
    if(e.id==='patrocinio')sponsor++
    if(e.id.startsWith('rotina-')){
     assert.ok(!seen.has(e.id));seen.add(e.id);found.add(e.id)
    }
    c=decide(c,e.id.startsWith('rotina-')?seed%e.choices.length:0)
   }
   assert.ok(quick>=1)
   assert.equal(sponsor,1)
   assert.equal(c.trainingHabits?.count??0,seen.size)
   hits+=seen.size
  }
  assert.ok(hits>=30,mode+': '+hits)
 }
 assert.ok(found.size>=8,[...found].join(', '))
})
