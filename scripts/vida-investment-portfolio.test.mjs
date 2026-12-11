import test from 'node:test'
import assert from 'node:assert/strict'
import {activateCareerLife,legacyLifePaths} from '../src/vida-de-craque/life-career.ts'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {careerInvestmentLegacy,financeInvestments,financeNetWorth,quoteCareerInvestment,settleSeasonFinances,takeCareerInvestment,validLifeFinance} from '../src/vida-de-craque/life-finance.ts'
import {INVESTMENT_CATEGORIES,investmentProduct,investmentResultCopy,settleInvestments} from '../src/vida-de-craque/investment-portfolio.ts'
import {collectCareerHeadlines,stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
import {localizedCareerTopic} from '../src/vida-de-craque/career-news-locales.ts'
import {choosePostCareer} from '../src/vida-de-craque/progression.ts'

function career(seed=18){
 const c=activateCareerLife(createCareer('Atleta','Centroavante','rapido',seed,'ATLETA','Direita',9,'flamengo','Brasil'))
 return {...c,year:3,age:19,money:900_000,monthlySalary:65_000}
}
const cycle=(c,seed=c.seed)=>settleSeasonFinances(c.finance,{season:c.year+1,age:c.age,club:c.club,country:'Brasil',grossSalary:120_000,sponsors:0,cash:c.money,marketSeed:seed})

test('sete produtos com aportes, sem duplicar saldo, preservam a temporada e carregam a carteira',()=>{
 let c=career()
 const base=c.money
 assert.equal(INVESTMENT_CATEGORIES.length,7)
 for(const category of INVESTMENT_CATEGORIES){
  const amount=investmentProduct(category).minimum
  const quote=quoteCareerInvestment(c,category)
  assert.ok(quote.max>=amount)
  assert.equal(takeCareerInvestment(c,{category,action:'investir',amount:quote.max+1}),c)
  const next=takeCareerInvestment(c,{category,action:'investir',amount})
  assert.notEqual(next,c)
  assert.equal(next.money,c.money-amount)
  assert.equal(next.year,c.year)
  assert.equal(financeNetWorth(next.finance,next.money),base)
  assert.equal(takeCareerInvestment(next,{category,action:'investir',amount}),next)
  c=next
 }
 const stored=JSON.parse(JSON.stringify(c))
 assert.ok(validCareer(stored))
 assert.equal(Object.keys(stored.finance.investments).length,7)
 assert.ok(!quoteCareerInvestment({...c,age:17},'renda-fixa').eligible)
 assert.ok(!quoteCareerInvestment({...c,completed:true},'imoveis').canRedeem)
})

test('resultados por produto podem ganhar, perder ou zerar e não são caixa automático',()=>{
 let c=career()
 for(const category of INVESTMENT_CATEGORIES)c=takeCareerInvestment(c,{category,action:'investir',amount:20_000})
 const stable=cycle(c,17)
 assert.deepEqual(stable,cycle(JSON.parse(JSON.stringify(c)),17))
 assert.equal(stable.finance.history[0].investments.length,7)
 const sums=stable.finance.history[0].investments.reduce((n,r)=>n+r.change,0)
 assert.equal(sums,stable.finance.history[0].investmentGain)
 assert.equal(financeInvestments(stable.finance),financeInvestments(c.finance)+sums)
 assert.ok(validLifeFinance(stable.finance))
 const results=Array.from({length:80},(_,seed)=>cycle(c,seed))
 for(const category of INVESTMENT_CATEGORIES){
  const rows=results.map(f=>f.finance.history[0].investments.find(r=>r.category===category))
  assert.ok(rows.some(r=>r.change<0)&&rows.some(r=>r.change>0),category)
  if(investmentProduct(category).bankruptcy>0)assert.ok(rows.some(r=>r.failure),category)
  else assert.ok(rows.every(r=>!r.failure),category)
 }
 assert.equal(new Set(results.map(f=>f.cash)).size,1)
 assert.equal(cycle({...c,finance:stable.finance,money:stable.cash},17).cash,stable.cash)
})

test('imóvel fica bloqueado até o balanço; resgate líquido não duplica patrimônio',()=>{
 let c=takeCareerInvestment(career(),{category:'imoveis',action:'investir',amount:14000})
 assert.equal(takeCareerInvestment(c,{category:'imoveis',action:'resgatar',amount:0}),c)
 const clos=cycle(c)
 c={...c,age:20,year:4,money:clos.cash,finance:clos.finance}
 const quote=quoteCareerInvestment(c,'imoveis')
 assert.ok(quote.canRedeem&&quote.net<quote.value)
 const next=takeCareerInvestment(c,{category:'imoveis',action:'resgatar',amount:0})
 assert.equal(next.money,c.money+quote.net)
 assert.equal(financeInvestments(next.finance),0)
 assert.equal(next.finance.movements.at(-1).amount,quote.net)
 assert.equal(financeNetWorth(c.finance,c.money)-financeNetWorth(next.finance,next.money),quote.value-quote.net)
})

test('a perda total material gera uma única manchete com valor confirmado e título localizado',()=>{
 let raw=career()
 raw=takeCareerInvestment(raw,{category:'restaurante',action:'investir',amount:20_000})
 const failure=Array.from({length:100},(_,seed)=>cycle(raw,seed)).find(result=>result.finance.history[0].investments.some(r=>r.failure))
 const c={...raw,year:4,age:20,finance:failure.finance,money:failure.cash}
 const facts=collectCareerHeadlines(c).filter(x=>x.editorial==='investimentoQuebra')
 assert.equal(facts.length,1)
 assert.equal(facts[0].country,'Brasil')
 assert.match(facts[0].summary,/restaurante fechou/)
 assert.equal(facts[0].impacts[0].before,20000)
 assert.equal(facts[0].impacts[0].after,0)
 assert.match(localizedCareerTopic('ja-JP','investimentoQuebra'),/投資/)
 const stamped=stampDecisionPresentation(raw,c)
 assert.equal(stamped.decisionPresentation.storyKey,facts[0].id)
 assert.equal(collectCareerHeadlines(raw).filter(x=>x.editorial==='investimentoQuebra').length,0)
 assert.match(investmentResultCopy(failure.finance.history[0].investments[0]),/perda de R\$/)
})

test('gestão lucrativa em temporadas distintas e reserva permitem novo capítulo de verdade',()=>{
 let c=takeCareerInvestment(career(),{category:'empresa-propria',action:'investir',amount:30_000})
 const positive=(c)=>Array.from({length:30},(_,seed)=>cycle(c,seed)).find(r=>r.finance.history.at(-1).investments[0].change>0)
 let close=positive(c)
 c={...c,year:4,age:20,finance:close.finance,money:close.cash}
 const open=legacyLifePaths(c).find(x=>x.id==='negocios')
 assert.equal(open.eligible,false)
 close=positive(c)
 const retired={...c,year:5,age:21,finance:close.finance,money:close.cash,completed:true}
 assert.ok(careerInvestmentLegacy(retired).net>0)
 assert.equal(legacyLifePaths(retired).find(x=>x.id==='negocios').eligible,true)
 assert.equal(choosePostCareer(retired,'negocios').postCareer,'Gestor de negócios')
 assert.equal(legacyLifePaths({...retired,money:10}).find(x=>x.id==='negocios').eligible,false)
})
