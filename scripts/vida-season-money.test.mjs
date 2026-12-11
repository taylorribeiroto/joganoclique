import test from 'node:test'
import assert from 'node:assert/strict'
import {commercialActiveContracts,commercialStage,prepareCommercialState,resolveSponsorAction,settleCommercialSeason,sponsorshipPanelView} from '../src/vida-de-craque/commercial-sponsorship.ts'
import {commercialBrand} from '../src/vida-de-craque/commercial-brands.ts'
import {seasonMoney} from '../src/vida-de-craque/season-money.ts'

const report=(season)=>({season,stage:'Profissional',minutes:1700,averageRating:7.05})
function career(extra={}){
 return {seed:1,name:'Alan Souza',club:'Lille',clubId:'lille',level:4,mode:'rapido',year:8,age:24,completed:false,
  marketValue:30_000_000,money:100_000,monthlySalary:48_000,fame:86,nationalCaps:0,trophies:2,injuries:0,
  stats:{talento:81,reputacao:79,fisico:79,mental:79,disciplina:74},
  seasonReports:[report(7),report(8)],
  publicLife:{followers:22500,image:77,heat:10,counts:{scandals:0}},
  ...extra}
}
let offers
function contracted(mode){
 for(let seed=1;seed<101;seed++){
  const c=career({seed,mode})
  const start={...c,commercial:prepareCommercialState(c)}
  const offer=sponsorshipPanelView(start).offers.find(o=>o.terms.monthly>0)
  if(!offer)continue
  const signed=resolveSponsorAction(start,{kind:'sign',offerId:offer.id,slot:offer.slot},5)
  if(signed){
   offers=offer
   return {...start,commercial:signed.state}
  }
 }
 throw Error('Contrato plausível não apareceu')
}

test('visibilidade sustentada no profissional atrai marcas fortes sem tornar o mercado garantido',()=>{
 const strong=career()
 assert.equal(commercialStage(strong),'Estrela internacional')
 assert.equal(commercialStage(career({level:2})), 'Consolidado')
 assert.equal(commercialStage(career({seasonReports:[report(8),report(8)]})), 'Consolidado')
 assert.equal(commercialStage(career({seasonReports:[report(2),report(8)]})), 'Consolidado')
 assert.equal(commercialStage(career({age:19})), 'Consolidado')
 assert.equal(commercialStage(career({publicLife:{followers:22500,image:77,heat:72,counts:{scandals:3}}})), 'Consolidado')
 const sampled=Array.from({length:100},(_,seed)=>{
  const c=career({seed,chronologyVersion:1,professionalContractSeason:3,commercial:{version:1,relationships:{},history:[],totalEarned:0,lastOfferSeason:8}})
  return sponsorshipPanelView(c).offers
 })
 assert.ok(sampled.some(rows=>rows.length===0))
 assert.ok(sampled.flat().some(o=>commercialBrand(o.brandId)?.prestige==='Elite'&&o.terms.annual>=1_000_000))
})

test('três formatos curtos e Profissional mostram parcelas contratadas, não a simulação repetida nem o valor anual inteiro',()=>{
 for(const mode of ['rapido','carreira','lenda','profissional']){
  const c=contracted(mode)
  const snapshot=JSON.stringify(c)
  const before=seasonMoney(c)
  assert.equal(before.monthlyCommercial,offers.terms.monthly)
  assert.equal(before.remainingCommercial,offers.terms.monthly*7)
  assert.equal(before.grossMonthly,c.monthlySalary+offers.terms.monthly)
  assert.deepEqual(seasonMoney(c),before)
  assert.ok(before.estimatedTax>0)
  assert.equal(JSON.stringify(c),snapshot)
  const atEight=settleCommercialSeason(c,9,undefined,8)
  const progressed={...c,commercial:atEight.state}
  assert.equal(seasonMoney(progressed).remainingCommercial,offers.terms.monthly*4)
  assert.equal(seasonMoney(progressed).monthlyCommercial,offers.terms.monthly)
  assert.equal(seasonMoney({...progressed,completed:true,year:9}).monthlyCommercial,0)
  assert.equal(commercialActiveContracts(progressed).length,1)
 }
})

test('extrato separa bônus, receita paga, multa, dívidas e gasto fixo de patrimônio e passe',()=>{
 const c=career({money:12000,rapidLuxuryDebt:100,
  finance:{version:1,portfolio:4200,assets:2600,personalDebt:500,familySupport:0,lastDecisionSeason:8,
   history:[{season:8,club:'Lille',grossSalary:430000,withheldSalary:4000,recoveredSalary:5000,sponsors:6000,commercialGross:50000,commercialTax:500,commercialTaxDebt:250,tax:30000,costs:140000,familyCosts:8000,closingCash:10000,netWorth:11000}],
   movements:[{season:9,label:'Bônus de assinatura · Marca',amount:1800},{season:9,label:'Bônus de campanha · Marca',amount:600},
    {season:9,label:'Receita de patrocínio · Marca',amount:2000},{season:9,label:'Multa de patrocínio · Marca',amount:-400},
    {season:9,label:'Venda de automóvel',amount:14000},{season:8,label:'Receita de patrocínio · Marca',amount:7000}]}})
 const x=seasonMoney(c)
 assert.equal(x.cash,12000)
 assert.equal(x.worth,18200)
 assert.equal(x.debt,600)
 assert.deepEqual(x.fromLedger,{fixed:2000,bonuses:2400,fees:400})
 assert.equal(x.previousCost,148000/12)
 assert.equal(x.historical.commercial,56000)
 assert.equal(x.historical.income,487000)
 assert.equal(x.historical.taxes,30250)
 assert.ok(x.cashDelta>0)
 assert.deepEqual(x.fromLedger,seasonMoney({...c,marketValue:250_000_000}).fromLedger)
 assert.equal(x.worth,seasonMoney({...c,marketValue:250_000_000}).worth)
})
