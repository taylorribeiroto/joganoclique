import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerLife } from '../src/vida-de-craque/life-career.ts'
import { activateCareerEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCelebrityWorld } from '../src/vida-de-craque/celebrity-world.ts'
import { enableRapidFinance } from '../src/vida-de-craque/rapid-finance-flow.ts'
import { enableRapidPacing } from '../src/vida-de-craque/rapid-pacing.ts'
import { rapidOptionalPersonal,rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { firstSeasonOutcome,firstSeasonRoleLine,isGuidedFirstSeason } from '../src/vida-de-craque/career-first-season.ts'
import { createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { finishDecisionResult } from '../src/vida-de-craque/decision-result.ts'

const avatar=(seed=16,mode='rapido')=>E.createCareer('Rui','Centroavante',mode,seed,'RUI','Direita',19,'criciuma','Brasil',16)
const start=(seed,guided,mode)=>enableRapidPacing(enableRapidFinance(activateCelebrityWorld(activateCareerLife(activateCareerEvolution(
 activateCareerChronology(E.activateCareerVariety(E.activateStoryPack({...avatar(seed,mode),...(guided?{firstSeasonGuide:1}:{})}))))))))
const role=(c,id='disputar')=>finishDecisionResult(E.resolveRoleDecision(c,id))
const saved=c=>JSON.parse(JSON.stringify(c))

test('a abertura do Rápido apresenta a escolha real de função e deixa vida pessoal na agenda opcional',()=>{
 const draft=start(16,true)
 assert.ok(draft.pendingRoleDecision)
 assert.equal(firstSeasonOutcome(draft),undefined)
 const c=role(draft)
 assert.notEqual(firstSeasonRoleLine(c),firstSeasonRoleLine(draft))
 assert.ok(c.roleDecisions===1&&c.year===0)
 assert.ok(isGuidedFirstSeason(saved(c)))
 assert.ok(E.validCareer(saved(c)))
 const old=role(start(16,false))
 assert.ok(E.validCareer(saved(old)))
 assert.equal(isGuidedFirstSeason(old),false)
 assert.equal(rapidSeasonPersonal(c),undefined)
 assert.equal(rapidOptionalPersonal(c)?.id,rapidSeasonPersonal(old)?.id)
 assert.ok(rapidSeasonPersonal(old))
 assert.ok(E.rapidSeasonMatch(c))
 const applied=E.resolveRapidSeasonPersonal(c,0)
 assert.equal(applied.year,0)
 assert.equal(applied.rapidPersonalSeason,1)
 assert.equal(applied.firstSeasonGuide,1)
 assert.equal(rapidOptionalPersonal(applied),undefined)
 assert.equal(E.validCareer({...saved(c),firstSeasonGuide:2}),false)
})

test('a primeira temporada registra apenas as partidas, minutos e participação calculados pelo motor',()=>{
 let played=0,benched=0
 for(let seed=1;seed<=48;seed++){
  const c=role(start(seed,true))
  const m=E.rapidSeasonMatch(c)
  if(!m)continue
  const out=E.resolveRapidSeasonMatch(c,m.kind==='play'?m.options[0].id:'automatico')
  const panel=firstSeasonOutcome(out),season=out.seasonHistory.find(s=>s.season===1),actual=out.pressMatches.find(s=>s.season===1)
  assert.equal(out.year,1)
  assert.equal(isGuidedFirstSeason(out),false)
  assert.equal(panel.matches,season.matches)
  assert.equal(panel.minutes,season.minutes)
  assert.equal(panel.participated,actual?.participated)
  assert.deepEqual(firstSeasonOutcome(saved(out)),panel)
  if(m.kind==='play')played++
  if(actual?.participated===false){
   assert.equal(actual.playerGoals,0)
   assert.equal(actual.playerAssists,0)
   benched++
  }
 }
 assert.ok(played>0)
 assert.ok(benched>0)
})

test('o opt-in é carregado pelo save novo do Profissional sem alterar sua primeira decisão nem migrar salvamentos antigos',()=>{
 const old=createProfessionalCareer(avatar())
 const current=createProfessionalCareer({...avatar(),firstSeasonGuide:1})
 assert.equal(old.career.firstSeasonGuide,undefined)
 assert.equal(current.career.firstSeasonGuide,1)
 assert.ok(validProfessionalSave(saved(current)))
 assert.equal(professionalDecision(current)?.event?.id,professionalDecision(old)?.event?.id)
})
