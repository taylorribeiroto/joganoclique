import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, createCareer, continueVeteran, resolveNationalMoment, validCareer } from '../src/vida-de-craque/engine.ts'
import { nationalMomentEvent, nationalScore, playNationalMatch, recordNationalMoments } from '../src/vida-de-craque/national-moments.ts'
import { createProfessionalCareer, professionalDecision, applyProfessionalChoice, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { acknowledgeKeepingClubArrivals } from '../src/vida-de-craque/club-arrival.ts'
import { currentEditorialStory, queuedImportantHeadline, stampDecisionPresentation } from '../src/vida-de-craque/press-pacing.ts'

const fixture=seed=>createCareer('Alex','Segundo atacante','lenda',seed,'ALEX','Direita',10,'porto','Brasil',17)
const power=seed=>{const c=fixture(seed);return {...c,pendingRoleDecision:false,year:13,age:30,phase:22,
 stats:Object.fromEntries(Object.keys(c.stats).map(k=>[k,94])),coachTrust:90,level:5,squadRole:'titular'}}
function debutFixture(){
 for(let seed=1;seed<=75;seed++){
  const c=continueVeteran(power(seed))
  if(c.nationalMoments?.debut)return c
 }
 throw Error('Sem estreia no intervalo de sementes')
}
function direct(c,season,calledUp=true){
 return {...c,year:season,age:c.age+1,nationalCaps:(c.nationalCaps??0)+Number(calledUp),
  seasonReports:[{season,age:c.age,club:c.club,calledUp,nationalTeam:calledUp?'Brasil':undefined}]}
}
test('só convocação real registrada cria amistoso e manchete da estreia, atrás da convocação na fila',()=>{
 const c=power(1)
 assert.equal(recordNationalMoments(c,direct(c,14,false)),undefined)
 const d=debutFixture()
 assert.equal(d.nationalMoments.debut.country,'Brasil')
 const nationalPress=(d.newsQueue??[]).filter(n=>n.eventId==='convocacao-selecao'||n.eventId==='estreia-pela-selecao-confirmada')
 assert.deepEqual(nationalPress.map(n=>n.eventId),['convocacao-selecao','estreia-pela-selecao-confirmada'])
 assert.ok(nationalPress[1].headline.includes(nationalScore(d.nationalMoments.debut)))
 assert.equal(nationalPress[1].press.country,'Brasil')
 assert.ok(validCareer(JSON.parse(JSON.stringify(d))))
 assert.deepEqual(recordNationalMoments(d,{...d}),d.nationalMoments)
 let queued=stampDecisionPresentation(power(d.seed),d)
 const promoted=[]
 while(queued.pendingNews){
  queued=acknowledgeKeepingClubArrivals(queued,article=>queuedImportantHeadline(queued,article))
  if(queued.pendingNews)promoted.push(currentEditorialStory(queued,queued.pendingNews)?.kind)
 }
 assert.ok(promoted.includes('national-match'))
 assert.ok(promoted.includes('selection'))
})
test('camisa não avança calendário nem duplica gols do clube; decisão consultada no Profissional',()=>{
 const debut=JSON.parse(JSON.stringify(acknowledgeNews(debutFixture())))
 const scene=nationalMomentEvent(debut)
 assert.equal(scene.id,'estreia-da-selecao')
 assert.equal(scene.choices.length,3)
 assert.match(scene.story,/Brasil/)
 for(let i=0;i<3;i++){
  const next=resolveNationalMoment(debut,i)
  assert.equal(next.nationalMoments.debut.choice,i)
  for(const key of ['year','phase','goals','assists','seasonHistory','nationalCaps'])assert.deepEqual(next[key],debut[key],key)
  assert.equal(nationalMomentEvent(next),undefined)
  assert.throws(()=>resolveNationalMoment(next,0))
 }
 const s={...createProfessionalCareer(fixture(1),true),career:{...debut,debutMemory:{...debut.debutMemory,choice:'guardar'},decisionLimit:22,storyPackVersion:1,veteranExtension:true},decisionCount:480,seasonProgress:4}
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
 const prompt=professionalDecision(s)
 assert.match(prompt.id,/estreia-da-selecao$/)
 const after=applyProfessionalChoice(s,prompt.choices[1].id,true)
 assert.equal(after.seasonProgress,4)
 assert.equal(after.career.nationalMoments.debut.choice,1)
})
test('provocação depende de nova convocação: placar real, impactos e desdobramento da resposta pública',()=>{
 const debut=acknowledgeNews(resolveNationalMoment(acknowledgeNews(debutFixture()),2))
 const called=direct(debut,debut.year+1)
 const c={...called,nationalMoments:recordNationalMoments(debut,called)}
 assert.equal(nationalMomentEvent(c).id,'provocacao-da-selecao')
 for(const i of [0,1,2]){
  const next=resolveNationalMoment(c,i)
  const r=next.nationalMoments.rivalry
  assert.deepEqual(r.match,playNationalMatch(c,c.year,r.country,r.opponent,i))
  assert.ok(next.pendingNews.headline.includes(r.match.us+' × '+r.match.them))
  assert.equal(next.pendingNews.eventId,'amistoso-da-selecao')
  assert.equal(next.pendingNews.press.country,'Brasil')
  assert.equal(next.goals,c.goals)
  assert.equal(next.assists,c.assists)
  const clean=acknowledgeNews(JSON.parse(JSON.stringify(next)))
  if(i!==2){assert.equal(nationalMomentEvent(clean),undefined);continue}
  assert.equal(nationalMomentEvent(clean).id,'repercussao-da-selecao')
  assert.ok(nationalMomentEvent(clean).story.includes(nationalScore(r.match)))
  assert.equal(nationalMomentEvent(resolveNationalMoment(clean,0)),undefined)
 }
})
test('sem estreia retroativa ou gols do goleiro nesta simulação; save rejeita adversário igual e resposta inválida',()=>{
 const c=power(4)
 const called=direct({...c,nationalCaps:2},c.year+1)
 assert.equal(recordNationalMoments({...c,nationalCaps:2},called)?.debut,undefined)
 for(let id=0;id<50;id++)assert.equal(playNationalMatch({...c,seed:id,position:'Goleiro'},14,'Brasil','Portugal').goal,false)
 const d=acknowledgeNews(debutFixture())
 assert.equal(validCareer({...d,nationalMoments:{debut:{...d.nationalMoments.debut,opponent:'Brasil'}}}),false)
 assert.equal(validCareer({...d,nationalMoments:{debut:{...d.nationalMoments.debut,choice:10}}}),false)
})
