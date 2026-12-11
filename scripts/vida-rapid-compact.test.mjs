import assert from 'node:assert/strict'
import test from 'node:test'
import * as E from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {enableRapidFinance} from '../src/vida-de-craque/rapid-finance-flow.ts'
import {enableCareerCommercial} from '../src/vida-de-craque/career-commercial.ts'
import {ROUTINE_SCREENING_ID} from '../src/vida-de-craque/conduct-events.ts'
import {enableRapidPacing,inlineRapidPersonalResult,rapidRoutineExamReceipt} from '../src/vida-de-craque/rapid-pacing.ts'
import {rapidOptionalPersonal,rapidSeasonPersonal,rapidShowcaseParty} from '../src/vida-de-craque/rapid-season.ts'
import {stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
import {finishDecisionResult} from '../src/vida-de-craque/decision-result.ts'

const round=x=>JSON.parse(JSON.stringify(x))
function create(seed=16){
 return enableCareerCommercial(enableRapidFinance(activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(
  E.activateCareerVariety(E.activateStoryPack(E.createCareer('Teste','Centroavante','rapido',seed,'TESTE','Direita',19,'avai','Brasil',16)))))))))
}
function versioned(c,on){
 const {rapidPacingVersion,...classic}=c
 return on?enableRapidPacing(classic):classic
}

test('save em andamento mantém a escolha pendente e entra no ritmo novo no próximo ano',()=>{
 const c=create()
 assert.equal(c.rapidPacingVersion,undefined)
 const before=E.acknowledgeNews(E.resolveRoleDecision(c,'disputar'))
 const persona=rapidSeasonPersonal(before)
 assert.ok(persona)
 assert.equal(rapidSeasonPersonal(round(before)).id,persona.id)
 const same=E.resolveRapidSeasonPersonal(before,0)
 assert.equal(inlineRapidPersonalResult(before,same).rapidPacingVersion,undefined)
 const rolled=inlineRapidPersonalResult(same,{...same,age:same.age+1,year:same.year+1})
 assert.equal(rolled.rapidPacingVersion,1)
 assert.ok(E.validCareer(round(rolled)))
})

const medicalTrack={version:1,offers:0,cleanChoices:0,cases:0,acquittals:0,playedSuspended:0,
 politicsInvites:0,political:0,endorsements:0,tests:1,negatives:1,lastTest:4,nextTest:6}
function screeningState(seed=16){
 const init=E.acknowledgeNews(E.resolveRoleDecision(create(seed),'disputar'))
 return enableRapidPacing({...init,age:21,year:5,phase:5,rapidPersonalSeason:6,medicalForecastSeason:6,professionalContractSeason:4,conduct:{...medicalTrack}})
}
test('exame negativo de rotina só se registra sem risco, é idempotente e não responde pelo atleta',()=>{
 const before=Array.from({length:35},(_,i)=>screeningState(i+1)).find(c=>E.rapidSeasonOffice(c)?.id===ROUTINE_SCREENING_ID)
 assert.ok(before)
 const applied=E.compactRapidRoutineExam(before)
 assert.notEqual(before,applied)
 assert.equal(applied.conduct.negatives,2)
 assert.equal(applied.conduct.tests,2)
 assert.equal(applied.conduct.lastTest,6)
 assert.equal(applied.pendingNews,undefined)
 for(const key of ['stats','money','fame','coachTrust','history','phase','age','year'])assert.deepEqual(applied[key],before[key])
 assert.equal(E.compactRapidRoutineExam(applied),applied)
 assert.equal(rapidRoutineExamReceipt(round(applied)).choice,'Laudo oficial')
 assert.ok(E.validCareer(round(applied)))
 assert.match(rapidRoutineExamReceipt({...applied,year:6}).headline,/negativo/)
 const historic=versioned(before,false)
 assert.equal(E.compactRapidRoutineExam(historic),historic)
 const first={...before,conduct:{...medicalTrack,tests:undefined,negatives:undefined,lastTest:undefined}}
 assert.equal(E.compactRapidRoutineExam(first),first)
 const atRisk={...before,conduct:{...medicalTrack,exposure:{kind:'self-medication',season:5,screenBy:6}}}
 assert.equal(E.compactRapidRoutineExam(atRisk),atRisk)
 assert.equal(E.rapidSeasonOffice(atRisk)?.choices.length,2)
})

test('dois ou mais resultados de rotina preservam acervo, enquanto surpresas importantes mantêm consequência própria',()=>{
 const base=screeningState()
 function event(id,c,edition){
  return {id:eventId(id,c),eventId:id,age:c.age,club:c.club,choice:'Teste',headline:'Teste privado',summary:'Resumo do teste.',visual:'career',
   tone:'mista',impacts:[],future:'',injury:false,...edition}
 }
 const eventId=(id,c)=>c.seed+'-diario-'+id+'-'+c.year
 const news=event('rotina-privada',base)
 const after={...base,pendingNews:news,newsArchive:[news],decisionPresentation:{at:1,lastAt:-2,resultId:news.id,impacts:[]}}
 const reduced=inlineRapidPersonalResult(base,after)
 assert.equal(reduced.pendingNews,undefined)
 assert.equal(reduced.newsArchive[0],news)
 for(const important of [event('boletim-medico-tratamento',base),event('conduta-antidoping-exame',base),
  event('prova-medica',base,{injury:true}),event('alarde',base,{edition:'polemica'})]){
  const withNews={...after,pendingNews:important}
  assert.equal(inlineRapidPersonalResult(base,withNews),withNews)
 }
})

function play(seed,compact){
 let c=versioned(create(seed),compact),actions=0,steps=0,exams=0,electives=0
 while(!c.completed&&steps<500){
  ++steps
  let e, next
  const opt=(choices)=>((seed+c.year)%choices.length)
  if(c.pendingGoalMoment||c.pendingPostMatchPress)throw Error('Este roteiro não envolve o compositor web destes eventos.')
  if(c.pendingNews){c=finishDecisionResult(c);continue}
  if(c.pendingFixture){c=E.finishAutomaticMatch(c);continue}
  if(c.pendingRoleDecision)next=E.resolveRoleDecision(c,'disputar')
  else if(c.pendingMarket)next=E.resolveMarket(c,c.pendingMarket.offers.find(x=>x.isStay)?.id??c.pendingMarket.offers[0].id)
  else if(E.earlyForeignOfferFor(c))next=E.resolveEarlyForeignOffer(c,'decline')
  else if(E.rivalWindowFor(c))next=E.resolveRivalWindow(c,'decline')
  else if((e=rapidSeasonPersonal(c)))next=E.resolveRapidSeasonPersonal(c,opt(e.choices))
  else if(E.compactRapidRoutineExam(c)!==c){c=E.compactRapidRoutineExam(c);exams++;continue}
  else if((e=E.rapidSeasonOffice(c)))next=E.resolveRapidSeasonOffice(c,opt(e.choices))
  else if((e=c.rapidPacingVersion===1?undefined:rapidShowcaseParty(c)))next=E.applyCareerSideDecision(c,e,0,-13000-c.year*100)
  else if((e=E.rapidSeasonMatch(c))){
   const agenda=rapidOptionalPersonal(c)||E.rapidOptionalOffices(c).length||rapidShowcaseParty(c)
   if(compact&&agenda)electives++
   if(e.kind==='automatic'){
    if(agenda&&compact)actions++
    const previous=c
    c=versioned(inlineRapidPersonalResult(previous,stampDecisionPresentation(previous,E.advanceAbsentRapidMatch(c))),compact)
    assert.ok(E.validCareer(round(c)))
    continue
   }
   next=E.resolveRapidSeasonMatch(c,e.options[opt(e.options)].id)
  }else throw Error('Agenda não avançou em '+c.year+' / '+c.phase)
  ++actions
  assert.notEqual(next,c)
  c=versioned(inlineRapidPersonalResult(c,stampDecisionPresentation(c,next)),compact)
  assert.ok(E.validCareer(round(c)))
 }
 assert.equal(c.age,40)
 assert.equal(c.seasonHistory.length,24)
 assert.equal(c.completed,true)
 assert.ok(c.matchHistory?.length>=12)
 return {actions,steps,exams,electives}
}

test('a temporada recomenda escolhas opcionais reais e continua sem registrá-las quando não selecionadas',()=>{
 const withMoney=Array.from({length:60},(_,i)=>screeningState(i+1)).map(E.compactRapidRoutineExam)
  .map(c=>({...c,rapidFinanceSeason:3,money:100_000,monthlySalary:18_000}))
  .find(c=>E.rapidOptionalOffices(c).length&&!E.rapidSeasonOffice(c))
 assert.ok(withMoney)
 const [first]=E.rapidOptionalOffices(withMoney)
 const direct=E.resolveRapidSeasonOffice(withMoney,0,first.id)
 assert.notEqual(direct,withMoney)
 assert.equal(direct.year,withMoney.year)
 assert.equal(direct.pendingNews?.eventId,first.id)
 assert.notEqual(direct.rapidFinanceSeason,withMoney.rapidFinanceSeason)
 assert.ok(E.validCareer(round(direct)))
 const engineMatch=E.rapidSeasonMatch(withMoney)
 assert.ok(engineMatch)
 const resolved=engineMatch.kind==='automatic'?E.advanceAbsentRapidMatch(withMoney):
  E.resolveRapidSeasonMatch(withMoney,engineMatch.options[0].id)
 assert.equal(resolved.year,withMoney.year+1)
 assert.equal(resolved.rapidFinanceSeason,withMoney.rapidFinanceSeason)
 assert.equal(E.resolveRapidSeasonOffice(withMoney,0,'não-existe'),withMoney)
 const [before,after]=[play(21,false),play(21,true)]
 assert.ok(after.electives>4)
 assert.ok(after.exams>0)
 assert.ok(after.actions<=before.actions*.85,JSON.stringify({before,after}))
 assert.ok(after.steps<=before.steps*.86,JSON.stringify({before,after}))
})
