import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews,createCareer,eligibleMarketOffers,resolveMarket,validCareer,rapidSeasonMatch,resolveRapidSeasonMatch,representativeCommission } from '../src/vida-de-craque/engine.ts'
import { applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { CONTRACT_PRIORITIES,clubFeeUnderClause,contractReleaseClause,isLoanOffer,loanMotive,loanReturnSeason,negotiatedContract } from '../src/vida-de-craque/contract-negotiation.ts'

const setup=(mode='rapido')=>{
 const c=createCareer('Atleta','Meia central',mode,4,'','Direita',10,'flamengo','Brasil',16)
 const ready={...c,age:21,phase:5,year:5,contractUntilSeason:8,pendingRoleDecision:false,
  coachTrust:90,agent:'renomado',renownedAgentId:'mauro-serrano',negotiationPriority:'salario',marketValue:24e6}
 const summary={club:ready.club,age:20,season:5,matches:24,goals:7,assists:4,champion:false,salary:ready.monthlySalary*12}
 // Fixed qualifying offers isolate negotiations from the separately tested scouting rules.
 const offers=[
  {id:'stay',club:ready.club,country:'Brasil',league:'Brasileirão',level:ready.level,isStay:true,kind:'stay',seasons:2,salary:ready.monthlySalary,bonus:0},
  {id:'cruzeiro',club:'Cruzeiro',country:'Brasil',league:'Brasileirão',level:4,isStay:false,kind:'transfer',seasons:3,salary:22_000,bonus:35_000,fee:720_000},
  {id:'loan:brasil-b5',club:'Goiás',country:'Brasil',league:'Série B',level:2,isStay:false,kind:'loan',seasons:1,salary:ready.monthlySalary,bonus:0},
 ]
 return {...ready,pendingMarket:{season:5,summary,offers}}
}
const offerFor=c=>c.pendingMarket.offers.find(offer=>offer.kind==='transfer')

test('cada prioridade tem concessão, é determinística e só se aplica ao assinar',()=>{
 const c=setup()
 const original=offerFor(c)
 assert.ok(original.bonus)
 const clause=contractReleaseClause(original)
 const quotes=Object.fromEntries(Object.keys(CONTRACT_PRIORITIES).map(p=>[p,negotiatedContract(c,original,p)]))
 assert.ok(quotes.salario.salary>original.salary&&quotes.salario.bonus<original.bonus)
 assert.ok(quotes.luvas.bonus>original.bonus&&quotes.luvas.releaseClause>clause)
 assert.ok(quotes.prazo.seasons<original.seasons&&quotes.prazo.bonus<original.bonus)
 assert.ok(quotes.multa.releaseClause<clause&&quotes.multa.bonus<original.bonus)
 assert.deepEqual(negotiatedContract(c,original,'multa'),quotes.multa)
 assert.equal(c.pendingMarket.offers.find(o=>o.id===original.id),original)
 for(const [p,q] of Object.entries(quotes)){
  const signed=resolveMarket(c,original.id,p)
  assert.equal(signed.monthlySalary,q.salary)
  assert.equal(signed.money,c.money+q.bonus-Math.round(q.bonus*representativeCommission(c.agent,c.renownedAgentId)))
  assert.equal(signed.contractUntilSeason,5+q.seasons)
  assert.equal(signed.releaseClause,q.releaseClause)
  assert.match(signed.pendingNews.summary,/contraproposta/)
  assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
 }
 assert.equal(resolveMarket(c,original.id).monthlySalary,original.salary)
 assert.throws(()=>resolveMarket(c,original.id,'não-existe'),/Proposta inválida/)
 assert.equal(clubFeeUnderClause(clause*2,{releaseClause:clause,contractUntilSeason:8},5),clause)
 assert.equal(clubFeeUnderClause(clause*2,{releaseClause:clause,contractUntilSeason:5},5),clause*2)
})

test('a janela Profissional usa exatamente a contraproposta escolhida, conservando o save',()=>{
 const c=setup('lenda'), pro=createProfessionalCareer(c,true)
 const career={...pro.career,age:c.age,phase:c.phase,year:c.year,contractUntilSeason:8,pendingRoleDecision:false,
  pendingMarket:c.pendingMarket,earlyForeignDecision:'declined'}
 const state={...pro,career}
 assert.equal(pro.career.negotiationPriority,'salario')
 const offer=offerFor(career), id=professionalDecision(state).choices.find(a=>a.id.endsWith(':'+offer.id)).id
 const q=negotiatedContract(career,offer,'luvas')
 const next=applyProfessionalChoice(state,id,true,'luvas')
 assert.equal(next.career.releaseClause,q.releaseClause)
 assert.equal(next.career.decisionLimit,career.decisionLimit)
 assert.equal(next.career.monthlySalary,q.salary)
 assert.ok(validProfessionalSave(next))
 assert.throws(()=>applyProfessionalChoice(next,id,true,'luvas'),/escolha profissional/)
})

test('o empréstimo só abre proposta definitiva quando houve opção e os critérios foram cumpridos',()=>{
 const c=setup(), loan=c.pendingMarket.offers.find(isLoanOffer)
 assert.ok(loan)
 const plain=resolveMarket(c,loan.id)
 assert.equal(plain.loanBuyOption,undefined)
 const loaned=resolveMarket(c,loan.id,'opcao-compra')
 assert.equal(loaned.loanUntilSeason,6)
 assert.equal(loaned.contractUntilSeason,c.contractUntilSeason)
 assert.deepEqual(loaned.loanBuyOption,negotiatedContract(c,loan,'opcao-compra').loanBuyOption)
 const pickRound=(save,quality)=>{
  const ready=acknowledgeNews({...save,earlyForeignDecision:'declined',rapidPersonalSeason:6,pendingRoleDecision:false,
   squadRole:quality?'titular':'reserva',coachTrust:quality?96:12,
   stats:quality?{talento:81,mental:82,fisico:86,reputacao:73,disciplina:86,familia:62}:save.stats})
  const round=rapidSeasonMatch(ready)
  assert.ok(round)
  return resolveRapidSeasonMatch(ready,round.kind==='play'?round.options[0].id:'automatico')
 }
 const back=pickRound(loaned,true)
 assert.equal(back.club,c.club)
 assert.equal(back.loanBuyOption,undefined)
 assert.equal(back.pendingMarket.loanBuyout,true)
 assert.equal(back.pendingMarket.offers.length,2)
 const quote=back.pendingMarket.offers.find(o=>o.purchaseOption)
 assert.equal(quote.club,loan.club)
 assert.equal(quote.fee,loaned.loanBuyOption.fee)
 assert.ok(validCareer(JSON.parse(JSON.stringify(back))))
 const declined=resolveMarket(back,'stay'), purchase=resolveMarket(back,quote.id)
 assert.equal(declined.contractUntilSeason,c.contractUntilSeason)
 assert.equal(declined.monthlySalary,c.monthlySalary)
 assert.equal(purchase.club,loan.club)
 assert.equal(purchase.monthlySalary,quote.salary)
 assert.notEqual(pickRound(plain,true).pendingMarket?.loanBuyout,true)
 assert.notEqual(pickRound(loaned,false).pendingMarket?.loanBuyout,true)
})

test('chegada informa a mudança da confiança e mostra o mesmo papel guardado pelo motor',async()=>{
 const {roleName}=await import('../src/vida-de-craque/engine.ts')
 const c=setup()
 const signed=resolveMarket(c,offerFor(c).id)
 assert.ok(signed.pendingNews.summary.includes(c.coachTrust+' → '+signed.coachTrust+'/100'))
 assert.ok(signed.pendingNews.summary.includes('Papel inicial: '+roleName(signed.squadRole)))
 const loaned=resolveMarket(c,c.pendingMarket.offers.find(isLoanOffer).id)
 assert.match(loaned.pendingNews.summary,/retorno é automático/)
 assert.match(loaned.pendingNews.summary,/1 temporada.+sem opção de compra/)
})

test('motivo, prazo e retorno se mantêm fiéis à janela e ao vínculo original',()=>{
 const c=setup(), loan=c.pendingMarket.offers.find(isLoanOffer)
 const preview={...loan,seasons:2}
 const market=(base,action)=>({...base.pendingMarket,storyContract:{action,phase:5},
  offers:[base.pendingMarket.offers[0],preview]})
 const loanRequest={...c,pendingMarket:market(c,'pedir-emprestimo')}
 const forced={...c,pendingMarket:market(c,'forcar-emprestimo')}
 assert.match(loanMotive(loanRequest,preview),/em particular/)
 assert.match(loanMotive(forced,preview),/cobrança pública/)
 const short={...loanRequest,contractUntilSeason:6}
 assert.equal(eligibleMarketOffers(short).some(isLoanOffer),false)
 assert.throws(()=>resolveMarket(short,loan.id),/Proposta inválida/)
 const signed=resolveMarket(loanRequest,loan.id)
 assert.equal(signed.loanUntilSeason,loanReturnSeason(c,preview))
 assert.equal(signed.loanUntilSeason,7)
 assert.equal(signed.pendingNews.clubArrival.term,2)
 assert.match(signed.pendingNews.summary,/em particular.+2 temporadas.+temporada 7.+sem opção/)
 const play=(save,season)=>{
  const ready=acknowledgeNews({...save,newsQueue:[],earlyForeignDecision:'declined',rapidPersonalSeason:season,pendingRoleDecision:false,
   squadRole:'disputa',coachTrust:62,stats:{talento:81,mental:82,fisico:86,reputacao:73,disciplina:86,familia:62}})
  const round=rapidSeasonMatch(ready)
  assert.ok(round)
  return resolveRapidSeasonMatch(ready,round.kind==='play'?round.options[0].id:'automatico')
 }
 const first=play(signed,6)
 assert.equal(first.club,loan.club)
 assert.equal(first.pendingMarket,undefined)
 const back=play(first,7)
 assert.equal(back.club,c.club)
 assert.equal(back.loanUntilSeason,undefined)
 assert.ok(!back.pendingMarket||back.pendingMarket.offers.find(o=>o.isStay)?.club===c.club)
 assert.equal(back.newsArchive.some(item=>item.id.endsWith('-loan-return-7')&&item.summary.includes('não previa opção')),true)
})
