import test from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews,createCareer,decide,resolveContractRaise,resolveMarket,resolveVoluntaryRelease,settleClubDismissal,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,contractRaiseEvent} from '../src/vida-de-craque/life-career.ts'
import {contractDeskBlock} from '../src/vida-de-craque/professional-arc-events.ts'
import {voluntaryReleaseQuote} from '../src/vida-de-craque/contract-exit.ts'
import {applyProfessionalChoice,applyProfessionalContractRaise,applyProfessionalVoluntaryRelease,createProfessionalCareer,professionalDecision,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

const sample=(mode='rapido',seed=33)=>activateCareerLife({...createCareer('Gabriel Costa','Centroavante',mode,seed,'COSTA','Direita',19,'criciuma','Brasil',16),
  age:23,phase:7,year:7,pendingRoleDecision:false,earlyForeignDecision:'declined',
  monthlySalary:8000,contractUntilSeason:10,releaseClause:25000,money:94000})
const proSample=()=>{
 const c=sample('lenda'),p=createProfessionalCareer(c,true)
 return {...p,career:{...p.career,...c,chronologyVersion:1,professionalContractSeason:3},decisionCount:20,seasonProgress:12}
}
const roundTrip=c=>JSON.parse(JSON.stringify(c))
test('rescisão voluntária desconta o custo, zera a folha e exige assinatura diferente sem apagar a carreira',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c=sample(mode)
  const before={...c,goals:50,history:[{age:20,title:'Treino',choice:'Dobrar',outcome:'Evolução'}]}
  const release=resolveVoluntaryRelease(before)
  assert.equal(release.money,before.money-voluntaryReleaseQuote(before).cost)
  assert.equal(release.monthlySalary,0)
  assert.equal(release.club,before.club,'ainda conserva o último clube para registro')
  assert.equal(release.year,before.year)
  assert.equal(release.goals,before.goals)
  assert.deepEqual(release.history[0],before.history[0])
  assert.equal(release.finance.movements.at(-1).amount,-25000)
  assert.ok(release.pendingMarket.offers.length>=2)
  assert.ok(release.pendingMarket.offers.every(x=>!x.isStay&&x.fee===0&&x.kind==='transfer'&&x.club!==before.club))
  assert.equal(decide(release,0),release)
  assert.equal(resolveVoluntaryRelease(release),release)
  assert.throws(()=>resolveMarket(release,'stay'),/inválida/)
  const restored=roundTrip(release)
  assert.ok(validCareer(restored),mode)
  const offer=restored.pendingMarket.offers[0]
  const signed=resolveMarket(acknowledgeNews(restored),offer.id)
  assert.equal(signed.club,offer.club)
  assert.equal(signed.monthlySalary,offer.salary)
  assert.ok(validCareer(roundTrip(signed)))
 }
})
test('caixa insuficiente e contexto bloqueado não alteram o save; fim de contrato pode sair sem multa',()=>{
 const c=sample(), noMoney={...c,money:0}
 assert.match(voluntaryReleaseQuote(noMoney).block,/Saldo insuficiente/)
 assert.equal(resolveVoluntaryRelease(noMoney),noMoney)
 const loaned={...c,loanParentClub:'Clube de origem'}
 assert.equal(resolveVoluntaryRelease(loaned),loaned)
 const old={...c,contractUntilSeason:c.year}
 assert.equal(voluntaryReleaseQuote(old).cost,0)
 assert.equal(resolveVoluntaryRelease(old).money,old.money)
 assert.equal(resolveVoluntaryRelease({...c,chronologyVersion:1}).pendingMarket,undefined)
})
test('pedido na mesa funciona nos três modos locais e pode ser retomado após nova etapa se recusado',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c={...sample(mode),coachTrust:10,fanAffinity:10,squadRole:'reserva'}
  assert.ok(contractRaiseEvent(c),mode)
  const refused=acknowledgeNews(resolveContractRaise(c,0))
  assert.equal(refused.monthlySalary,c.monthlySalary)
  assert.equal(refused.life.office.retryRaiseAfterStep,c.phase+1)
  assert.equal(contractRaiseEvent(refused),undefined)
  assert.match(contractDeskBlock(refused),/Avance 1 etapa/)
  const ready={...refused,phase:refused.phase+1}
  assert.ok(contractRaiseEvent(ready))
  const retry=resolveContractRaise(ready,0)
  assert.notEqual(retry.pendingNews.id,refused.newsArchive.at(-1).id)
  assert.ok(validCareer(roundTrip(retry)))
 }
})
test('Profissional: negociação direta não avança o calendário, rescisão e futura assinatura sobrevivem ao save',()=>{
 const p=proSample()
 const first={...p,career:{...p.career,coachTrust:10,fanAffinity:10,squadRole:'reserva'}}
 const refused=applyProfessionalContractRaise(first,0)
 assert.ok(validProfessionalSave(roundTrip(refused)))
 assert.equal(refused.seasonProgress,first.seasonProgress)
 assert.equal(refused.career.life.office.retryRaiseAfterStep,first.seasonProgress+8)
 assert.equal(applyProfessionalContractRaise(refused,0),refused)
 const ready={...refused,decisionCount:refused.decisionCount+8,seasonProgress:refused.seasonProgress+8}
 assert.notEqual(applyProfessionalContractRaise(ready,0),ready)
 const release=applyProfessionalVoluntaryRelease(p)
 assert.equal(release.seasonProgress,p.seasonProgress)
 assert.equal(release.career.monthlySalary,0)
 assert.ok(validProfessionalSave(roundTrip(release)))
 const pick=professionalDecision(release)
 assert.match(pick.title,/sem contrato/)
 const signed=applyProfessionalChoice(roundTrip(release),pick.choices[0].id,true)
 assert.notEqual(signed.career.club,p.career.club)
 assert.ok(signed.career.monthlySalary>0)
 assert.ok(validProfessionalSave(roundTrip(signed)))
})
test('dispensa após duas temporadas esportivamente fracas e indisciplina também vale no Intermediário e na Lenda',()=>{
 for(const mode of ['carreira','lenda']){
  const c={...sample(mode),squadRole:'reserva',coachTrust:8}
  c.stats={...c.stats,disciplina:40}
  const summary={club:c.club,season:c.year,age:c.age-1,matches:4,clubMatches:38,goals:0,assists:0,champion:false,salary:40000}
  c.seasonHistory=[{...summary,season:c.year-1,age:c.age-2},summary]
  c.seasonReports=[{club:c.club,season:c.year,age:c.age-1,calledUp:false,averageRating:5.8,competitions:[],awards:[],headline:'Fim de temporada'}]
  const dismissed=settleClubDismissal(c)
  assert.equal(dismissed.pendingMarket.dismissal.reason,'disciplina',mode)
  assert.equal(dismissed.monthlySalary,0)
  assert.equal(dismissed.money,c.money)
  assert.equal(dismissed.releaseClause,undefined)
  assert.equal(settleClubDismissal(dismissed),dismissed)
  assert.deepEqual(dismissed.seasonHistory,c.seasonHistory)
  assert.equal(settleClubDismissal({...c,coachTrust:85}).pendingMarket,undefined)
 }
})
