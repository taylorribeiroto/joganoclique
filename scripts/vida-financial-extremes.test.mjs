import test from 'node:test'
import assert from 'node:assert/strict'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {createCareer,validCareer,decide,currentEvent} from '../src/vida-de-craque/engine.ts'
import {financeCareerStatus,financeDebt,financeNetWorth,quoteCareerCompany,quoteCareerExpansion,quoteCareerInvestment,settleSeasonFinances,takeCareerInvestment,validLifeFinance} from '../src/vida-de-craque/life-finance.ts'
import {collectCareerHeadlines} from '../src/vida-de-craque/press-pacing.ts'
import {INVESTMENT_BALANCE} from '../src/vida-de-craque/investment-balance.ts'

const business={category:'empresa-propria',action:'investir',amount:320_000}
const expand={category:'empresa-propria',action:'expandir',amount:0}
const refinance={category:'empresa-propria',action:'renegociar',amount:0}
function start(seed){
 const c=activateCareerLife(createCareer('Mauro Silva','Centroavante','carreira',seed,'MAURO','Direita',19,'flamengo','Brasil'))
 return {...c,year:4,phase:4,age:20,pendingRoleDecision:false,money:960_000,monthlySalary:110_000}
}
function season(c,gross=150_000){
 const input={season:c.year+1,age:c.age,club:c.club,country:'Brasil',grossSalary:gross,sponsors:0,debt:c.rapidLuxuryDebt,
  cash:c.money,marketSeed:c.seed,preset:'disciplinada'}
 const {finance,cash,debtPaid}=settleSeasonFinances(c.finance,input)
 assert.ok(validLifeFinance(finance))
 assert.deepEqual(settleSeasonFinances(finance,{...input,cash}),{finance,cash,debtPaid:0})
 return {...c,finance,money:cash,year:c.year+1,phase:Math.min(c.phase+1,c.decisionLimit),age:c.age+1,
  rapidLuxuryDebt:c.rapidLuxuryDebt?c.rapidLuxuryDebt-debtPaid||undefined:undefined}
}
function funded(seed){
 let c=takeCareerInvestment(start(seed),business)
 for(let i=0;i<5&&c.finance.investments['empresa-propria'].value>0;i++){
  c=season(c)
  if(quoteCareerExpansion(c).available)return takeCareerInvestment(c,expand)
 }
}
const enterprise=action=>({category:'empresa-propria',action,amount:0})
const reinvest=enterprise('reinvestir-empresa'), dividend=enterprise('dividendos-empresa'), sale=enterprise('vender-parte-empresa')
function scan(predicate, manage=false){
 for(let seed=1;seed<=500;seed++){
  let c=funded(seed)
  if(!c)continue
  for(let years=0;c.age<39;years++){
   if(manage)c=takeCareerInvestment(c,reinvest)
   const next=season(c)
   if(predicate(next,c))return {seed,before:c,after:next}
   if(next.finance.companyExpansion.ended)break
   c=next
  }
 }
}

test('a expansão usa dois balanços positivos, reserva do caixa e crédito conciliado; não avança a carreira',()=>{
 const raw=start(7)
 assert.equal(takeCareerInvestment(raw,expand),raw)
 const c=Array.from({length:100},(_,seed)=>funded(seed)).find(Boolean)
 assert.ok(c?.finance?.companyExpansion)
 assert.equal(c.finance.companyExpansion.season,c.year+1)
 const [credit,investment]=c.finance.movements.slice(-2)
 assert.equal(credit.amount,c.finance.companyExpansion.credit)
 assert.equal(c.finance.personalDebt,credit.amount)
 const previous=c.finance.history.at(-1)
 assert.equal(c.money,previous.closingCash+credit.amount+investment.amount)
 assert.equal(financeNetWorth(c.finance,c.money),previous.netWorth)
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 assert.equal(takeCareerInvestment(c,expand),c)
 assert.equal(takeCareerInvestment(c,{...expand,amount:1}),c)
 assert.equal(takeCareerInvestment(c,{...expand,category:'cripto'}),c)
})

test('empresa fechada pode provocar insolvência no meio da carreira. O empréstimo não some e a jogada segue',()=>{
 const example=scan(c=>financeCareerStatus(c).insolvent&&c.finance.companyExpansion.ended&&c.age<32)
 assert.ok(example,'deve existir uma trajetória legítima de falência no meio da carreira')
 const {after:c,before}=example
 const state=financeCareerStatus(c)
 assert.equal(state.firstNegative,c.year)
 assert.ok(state.worth<0&&c.finance.personalDebt>0&&c.money>=0)
 assert.ok(c.finance.history.at(-1).investments.some(r=>r.category==='empresa-propria'&&r.failure))
 assert.ok(c.finance.history.at(-1).interest>0)
 assert.equal(c.finance.history.at(-1).netWorth,state.worth)
 assert.equal(takeCareerInvestment(c,{category:'renda-fixa',action:'investir',amount:200}),c)
 assert.equal(quoteCareerInvestment(c,'renda-fixa').max,0)
 assert.equal(takeCareerInvestment({...c,pendingGoalMoment:{id:'campo'}},refinance).finance.refinancedSeason,undefined)
 const revised=takeCareerInvestment(c,refinance)
 assert.equal(revised.year,c.year)
 assert.equal(revised.money,c.money)
 assert.equal(financeDebt(revised.finance),financeDebt(c.finance))
 assert.notEqual(revised.finance,c.finance)
 assert.equal(takeCareerInvestment(revised,refinance),revised)
 const normal=season(c,1_000_000)
 const helped=season(revised,1_000_000)
 assert.ok(helped.finance.history.at(-1).interest<normal.finance.history.at(-1).interest)
 assert.ok(helped.finance.personalDebt<normal.finance.personalDebt||financeCareerStatus(helped).worth>financeCareerStatus(normal).worth)
 assert.ok(financeCareerStatus(season(revised,20_000_000)).recovered)
 assert.ok(validCareer(JSON.parse(JSON.stringify(revised))))
 assert.ok(currentEvent(revised).choices.length)
 const next=decide(revised,0)
 assert.notEqual(next,revised)
 assert.ok(validCareer(next))
 const headlines=collectCareerHeadlines({...c,marketValue:10_000_000_000})
 assert.ok(headlines.some(x=>x.editorial==='investimentoQuebra'&&x.season===c.year))
 assert.ok(!headlines.some(x=>/insolvência|bilionário/i.test(x.headline)))
 assert.ok(before.finance.investments['empresa-propria'].value>0)
})

test('investimentos podem atingir R$ 1 bi sem contar valor do passe nem creditar ganho não resgatado',()=>{
 const example=scan(c=>financeCareerStatus(c).billionaire,true)
 assert.ok(example,'pelo menos uma trajetória ganha escala suficiente em tempo de carreira')
 const {after:c}=example
 assert.ok(c.money<INVESTMENT_BALANCE.expansion.billionaire)
 assert.ok(financeCareerStatus(c).firstBillion)
 assert.ok(c.finance.history.at(-1).investments[0].change>0)
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 assert.equal(financeCareerStatus({...start(1),marketValue:8_000_000_000}).billionaire,false)
})

test('expansão com capital próprio tem aporte real, não contrai crédito e preserva a alternativa antiga',()=>{
 const order={...expand,action:'expandir-proprio'}
 assert.equal(takeCareerInvestment(start(7),order).finance?.companyExpansion,undefined)
 let eligible
 for(let seed=1;seed<=100&&!eligible;seed++){
  let c=takeCareerInvestment(start(seed),business)
  for(let i=0;i<5&&c.finance.investments['empresa-propria'].value>0;i++){
   c=season(c)
   if(quoteCareerExpansion(c,'proprio').available){eligible=c;break}
  }
 }
 assert.ok(eligible)
 const quote=quoteCareerExpansion(eligible,'proprio')
 const own=takeCareerInvestment(eligible,order)
 const debt=takeCareerInvestment(eligible,expand)
 assert.equal(own.finance.companyExpansion.funding,'proprio')
 assert.equal(own.finance.companyExpansion.credit,0)
 assert.equal(own.finance.personalDebt,undefined)
 assert.equal(own.money,eligible.money-quote.contribution)
 assert.equal(financeNetWorth(own.finance,own.money),financeNetWorth(eligible.finance,eligible.money))
 assert.ok(debt.finance.personalDebt>0)
 assert.ok(validCareer(JSON.parse(JSON.stringify(own))))
 assert.equal(takeCareerInvestment(own,expand),own)
 assert.equal(takeCareerInvestment(own,order),own)
 assert.equal(takeCareerInvestment(own,{...order,amount:100}),own)
 assert.ok(validLifeFinance(season(own).finance))
 assert.equal(validLifeFinance({...own.finance,companyExpansion:{...own.finance.companyExpansion,credit:100}}),false)
})

test('gestão anual só opera empresa aberta; venda de 20% registra caixa líquido e mantém o restante',()=>{
 const raw=start(7)
 assert.equal(takeCareerInvestment(raw,sale),raw)
 const c=scan((v)=>quoteCareerCompany(v).canSell).after
 const q=quoteCareerCompany(c),holding=c.finance.investments['empresa-propria']
 assert.equal(q.salePercent,20)
 assert.equal(q.sold,Math.floor(holding.value*.2))
 const sold=takeCareerInvestment(c,sale)
 assert.equal(sold.year,c.year)
 assert.equal(sold.money,c.money+q.saleNet)
 assert.equal(sold.finance.investments['empresa-propria'].value,holding.value-q.sold)
 assert.equal(financeCareerStatus(sold).worth,financeCareerStatus(c).worth-q.saleCosts)
 assert.match(sold.finance.movements.at(-1).label,/Venda parcial/)
 assert.equal(sold.finance.movements.at(-1).amount,q.saleNet)
 assert.equal(takeCareerInvestment(sold,sale),sold)
 assert.equal(takeCareerInvestment(sold,reinvest),sold)
 assert.equal(takeCareerInvestment(c,{...sale,category:'imoveis'}),c)
 assert.equal(takeCareerInvestment(c,{...sale,amount:2}),c)
 assert.equal(takeCareerInvestment({...c,completed:true},sale).money,c.money)
 assert.ok(validCareer(JSON.parse(JSON.stringify(sold))))
 assert.equal(validLifeFinance({...sold.finance,companyManagement:{season:c.year+1,action:'credito'}}),false)
 assert.equal(validLifeFinance({...sold.finance,companyManagement:{season:99,action:sale.action}}),false)
})

test('dividendos somente no lucro e uma vez no fechamento; valorização e caixa não duplicam patrimônio',()=>{
 const good=scan((v,p)=>quoteCareerCompany(p).canDistribute&&v.finance.history.at(-1).investments.some(r=>r.category==='empresa-propria'&&r.change>10_000))
 const queued=takeCareerInvestment(good.before,dividend)
 assert.equal(queued.money,good.before.money)
 assert.equal(quoteCareerCompany(queued).policy,dividend.action)
 const paid=season(JSON.parse(JSON.stringify(queued)))
 const profit=good.after.finance.history.at(-1).investments.find(r=>r.category==='empresa-propria').change
 const proceeds=Math.floor(profit*.35),receipt=paid.finance.history.at(-1)
 assert.equal(receipt.companyDividend,proceeds)
 assert.equal(paid.money,good.after.money+proceeds)
 assert.equal(paid.finance.investments['empresa-propria'].value,good.after.finance.investments['empresa-propria'].value-proceeds)
 assert.equal(financeCareerStatus(paid).worth,financeCareerStatus(good.after).worth)
 assert.equal(season(paid).finance.history.at(-1).companyDividend,undefined)
 const bad=scan((v,p)=>quoteCareerCompany(p).canDistribute&&v.finance.history.at(-1).investments.some(r=>r.category==='empresa-propria'&&r.change<0))
 const unpaid=season(takeCareerInvestment(bad.before,dividend))
 assert.equal(unpaid.finance.history.at(-1).companyDividend,undefined)
 assert.equal(unpaid.money,bad.after.money)
})

test('crescer rápido aumenta potencial positivo, perdas e risco de fechamento sem efeito retroativo',()=>{
 let growth=0,loss=0,extraFailures=0,beforeSame=0
 for(let seed=1;seed<=200;seed++){
  const active=funded(seed)
  if(!active)continue
  const c=season(active)
  if(!quoteCareerCompany(c).canReinvest)continue
  const fast=takeCareerInvestment(c,reinvest)
  assert.ok(validCareer(JSON.parse(JSON.stringify(fast))))
  assert.equal(fast.money,c.money)
  assert.deepEqual(fast.finance.history,c.finance.history)
  assert.equal(fast.finance.companyManagement.season,c.year+1)
  beforeSame++
  const baseline=season(c),managed=season(fast)
  const base=baseline.finance.history.at(-1).investments.find(r=>r.category==='empresa-propria')
  const next=managed.finance.history.at(-1).investments.find(r=>r.category==='empresa-propria')
  if(next.failure&&!base.failure)extraFailures++
  if(next.change>base.change)growth++
  if(next.change<base.change&&!next.failure)loss++
 }
 assert.ok(beforeSame>50&&growth>0&&loss>0&&extraFailures>0)
})

test('dívida pessoal pode renegociar com patrimônio positivo e caixa apertado, sem criar crédito novo',()=>{
 const startCareer=takeCareerInvestment(start(7),business)
 const c={...startCareer,money:2_000,finance:{...startCareer.finance,personalDebt:28_000}}
 assert.ok(!financeCareerStatus(c).insolvent)
 assert.ok(quoteCareerExpansion(c).canRefinance)
 const next=takeCareerInvestment(c,refinance)
 assert.equal(next.money,c.money)
 assert.equal(next.finance.personalDebt,c.finance.personalDebt)
 assert.equal(next.finance.refinancedSeason,c.year+1)
 assert.equal(next.year,c.year)
 assert.equal(takeCareerInvestment(next,refinance),next)
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
})
