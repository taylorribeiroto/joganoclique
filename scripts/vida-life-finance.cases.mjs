import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer } from '../src/vida-de-craque/engine.ts'
import { financeAcquireAsset,financeAfterChoice,financeDecisionFor,financeNetWorth,settleSeasonFinances,validLifeFinance } from '../src/vida-de-craque/life-finance.ts'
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
