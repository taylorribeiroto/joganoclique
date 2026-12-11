import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { leagueRounds, simulateSeason } from '../src/vida-de-craque/season-simulation.ts'
import { professionalOfferFloor,quoteTransferTerms,quoteRenewalSalary } from '../src/vida-de-craque/transfer-markets.ts'
import { transferMoney } from '../src/vida-de-craque/transfer-currency.ts'
import {
 acknowledgeNews,createCareer,eligibleMarketOffers,generateMarket,openContractChoiceMarket,resolveMarket,validCareer,
} from '../src/vida-de-craque/engine.ts'
import {contractDilemma} from '../src/vida-de-craque/story-market.ts'
import { createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const base=createCareer('Atleta','Meia central','carreira',4,'','Direita',10,'flamengo')
const dead={...base,age:21,phase:6,year:5,contractUntilSeason:5,pendingRoleDecision:false}
const live={...dead,contractUntilSeason:8}
const season={club:dead.club,age:20,season:5,matches:12,goals:2,assists:1,champion:false,salary:dead.monthlySalary*12}
const isLoan=offer=>offer.kind==='loan'||offer.id.startsWith('loan:')

test('empréstimo exige vínculo de origem vigente e não prorroga contrato ao assinar',()=>{
 const liveMarket=generateMarket(live,season)
 const loan=liveMarket.offers.find(isLoan)
 assert.ok(loan)
 const actual=resolveMarket({...live,pendingMarket:liveMarket},loan.id)
 assert.equal(actual.contractUntilSeason,live.contractUntilSeason)
 assert.equal(actual.loanUntilSeason,live.year+1)
 assert.equal(actual.loanParentClub,live.club)
 for(const c of [dead,{...dead,contractUntilSeason:undefined},{...live,loanParentClub:'Vasco'},{...live,loanParentClubId:'vasco'}]){
  const newMarket=generateMarket(c,season)
  assert.ok(!newMarket.offers.some(isLoan))
  const legacy={...c,pendingMarket:liveMarket}
  assert.ok(validCareer(JSON.parse(JSON.stringify(legacy))),'preserva o save anterior')
  assert.deepEqual(eligibleMarketOffers(legacy),liveMarket.offers.filter(offer=>!isLoan(offer)))
  assert.throws(()=>resolveMarket(legacy,loan.id),/Proposta inválida/)
  const alternative=eligibleMarketOffers(legacy).find(offer=>offer.kind==='transfer')
  assert.equal(resolveMarket(legacy,alternative.id).club,alternative.club)
 }
 const pro=createProfessionalCareer(base)
 const oldSave={...pro,career:{...pro.career,phase:6,year:5,age:21,contractUntilSeason:5,pendingRoleDecision:false,pendingMarket:liveMarket}}
 assert.ok(validProfessionalSave(oldSave))
 assert.ok(!professionalDecision(oldSave).choices.some(o=>o.id.endsWith(':'+loan.id)), 'Profissional também não exibe o empréstimo vencido')
})

test('pedido de empréstimo não abre nova oferta se o vínculo acabou no fechamento da temporada',()=>{
 const event=contractDilemma({...dead,year:4,age:20})
 const choice=event.choices.find(choice=>choice.contractAction==='pedir-emprestimo')
 const news={id:'3-lance',eventId:event.id,age:21,headline:'Pedido de empréstimo',choice:choice.label,summary:'',future:'',tone:'mista',impacts:[],injury:false}
 const expired=acknowledgeNews({...dead})
 const result=openContractChoiceMarket({...expired,pendingNews:news,newsArchive:[news]},event,choice)
 assert.equal(result.pendingMarket,undefined)
 assert.match(result.pendingNews.future,/Sem vínculo vigente/)
 assert.ok(openContractChoiceMarket(live,event,choice).pendingMarket.offers.some(isLoan))
})

test('Argentina usa 16 rodadas por torneio, sem recontar primeira e segunda metade',()=>{
 assert.equal(leagueRounds('Liga Argentina',25),32)
 assert.equal(leagueRounds('Liga Argentina',17),28)
 const input={age:25,role:'disputa',quality:.6,fitness:64,discipline:61,clubLeague:'Liga Argentina',clubTier:3,trust:53,goalsPer90:.4,assistsPer90:.28}
 assert.equal(simulateSeason(input,()=>.5).calendar.league,32)
 assert.equal(simulateSeason({...input,segment:'first'},()=>.5).calendar.league,16)
 assert.equal(simulateSeason({...input,segment:'second'},()=>.5).calendar.league,16)
})

test('referência arredondada da Eredivisie vale dos 18 aos 20 e sobe dos 21 em diante',()=>{
 const club=clubById('ned-utrecht'),p={nationality:'Brasil',overall:62,form:2,matches:6,prestige:0,fame:0,caps:0}
 for(const [age,floor] of [[17,0],[18,150000],[19,150000],[20,150000],[21,300000],[25,300000]]){
  const profile={...p,age}
  assert.equal(professionalOfferFloor(club,profile),floor)
  const quoted=quoteTransferTerms({club,profile,strength:62,remaining:1,valuation:50000,role:'Opção de elenco'},()=>.5)
  assert.ok(quoted.salary>=floor)
 }
 for(const nationality of ['Países Baixos','Alemanha','Noruega','Suíça'])assert.equal(professionalOfferFloor(club,{...p,age:21,nationality}),0)
 assert.equal(quoteRenewalSalary(150000,club,{...p,age:21},62,()=>.5),300000)
 assert.ok(quoteRenewalSalary(680000,club,{...p,age:21},62,()=>.5)>=680000)
 assert.match(transferMoney(300000*12,'Países Baixos'),/600\.000/)
})

test('veterano fora da faixa só recebe proposta menor após o contrato vencer',()=>{
 const club=clubById('flamengo')
 const older={age:39,overall:59,form:2,matches:6,prestige:2,fame:2,caps:0,nationality:'Brasil'}
 const currentSalary=500_000
 const rng=()=>.5
 assert.ok(quoteRenewalSalary(currentSalary,club,older,59,rng)>currentSalary)
 assert.ok(quoteRenewalSalary(currentSalary,club,older,59,rng,true)<currentSalary)
 assert.ok(quoteRenewalSalary(currentSalary,club,{...older,age:23},59,rng,true)>currentSalary)
 assert.ok(quoteRenewalSalary(currentSalary,club,{...older,form:15},59,rng,true)<currentSalary,
  'forma isolada não compensa poucos jogos')
})
