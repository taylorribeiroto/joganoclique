import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,settleFamilyDivorceFinances,settleLifeSeason} from '../src/vida-de-craque/life-career.ts'
import {financeNetWorth,settleSeasonFinances,validLifeFinance,fixedCommercialBudget} from '../src/vida-de-craque/life-finance.ts'
import {annualWealthAssetCost,quoteWealthStyle} from '../src/vida-de-craque/wealth-life-model.ts'
import {forecastWealthPurchase,quoteWealthOrder,takeWealthOrder,wealthSummary} from '../src/vida-de-craque/life-wealth.ts'
import {createProfessionalCareer,updateProfessionalCareerLife,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

const base=(mode='rapido',age=19)=>({...activateCareerLife(createCareer('Nilo','Meia central',mode,922,'','Direita',19,'avai','Brasil',17)),age,year:age-17,money:3_000_000,monthlySalary:12_000,pendingRoleDecision:false})
const settled=(c,overrides={})=>settleSeasonFinances(c.finance,{season:c.year+1,age:c.age,club:c.club,country:'Brasil',cash:c.money,grossSalary:c.monthlySalary*12,sponsors:0,marketSeed:c.seed,family:c.life.family,fame:5,...overrides})
const nextSeason=(c,result=settled(c))=>({...c,year:c.year+1,age:c.age+1,money:result.cash,finance:result.finance})
const buyCar={action:'comprar',id:'carro-esportivo'}
const buyHome={action:'comprar',id:'apartamento'}
const sellCar={action:'vender',slot:'car'}
const sellHome={action:'vender',slot:'home'}
const style=id=>({action:'estilo',id})
const load=state=>JSON.parse(JSON.stringify(state))

test('compra e vende carro e imóvel à vista, sem aumentar o patrimônio na compra nem duplicar caixa na venda',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c=base(mode)
  assert.ok(validCareer(c))
  const a=takeWealthOrder(c,buyCar)
  assert.equal(a.money,c.money-890_000,mode)
  const b=takeWealthOrder(a,buyHome)
  assert.equal(b.finance.propertyAssets,245_000)
  assert.equal(b.finance.assets,1_135_000)
  assert.equal(financeNetWorth(b.finance,b.money),financeNetWorth(c.finance,c.money))
  assert.equal(b.phase,c.phase)
  assert.equal(b.year,c.year)
  assert.equal(takeWealthOrder(b,buyCar),b)
  assert.equal(takeWealthOrder(b,sellHome),b)
  assert.equal(b.finance.movements.at(-1).amount,-245_000)
  assert.ok(validCareer(load(b)))
  const after=nextSeason(load(b))
  const sale=quoteWealthOrder(after,sellCar)
  const sold=takeWealthOrder(after,sellCar)
  assert.equal(sold.money,after.money+sale.amount)
  assert.equal(sold.finance.assets,after.finance.assets-after.finance.wealth.car.value)
  assert.equal(sold.finance.movements.at(-1).amount,sale.amount)
  assert.equal(takeWealthOrder(sold,sellCar),sold)
  assert.equal(takeWealthOrder(sold,buyCar),sold)
  const all=takeWealthOrder(sold,sellHome)
  assert.equal(all.finance.propertyAssets,0)
  assert.equal(all.finance.assets,0)
  assert.equal(wealthSummary(all).upkeep,0)
  assert.ok(validCareer(load(all)))
 }
})
test('manutenção, consumo e avaliação no balanço são separados e nunca duplicados',()=>{
 const c=base(),a=takeWealthOrder(takeWealthOrder(c,buyHome),buyCar)
 const result=settled(a), row=result.finance.history.at(-1)
 assert.equal(row.wealthReceipt.car,89_000)
 assert.equal(row.wealthReceipt.home,5_145)
 assert.equal(row.wealthReceipt.lifestyle,0)
 assert.equal(row.wealthReceipt.unpaid,0)
 assert.equal(row.wealthReceipt.valuation,result.finance.assets-a.finance.assets)
 assert.equal(row.closingCash,a.money+row.grossSalary-row.tax-row.costs-row.familyCosts-89_000-5_145)
 assert.equal(result.finance.wealth.car.value,774_300)
 assert.equal(result.finance.propertyAssets,result.finance.wealth.home.value)
 assert.ok(validLifeFinance(load(result.finance)))
 const replay=settled({...a,finance:result.finance,money:result.cash})
 assert.equal(replay.cash,result.cash)
 assert.deepEqual(replay.finance,result.finance)
})
test('sem caixa, manutenção vira dívida e a agenda social não cobra nem concede benefícios',()=>{
 const a=takeWealthOrder(takeWealthOrder({...base(),fame:55},buyCar),style('vida-publica'))
 const result=settled(a,{cash:0,grossSalary:0})
 const row=result.finance.history.at(-1)
 assert.equal(result.cash,0)
 assert.equal(row.wealthReceipt.car,0)
 assert.equal(row.wealthReceipt.lifestyle,0)
 assert.equal(row.wealthReceipt.unpaid,89_000)
 assert.equal(result.finance.personalDebt,89_000)
 const after=nextSeason(a,result)
 const summary={season:after.year,matches:0,goals:0,assists:0,champion:false}
 const life=settleLifeSeason(a,after,summary)
 const control=settleLifeSeason(a,{...after,finance:undefined},summary)
 assert.ok(life.life.history.some(entry=>entry.title==='Manutenção em atraso'))
 assert.equal(life.fame,after.fame)
 assert.equal(life.life.metrics.mental,control.life.metrics.mental-3)
})
test('os três estilos têm custos e efeitos distintos; uma escolha por temporada',()=>{
 const c={...base(),fame:60}
 const frugal=takeWealthOrder(c,style('economico'))
 const comfort=takeWealthOrder(c,style('confortavel'))
 const publicity=takeWealthOrder(c,style('vida-publica'))
 assert.equal(takeWealthOrder(frugal,style('vida-publica')),frugal)
 const f=settled(frugal),a=settled(comfort),p=settled(publicity),original=settled(c)
 assert.equal(f.finance.history[0].wealthReceipt.lifestyle,0)
 assert.ok(f.cash>original.cash&&original.cash>a.cash&&a.cash>p.cash)
 const after=nextSeason(comfort,a)
 const withRest=settleLifeSeason(comfort,after,{season:after.year,matches:0,goals:0,assists:0,champion:false})
 assert.ok(withRest.life.metrics.mental>after.life.metrics.mental)
 assert.ok(withRest.life.metrics.condition>after.life.metrics.condition)
 const afterP=nextSeason(publicity,p)
 const withPress=settleLifeSeason(publicity,afterP,{season:afterP.year,matches:0,goals:0,assists:0,champion:false})
 assert.ok(withPress.life.metrics.condition<afterP.life.metrics.condition)
 assert.ok(withPress.fame>=afterP.fame)
 assert.notEqual(takeWealthOrder(withRest,style('economico')),withRest)
})
test('carreiras antigas, menores, dívida, operações bloqueadas e partilha preservam os saldos',()=>{
 const c=base()
 const old=load(c)
 assert.ok(validCareer(old))
 assert.equal(old.finance?.wealth,undefined)
 for(const guarded of [{...c,age:17},{...c,money:36_001},{...c,completed:true},{...c,pendingFixture:{}},{...c,pendingMarket:{offers:[]}}]){
  assert.equal(takeWealthOrder(guarded,{action:'comprar',id:'carro-usado'}),guarded)
 }
 const noFame={...c,fame:1}
 assert.equal(takeWealthOrder(noFame,style('vida-publica')),noFame)
 const a=takeWealthOrder(c,buyHome)
 const married={...a,life:{...a.life,family:{...a.life.family,marital:'casado'}}}
 const settlement=settleFamilyDivorceFinances(married,married)
 assert.ok(validLifeFinance(load(settlement.finance)))
 assert.equal(settlement.finance.propertyAssets,settlement.finance.wealth.home.value)
 assert.ok(settlement.finance.propertyAssets<a.finance.propertyAssets)
 const insolventSale={...nextSeason(settlement),money:0,finance:{...nextSeason(settlement).finance,personalDebt:9_000_000}}
 assert.notEqual(takeWealthOrder(insolventSale,sellHome),insolventSale)
 assert.ok(!validLifeFinance({...a.finance,wealth:{...a.finance.wealth,home:{id:'carro-esportivo',value:1}}}))
 assert.ok(!validLifeFinance({...a.finance,wealth:{...a.finance.wealth,home:{id:'apartamento',value:900_000}}}))
})
test('o próprio salvamento do Profissional aceita os bens e mantém a contagem de decisões na operação',()=>{
 const save=createProfessionalCareer(base('rapido',18),true)
 const prepared={...save,career:{...save.career,age:18,year:1,money:100_000,pendingRoleDecision:false}}
 const next=updateProfessionalCareerLife(prepared,c=>takeWealthOrder(c,{action:'comprar',id:'carro-usado'}))
 assert.notEqual(next,prepared)
 assert.equal(next.decisionCount,prepared.decisionCount)
 assert.equal(next.career.finance.wealth.car.id,'carro-usado')
 assert.ok(validProfessionalSave(load(next)))
})

test('estrelas que ganham mais sentem o estilo escolhido sem punir a base ou pesar tanto no Rápido',()=>{
 const rookie={wages:144_000,fame:2,location:1}
 const elite={wages:6_000_000,commercial:9_000_000,fame:9,location:1}
 assert.equal(quoteWealthStyle(undefined,rookie),0)
 assert.equal(quoteWealthStyle('economico',elite),0)
 const normal=quoteWealthStyle(undefined,elite)
 const comfort=quoteWealthStyle('confortavel',elite)
 const publicLife=quoteWealthStyle('vida-publica',elite)
 assert.ok(normal>900_000&&normal<comfort&&comfort<publicLife)
 assert.ok(publicLife>3_000_000)
 assert.ok(quoteWealthStyle('vida-publica',{...elite,quick:true})<publicLife)
 assert.ok(quoteWealthStyle('vida-publica',{...elite,location:1.32})>publicLife)
 assert.ok(quoteWealthStyle('vida-publica',{...elite,commercial:0})<publicLife)
})

test('as parcelas fixas entram na previsão sem duplicar meses pagos, promessas, bônus ou marcas inelegíveis',()=>{
 const c=base('lenda')
 const season=c.year+1,monthly=300_000
 const contract={brandId:'bmv',slot:'principal',startSeason:season,startMonth:9,endSeason:season,terms:{monthly}}
 const sponsor={...c,commercial:{principal:contract,paidThrough:{season,month:10}},finance:{...c.finance,movements:[
  {season,label:'Receita de patrocínio · BMV',amount:2*monthly},
  {season,label:'Bônus de assinatura · BMV',amount:3*monthly},
  {season:season-1,label:'Receita de patrocínio · Zavra',amount:5*monthly},
 ]}}
 assert.equal(fixedCommercialBudget(sponsor),4*monthly)
 assert.equal(fixedCommercialBudget({...sponsor,commercial:{paidThrough:{season,month:10}}}),2*monthly)
 assert.equal(fixedCommercialBudget({...sponsor,commercial:{principal:{...contract,brandId:'betaro'}} ,age:17}),2*monthly)
 assert.equal(fixedCommercialBudget({...sponsor,completed:true}),0)
 assert.ok(wealthSummary(sponsor).estimatedLifestyle('vida-publica')>wealthSummary(c).estimatedLifestyle('vida-publica'))
})

test('a rotina de estrela é uma despesa real, deixa poupar ou enriquecer e não retroage no save',()=>{
 const star={...base('lenda'),fame:90,monthlySalary:700_000,money:25_000_000}
 const params={commercialBudget:7_000_000,fame:9}
 const normal=settled(star,params)
 const frugal=settled(takeWealthOrder(star,style('economico')),params)
 const increased=settled(star,{...params,commercialBudget:12_000_000})
 const nonrecurring=settled(star,{...params,sponsors:3_000_000})
 const receipt=normal.finance.history.at(-1).wealthReceipt
 assert.ok(receipt.lifestyle>1_000_000)
 assert.equal(nonrecurring.finance.history.at(-1).wealthReceipt.lifestyle,receipt.lifestyle)
 assert.ok(frugal.cash>normal.cash&&normal.cash>increased.cash&&normal.cash>star.money)
 assert.ok(validLifeFinance(load(normal.finance)))
 const reloaded=settled({...star,finance:load(normal.finance),money:normal.cash},params)
 assert.equal(reloaded.cash,normal.cash)
 assert.deepEqual(reloaded.finance,load(normal.finance))
})

test('luxo velho ainda custa para manter, sem aumentar o valor de venda',()=>{
 assert.equal(annualWealthAssetCost({id:'carro-esportivo',value:250_000}),57_850)
 assert.equal(annualWealthAssetCost({id:'mansao',value:3_500_000}),147_000)
 assert.equal(annualWealthAssetCost({id:'carro-usado',value:18_000}),1_350)
})

test('ostentação exige fama e bem de luxo e só afeta a rotina se a agenda for paga',()=>{
 const c={...base('lenda'),money:22_000_000,fame:90,monthlySalary:200_000}
 const op=style('ostentacao')
 assert.match(quoteWealthOrder(c,op).reason,/bem de luxo/)
 const car=takeWealthOrder(c,{action:'comprar',id:'supercarro'})
 const home=takeWealthOrder(car,{action:'comprar',id:'cobertura'})
 assert.equal(home.money,c.money-15_600_000)
 assert.match(quoteWealthOrder({...home,fame:2},op).reason,/5\/10/)
 const lavish=takeWealthOrder(home,op)
 assert.ok(validCareer(load(lavish)))
 const extra=wealthSummary(lavish).estimatedLifestyle('ostentacao')
 assert.ok(extra>wealthSummary(lavish).estimatedLifestyle('vida-publica'))
 assert.ok(wealthSummary({...lavish,mode:'rapido'}).estimatedLifestyle('ostentacao')<extra)
 const bill=settled(lavish,{commercialBudget:3_000_000})
 assert.equal(bill.finance.history[0].wealthReceipt.car,432_000)
 assert.equal(bill.finance.history[0].wealthReceipt.home,540_000)
 assert.ok(bill.finance.history[0].wealthReceipt.lifestyle>0)
 const after=nextSeason(lavish,bill)
 const summary={season:after.year,matches:25,goals:10,assists:0,champion:false}
 const life=settleLifeSeason(lavish,after,summary)
 assert.ok(life.life.history.some(entry=>entry.title==='Rotina de ostentação'))
 assert.ok(life.life.metrics.condition<after.life.metrics.condition)
 const empty=nextSeason(lavish,settled(lavish,{cash:0,grossSalary:0}))
 assert.ok(!settleLifeSeason(lavish,empty,summary).life.history.some(entry=>entry.title==='Rotina de ostentação'))
 assert.ok(validCareer(load(takeWealthOrder(after,sellCar))))
})

test('uma compra mostra pressão de queda salarial e marca vencida sem contar bônus nem cobrar o save',()=>{
 const c={...base('lenda'),money:850_000,monthlySalary:18_000,fame:48,contractUntilSeason:4}
 const season=c.year+1
 c.commercial={principal:{brandId:'bmv',slot:'principal',startSeason:season,startMonth:1,endSeason:season,terms:{monthly:175_000}},
  secundario:{brandId:'nivora',slot:'secundario',startSeason:season,startMonth:1,endSeason:season+1,terms:{monthly:9_000}}}
 c.finance={...c.finance,movements:[{season,label:'Bônus de assinatura · BMV',amount:700_000}]}
 const old=load(c),q=forecastWealthPurchase(c,'carro-esportivo')
 assert.deepEqual(c,old)
 assert.equal(q.season,season+1)
 assert.equal(q.cashAfter,-40_000)
 assert.deepEqual(q.expiring,['BMV'])
 assert.equal(q.baseline.commercial,108_000)
 assert.equal(q.pressure.commercial,108_000)
 assert.equal(q.baseline.salary,216_000)
 assert.equal(q.pressure.salary,151_200)
 assert.equal(q.upkeep,89_000)
 assert.ok(q.pressure.endCash<q.baseline.endCash)
 assert.equal(q.salaryKnown,true)
 assert.equal(forecastWealthPurchase({...c,contractUntilSeason:3},'carro-esportivo').salaryKnown,false)
 assert.equal(forecastWealthPurchase({...c,completed:true},'carro-esportivo'),undefined)
})

test('caixa apertado permite reduzir gastos e trocar de moradia sem travar uma carreira solvente',()=>{
 const seed={...base('lenda'),money:6_000_000,fame:72}
 const lavish=takeWealthOrder(takeWealthOrder(seed,{action:'comprar',id:'mansao'}),style('vida-publica'))
 const stressed={...lavish,money:100}
 const frugal=takeWealthOrder(stressed,style('economico'))
 assert.equal(frugal.finance.wealth.style,'economico')
 assert.equal(frugal.money,100)
 assert.equal(frugal.phase,seed.phase)
 assert.equal(takeWealthOrder(frugal,style('economico')),frugal)
 const aged={...frugal,year:frugal.year+1,age:frugal.age+1}
 const order={action:'trocar-moradia',id:'apartamento'}
 const quote=quoteWealthOrder(aged,order)
 const down=takeWealthOrder(aged,order)
 assert.equal(down.finance.wealth.home.id,'apartamento')
 assert.equal(down.money,aged.money+quote.amount)
 assert.ok(wealthSummary(down).upkeep<wealthSummary(aged).upkeep)
 assert.ok(financeNetWorth(down.finance,down.money)<financeNetWorth(aged.finance,aged.money))
 assert.ok(down.finance.movements.at(-1).label.includes('Troca para moradia'))
 assert.equal(takeWealthOrder(down,order),down)
 assert.equal(down.year,aged.year)
 assert.ok(validCareer(load(down)))
 assert.equal(takeWealthOrder({...aged,money:3_000_000},order).money,3_000_000)
})
