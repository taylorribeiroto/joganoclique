import assert from 'node:assert/strict'
import test from 'node:test'
import { activateCareerVariety,activateStoryPack,acknowledgeNews,createCareer,startRapidSprint,resolveRoleDecision,
 earlyForeignOfferFor,resolveEarlyForeignOffer,rivalWindowFor,resolveRivalWindow,resolveMarket,rapidSeasonOffice,resolveRapidSeasonOffice,
 rapidSeasonMatch,resolveRapidSeasonMatch,resolveRapidSeasonPersonal,validCareer } from '../src/vida-de-craque/engine.ts'
import { RAPID_SPRINT_SEASONS,rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { RAPID_LUXURY,RAPID_VIP } from '../src/vida-de-craque/rapid-signatures.ts'
import { queueOfflineGoalMoment,resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { queuePostMatchPress } from '../src/vida-de-craque/post-match-press.ts'
import { resolvePostMatchPress } from '../src/vida-de-craque/press-pacing.ts'
import { collectPressFacts } from '../src/vida-de-craque/press-facts.ts'
import { buildLegacy,legacyShareText } from '../src/vida-de-craque/legacy-data.ts'
const turn=(c)=>JSON.parse(JSON.stringify(c))
const clear=c=>{
 while(c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingNews||c.pendingMarket){
  if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(c,'grupo')
  else if(c.pendingPostMatchPress)c=resolvePostMatchPress(c,0).career
  else if(c.pendingNews)c=acknowledgeNews(c,true)
  else c=resolveMarket(c,c.pendingMarket.dismissal?c.pendingMarket.offers[0].id:'stay')
 }
 return c
}
test('Rápido novo termina em cinco temporadas reais e apenas no fim oferece o resumo',()=>{
 const luxury=new Set(),vip=new Set()
 let played=0,unplayed=0
 for(let seed=10;seed<74;seed++){
  const age=seed%2===0?16:17
  const start=seed%3===0?'flamengo':seed%3===1?'criciuma':'botafogo'
  const draft=createCareer('Júlia',seed%4===0?'Goleiro':'Centroavante','rapido',seed,'','Direita',9,start,'Brasil',age)
  let c=startRapidSprint(activateStoryPack(activateCareerVariety(draft)))
  assert.equal(c.rapidSprint,1)
  assert.ok(validCareer(turn(c)))
  c=clear(resolveRoleDecision(c,'disputar'))
  let onField=0
  for(let season=1;season<=RAPID_SPRINT_SEASONS;season++){
   assert.equal(c.completed,false)
   if(earlyForeignOfferFor(c))c=clear(resolveEarlyForeignOffer(c,'decline'))
   if(rivalWindowFor(c))c=clear(resolveRivalWindow(c,'decline'))
   const personal=rapidSeasonPersonal(c)
   assert.ok(personal)
   if(personal.id===RAPID_LUXURY)luxury.add(season)
   if(personal.id===RAPID_VIP)vip.add(season)
   c=clear(resolveRapidSeasonPersonal(c,seed%personal.choices.length))
   assert.equal(c.rapidPersonalSeason,season)
   assert.equal(c.year,season-1)
   const office=rapidSeasonOffice(c)
   if(office)c=clear(resolveRapidSeasonOffice(c,office.choices.length-1))
   const match=rapidSeasonMatch(c);assert.ok(match)
   const firstParticipation=match.kind==='play'&&onField++===0
   if(firstParticipation){
    assert.equal(match.fixture.distanceScenario,true)
    assert.ok(match.options.some(o=>o.id==='chutar-de-longe'))
    assert.ok(match.options.some(o=>o.id==='tocar-na-infiltracao'))
    played++
   }
   if(match.kind==='automatic'){
    assert.equal(match.fixture.distanceScenario,undefined)
    assert.equal(resolveRapidSeasonMatch(c,'chutar-de-longe'),c)
    unplayed++
   }
   const after=resolveRapidSeasonMatch(c,match.kind==='play'?match.options[0].id:'automatico')
   assert.equal(after.pendingNews.eventId,'rapido-jogo-decisivo')
   assert.ok(after.pendingNews.summary.includes(after.matchHistory.at(-1).scoreUs+' × '+after.matchHistory.at(-1).scoreThem))
   c=queuePostMatchPress(c,queueOfflineGoalMoment(c,after))
   assert.equal(c.year,season)
   assert.equal(c.phase,season)
   assert.equal(c.age,age+season)
   assert.equal(c.seasonReports.length,season)
   assert.ok(validCareer(turn(c)),String(seed)+'/'+season)
   c=clear(turn(c))
  }
  assert.equal(c.completed,true)
  assert.equal(c.rapidSignatures.luxury,true)
  assert.equal(c.rapidSignatures.vip,true)
  assert.equal(c.rapidSignatures.distance===true,onField>0)
  assert.equal(c.retirementReason,undefined)
  assert.equal(c.pendingMarket,undefined)
  assert.equal(rapidSeasonPersonal(c),undefined)
  assert.equal(rapidSeasonMatch(c),undefined)
  assert.ok(!collectPressFacts(c).some(x=>x.kind==='retirement'))
  const summary=buildLegacy(c)
  assert.equal(summary.seasonCount,5)
  assert.equal(summary.goals,c.seasonHistory.reduce((sum,s)=>sum+s.goals,0))
  assert.equal(summary.assists,c.seasonHistory.reduce((sum,s)=>sum+s.assists,0))
  assert.match(legacyShareText(summary),/https:\/\/joganoclique\.top\/vida-de-craque\//)
 }
 assert.deepEqual([...luxury].sort(),[2,3])
 assert.deepEqual([...vip].sort(),[4,5])
 assert.ok(played>10&&unplayed>10)
})
test('o opt-in preserva carreiras antigas, outros modos e não ativa no meio de um save',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c=createCareer('Rafa','Centroavante',mode,12)
  assert.equal(c.rapidSprint,undefined)
  if(mode!=='rapido'){assert.equal(startRapidSprint(c),c);continue}
  const old={...c,year:5,phase:5,age:21,pendingRoleDecision:undefined}
  assert.ok(validCareer(old))
  assert.equal(startRapidSprint(old),old)
  assert.ok(rapidSeasonPersonal(old))
  const sprint=startRapidSprint(c)
  assert.equal(validCareer({...sprint,mode:'carreira'}),false)
  assert.equal(validCareer({...sprint,age:34}),false)
  assert.equal(validCareer({...sprint,completed:true}),false)
 }
})
