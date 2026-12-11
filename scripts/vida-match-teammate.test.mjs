import assert from 'node:assert/strict'
import test from 'node:test'
import {acknowledgeNews,activateCareerVariety,activateStoryPack,createCareer,rapidSeasonMatch,
 rapidSeasonOffice,resolveRapidSeasonOffice,resolveRapidSeasonMatch,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {fieldAttempt,fieldMatchEffectText,fieldMatchScene,isTeammateMatchAction} from '../src/vida-de-craque/field-career.ts'
import {playMoment} from '../src/vida-de-craque/matches.ts'
import {createProfessionalCareer,professionalDecision,applyProfessionalChoice,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

function player(seed){
 const c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(createCareer(
  'Davi Chagas','Centroavante','rapido',seed,'','Direita',19,'flamengo','Brasil',16,
 )))))))
 return {...c,year:8,age:24,phase:8,pendingRoleDecision:false,squadRole:'titular',coachTrust:82,
  professionalContractSeason:3,contractUntilSeason:11,evolution:{...c.evolution,seasonOverall:72,potential:85},
  stats:{...c.stats,talento:78,fisico:73,mental:81,disciplina:89},marketValue:2_000_000,money:1_000_000}
}
const actions=['companheiro-discutir','companheiro-ajudar','companheiro-foco']
function rapidFixture(){
 for(let i=1;i<150;i++){
  let c={...player(i),rapidPersonalSeason:9,rapidSignatures:{distance:true,luxury:true,vip:true}}
  for(let j=0;j<5&&rapidSeasonOffice(c);j++)c=acknowledgeNews(resolveRapidSeasonOffice(c,0),true)
  const match=rapidSeasonMatch(c)
  if(match?.options.some(o=>isTeammateMatchAction(o.id)))return {c,match}
 }
 throw Error('Sem partida com cena de companheiro')
}

test('Rápido encaixa a cena no lance de 57′, com placar, relação e postura diferentes para as três respostas',()=>{
 const {c,match}=rapidFixture()
 assert.equal(match.minute,57)
 assert.deepEqual(match.options.map(o=>o.id),actions)
 assert.equal(c.year%3,2)
 const [argue,help,focus]=actions.map(a=>resolveRapidSeasonMatch(c,a))
 const lines=actions.map((a,i)=>[argue,help,focus][i].matchHistory.at(-1).line.find(l=>l.fieldAction===a))
 assert.ok(lines.every(l=>l.minute===57&&!l.card&&l.scorer!=='athlete'&&!l.assisted))
 for(const next of [argue,help,focus]){
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  const last=next.matchHistory.at(-1)
  assert.equal(last.line.filter(l=>l.kind==='goal').length,last.scoreUs+last.scoreThem)
  assert.equal(next.year,c.year+1)
 }
 assert.ok(help.lifeState.lockerRoom>(focus.lifeState?.lockerRoom??50))
 assert.ok(argue.lifeState.lockerRoom<(focus.lifeState?.lockerRoom??50))
 assert.ok(help.coachTrust>argue.coachTrust)
 assert.ok(help.personalityGrowth.stance>argue.personalityGrowth.stance)
 assert.equal(argue.fieldCareer.incidents,(c.fieldCareer?.incidents??0)+1)
 assert.ok(argue.newsArchive.some(n=>n.eventId==='campo-marco-discussao-colega'&&n.editorial==='polemica'))
 assert.match(fieldMatchEffectText(help.matchHistory.at(-1)),/Entrosamento/)
 const [a,h,f]=actions.map(a=>fieldAttempt(a,match.fixture,70,70,70,false,()=>.65))
 assert.ok(h.attack>f.attack&&f.attack>a.attack)
 assert.ok(a.danger>h.danger&&h.danger>f.danger)
 assert.throws(()=>playMoment(match.fixture,actions[0],70,70,70,true,false,false),/Momento inválido/)
 assert.equal(fieldMatchScene(c,{...match.fixture,line:[...match.fixture.line,{card:'vermelho'}]}),undefined)
 assert.ok(!fieldMatchScene({...c,fieldCareer:{kickerClub:c.club}},match.fixture)?.options.some(o=>isTeammateMatchAction(o.id)))
 assert.ok(!fieldMatchScene({...c,matchHistory:argue.matchHistory},match.fixture)?.options.some(o=>isTeammateMatchAction(o.id)))
})

test('Profissional joga a cena no fluxo normal e reabre o save sem duplicar o resultado',()=>{
 let ready
 for(let seed=10;seed<150&&!ready;seed++){
  const p={...player(Math.imul(seed,1103515245)>>>0),mode:'lenda',decisionLimit:22,medicalForecastSeason:9}
  let s={...createProfessionalCareer(p,true),career:p,seasonProgress:43,decisionCount:401}
  for(let j=0;j<10&&s.career.year===8;j++){
   const d=professionalDecision(s)
   if(!d?.choices?.length)break
   if(d.choices.some(o=>o.id.endsWith(':companheiro-ajudar'))){ready={s,d};break}
   s=JSON.parse(JSON.stringify(applyProfessionalChoice(s,d.choices[0].id,true)))
   assert.ok(validProfessionalSave(s))
  }
 }
 assert.ok(ready,'Ao menos um jogo real oferece a decisão de companheiro')
 const {s,d}=ready
 assert.equal(d.match.status,'live')
 assert.equal(d.match.nextMinute,undefined)
 assert.deepEqual(d.choices.map(o=>o.id.split(':').at(-1)),actions)
 const selected=d.choices[1]
 let after=JSON.parse(JSON.stringify(applyProfessionalChoice(s,selected.id,true)))
 assert.ok(validProfessionalSave(after))
 if(after.pendingMatch){
  const late=professionalDecision(after)
  assert.equal(late.match.nextMinute,81)
  after=JSON.parse(JSON.stringify(applyProfessionalChoice(after,late.choices[0].id,true)))
 }
 assert.ok(validProfessionalSave(after))
 assert.equal(after.career.year,s.career.year+1)
 const matches=after.career.matchHistory.filter(m=>m.season===after.career.year)
 assert.equal(matches.length,1)
 assert.ok(matches[0].line.some(l=>l.fieldAction==='companheiro-ajudar'&&l.minute===57))
 assert.ok(after.career.lifeState.lockerRoom>(s.career.lifeState?.lockerRoom??50))
 assert.match(after.lastOutcome.summary,/reorganizaram o setor/)
})
