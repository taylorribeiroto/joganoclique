import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCareerEvolution,settleSeasonEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { calendarInjuryChance,calendarInjuryDue,injuryForCalendar,injuryForExtraAction,injurySample,INJURY_CARE_EVENT } from '../src/vida-de-craque/injury-care.ts'
import { medicalReturnEvent,recoveryDecision } from '../src/vida-de-craque/story-football.ts'
import { createProfessionalCareer,professionalDecision,applyProfessionalChoice,PROFESSIONAL_SEASON_TARGET } from '../src/vida-de-craque/professional-career.ts'

const athlete=(seed=17,mode='rapido')=>activateCareerEvolution(activateCareerChronology(E.createCareer('Atleta','Centroavante',mode,seed,'','Direita',9,'flamengo','Brasil',16)))

test('o risco de lesão aumenta com idade, carga e condição baixa, inclusive sem o módulo de vida pessoal',()=>{
 const fresh=athlete()
 assert.equal(fresh.life,undefined)
 const tired={...fresh,age:36,squadRole:'titular',evolution:{...fresh.evolution,condition:43,training:91},
  sportingState:{style:'agressivo'}}
 assert.ok(calendarInjuryChance(tired)>calendarInjuryChance(fresh)*1.7)
 const reducedLoad={...tired,evolution:{...tired.evolution,training:58}}
 assert.ok(calendarInjuryChance(reducedLoad)<calendarInjuryChance(tired))
 const reports=Array.from({length:650},(_,seed)=>injuryForCalendar({...tired,seed})).filter(Boolean)
 assert.deepEqual(new Set(reports.map(x=>x.kind)),new Set(['muscular','ankle','knee','fracture','pubalgia','concussion']))
 assert.ok(reports.filter(x=>x.kind==='fracture'||x.kind==='concussion').every(x=>x.mechanism==='contato'))
 for(let i=0;i<70;i++){
  const match=injurySample(fresh,'treino'+i,'treino')
  assert.notEqual(match.kind,'fracture')
  assert.notEqual(match.kind,'concussion')
  assert.notEqual(match.mechanism,'contato')
 }
})

test('cotas médicas avançam por temporada, limitam oito casos e evitam repetir o diagnóstico',()=>{
 const c={...athlete(),medicalLastKind:'muscular'}
 for(const [year,count] of [[5,0],[10,1],[15,2]]){
  const due={...c,age:16+year,year,injuries:count}
  assert.ok(calendarInjuryDue(due))
  for(let seed=0;seed<80;seed++)assert.notEqual(injuryForCalendar({...due,seed}).kind,'muscular')
  assert.equal(injuryForCalendar({...due,injuries:8}),undefined)
  assert.equal(injuryForExtraAction({...due,injuries:8},'risco',1),undefined)
 }
 const late={...c,year:21,age:37,injuries:2}
 assert.equal(injuryForCalendar({...late,recovery:{kind:'fracture',gamesRemaining:4,overallPenalty:3}}),undefined)
 assert.equal(injuryForCalendar({...late,completed:true}),undefined)
})

test('LCA grave explica o potencial e cobra especialista só se houver saldo',()=>{
 const c={...athlete(53),age:25,year:9,phase:9,pendingRoleDecision:false,money:20_000,monthlySalary:40_000,
  evolution:{...athlete(53).evolution,potential:90,seasonOverall:72}}
 const event={id:INJURY_CARE_EVENT,title:'Ruptura do ligamento cruzado anterior (LCA)',category:'campo',visual:'health',
  story:'Exame confirma o diagnóstico.',injuryKind:'knee',injurySeverity:'grave',injuryMechanism:'giro',
  choices:[{label:'Pagar especialista',description:'Segunda avaliação.',effects:{},money:-1400,recoveryApproach:'segunda-opiniao'}]}
 const next=E.applyCareerSideDecision(c,event,0,100)
 assert.equal(next.evolution.potential,88)
 assert.equal(next.money,c.money-1400)
 assert.ok(next.recovery.gamesRemaining>=36)
 assert.match(next.pendingNews.summary,/potencial: 90 → 88/)
 assert.match(next.pendingNews.headline,/LCA/)
 assert.ok(E.validCareer(JSON.parse(JSON.stringify(next))))
 const concussion={kind:'concussion',severity:'moderada',mechanism:'contato',gamesRemaining:4,overallPenalty:3}
 const eventC=medicalReturnEvent({...c,recovery:concussion})
 assert.ok(eventC.choices.every(x=>x.recoveryApproach!=='adiantada'&&x.recoveryApproach!=='cirurgia'))
 assert.ok(eventC.choices.some(x=>x.money===-1400))
 assert.ok(medicalReturnEvent({...c,money:0,recovery:concussion}).choices.every(x=>!x.money))
 assert.equal(recoveryDecision(concussion,'adiantada',36,30,1).recovery.gamesRemaining,4)
})

test('carreira Rápida abre boletim sem Vida ativo e não perde ano ou conta recaída duas vezes',()=>{
 const c=Array.from({length:300},(_,i)=>({...athlete(i),age:23,year:7,phase:7,rapidPersonalSeason:8,pendingRoleDecision:false}))
  .find(x=>E.rapidSeasonOffice(x)?.id===INJURY_CARE_EVENT&&E.rapidSeasonOffice(x).choices.some(o=>o.recoveryApproach==='adiantada'))
 assert.ok(c)
 assert.equal(c.life,undefined)
 const event=medicalReturnEvent(c)
 assert.match(event.story,/Afastamento previsto.*jogos?.*sem./)
 assert.match(event.choices[1].label,/com dor/)
 const treated=E.resolveRapidSeasonOffice(c,1)
 assert.ok(treated.recovery)
 assert.equal(treated.injuries,c.injuries+1)
 assert.equal(treated.year,c.year)
 assert.equal(treated.age,c.age)
 assert.equal(treated.medicalForecastSeason,c.year+1)
 const cleared={...treated,recovery:undefined}
 assert.equal(injuryForCalendar(cleared),undefined)
 assert.equal(injuryForExtraAction(cleared,'pressão',1,'contato'),undefined)
 assert.ok(E.validCareer(JSON.parse(JSON.stringify(treated))))
 const oldInjury={...c,recovery:{kind:'ankle',severity:'moderada',gamesRemaining:8,overallPenalty:4},injuries:1}
 const options=E.rapidSeasonOffice(oldInjury).choices
 const returned=E.resolveRapidSeasonOffice(oldInjury,options.findIndex(x=>x.recoveryApproach==='adiantada'))
 assert.equal(returned.injuries,1)
 assert.ok(returned.recovery.gamesRemaining!==8)
})

test('fratura grave oferece avaliação especializada sem duplicar afastamento',()=>{
 const c={...athlete(),recovery:{kind:'fracture',severity:'grave',mechanism:'contato',gamesRemaining:22,overallPenalty:10}}
 const choices=medicalReturnEvent(c).choices
 assert.deepEqual(choices.map(x=>x.recoveryApproach),['conservadora','cirurgia','segunda-opiniao'])
 assert.match(medicalReturnEvent(c).story,/pancada.*22 jogos/)
 assert.ok(recoveryDecision(c.recovery,'cirurgia',26,68,.8).recovery.gamesRemaining>22)
 assert.ok(recoveryDecision(c.recovery,'conservadora',26,68,.9).recovery.gamesRemaining===22)
 assert.ok(recoveryDecision(c.recovery,'segunda-opiniao',26,68,.1).recovery.gamesRemaining<=22)
 assert.ok(recoveryDecision(c.recovery,'conservadora',38,40,0).setback)
 assert.ok(E.validCareer(c))
})

test('Profissional ainda resolve o tratamento em separado quando chega ao limite do bloco',()=>{
 const base=Array.from({length:650},(_,i)=>({...athlete(i,'lenda'),age:25,year:9,phase:9,pendingRoleDecision:false,professionalContractSeason:3}))
  .find(c=>injuryForCalendar(c))
 assert.ok(base)
 const start=createProfessionalCareer(base,true)
 const pro={...start,career:{...base,evolution:{...base.evolution},pendingRoleDecision:false},seasonProgress:PROFESSIONAL_SEASON_TARGET,decisionCount:20}
 const choice=professionalDecision(pro)
 assert.match(choice.id,/boletim-medico/)
 const resolved=applyProfessionalChoice(pro,choice.choices[0].id,true)
 assert.equal(resolved.career.year,base.year)
 assert.equal(resolved.career.injuries,base.injuries+1)
 assert.doesNotMatch(professionalDecision(resolved).id,/boletim-medico/)
})

test('no auge +1 e −1 são possíveis sem ultrapassar a faixa; depois de 31 o declínio é gradual',()=>{
 const simulate=(age,healthy,seed)=>{
  const c=athlete(seed)
  const condition=healthy?96:38
  const before={...c,age,year:age-16,evolution:{...c.evolution,seasonOverall:71,form:condition,morale:condition,condition,training:condition}}
  const summary={season:before.year+1,club:c.club,age,matches:healthy?34:11,minutes:healthy?2990:612,goals:healthy?18:2,assists:healthy?8:0,
   gamesMissed:healthy?0:11,clubMatches:38,champion:false,salary:0}
  return settleSeasonEvolution(before,{...before,year:before.year+1,age:age+1},summary).evolution.seasonOverall-71
 }
 for(let i=1;i<=30;i++){
  assert.equal(simulate(25,true,i),1)
  assert.equal(simulate(26,false,i),-1)
  assert.ok(simulate(35,true,i)>=-3&&simulate(35,true,i)<=-1)
 }
})

test('volta graduada limita a primeira aparição a 20 minutos, com recaída só depois da aparição',async()=>{
 const {simulateSeason}=await import('../src/vida-de-craque/season-simulation.ts')
 const {returnLoadPlan,validReturnLoadRecord}=await import('../src/vida-de-craque/return-load.ts')
 const athlete={age:34,role:'titular',quality:.84,fitness:55,discipline:80,trust:90,clubTier:4,goalsPer90:.61,assistsPer90:.18}
 const initial=4
 const risk=returnLoadPlan('vinte','knee','moderada',50,34,85,false,.15)
 const rested=returnLoadPlan('vinte','knee','moderada',90,34,30,true,.15)
 assert.ok(risk.setback>0)
 assert.equal(rested.setback,0)
 const aggressive=simulateSeason({...athlete,injuryGames:initial,returnLoad:risk},()=>.55)
 const protected20=simulateSeason({...athlete,injuryGames:initial,returnLoad:rested},()=>.55)
 const wait=simulateSeason({...athlete,injuryGames:initial+1,returnLoad:returnLoadPlan('esperar','knee','moderada',50,34,85,false,0)},()=>.55)
 assert.equal(aggressive.returnLoad.cameo.round,initial+1)
 assert.equal(aggressive.returnLoad.cameo.minutes,20)
 assert.equal(protected20.returnLoad.cameo.minutes,20)
 assert.equal(aggressive.gamesMissed,initial+risk.setback)
 assert.equal(protected20.gamesMissed,initial)
 assert.equal(wait.gamesMissed,initial+1)
 assert.equal(wait.returnLoad.cameo,undefined)
 assert.ok(protected20.minutes>aggressive.minutes)
 assert.ok(protected20.starts<protected20.matches)
 for(const m of [aggressive,protected20,wait])assert.ok(validReturnLoadRecord(m.returnLoad,m.clubMatches,m.gamesMissed))
 const notCleared=simulateSeason({...athlete,injuryGames:80,returnLoad:risk},()=>.55)
 assert.equal(notCleared.returnLoad.cameo,undefined)
 assert.equal(notCleared.returnLoad.setback,undefined)
})

test('o plano novo é uma decisão real após o tratamento e saves antigos não ganham uma etapa retroativa',async()=>{
 const {RETURN_LOAD_EVENT_ID,medicalReturnEvent,recoveryDecision}=await import('../src/vida-de-craque/story-football.ts')
 const base={kind:'ankle',severity:'moderada',mechanism:'giro',gamesRemaining:7,overallPenalty:4}
 const c={...athlete(),recovery:base}
 const legacy=recoveryDecision(base,'conservadora',23,70,.9).recovery
 assert.equal(medicalReturnEvent({...c,recovery:legacy}),undefined)
 const modern=recoveryDecision(base,'conservadora',23,70,.9,false,undefined,true).recovery
 const event=medicalReturnEvent({...c,recovery:modern})
 assert.equal(event?.id,RETURN_LOAD_EVENT_ID)
 assert.deepEqual(event.choices.map(ch=>ch.returnLoad),['vinte','esperar'])
 const opted=recoveryDecision(modern,event.choices[0].recoveryApproach,23,70,.9,false,event.choices[0].returnLoad,true).recovery
 assert.equal(opted.gamesRemaining,7)
 assert.equal(opted.approach,'conservadora')
 assert.equal(medicalReturnEvent({...c,recovery:opted}),undefined)
 const waited=recoveryDecision(modern,event.choices[1].recoveryApproach,23,70,.9,false,event.choices[1].returnLoad,true).recovery
 assert.equal(waited.gamesRemaining,8)
 assert.equal(medicalReturnEvent({...c,recovery:waited}),undefined)
})

test('Rápido aplica a escolha de retorno ao calendário e preserva a previsão ao recarregar',()=>{
 const c={...athlete(47),age:23,year:7,phase:7,rapidPersonalSeason:8,pendingRoleDecision:false,
  squadRole:'titular',coachTrust:91,recovery:{kind:'muscular',severity:'leve',mechanism:'arrancada',gamesRemaining:3,overallPenalty:1},
  injuries:1,medicalForecastSeason:8}
 const office=E.rapidSeasonOffice(c)
 assert.match(office.title,/retorno/i)
 for(const dose of ['vinte','esperar']){
  const option=office.choices.findIndex(ch=>ch.returnLoad===dose)
  let next=E.acknowledgeNews(E.resolveRapidSeasonOffice(c,option))
  assert.equal(next.year,c.year)
  assert.equal(next.recovery.returnLoad,dose)
  next=JSON.parse(JSON.stringify(next))
  assert.ok(E.validCareer(next))
  for(let i=0;i<8&&E.rapidSeasonOffice(next);i++)next=E.acknowledgeNews(E.resolveRapidSeasonOffice(next,0))
  const game=E.rapidSeasonMatch(next)
  assert.ok(game)
  const closed=E.resolveRapidSeasonMatch(next,game.kind==='automatic'?'automatico':game.options[0].id)
  assert.equal(closed.year,c.year+1)
  const season=closed.seasonHistory.at(-1)
  assert.equal(season.returnLoad.choice,dose)
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(closed))))
  assert.ok(closed.history.some(x=>x.title==='Volta aos jogos'))
  if(dose==='esperar')assert.equal(season.gamesMissed,4)
  else {
   assert.ok(season.returnLoad.cameo?.minutes<=20)
   assert.equal(season.returnLoad.initialMissed,3)
  }
 }
})

test('Rápido oferece o plano após tratamento na agenda sem travar o jogo da temporada',async()=>{
 const {RETURN_LOAD_EVENT_ID,recoveryDecision}=await import('../src/vida-de-craque/story-football.ts')
 const injury={kind:'ankle',severity:'moderada',mechanism:'giro',gamesRemaining:7,overallPenalty:4}
 const treatment=recoveryDecision(injury,'conservadora',24,70,.9,false,undefined,true).recovery
 let c={...athlete(51),age:24,year:8,phase:8,rapidPersonalSeason:9,pendingRoleDecision:false,recovery:treatment,medicalForecastSeason:9}
 for(let i=0;i<6&&E.rapidSeasonOffice(c);i++){
  assert.notEqual(E.rapidSeasonOffice(c).id,RETURN_LOAD_EVENT_ID)
  c=E.acknowledgeNews(E.resolveRapidSeasonOffice(c,0))
 }
 const option=E.rapidOptionalOffices(c).find(x=>x.id===RETURN_LOAD_EVENT_ID)
 assert.ok(option)
 assert.ok(E.rapidSeasonMatch(c))
 const saved=E.resolveRapidSeasonOffice(c,1,option.id)
 assert.equal(saved.recovery.returnLoad,'esperar')
 assert.equal(saved.year,c.year)
})
