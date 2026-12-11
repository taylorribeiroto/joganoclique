import {teamMonthlyCost} from './personal-team.ts'
import {wealthSummary} from './life-wealth.ts'
import {clubById,clubByName} from './clubs.ts'
import {commercialBrandEligible,commercialActiveContracts} from './commercial-sponsorship.ts'
import {commercialBrand} from './commercial-brands.ts'
import type {Career} from './engine.ts'
import {financeDebt,financeInvestments,financeNetWorth,seasonIncomeTax,type FinanceMovement} from './life-finance.ts'

type CommercialReceipts={fixed:number;bonuses:number;fees:number}
function seasonCommercialReceipts(movements:FinanceMovement[]|undefined,season:number):CommercialReceipts{
 const result={fixed:0,bonuses:0,fees:0}
 for(const m of movements??[]){
  if(m.season!==season)continue
  if(m.amount>0&&m.label.startsWith('Receita de patrocínio · '))result.fixed+=m.amount
  else if(m.amount>0&&/^(Bônus de assinatura|Bônus comercial por desempenho|Bônus de campanha) · /.test(m.label))result.bonuses+=m.amount
  else if(m.amount<0&&m.label.startsWith('Multa de patrocínio · '))result.fees-=m.amount
 }
 return result
}

/** Preview only: no window creation, payment or other save mutation. Fixed and variable advertising money are never combined in the projection. */
export function seasonMoney(c:Career){
 const finance=c.finance
 const country=(clubById(c.clubId??'')??clubByName(c.club))?.country
 const season=c.completed?c.year:c.year+1
 const agreements=c.completed?[]:commercialActiveContracts(c,season).filter(a=>{
  const mark=commercialBrand(a.brandId)
  return !!mark&&commercialBrandEligible(mark,c)
 })
 const months=c.commercial?.paidThrough?.season===season?c.commercial.paidThrough.month:0
 const contracts=agreements.map(a=>{
  const start=a.startSeason===season?a.startMonth:1
  const remaining=Math.max(0,12-Math.max(start-1,months))
  return {id:a.id,brand:commercialBrand(a.brandId)!.name,monthly:a.terms.monthly,remaining,unpaid:a.terms.monthly*remaining}
 })
 const salary=c.completed?undefined:c.monthlySalary
 const monthlyCommercial=contracts.reduce((sum,contract)=>sum+contract.monthly,0)
 const grossMonthly=salary===undefined?undefined:salary+monthlyCommercial
 const remainingCommercial=contracts.reduce((sum,contract)=>sum+contract.unpaid,0)
 const latest=finance?.history.at(-1)
 const estimatedTax=grossMonthly===undefined?undefined:seasonIncomeTax(grossMonthly*12,country)/12
 const previousCost=latest?(latest.costs+(latest.familyCosts??0))/12:undefined
 const currentTeam=teamMonthlyCost(c)
 const currentWealthEstimate=wealthSummary(c).commitments/12
 const latestWealthPaid=latest?.wealthReceipt?(latest.wealthReceipt.car+latest.wealthReceipt.home+latest.wealthReceipt.lifestyle):0
 const latestTeamPaid=latest?(finance?.movements??[]).filter(m=>m.season===latest.season&&m.amount<0&&
  (m.label.startsWith('Folha da equipe · ')||m.label.startsWith('Primeira mensalidade · ')||m.label.startsWith('Acerto de equipe · '))).reduce((total,m)=>total-m.amount,0):0
 const cashDelta=grossMonthly!==undefined&&estimatedTax!==undefined&&previousCost!==undefined?grossMonthly-estimatedTax-previousCost-currentTeam-currentWealthEstimate:undefined
 const fromLedger=seasonCommercialReceipts(finance?.movements,season)
 const closeCommercial=latest?(latest.commercialGross??0)+latest.sponsors:0
 const closeIncome=latest?latest.grossSalary-latest.withheldSalary+latest.recoveredSalary+closeCommercial:undefined
 const closeTaxes=latest?latest.tax+(latest.commercialTax??0)-(latest.commercialTaxDebt??0):undefined
 const historical=latest&&closeIncome!==undefined&&closeTaxes!==undefined?{
  season:latest.season,club:latest.club,income:closeIncome,commercial:closeCommercial,taxes:closeTaxes,
  costs:latest.costs+(latest.familyCosts??0)+latestWealthPaid+latestTeamPaid,endCash:latest.closingCash,openingCash:latest.openingCash,worth:latest.netWorth,
  result:latest.openingCash===undefined?undefined:latest.closingCash-latest.openingCash,
 }:undefined
 return {season,salary,cash:c.money,worth:financeNetWorth(finance,c.money,c.rapidLuxuryDebt),
  invested:financeInvestments(finance),assets:finance?.assets??0,debt:financeDebt(finance,c.rapidLuxuryDebt),
  contracts,monthlyCommercial,remainingCommercial,grossMonthly,fromLedger,estimatedTax,previousCost,currentTeam,currentWealthEstimate,cashDelta,historical}
}
