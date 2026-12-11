import assert from 'node:assert/strict'
import {test} from 'node:test'
import {acknowledgeNews,applyCareerSideDecision,createCareer,resolveContractRaise,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {activateCareerLife,contractRaiseEvent,legacyLifeCoachEligibility,professionalMilestoneFor,recordLifeTransfer} from '../src/vida-de-craque/life-career.ts'
import {contractDeskBlock,professionalMilestoneKind,currentCounter} from '../src/vida-de-craque/professional-arc-events.ts'
import {capturePressChanges} from '../src/vida-de-craque/press-facts.ts'
import {applyProfessionalContractRaise,createProfessionalCareer,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

function create(overrides={}){
 const base=createCareer('Rafael Teste','Centroavante','rapido',120039,'Teste','Direita',9,'ponte-preta')
 return activateCelebrityWorld(activateCareerLife({...activateCareerChronology(base),professionalContractSeason:3,
  age:24,year:8,pendingRoleDecision:false,squadRole:'titular',coachTrust:87,money:200_000,monthlySalary:50_000,
  contractUntilSeason:11,releaseClause:3_500_000,...overrides}))
}
function performance(c,directors,rating,minutes,champion=false){
 const summary={season:c.year,age:c.age-1,club:c.club,matches:35,goals:12,assists:6,champion,salary:c.monthlySalary*12,minutes}
 return {...c,seasonHistory:[summary],publicLife:{...c.publicLife,directors},life:{...c.life,
  seasonRatings:{[c.year]:{overall:72,rating,injuries:0}}}}
}
test('Aumento: desempenho e diretoria aprovam; contraproposta só muda o salário com aceite; reserva sem números recebe recusa',()=>{
 const high=performance(create(),91,7.9,2500,true)
 const raised=resolveContractRaise(high,0)
 assert.ok(raised.monthlySalary>high.monthlySalary)
 assert.equal(raised.contractUntilSeason,high.contractUntilSeason)
 assert.equal(raised.releaseClause,high.releaseClause)
 assert.match(raised.pendingNews.summary,/Pedido aceito/)
 assert.equal(capturePressChanges(high,raised).find(i=>i.key==='wage').after,raised.monthlySalary)
 assert.equal(raised.year,high.year)
 assert.equal(raised.phase,high.phase)
 assert.equal(raised.money,high.money)
 assert.equal(validCareer(JSON.parse(JSON.stringify(raised))),true)
 assert.match(contractDeskBlock(acknowledgeNews(raised)),/já pediu/)
 const medium=performance(create({coachTrust:68,squadRole:'disputa'}),61,6.8,970)
 const counter=acknowledgeNews(resolveContractRaise(medium,0))
 assert.ok(currentCounter(counter)?.monthly>medium.monthlySalary)
 assert.equal(counter.monthlySalary,medium.monthlySalary)
 assert.match(contractRaiseEvent(counter).title,/contraproposta/)
 const accepted=resolveContractRaise(counter,0),rejected=resolveContractRaise(counter,1)
 assert.equal(accepted.monthlySalary,currentCounter(counter).monthly)
 assert.equal(rejected.monthlySalary,medium.monthlySalary)
 assert.equal(currentCounter(accepted),undefined)
 const low=performance(create({coachTrust:23,squadRole:'reserva'}),27,5.2,150)
 const denial=resolveContractRaise(low,1)
 assert.equal(denial.monthlySalary,low.monthlySalary)
 assert.match(denial.pendingNews.summary,/Pedido recusado/)
 const academy={...high,age:16,professionalContractSeason:undefined}
 assert.equal(contractRaiseEvent(academy),undefined)
})
test('Rápido: a saída custa dinheiro e relação; o banco tem consequência medida, sem emprestar sozinho',()=>{
 const before=create({squadRole:'disputa',coachTrust:54})
 const request=professionalMilestoneFor(before,'exit','teste')
 assert.equal(professionalMilestoneKind(request.id),'exit')
 const opened=applyCareerSideDecision(before,request,0,31)
 assert.equal(opened.club,before.club)
 assert.ok(opened.money<before.money)
 assert.equal(opened.publicLife.directors,before.publicLife.directors-14)
 assert.ok(opened.fanAffinity<before.fanAffinity)
 assert.equal(opened.finance.movements.at(-1).label,'Multa por abandonar a concentração')
 assert.match(opened.pendingNews.summary,/Multa/)
 assert.match(opened.pendingNews.future,/propostas|Nenhum clube/)
 const bench=professionalMilestoneFor(before,'bench','teste')
 const earning=applyCareerSideDecision(before,bench,0,32)
 assert.ok(earning.coachTrust>before.coachTrust)
 assert.equal(earning.footballPlan,'ritmo')
 assert.equal(earning.loanParentClub,undefined)
 const poorly=create({squadRole:'reserva',coachTrust:31})
 const removed=applyCareerSideDecision(poorly,professionalMilestoneFor(poorly,'bench','teste'),0,32)
 assert.ok(removed.coachTrust<poorly.coachTrust)
 assert.equal(removed.footballPlan,'minutos')
 assert.match(removed.pendingNews.summary,/tirou você da disputa/)
})
test('Conflitos atravessam a temporada, fazem as pazes com consequência e não trocam o personagem de clube',()=>{
 for(const [opening,followup,person,office] of [['coach','reconcileCoach','coach','coachConflict'],['rival','reconcileRival','rival','rivalConflict']]){
  const initial=create()
  const event=professionalMilestoneFor(initial,opening,'teste')
  let after=acknowledgeNews(applyCareerSideDecision(initial,event,0,42))
  assert.equal(after.life.office[office],9)
  assert.ok(after.life.people[person].level<initial.life.people[person].level)
  assert.equal(professionalMilestoneFor(after,followup,'agora'),undefined)
  after=JSON.parse(JSON.stringify({...after,year:9,age:25}))
  const later=professionalMilestoneFor(after,followup,'depois')
  assert.ok(later)
  const healed=applyCareerSideDecision(after,later,0,43)
  assert.ok(healed.life.people[person].level>after.life.people[person].level)
  assert.equal(healed.life.office[office],undefined)
  assert.equal(professionalMilestoneFor(recordLifeTransfer(after,{...after,club:'Avaí',clubId:'avai'}),followup,'depois'),undefined)
 }
 const c=create()
 c.life.metrics.discipline=64
 const invite=professionalMilestoneFor(c,'captain','teste')
 assert.ok(invite)
 const captain=applyCareerSideDecision(c,invite,0,55)
 assert.equal(captain.captainClub,c.club)
 assert.equal(captain.life.hasCaptained,true)
 assert.equal(legacyLifeCoachEligibility(captain).requirements.find(x=>/capitania/.test(x.label)).met,true)
 const refusal=acknowledgeNews(applyCareerSideDecision(c,invite,1,55))
 assert.equal(refusal.life.declinedCaptainClub,c.club)
 assert.equal(professionalMilestoneFor(refusal,'captain','de novo'),undefined)
})
test('Modo Profissional registra reajuste sem avançar calendário, e o save continua válido',()=>{
 const base=createProfessionalCareer(create(),true)
 const c=performance({...base.career,age:24,year:8,phase:8,professionalContractSeason:3,pendingRoleDecision:false,
  coachTrust:87,squadRole:'titular',monthlySalary:50_000,contractUntilSeason:11},91,7.9,2500)
 const s={...base,career:c}
 const next=applyProfessionalContractRaise(s,0)
 assert.equal(next.decisionCount,s.decisionCount+1)
 assert.equal(next.seasonProgress,s.seasonProgress)
 assert.equal(next.career.year,s.career.year)
 assert.equal(next.career.pendingNews,undefined)
 assert.match(next.lastOutcome.summary,/Pedido aceito/)
 assert.ok(next.career.monthlySalary>c.monthlySalary)
 assert.equal(validProfessionalSave(JSON.parse(JSON.stringify(next))),true)
})
