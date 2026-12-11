import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer } from '../src/vida-de-craque/engine.ts'
import { financeAcquireAsset,financeAfterChoice,financeDecisionFor,financeNetWorth,financeSigning,financeStoryFor,seasonIncomeTax,settleSeasonFinances,validLifeFinance } from '../src/vida-de-craque/life-finance.ts'
import { FINANCE_STORIES } from '../src/vida-de-craque/finance-stories.ts'
import { roundTransferQuote,transferMoney } from '../src/vida-de-craque/transfer-currency.ts'
import { quoteRenewalSalary,quoteTransferTerms } from '../src/vida-de-craque/transfer-markets.ts'

test('folha separa salário, patrocínio, atrasos, gastos, imposto e dívida, sem reaplicar a temporada',()=>{
 const input={season:4,age:21,club:'Porto',country:'Portugal',cash:40_000,grossSalary:480_000,sponsors:10_000,
  withheldSalary:40_000,recoveredSalary:15_000,choiceChange:-5_000,debt:170_000,preset:'equilibrada'}
 const result=settleSeasonFinances(undefined,input)
 const e=result.finance.history[0]
 assert.equal(e.sponsors,10_000);assert.equal(e.withheldSalary,40_000)
 assert.ok(e.tax>0&&e.costs>0&&e.debtPaid>0)
 assert.equal(result.cash,input.cash+e.grossSalary-e.withheldSalary+e.recoveredSalary+e.sponsors+e.choiceChange-e.tax-e.costs-e.debtPaid)
 assert.equal(result.debtPaid,e.debtPaid)
 assert.deepEqual(settleSeasonFinances(result.finance,{...input,cash:result.cash}),{finance:result.finance,cash:result.cash,debtPaid:0})
 assert.ok(validLifeFinance(JSON.parse(JSON.stringify(result.finance))))
 assert.equal(validLifeFinance({...result.finance,portfolio:-1}),false)
 const lessTax=settleSeasonFinances(undefined,{...input,country:'Catar'})
 assert.ok(lessTax.finance.history[0].tax<e.tax)
})
test('investir, resgatar e apoiar a família não criam dinheiro; bens depreciam e não são caixa',()=>{
 const career={...createCareer('Atleta','Centroavante','carreira',18,'ATLETA','Direita',9,'benfica','Portugal'),
  year:3,age:20,monthlySalary:40_000,money:250_000}
 const event=financeDecisionFor(career)
 assert.ok(event)
 const invest=event.choices.find(x=>x.financeAction==='investir')
 const state=financeAfterChoice(career,event.id,invest)
 assert.equal(state.portfolio,-invest.money)
 assert.equal(financeNetWorth(state,career.money+invest.money),career.money)
 assert.equal(financeDecisionFor({...career,finance:state}),undefined,'janela não repete na temporada')
 const later={...career,year:6,age:23,finance:state,money:career.money+invest.money}
 const again=financeDecisionFor(later)
 const withdrawal=again.choices.find(x=>x.financeAction==='retirar')
 assert.equal(financeAfterChoice(later,again.id,withdrawal).portfolio,state.portfolio-withdrawal.money)
 const aid=again.choices.find(x=>x.financeAction==='familia')
 assert.equal(financeAfterChoice(later,again.id,aid).familySupport,-aid.money)
 const acquired=financeAcquireAsset(later,85_000)
 const result=settleSeasonFinances(acquired,{season:7,age:23,club:'Benfica',cash:150_000,grossSalary:50_000,sponsors:0})
 assert.ok(result.finance.assets<acquired.assets&&result.finance.portfolio>acquired.portfolio)
 assert.equal(financeNetWorth(result.finance,result.cash,40_000),result.cash+result.finance.assets+result.finance.portfolio-40_000)
})
test('veteranos são remunerados por desempenho e praça; novas propostas usam degraus de moeda local',()=>{
 const club=clubById('benfica')
 const base={age:25,overall:77,form:14,matches:26,minutes:1950,trust:70,role:'titular',fame:5,caps:0,prestige:5}
 const terms=(profile,selected=club)=>quoteTransferTerms({club:selected,profile,strength:profile.overall,remaining:2,valuation:12_300_000,role:'Disputa por vaga'},()=>.5)
 const peak=terms(base)
 const veteran=terms({...base,age:38})
 assert.ok(veteran.salary<peak.salary)
 const recognized=terms({...base,age:38,overall:85,caps:30,fame:9,form:19})
 assert.ok(recognized.salary>veteran.salary)
 for(const price of [peak.salary,peak.bonus,peak.fee,peak.releaseClause]){
  assert.equal(price%600,0)
  assert.doesNotMatch(transferMoney(price,'Portugal'),/,\d{2}/)
 }
 assert.equal(roundTransferQuote(284_313,'Inglaterra'),284_200)
 assert.equal(roundTransferQuote(140_080,'Catar','monthly'),140_112)
 const expiry=quoteRenewalSalary(480_000,club,{...base,age:38,overall:66,form:3,role:'reserva',matches:4,minutes:220},66,()=>.5,true)
 assert.ok(expiry<480_000)
})

test('finanças pessoais ficam em reais mesmo no exterior; família tem custo fixo e oscilação não duplica caixa',()=>{
 const base={...createCareer('Atleta','Centroavante','carreira',18,'ATLETA','Direita',9,'benfica','Portugal'),
  year:5,age:22,monthlySalary:40_000,money:400_000}
 const event=financeDecisionFor(base)
 const investment=event.choices.find(x=>x.financeAction==='investir-risco')
 assert.ok(investment)
 assert.match(investment.label,/R\$/)
 const finance=financeAfterChoice(base,event.id,investment)
 assert.equal(finance.riskPortfolio,-investment.money)
 const input={season:6,age:22,club:'Benfica',country:'Portugal',cash:base.money+investment.money,grossSalary:480_000,sponsors:10_000}
 const draws=Array.from({length:40},(_,marketSeed)=>settleSeasonFinances(finance,{...input,marketSeed}))
 assert.ok(draws.some(n=>n.finance.history.at(-1).investmentGain<0))
 assert.ok(draws.some(n=>n.finance.history.at(-1).investmentGain>0))
 assert.ok(draws.every(n=>validLifeFinance(JSON.parse(JSON.stringify(n.finance)))))
 assert.equal(new Set(draws.map(n=>n.cash)).size,1,'ganhos e perdas na carteira não viram entrada ou saída em dinheiro')
 const withFamily=settleSeasonFinances(finance,{...input,family:{marital:'casado',home:'parceiro',children:2}})
 assert.ok(withFamily.finance.history.at(-1).familyCosts>0)
 assert.ok(withFamily.cash<draws[0].cash)
 assert.equal(settleSeasonFinances(undefined,{...input,cash:11_000_000_000}).cash>10_000_000_000,true,'não há teto artificial de saldo')
})

test('luvas têm retenção progressiva própria e três lançamentos que conciliam com o caixa',()=>{
 const c=createCareer('Atleta','Centroavante','rapido',18,'ATLETA','Direita',9,'flamengo','Brasil')
 const offer={club:'Benfica',country:'Portugal',salary:75_000,bonus:140_000}
 const result=financeSigning(c,offer,18000)
 assert.ok(result.tax>0)
 assert.equal(result.net,result.finance.movements.reduce((sum,m)=>sum+m.amount,0))
 assert.equal(result.tax,seasonIncomeTax(offer.salary*12+offer.bonus,offer.country)-seasonIncomeTax(offer.salary*12,offer.country))
 assert.deepEqual(result.finance.movements.map(m=>m.season),[1,1,1])
 assert.ok(result.finance.movements.every(m=>m.country==='Portugal'))
 assert.equal(settleSeasonFinances(result.finance,{season:1,age:22,club:offer.club,country:offer.country,
  cash:result.net,grossSalary:offer.salary*12,sponsors:0}).finance.history[0].tax,seasonIncomeTax(offer.salary*12,offer.country),
 'a comissão e o imposto das luvas não são cobrados novamente no fechamento')
})

test('estilo de vida famoso e gastador custa mais; a folha detalhada contabiliza uma só vez',()=>{
 const common={season:8,age:28,club:'Benfica',country:'Portugal',cash:3_000_000,grossSalary:2_250_000,sponsors:550_000,
   family:{marital:'casado',home:'propria',children:2},commission:.04}
 const c=settleSeasonFinances(undefined,{...common,fame:2,preset:'disciplinada'})
 const b=settleSeasonFinances(undefined,{...common,fame:10,preset:'farra'})
 assert.ok(c.cash>b.cash)
 const e=b.finance.history[0]
 assert.equal(Object.values(e.recurring).reduce((a,n)=>a+n,0),e.costs)
 assert.ok(e.recurring.housing>0&&e.recurring.transport>0&&e.recurring.staff>0&&e.recurring.travel>0&&e.recurring.commission>0)
 assert.ok(e.familyCosts>0)
 assert.ok(e.wealthReceipt.lifestyle>0)
 assert.equal(e.closingCash,e.openingCash+e.grossSalary+e.sponsors-e.tax-e.costs-e.familyCosts-e.wealthReceipt.lifestyle)
 assert.equal(validLifeFinance({...b.finance,history:[{...e,costs:e.costs+1}]}),false)
})

test('catálogo de cenas financeiras com 2–4 escolhas, zero repetição e preço proporcional',()=>{
 assert.equal(new Set(FINANCE_STORIES.map(s=>s.id)).size,13)
 assert.ok(FINANCE_STORIES.every(s=>s.options.length>=2&&s.options.length<=4))
 const c={...createCareer('Atleta','Centroavante','rapido',18,'ATLETA','Direita',9,'flamengo','Brasil'),
  age:25,year:9,money:2_500_000,monthlySalary:35_000,fame:100}
 const choices=Array.from({length:200},(_,seed)=>financeStoryFor({...c,seed})).filter(Boolean)
 assert.ok(new Set(choices.map(e=>e.id)).size>=8)
 for(const e of choices)for(const p of e.choices)assert.ok(-(p.money??0)<=c.monthlySalary*3)
 const selected=financeStoryFor(c)
 const f=financeAfterChoice(c,selected.id,selected.choices[0])
 assert.ok(validLifeFinance(f))
 assert.equal(financeStoryFor({...c,finance:f}),undefined)
 const later=financeStoryFor({...c,finance:f,year:c.year+2})
 assert.notEqual(later.id,selected.id)
})

test('financiamento pode deixar dívida no legado; aporte pode quase zerar se o agente não for confiável',()=>{
 const c={...createCareer('Atleta','Centroavante','rapido',18,'ATLETA','Direita',9,'flamengo','Brasil'),
  age:34,year:18,money:200_000,monthlySalary:28_000,fame:100,agentTrust:20}
 const entries=Array.from({length:200},(_,seed)=>[{...c,seed},financeStoryFor({...c,seed})])
 const [driver,car]=entries.find(([,e])=>e?.id.endsWith('carro-parcelado'))
 const purchase=car.choices.find(o=>o.label==='Financiar o carro')
 const f=financeAfterChoice(driver,car.id,purchase)
 assert.ok(f.personalDebt>0&&f.assets>f.personalDebt)
 const closing=settleSeasonFinances(f,{season:19,age:35,club:c.club,country:'Brasil',cash:2500,grossSalary:5000,sponsors:0})
 assert.ok(closing.finance.personalDebt>f.personalDebt)
 assert.ok(closing.finance.history[0].interest>0)
 assert.ok(financeNetWorth(closing.finance,closing.cash)<closing.cash+closing.finance.assets)
 const [player,business]=entries.find(([,e])=>e?.id.endsWith('negocio-empresario'))
 const raw=financeAfterChoice(player,business.id,business.choices[0]),audited=financeAfterChoice(player,business.id,business.choices[1])
 assert.equal(raw.venture.agentTrust,20)
 const returns=(f)=>Array.from({length:100},(_,marketSeed)=>settleSeasonFinances(f,{season:19,age:35,club:c.club,country:'Brasil',cash:8500,
   grossSalary:5000,sponsors:0,marketSeed}).finance.history[0].ventureChange/f.venture.amount)
 assert.ok(Math.min(...returns(raw))<-.95)
 assert.ok(Math.min(...returns(audited))>-.35)
 assert.ok(Math.max(...returns(raw))>0&&Math.max(...returns(audited))>0)
 assert.ok(closing.finance.history[0].personalDebtPaid<=2000)
})

test('ativos fictícios e negócios de rua podem ter perda ou ganho, sem mudar o caixa no fechamento',()=>{
 for(const kind of ['cripto','restaurante','casa-noturna']){
  const c={...createCareer('Atleta','Centroavante','rapido',18,'ATLETA','Direita',9,'flamengo','Brasil'),
   age:27,year:11,money:200_000,monthlySalary:22_000,fame:77,agentTrust:25}
  const id=FINANCE_STORIES.find(x=>x.vehicle===kind).id
  const player=Array.from({length:512},(_,seed)=>({...c,seed})).find(c=>financeStoryFor(c)?.id.endsWith(id))
  const event=financeStoryFor(player),finance=financeAfterChoice(player,event.id,event.choices[0])
  assert.equal(finance.venture.kind,kind)
  const input={season:12,age:28,club:c.club,country:'Brasil',cash:50_000,grossSalary:45_000,sponsors:0}
  const simulated=Array.from({length:40},(_,marketSeed)=>settleSeasonFinances(finance,{...input,marketSeed}))
  assert.ok(simulated.some(x=>x.finance.history[0].ventureChange<0))
  assert.ok(simulated.some(x=>x.finance.history[0].ventureChange>0))
  for(const x of simulated){
   const e=x.finance.history[0]
   assert.equal(e.ventureKind,kind)
   assert.equal(e.investmentGain,e.ventureChange)
   assert.equal(x.cash,settleSeasonFinances(undefined,input).cash)
   assert.ok(validLifeFinance(JSON.parse(JSON.stringify(x.finance))))
  }
 }
})
