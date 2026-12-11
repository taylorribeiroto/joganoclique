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
