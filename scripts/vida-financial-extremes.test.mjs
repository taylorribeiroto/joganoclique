import test from 'node:test'
import assert from 'node:assert/strict'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {createCareer,validCareer,decide,currentEvent} from '../src/vida-de-craque/engine.ts'
import {financeCareerStatus,financeDebt,financeNetWorth,quoteCareerExpansion,quoteCareerInvestment,settleSeasonFinances,takeCareerInvestment,validLifeFinance} from '../src/vida-de-craque/life-finance.ts'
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
function scan(predicate){
 for(let seed=1;seed<=500;seed++){
  let c=funded(seed)
  if(!c)continue
  for(let years=0;c.age<39;years++){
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
 const example=scan(c=>financeCareerStatus(c).billionaire)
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
