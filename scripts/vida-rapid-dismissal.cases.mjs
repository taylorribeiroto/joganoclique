import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, rapidSeasonMatch, resolveRapidSeasonMatch, resolveMarket, decide, validCareer,
 canRetireCareer, acknowledgeNews, rapidSeasonOffice, resolveRapidSeasonOffice } from '../src/vida-de-craque/engine.ts'
import { rapidDismissalReason } from '../src/vida-de-craque/rapid-dismissal.ts'
import { acknowledgeKeepingClubArrivals } from '../src/vida-de-craque/club-arrival.ts'
import { queuedImportantHeadline } from '../src/vida-de-craque/press-pacing.ts'
import { clubById } from '../src/vida-de-craque/clubs.ts'

const weak=(club='flamengo',seed=2)=>{
 const initial=createCareer('Atleta Teste','Centroavante','rapido',seed,'','Direita',10,club)
 return {...initial,phase:3,year:3,age:19,rapidPersonalSeason:4,coachTrust:6,squadRole:'reserva',
  stats:{talento:51,mental:33,fisico:51,reputacao:28,disciplina:32,familia:53},
  pendingRoleDecision:false,earlyForeignDecision:'declined',seasonHistory:[
   {age:18,season:3,club:initial.club,matches:3,clubMatches:38,goals:0,assists:0,champion:false,salary:10000},
  ]}
}
const play=(c)=>{
 const ready=rapidSeasonOffice(c)?acknowledgeNews(resolveRapidSeasonOffice(c,0)):c
 const moment=rapidSeasonMatch(ready)
 assert.ok(moment)
 assert.equal(c.pendingMarket,undefined,'prever o lance não muda contrato')
 return resolveRapidSeasonMatch(ready,moment.options[0]?.id??'automatico')
}

test('a dispensa acontece durante o fluxo real do Rápido e só assinar permite seguir',()=>{
 const before=weak(),dismissed=play(before)
 const market=dismissed.pendingMarket
 assert.equal(market.dismissal.reason,'disciplina')
 assert.equal(market.dismissal.club,'Flamengo')
 assert.equal(market.dismissal.previousSalary,before.monthlySalary)
 assert.equal(dismissed.contractUntilSeason,dismissed.year)
 assert.equal(dismissed.monthlySalary,0)
 assert.equal(dismissed.club,'Flamengo')
 assert.ok(dismissed.money>=before.money,'o salário já recebido não é apagado')
 assert.ok(market.offers.length>=2)
 assert.ok(market.offers.every(offer=>offer.kind==='transfer'&&!offer.isStay&&offer.club!=='Flamengo'&&offer.fee===0&&clubById(offer.id)?.name===offer.club))
 assert.throws(()=>resolveMarket(dismissed,'stay'),/Proposta inválida/)
 assert.equal(decide(dismissed,0),dismissed)
 assert.equal(rapidSeasonMatch(dismissed),undefined)
 assert.equal(canRetireCareer({...dismissed,age:34}),false)
 const reload=JSON.parse(JSON.stringify(dismissed))
 assert.ok(validCareer(reload))
 const notices=reload.newsArchive.filter(item=>item.eventId==='rapido-dispensa')
 assert.equal(notices.length,1)
 const news=acknowledgeKeepingClubArrivals(reload,edition=>queuedImportantHeadline(reload,edition))
 assert.equal(news.pendingNews?.eventId,'rapido-dispensa')
 const offer=market.offers[0]
 const signed=resolveMarket(acknowledgeNews(news),offer.id)
 assert.equal(signed.club,offer.club)
 assert.equal(signed.monthlySalary,offer.salary)
 assert.equal(signed.pendingMarket,undefined)
 assert.equal(signed.pendingNews.clubArrival.club,offer.club)
 assert.deepEqual(signed.seasonHistory,reload.seasonHistory)
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})

test('se a busca local é limitada, a dispensa ainda tem propostas distintas e possíveis',()=>{
 for(const club of ['mls-vancouver','ita-udinese','brasil-b']){
  const dismissed=play(weak(club))
  const market=dismissed.pendingMarket
  assert.ok(market?.dismissal,club)
  assert.ok(market.offers.length>=2,club)
  assert.equal(new Set(market.offers.map(offer=>offer.club)).size,market.offers.length)
  assert.ok(market.offers.every(offer=>offer.level<=3),club)
  assert.ok(validCareer(JSON.parse(JSON.stringify(dismissed))),club)
 }
})

test('bom momento, convocação, lesão, primeiro ano no clube ou formato antigo não causam dispensa',()=>{
 const dismissed=play(weak())
 const c={...dismissed,newsArchive:dismissed.newsArchive.filter(n=>n.eventId!=='rapido-dispensa')}
 const year=c.seasonHistory.at(-1),report=c.seasonReports.at(-1)
 assert.equal(rapidDismissalReason(c,year,report),'disciplina')
 assert.equal(rapidDismissalReason(dismissed,year,report),undefined,'a mesma dispensa não pode se repetir')
 assert.equal(rapidDismissalReason({...c,coachTrust:85,squadRole:'titular'},year,report),undefined)
 assert.equal(rapidDismissalReason({...c,mode:'carreira'},year,report),undefined)
 assert.equal(rapidDismissalReason({...c,decisionLimit:undefined},year,report),undefined)
 assert.equal(rapidDismissalReason({...c,seasonHistory:[year]},year,report),undefined)
 assert.equal(rapidDismissalReason(c,{...year,gamesMissed:7},report),undefined)
 assert.equal(rapidDismissalReason(c,year,{...report,calledUp:true}),undefined)
 assert.equal(rapidDismissalReason(c,{...year,champion:true},report),undefined)
 for(let seed=0;seed<21;seed++){
  const base=weak('flamengo',seed)
  const solid=play({...base,coachTrust:93,squadRole:'titular',stats:{talento:85,mental:83,fisico:82,reputacao:88,disciplina:86,familia:72}})
  assert.ok(!solid.pendingMarket?.dismissal,seed)
  const market=solid.pendingMarket
  if(market)assert.ok(market.offers.some(offer=>offer.isStay))
 }
})
