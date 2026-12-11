import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerLife } from '../src/vida-de-craque/life-career.ts'
import { activateCareerEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCelebrityWorld } from '../src/vida-de-craque/celebrity-world.ts'
import { enableRapidFinance,rapidFinanceEvent } from '../src/vida-de-craque/rapid-finance-flow.ts'
import { enableRapidPacing } from '../src/vida-de-craque/rapid-pacing.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { rapidSeasonImageOpportunity,takeRapidSeasonImageOpportunity } from '../src/vida-de-craque/rapid-season-opportunity.ts'
import { finishDecisionResult } from '../src/vida-de-craque/decision-result.ts'

const start=(seed)=>enableRapidPacing(enableRapidFinance(activateCelebrityWorld(activateCareerLife(activateCareerEvolution(
 activateCareerChronology(E.activateCareerVariety(E.activateStoryPack(E.createCareer('Rui','Centroavante','rapido',seed,'RUI','Direita',19,'criciuma','Brasil',16)))))))))
const actorForSeed=seed=>{
 let c=start(seed)
 if(c.pendingRoleDecision)c=E.resolveRoleDecision(c,'disputar')
 if(c.pendingNews)c=finishDecisionResult(c)
 return c
}

test('a pauta de imagem fica acessível na Central desde o primeiro ano e não avança rodada',()=>{
 const c=actorForSeed(16),event=rapidSeasonImageOpportunity(c)
 assert.ok(event?.choices.length>=3)
 assert.equal(c.publicLife.socialNetwork,undefined)
 const next=takeRapidSeasonImageOpportunity(c,0)
 assert.notEqual(next,c)
 assert.equal(next.year,c.year)
 assert.equal(next.phase,c.phase)
 assert.equal(next.money,c.money)
 assert.ok(next.publicLife.followers>c.publicLife.followers)
 const saved=JSON.parse(JSON.stringify(next))
 assert.ok(E.validCareer(saved))
 assert.equal(rapidSeasonImageOpportunity(saved),undefined)
 assert.equal(takeRapidSeasonImageOpportunity(saved,1),saved)
 const invalid=takeRapidSeasonImageOpportunity(c,99)
 assert.equal(invalid,c)
})

test('24 temporadas seguem sem escolhas extras obrigatórias e têm chance de dinheiro ou imagem',()=>{
 let c=start(21)
 const seasons=new Set(),present=new Set()
 for(let i=0;i<520&&!c.completed;i++){
  if(c.pendingNews){c=finishDecisionResult(c);continue}
  if(c.pendingFixture){c=E.finishAutomaticMatch(c);continue}
  if(c.pendingRoleDecision){c=E.resolveRoleDecision(c,'disputar');continue}
  if(c.pendingMarket){c=E.resolveMarket(c,c.pendingMarket.offers.find(x=>x.isStay)?.id??c.pendingMarket.offers[0].id);continue}
  if(E.earlyForeignOfferFor(c)){c=E.resolveEarlyForeignOffer(c,'decline');continue}
  if(E.rivalWindowFor(c)){c=E.resolveRivalWindow(c,'decline');continue}
  if(rapidSeasonImageOpportunity(c)||rapidFinanceEvent(c)||c.rapidFinanceSeason===c.year+1)seasons.add(c.year+1)
  if(rapidSeasonPersonal(c)){c=E.resolveRapidSeasonPersonal(c,0);continue}
  if(E.rapidSeasonOffice(c)){c=E.resolveRapidSeasonOffice(c,0);continue}
  const match=E.rapidSeasonMatch(c)
  assert.ok(match,'agenda '+c.year)
  if(match.kind==='play')assert.ok(match.options.length>=2)
  if(match.kind==='play')present.add(c.year+1)
  c=match.kind==='automatic'?E.advanceAbsentRapidMatch(c):E.resolveRapidSeasonMatch(c,match.options[0].id)
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(c))))
 }
 assert.equal(c.age,40)
 assert.equal(c.completed,true)
 assert.equal(seasons.size,24)
 assert.ok(present.size>=12)
 assert.equal(c.publicLife.socialNetwork,undefined)
})

test('opções no banco não fabricam participação; a comissão pode mudar o placar',()=>{
 let examples=0,divergent=0
 for(let seed=1;seed<=100;seed++){
  const c=actorForSeed(seed)
  let ready={...c,squadRole:'reserva',coachTrust:15,rapidPersonalSeason:c.year+1}
  for(let attempts=0;attempts<5;attempts++){
   const office=E.rapidSeasonOffice(ready)
   if(!office)break
   ready={...finishDecisionResult(E.resolveRapidSeasonOffice(ready,0)),squadRole:'reserva',coachTrust:15}
  }
  const match=E.rapidSeasonMatch(ready)
  if(match?.kind!=='automatic'||match.participation!=='bench')continue
  const attack=E.resolveRapidSeasonMatch(ready,'automatico','atacar'),defend=E.resolveRapidSeasonMatch(ready,'automatico','segurar')
  const [a,b]=[attack,defend].map(x=>x.matchHistory.at(-1))
  for(const x of [attack,defend]){
   assert.equal(x.year,ready.year+1)
   const last=x.matchHistory.at(-1)
   assert.equal(last.playerGoals,0)
   assert.equal(last.playerAssists,0)
   assert.equal(x.pressMatches.at(-1)?.participated,false)
   assert.match(x.pendingNews.summary,/comissão considerou sua orientação/)
   assert.ok(E.validCareer(JSON.parse(JSON.stringify(x))))
  }
  examples++
  if(a.scoreUs!==b.scoreUs||a.scoreThem!==b.scoreThem)divergent++
 }
 assert.ok(examples>3,examples)
 assert.ok(divergent>0,divergent)
})
