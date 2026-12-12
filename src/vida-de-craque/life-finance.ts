import {validBudgetReviewBaseline,type BudgetReviewBaseline} from './finance-review-baseline.ts'
import type { Career, Choice, Event } from './engine.ts'
import { clubById,clubByName } from './clubs.ts'
import {commercialBrand} from './commercial-brands.ts'
import {commercialActiveContracts,commercialBrandEligible,type CommercialCareer} from './commercial-sponsorship.ts'
import { LIFE_FINANCE_BALANCE as B } from './life-finance-balance.ts'
import { transferMoney } from './transfer-currency.ts'
import { FINANCE_STORIES,type FinanceStoryAction,type VentureKind } from './finance-stories.ts'
import { INVESTMENT_BALANCE } from './investment-balance.ts'
import { FAMILY_BALANCE } from './family-balance.ts'
import {annualWealthAssetCost,allocateWealthCosts,revalueWealthLife,validWealthLife,validWealthStatement,type WealthLife,type WealthStatement} from './wealth-life-model.ts'
import type {LifeHome} from './life-events.ts'
import {commitInvestment,companyAction,investmentBook,investmentCategory,investmentLegacy,investmentQuote,settleInvestments,
 validInvestmentPortfolio,validInvestmentReceipts,type CompanyAction,type InvestmentCategory,type InvestmentOrder,type InvestmentPortfolio,type InvestmentReceipt} from './investment-portfolio.ts'

export type FinanceCostBreakdown={housing:number;transport:number;staff:number;travel:number;commission:number}
export type FinanceEntry={
 season:number; club:string; country?:string; grossSalary:number; sponsors:number; withheldSalary:number; recoveredSalary:number;
 openingCash?:number; tax:number; costs:number; familyCosts?:number; debtPaid:number; investmentGain:number; choiceChange:number; closingCash:number;
 commercialGross?:number;commercialTax?:number;commercialTaxDebt?:number; wealthReceipt?:WealthStatement;
 recurring?:FinanceCostBreakdown; personalDebtPaid?:number; interest?:number; ventureChange?:number;ventureKind?:VentureKind;riskChange?:number;
 investments?:InvestmentReceipt[]; appearanceBonus?:number; companyDividend?:number; netWorth?:number;
}
export type FinanceMovement={season:number;label:string;amount:number;country?:string;atClosing?:true}
export type LifeFinance={
 budgetReviewBaseline?:BudgetReviewBaseline; movements?:FinanceMovement[]; riskPortfolio?:number; propertyAssets?:number; wealth?:WealthLife;
 personalDebt?:number; venture?:{amount:number;agentTrust:number;season:number;kind?:VentureKind;reviewed?:true}; lastStorySeason?:number; seenStories?:string[];
 investments?:InvestmentPortfolio;
 companyExpansion?:{season:number;credit:number;ended?:true; funding?:'proprio'}; companyManagement?:{season:number;action:CompanyAction}; refinancedSeason?:number;
 version:1; portfolio:number; assets:number; familySupport:number; lastDecisionSeason:number; history:FinanceEntry[];
}
export type FinanceSeasonInput={
 season:number; age:number; club:string; country?:string; cash:number;
 grossSalary:number;sponsors:number; appearanceBonus?:number; withheldSalary?:number; recoveredSalary?:number;choiceChange?:number;
 debt?:number;preset?:'equilibrada'|'farra'|'disciplinada';fame?:number;commission?:number;
 marketSeed?:number; commercialBudget?:number; quick?:boolean;
 family?:{marital:string;children:number;home:LifeHome};
}
const safe=(x:number)=>Math.round(Math.max(0,Math.min(B.maxValue,Number.isFinite(x)?x:0)))
const signed=(x:number)=>Math.round(Math.min(B.maxValue,Math.max(-B.maxValue,Number.isFinite(x)?x:0)))
const between=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x))
const G=INVESTMENT_BALANCE.expansion
const saturateNet=(cash:number,invested:number,assets:number,debt:number)=>signed(cash-debt+invested+assets)
const profile=(f:LifeFinance|undefined):LifeFinance=>f??{version:1,...B.opening,history:[]}
type ListedCountry=keyof typeof B.livingFactors
const countryFactor=(values:Record<ListedCountry,number>,key?:string)=>Object.hasOwn(values,key??'')?values[key as ListedCountry]:1
export function seasonIncomeTax(amount:number,country?:string){
 let due=0,start=0
 for(const band of B.incomeBands){
  due+=Math.max(0,Math.min(amount,band.until)-start)*band.rate
  if(amount<=band.until)break
  start=band.until
 }
 return safe(due*countryFactor(B.taxFactors,country))
}
type FinanceCareer=Pick<Career,'year'|'age'|'club'|'clubId'|'monthlySalary'|'money'|'completed'>&
 Partial<Pick<Career,'agentTrust'|'fame'|'seed'|'history'|'life'|'rapidLuxuryDebt'|'rapidFinanceVersion'>>&{finance?:LifeFinance}
/** Retém só o acréscimo de imposto sobre as luvas; a folha anual cobra separadamente os salários. */
export function financeSigning(c:FinanceCareer,offer:{club:string;country?:string;bonus:number;salary:number},commission:number){
 const annualWages=safe(offer.salary*12)
 const tax=Math.min(offer.bonus,seasonIncomeTax(annualWages+offer.bonus,offer.country)-seasonIncomeTax(annualWages,offer.country))
 const p={...c,finance:financeMovement(c,'Luvas brutas · '+offer.club,offer.bonus,{country:offer.country})}
 p.finance=financeMovement(p,'Imposto retido sobre luvas · '+offer.club,-tax,{country:offer.country})
 p.finance=financeMovement(p,'Comissão sobre luvas · '+offer.club,-commission,{country:offer.country})
 return {finance:p.finance,net:offer.bonus-tax-commission,tax}
}
export const VENTURE_LABELS:Record<VentureKind,string>={amigo:'Negócio de um amigo',empresa:'Empresa indicada pelo representante',
 cripto:'Criptoativo fictício Rota',restaurante:'Restaurante Mesa do Bairro','casa-noturna':'Casa noturna Porta Azul'}
export function ventureExplanation(kind:VentureKind|undefined,change:number){
 if(!kind)return change<0?'As despesas e perdas do negócio superaram o rendimento da temporada.':'O negócio fechou a temporada acima do valor do aporte.'
 const result={
  amigo:['O negócio teve vendas abaixo do previsto e as contas não fecharam.','O negócio melhorou vendas e cobriu seus gastos.'],
  empresa:['A empresa perdeu clientes e os custos consumiram parte do aporte.','A empresa conquistou clientes e a receita superou os custos.'],
  cripto:['A cotação fictícia caiu e o ativo perdeu valor no fechamento.','A cotação fictícia subiu antes do fechamento.'],
  restaurante:['Mesas vazias e aluguel alto apertaram o caixa do restaurante.','O movimento no restaurante superou a previsão de despesas.'],
  'casa-noturna':['O público caiu; aluguel e custos de operação consumiram parte do aporte.','A casa cobriu os custos de operação e obteve lucro.'],
 }[kind]
 return result[change>0?1:0]
}
function annualReturn(seed:number,season:number,table:readonly number[]){
 let h=(seed>>>0)^Math.imul(season+1,0x9e3779b1)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return table[((h^(h>>>16))>>>0)%table.length]
}
/** Estimate for budgeting, not a payment. Separate fixed receipts from bonuses,
 * including contracts ended midseason, and only project eligible months left. */
export function fixedCommercialBudget(c:CommercialCareer&{finance?:LifeFinance},season=c.year+1){
 if(c.completed||!c.commercial)return 0
 const clock=c.commercial.paidThrough
 const paid=clock?.season===season?clock.month:clock&&clock.season>season?12:0
 const booked=(c.finance?.movements??[]).reduce((sum,m)=>sum+
  (m.season===season&&m.label.startsWith('Receita de patrocínio · ')?Math.max(0,m.amount):0),0)
 const rest=commercialActiveContracts(c,season).reduce((sum,a)=>{
  const brand=commercialBrand(a.brandId)
  if(!brand||!commercialBrandEligible(brand,c))return sum
  const start=a.startSeason===season?a.startMonth:1
  return sum+a.terms.monthly*Math.max(0,12-Math.max(start-1,paid))
 },0)
 return safe(booked+rest)
}
/** Fecha uma folha por temporada. Nunca retroage em saves, nunca cobra duas vezes. */
export function settleSeasonFinances(previous:LifeFinance|undefined,input:FinanceSeasonInput){
 const f=profile(previous),latest=f.history.at(-1)
 if(latest&&latest.season>=input.season)return {finance:f,cash:safe(input.cash),debtPaid:0}
 const grossSalary=safe(input.grossSalary),sponsors=safe(input.sponsors)
 const appearanceBonus=Math.min(grossSalary,safe(input.appearanceBonus??0))
 const withheldSalary=Math.min(grossSalary,safe(input.withheldSalary??0)),recoveredSalary=safe(input.recoveredSalary??0)
 const opening=safe(input.cash)
 const taxable=grossSalary-withheldSalary+sponsors+recoveredSalary
 const tax=seasonIncomeTax(taxable,input.country)
 const choiceChange=Math.max(-Math.max(0,opening+taxable-tax),signed(input.choiceChange??0))
 const usable=Math.max(0,opening+taxable+choiceChange-tax)
 const livingRate=input.age<B.lowAge?B.annualLivingRate.academy:input.preset==='farra'?B.annualLivingRate.lavish:
  input.preset==='disciplinada'?B.annualLivingRate.disciplined:B.annualLivingRate.adult
 const location=countryFactor(B.livingFactors,input.country)
 const L=B.lifestyle
 const famous=between((input.fame??0)/10,0,1)
 const luxury=Math.max(0,(famous-L.fameThreshold)/(1-L.fameThreshold))
 const recurringBudget=Math.min(usable,safe(taxable*B.maxIncomeCosts+opening*.03))
 const home=input.family?.home??'familia'
 const housing=home==='propria'||home==='mansao'?FAMILY_BALANCE.housing[home]:B.housing[home]??B.housing.familia
 const thrift=f.wealth?.style==='economico'
 const trackedHome=f.wealth?.home?.value??0
 const desired=taxable*livingRate*(thrift?.82:1)+
  taxable*luxury*(input.preset==='farra'?L.partyFameShare:input.preset==='disciplinada'?L.fameShare/2:L.fameShare)*(thrift?.35:1)+
  B.annualLivingFloor*location*housing+L.fameFloor*luxury*location*(thrift?.35:1)+
  Math.max(0,(f.propertyAssets??0)-trackedHome)*B.annualPropertyMaintenanceWeight
 const commission=Math.min(recurringBudget,safe((grossSalary-withheldSalary+recoveredSalary)*between(input.commission??0,0,L.wageCommission)))
 const living=Math.min(recurringBudget-commission,safe(Math.min(taxable*B.maxLivingShare+opening*.01,desired)))
 const costs=commission+living
 const shares={housing:L.housing*housing,transport:L.transport,staff:L.staff*(1+luxury*L.staffFame),travel:L.travel*(input.preset==='farra'?1.3:1)}
 const share=shares.housing+shares.transport+shares.staff+shares.travel
 const house=Math.floor(living*shares.housing/share),transport=Math.floor(living*shares.transport/share),staff=Math.floor(living*shares.staff/share)
 const recurring:FinanceCostBreakdown={housing:house,transport,staff,travel:living-house-transport-staff,commission}
 const dependants=B.dependants
 const children=between(Math.floor(input.family?.children??0),0,9)
 const partner=input.family?.marital==='casado'?1:0
 const familyCosts=Math.min(recurringBudget-costs,safe(Math.min(
  (children*dependants.childFloor+partner*dependants.partnerFloor)*location+
   taxable*(children*dependants.childShare+partner*dependants.partnerShare),
  taxable*dependants.maxIncomeShare+opening*.02)))
 const wealthCosts=allocateWealthCosts(f.wealth,Math.max(0,usable-costs-familyCosts),{wages:grossSalary-withheldSalary,commercial:input.commercialBudget,
  fame:input.fame??0,location,quick:input.quick})
 const wealthPaid=wealthCosts.car+wealthCosts.home+wealthCosts.lifestyle
 const debtBudget=safe((grossSalary-withheldSalary)*B.debtPaymentShare)
 const debtPaid=Math.min(safe(input.debt??0),Math.max(0,usable-costs-familyCosts-wealthPaid),debtBudget)
 const interest=safe((f.personalDebt??0)*(f.refinancedSeason?G.renegotiatedInterest:L.overdraftInterest))
 const personalDebtPaid=Math.min(safe((f.personalDebt??0)+interest),Math.max(0,usable-costs-familyCosts-wealthPaid-debtPaid),debtBudget-debtPaid)
 const personalDebt=safe((f.personalDebt??0)+interest-personalDebtPaid+wealthCosts.unpaid)
 const variable=between(f.riskPortfolio??0,0,f.portfolio)
 const seed=input.marketSeed??0
 const newRisk=safe(variable*(1+annualReturn(seed^0x719, input.season,B.investment.variable)))
 const venture=f.venture
 const matured=!!venture&&venture.season<=input.season
 const reviewed=!!venture&&(venture.reviewed||venture.agentTrust>=B.investment.trustedAgent)
 const legacyBusiness=venture?.kind==='empresa'||venture?.kind==='amigo'
 const ventureRisk=reviewed&&(!venture?.kind||legacyBusiness)?B.investment.audited:
  venture?.kind?B.investment.ventures[venture.kind]:B.investment.unverified
 const forecast=annualReturn(seed^0x4b2d,input.season,ventureRisk)
 const correction=venture?.kind&&!legacyBusiness&&reviewed&&forecast<0?B.investment.reviewDownside:1
 const ventureChange=matured&&venture?signed(venture.amount*(forecast*correction-B.investment.marketCost)):0
 const portfolio=safe(newRisk+(f.portfolio-variable)*(1+annualReturn(seed,input.season,B.investment.conservative))+
  (matured&&venture?venture.amount+ventureChange:0))
 const expansion=f.companyExpansion
 const cashBeforeDividend=safe(usable-costs-familyCosts-wealthPaid-debtPaid-personalDebtPaid)
 const companyPolicy=f.companyManagement?.season===input.season?f.companyManagement.action:undefined
 const investments=settleInvestments(f.investments,input.season,seed,expansion&&!expansion.ended&&input.season>=expansion.season?(expansion.funding??true):false,
  companyPolicy,Math.max(0,B.maxValue-cashBeforeDividend))
 const closed=investments.receipts.some(r=>r.category==='empresa-propria'&&r.failure)
 const companyExpansion=expansion&&!expansion.ended&&closed?{...expansion,ended:true as const}:expansion
 const investmentGain=signed(portfolio-f.portfolio-(matured&&venture?venture.amount:0)+investments.change)
 const openingProperty=Math.min(f.assets,f.propertyAssets??0)
 const appraised=revalueWealthLife(f.wealth,input.season,seed)
 const trackedCar=f.wealth?.car?.value??0
 const property=safe((openingProperty-trackedHome)*(1-B.annualPropertyMaintenanceWeight)+(appraised.wealth?.home?.value??0))
 const assets=safe(property+(f.assets-openingProperty-trackedCar)*(1-B.annualAssetDepreciation)+(appraised.wealth?.car?.value??0))
 const closingCash=safe(cashBeforeDividend+investments.dividend)
 const finance:LifeFinance={...f,portfolio,riskPortfolio:newRisk||undefined,propertyAssets:property||undefined,assets,
  ...(appraised.wealth?{wealth:appraised.wealth}:{}),
  personalDebt:personalDebt||undefined,venture:matured?undefined:venture,investments:investments.portfolio,companyExpansion,
  refinancedSeason:personalDebt?f.refinancedSeason:undefined}
 const statement:FinanceEntry={season:input.season,club:input.club,country:input.country,openingCash:opening,grossSalary,sponsors,withheldSalary,recoveredSalary,
  tax,costs,familyCosts,debtPaid,investmentGain,choiceChange,closingCash,recurring,personalDebtPaid:personalDebtPaid||undefined,
  ...(f.wealth||wealthPaid?{wealthReceipt:{...wealthCosts,valuation:appraised.deltaHome+appraised.deltaCar}}:{}),
  interest:interest||undefined,ventureChange:matured?ventureChange:undefined,ventureKind:matured?venture?.kind:undefined,
  riskChange:variable?newRisk-variable:undefined,investments:investments.receipts.length?investments.receipts:undefined,
  companyDividend:investments.dividend||undefined,appearanceBonus:appearanceBonus||undefined,
  netWorth:financeNetWorth(finance,closingCash,Math.max(0,(input.debt??0)-debtPaid))}
 return {finance:{...finance,history:[...f.history,statement].slice(-B.historyLimit)},cash:closingCash,debtPaid}
}

/** Valor do patrimônio financeiro; o valor de mercado do passe nunca é patrimônio. */
export function financeNetWorth(f:LifeFinance|undefined,cash:number,externalDebt=0){
 return saturateNet(safe(cash),financeInvestments(f),f?.assets??0,financeDebt(f,externalDebt))
}
export const financeInvestments=(f?:LifeFinance)=>safe((f?.portfolio??0)+(f?.venture?.amount??0)+investmentBook(f?.investments))
export const financeDebt=(f?:LifeFinance,externalDebt=0)=>safe(externalDebt+(f?.personalDebt??0))
export function financeCareerStatus(c:Pick<Career,'finance'|'money'|'rapidLuxuryDebt'>){
 const worth=financeNetWorth(c.finance,c.money,c.rapidLuxuryDebt)
 const financials=c.finance?.history??[]
 const firstNegative=financials.find(e=>e.netWorth!==undefined&&e.netWorth<0)?.season
 const firstBillion=financials.find(e=>(e.netWorth??0)>=G.billionaire)?.season
 const recovered=firstNegative===undefined?undefined:financials.find(e=>e.season>firstNegative&&e.netWorth!==undefined&&e.netWorth>=0)?.season
 return {worth,insolvent:worth<0,billionaire:worth>=G.billionaire,firstNegative,firstBillion,recovered}
}
/** Liquidity is different from worth: a valuable home cannot pay today's expenses. */
export function financeLiquidity(c:Career){
 const upkeep=annualWealthAssetCost(c.finance?.wealth?.car)+annualWealthAssetCost(c.finance?.wealth?.home)
 const team=Object.values(c.personalTeam?.staff??{}).reduce((sum,job)=>sum+job.monthly,0)
 const reserve=Math.max(3_750,Math.round((c.monthlySalary??0)*1.5 + upkeep/4 + team*2))
 return {reserve,low:c.money<reserve||financeCareerStatus(c).insolvent,
  debt:financeDebt(c.finance,c.rapidLuxuryDebt)}
}
export function validLifeFinance(v:unknown):v is LifeFinance{
 if(!v||typeof v!=='object')return false
 const f=v as Partial<LifeFinance>
 if(f.budgetReviewBaseline!==undefined&&!validBudgetReviewBaseline(f.budgetReviewBaseline))return false
 const amount=(n:unknown,min=0):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=B.maxValue
 if(f.movements!==undefined&&(!Array.isArray(f.movements)||f.movements.length>B.movementLimit||!f.movements.every(m=>!!m&&Number.isSafeInteger(m.season)&&m.season>=1&&m.season<=100&&typeof m.label==='string'&&m.label.length<=100&&amount(m.amount,-B.maxValue)&&(m.atClosing===undefined||m.atClosing===true)&&(m.country===undefined||typeof m.country==='string'&&m.country.length<=60))))return false
 if(f.version!==1||!amount(f.portfolio)||!amount(f.assets)||!amount(f.familySupport)||!amount(f.lastDecisionSeason,-1)||
    !Array.isArray(f.history)||f.history.length>B.historyLimit)return false
 if(f.propertyAssets!==undefined&&(!amount(f.propertyAssets)||f.propertyAssets>f.assets))return false
 if(f.wealth!==undefined&&!validWealthLife(f.wealth,f.assets,f.propertyAssets??0))return false
 if(f.riskPortfolio!==undefined&&(!amount(f.riskPortfolio)||f.riskPortfolio>f.portfolio))return false
 if(f.personalDebt!==undefined&&!amount(f.personalDebt))return false
 if(f.investments!==undefined&&!validInvestmentPortfolio(f.investments))return false
 const expansion=f.companyExpansion
 if(expansion!==undefined&&(!expansion||!amount(expansion.season,1)||expansion.season>100||
  (expansion.funding==='proprio'?expansion.credit!==0:expansion.funding!==undefined||!amount(expansion.credit,1)||expansion.credit>G.maximumLoan)||(expansion.ended!==undefined&&expansion.ended!==true)))return false
 const management=f.companyManagement
 if(management!==undefined&&(!management||!amount(management.season,1)||management.season>100||
  !companyAction(management.action)||(f.investments?.['empresa-propria']?.lastOrder??0)<management.season))return false
 if(f.refinancedSeason!==undefined&&(!amount(f.refinancedSeason,1)||f.refinancedSeason>100||!f.personalDebt))return false
 if(f.lastStorySeason!==undefined&&(!amount(f.lastStorySeason)||f.lastStorySeason>100))return false
 if(f.seenStories!==undefined&&(!Array.isArray(f.seenStories)||f.seenStories.length>FINANCE_STORIES.length||
   new Set(f.seenStories).size!==f.seenStories.length||!f.seenStories.every(id=>FINANCE_STORIES.some(s=>id===s.id))))return false
 if(f.venture!==undefined&&(!f.venture||!amount(f.venture.amount)||!amount(f.venture.agentTrust)||f.venture.agentTrust>100||
   !amount(f.venture.season,1)||f.venture.season>100||
   (f.venture.kind!==undefined&&!Object.hasOwn(VENTURE_LABELS,f.venture.kind))||(f.venture.reviewed!==undefined&&f.venture.reviewed!==true)))return false
 let season=0
 return f.history.every(entry=>{
  if(!entry||!Number.isInteger(entry.season)||entry.season<=season||entry.season>100||
   typeof entry.club!=='string'||entry.club.length<1||entry.club.length>90||
   (entry.country!==undefined&&(typeof entry.country!=='string'||entry.country.length>60)))return false
  season=entry.season
  const unsigned=['grossSalary','sponsors','withheldSalary','recoveredSalary','tax','costs','debtPaid','closingCash'] as const
  const r=entry.recurring
  return (entry.commercialGross===undefined||amount(entry.commercialGross))&&
   (entry.commercialTax===undefined||amount(entry.commercialTax))&&
   (entry.commercialTaxDebt===undefined||amount(entry.commercialTaxDebt))&&
   (r===undefined||!!r&&['housing','transport','staff','travel','commission'].every(k=>amount(r[k as keyof typeof r]))&&
   r.housing+r.transport+r.staff+r.travel+r.commission===entry.costs)&&
   (entry.wealthReceipt===undefined||validWealthStatement(entry.wealthReceipt))&&
   (entry.personalDebtPaid===undefined||amount(entry.personalDebtPaid))&&(entry.interest===undefined||amount(entry.interest))&&
   (entry.ventureChange===undefined||amount(entry.ventureChange,-B.maxValue))&&
   (entry.ventureKind===undefined||entry.ventureChange!==undefined&&Object.hasOwn(VENTURE_LABELS,entry.ventureKind))&&
   (entry.riskChange===undefined||amount(entry.riskChange,-B.maxValue))&&
   (entry.investments===undefined||validInvestmentReceipts(entry.investments))&&
   (entry.appearanceBonus===undefined||amount(entry.appearanceBonus,1)&&entry.appearanceBonus<=entry.grossSalary)&&
   (entry.companyDividend===undefined||amount(entry.companyDividend,1)&&entry.investments?.some(row=>row.category==='empresa-propria'&&row.change>0))&&(entry.netWorth===undefined||amount(entry.netWorth,-B.maxValue))&&
   (entry.openingCash===undefined||amount(entry.openingCash))&&(entry.familyCosts===undefined||amount(entry.familyCosts))&&
   amount(entry.investmentGain,-B.maxValue)&&unsigned.every(k=>amount(entry[k]))&&amount(entry.choiceChange,-B.maxValue)&&entry.withheldSalary<=entry.grossSalary
 })
}

export const FINANCE_EVENT='vida-financas-planejamento'
export type FinanceAction='investir'|'investir-risco'|'retirar'|'familia'|'preservar'
type FinanceChoice=Choice&{financeAction:FinanceAction}
export const FINANCE_STORY_PREFIX='vida-financas-historia-'
type StoryChoice=Choice&{financeStory:FinanceStoryAction;agentAudit?:boolean;principal?:number;vehicle?:VentureKind}
const monthlyWage=(c:FinanceCareer)=>Math.max(1500,c.monthlySalary??(clubById(c.clubId??'')??clubByName(c.club))?.salary??2500)

const investmentsEnabled=(c:Career)=>!!c.life&&!c.completed&&!c.pendingFixture&&!c.pendingGoalMoment&&!c.pendingPostMatchPress
const investmentInput=(c:Career,category:InvestmentCategory)=>({portfolio:c.finance?.investments,category,
 cash:c.money,wage:monthlyWage(c),season:c.year+1,age:c.age,completed:!investmentsEnabled(c),
 allowDeposit:!financeCareerStatus(c).insolvent})
export const quoteCareerInvestment=(c:Career,category:InvestmentCategory)=>investmentQuote(investmentInput(c,category))
export function quoteCareerCompany(c:Career){
 const M=INVESTMENT_BALANCE.company,quote=quoteCareerInvestment(c,'empresa-propria')
 const season=c.year+1,holding=c.finance?.investments?.['empresa-propria']
 const management=c.finance?.companyManagement
 const sold=safe(Math.floor(quote.value*M.saleShare)),saleNet=safe(sold*(1-M.saleExpense))
 const reason=!investmentsEnabled(c)?'Feche a decisão em andamento para operar a empresa.':
  c.age<INVESTMENT_BALANCE.minimumAge?'Disponível a partir dos 18 anos.':
  !holding?.value?'Abra uma empresa com um aporte para começar.':
  holding.lastOrder===season?'A empresa já recebeu uma operação nesta temporada.':
  quote.locked?'Espere o primeiro balanço após o último aporte.':undefined
 const canSell=!reason&&sold>=M.minimumSale&&c.money+saleNet<=B.maxValue
 return {reason,canReinvest:!reason&&!financeCareerStatus(c).insolvent,canDistribute:!reason,canSell,sold,saleNet,
  saleCosts:sold-saleNet,salePercent:Math.round(M.saleShare*100),dividendPercent:Math.round(M.dividendShare*100),
  policy:management?.season===season?management.action:undefined}
}
export function quoteCareerExpansion(c:Career,funding:'credito'|'proprio'='credito'){
 const f=profile(c.finance),holding=f.investments?.['empresa-propria'],capital=holding?.value??0,season=c.year+1
 const {insolvent}=financeCareerStatus(c)
 const gains=f.history.filter(row=>row.season>=(holding?.inception??holding?.opened??season)&&
  row.investments?.some(result=>result.category==='empresa-propria'&&result.change>0)).length
 const own=funding==='proprio'
 const ownLimit=safe(Math.min(capital*G.ownCashMultiple,c.money*G.ownCashShare,G.maximumLoan))
 const contribution=own?ownLimit:safe(capital*G.founderCashShare)
 const credit=own?0:Math.min(G.maximumLoan,safe(capital*G.loanMultiple))
 const reason=!investmentsEnabled(c)?'Feche a decisão em andamento para operar a empresa.':
  insolvent?'Patrimônio negativo: resolva as dívidas antes de assumir outro financiamento.':
  f.companyExpansion?'A expansão já foi contratada nesta carreira.':
  c.age<G.minimumAge?'Expansão disponível a partir dos '+G.minimumAge+' anos.':
  capital<G.minimumCompany?'Posição mínima na empresa: '+transferMoney(G.minimumCompany)+'.':
  gains<G.minimumProfitableSeasons?'São necessárias duas temporadas de lucro na operação atual.':
  holding?.lastOrder===season?'A empresa já recebeu uma operação nesta temporada.':
  own&&contribution<capital*G.founderCashShare?'O caixa não cobre o aporte próprio mínimo sem comprometer a reserva.':
  c.money<contribution+monthlyWage(c)*INVESTMENT_BALANCE.reserveSalaryMonths?'O aporte próprio não pode consumir a reserva do atleta.':undefined
 const canRefinance=investmentsEnabled(c)&&financeLiquidity(c).low&&!!f.personalDebt&&!f.refinancedSeason
 return {available:!reason,reason,contribution,credit,active:!!f.companyExpansion&&!f.companyExpansion.ended,
  previouslyExpanded:!!f.companyExpansion,canRefinance,refinanced:!!f.refinancedSeason}
}
/** Carteira direta: uma ordem por produto e temporada. Não avança o calendário. */
export function takeCareerInvestment(c:Career,order:InvestmentOrder):Career{
 if(!investmentsEnabled(c)||!order||!investmentCategory(order.category))return c
 const f=profile(c.finance),season=c.year+1
 if(companyAction(order.action)){
  if(order.category!=='empresa-propria'||order.amount!==0)return c
  const q=quoteCareerCompany(c),holding=f.investments?.['empresa-propria']
  if(!holding||q.reason)return c
  const sale=order.action==='vender-parte-empresa',dividend=order.action==='dividendos-empresa'
  if((sale&&!q.canSell)||(dividend&&!q.canDistribute)||(!sale&&!dividend&&!q.canReinvest))return c
  const amended:LifeFinance={...f,companyManagement:{season,action:order.action},
   investments:{...f.investments,'empresa-propria':{...holding,lastOrder:season,value:holding.value-(sale?q.sold:0)}}}
  const title=sale?'Vender parte da participação':dividend?'Programar dividendos':'Reinvestir para acelerar'
  const outcome=sale?'Venda parcial de '+transferMoney(q.sold)+'; '+transferMoney(q.saleNet)+' líquidos no caixa.':
   dividend?'No balanço, '+q.dividendPercent+'% do lucro da sua participação vai para o caixa. Sem lucro, não há pagamento.':
   'O lucro fica na operação. Mais potencial de crescimento, com risco maior de perda e fechamento nesta temporada.'
  return {...c,money:c.money+(sale?q.saleNet:0),finance:sale?financeMovement({...c,finance:amended},'Venda parcial líquida · Empresa própria',q.saleNet):amended,
   history:[...c.history,{age:c.age,title:'Gestão da empresa própria',choice:title,outcome}].slice(-120)}
 }
 if(order.action==='expandir'||order.action==='expandir-proprio'||order.action==='renegociar'){
  if(order.category!=='empresa-propria'||order.amount!==0)return c
  const own=order.action==='expandir-proprio'
  const q=quoteCareerExpansion(c,own?'proprio':'credito')
  if(order.action==='renegociar'){
   if(!q.canRefinance)return c
   return {...c,finance:{...f,refinancedSeason:season},history:[...c.history,{age:c.age,title:'Reorganização financeira',
    choice:'Renegociar dívida pessoal',outcome:'Juros anuais simulados reduzidos. O principal continua em aberto.'}].slice(-120)}
  }
  if(!q.available)return c
  const holding=f.investments?.['empresa-propria']
  const subtotal=(holding?.value??0)+q.contribution+q.credit, personalDebt=(f.personalDebt??0)+q.credit
  if(!holding||!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(personalDebt))return c
  const profile:LifeFinance={...f,companyExpansion:{season,credit:q.credit,...(own?{funding:'proprio' as const}:{})},personalDebt:personalDebt||undefined,
   investments:{...f.investments,'empresa-propria':{...holding,lastOrder:season,value:subtotal}}}
  const financeA=q.credit?financeMovement({...c,finance:profile},'Crédito destinado à expansão da empresa',q.credit):profile
  return {...c,money:c.money-q.contribution,
   finance:financeMovement({...c,finance:financeA},'Aporte na expansão da empresa',-q.credit-q.contribution),
   history:[...c.history,{age:c.age,title:'Expansão da empresa',choice:own?'Expandir com capital próprio':'Expandir com financiamento',
    outcome:own?'O caixa financiou a expansão. Não há dívida nova, mas o capital continua exposto a perdas.':
     'A empresa entrou em novos mercados. O crédito permanece devido mesmo se os negócios fecharem.'}].slice(-120)}
 }
 const result=commitInvestment(investmentInput(c,order.category),order)
 if(!result)return c
 const cash=c.money+result.movement
 if(!Number.isSafeInteger(cash)||cash<0)return c
 const ended=order.action==='resgatar'&&order.category==='empresa-propria'&&f.companyExpansion&&!f.companyExpansion.ended
 const finance=financeMovement({...c,finance:{...f,investments:result.portfolio,
  companyExpansion:ended?{...f.companyExpansion!,ended:true}:f.companyExpansion}},result.label,result.movement)
 return {...c,finance,money:cash}
}
export const careerInvestmentLegacy=(c:Career)=>investmentLegacy(c.finance?.history.flatMap(e=>
 (e.investments??[]).map(r=>({...r,season:e.season})))??[],
 investmentBook(c.finance?.investments),c.money,financeDebt(c.finance,c.rapidLuxuryDebt),monthlyWage(c))
const available=(c:FinanceCareer)=>{
 const f=profile(c.finance)
 const wage=monthlyWage(c)
 const disposable=financeNetWorth(c.finance,c.money,c.rapidLuxuryDebt)<0?0:
  between(c.money-wage*B.event.reserveWages,0,c.money*B.event.depositCapShare)
 return {f,invest:safe(Math.min(wage*B.event.investWages,disposable)),aid:safe(Math.min(wage*B.event.aidWages,disposable)),
  withdrawal:safe(Math.min(wage*B.event.investWages,f.portfolio))}
}
/** Cenas finitas e sem repetição; a renda define o compromisso real em BRL. */
export function financeStoryFor(c:FinanceCareer):Event|undefined{
 const F=B.stories,f=profile(c.finance),month=monthlyWage(c)
 if(c.completed||c.age<F.minAge||c.year<F.firstSeason||c.year-(f.lastStorySeason??-100)<F.repeatAfter)return
 const funds=safe(Math.min(c.money*F.cashCap,Math.max(0,c.money-month*B.event.reserveWages)))
 const debt=f.personalDebt??0
 const insolvent=financeNetWorth(f,c.money,c.rapidLuxuryDebt)<0
 const used=new Set(c.history?.map(l=>l.title))
 const pool=FINANCE_STORIES.filter(story=>(!insolvent||story.gate==='debtor')&&!used.has(story.title)&&!f.seenStories?.includes(story.id)&&
  (story.gate==='debtor'?debt>0:story.gate==='famous'?(c.fame??0)>=45:story.gate==='venture'?!f.venture:
   story.gate==='family'?(c.life?.metrics.family??50)>30:true))
 const offset=(Math.imul((c.seed??0)+1,65579)^Math.imul(c.year,32719))>>>0
 const selected=[...pool.slice(offset%pool.length),...pool.slice(0,offset%pool.length)].find(x=>funds>=month*.2||x.gate==='debtor')
 if(!selected)return
 const quote=safe(Math.min(funds,month*F.wageMultipliers[selected.quote]))
 const choices:StoryChoice[]=selected.options.flatMap((p,i)=>{
  const desired=safe(quote*(p.cost??0))
  const principal=p.action==='parcelar'?safe(Math.min(month*F.loanMultiplier,quote*2)):0
  if(principal&&debt+principal>month*B.lifestyle.overdraftCapWages)return []
  const amount=p.action==='quitar'?Math.min(debt,desired):desired
  if(p.cost&&!amount)return []
  const audit=p.action==='oportunidade'&&(p.audited===true||i>0||selected.id==='amizade-negocio')
  return [{label:p.label,description:p.detail+(amount?' Caixa: −'+transferMoney(amount)+'.':'')+
    (principal?' Principal financiado: '+transferMoney(principal)+'.':''),effects:p.effects,money:amount?-amount:undefined,
    coachTrust:p.coachTrust,fanImpact:p.fanImpact,fame:p.fame,financeStory:p.action,principal:principal||undefined,agentAudit:audit||undefined,vehicle:selected.vehicle}]
 })
 if(choices.length<2)return
 return {id:FINANCE_STORY_PREFIX+selected.id,title:selected.title,story:selected.story,category:'pessoal',visual:'career',choices}
}
export function financeDecisionFor(c:FinanceCareer):Event|undefined{
 const {f,invest,aid,withdrawal}=available(c)
 const rapid=c.rapidFinanceVersion===1
 if(c.completed||c.age<(rapid?17:B.lowAge)||c.year<(rapid?1:B.event.firstSeason)||
  ((!rapid||f.lastDecisionSeason>=0)&&c.year-f.lastDecisionSeason<B.event.repeatAfter)||!(invest||aid||withdrawal))return
 const p=(n:number)=>transferMoney(n),choices:FinanceChoice[]=[]
 if(invest)choices.push({label:'Investir '+p(invest),description:'O dinheiro sai do caixa e vai para uma aplicação conservadora, que pode render ou ter uma pequena perda.',effects:{mental:2},money:-invest,financeAction:'investir'})
 if(invest&&c.age>=21)choices.push({label:'Aplicar '+p(invest)+' com risco',description:'Uma aplicação mais volátil: pode render mais ou perder uma parcela maior no balanço da temporada.',effects:{mental:1},money:-invest,financeAction:'investir-risco'})
 if(withdrawal)choices.push({label:'Resgatar '+p(withdrawal),description:'Troca rendimento futuro por dinheiro que pode ser usado agora. Não gera uma receita nova.',effects:{mental:1},money:withdrawal,financeAction:'retirar'})
 if(aid)choices.push({label:'Ajudar a família com '+p(aid),description:'O dinheiro sai do caixa agora e entra no histórico de ajuda à família.',effects:{familia:4,mental:1},money:-aid,financeAction:'familia'})
 choices.push({label:'Preservar o caixa',description:'Não altera o saldo, os investimentos ou o total já ajudado.',effects:{disciplina:1},financeAction:'preservar'})
 return {id:FINANCE_EVENT,title:'Planejamento financeiro',story:'Compare seu caixa com as despesas e decida se prefere investir, ajudar sua família ou manter a reserva.',
  category:'pessoal',visual:'career',choices}
}
/** Chame junto da aplicação normal da escolha; choice.money segue o fluxo existente do caixa. */
export function financeAfterChoice(c:FinanceCareer,eventId:string,choice:Choice):LifeFinance|undefined{
 const current=c.finance
 if(eventId.startsWith(FINANCE_STORY_PREFIX)){
  const event=financeStoryFor(c)
  const selected=event?.id===eventId?(event.choices as StoryChoice[]).find(x=>x.label===choice.label&&x.money===choice.money):undefined
  if(!selected)return current
  const f={...profile(current),lastStorySeason:c.year,seenStories:[...(current?.seenStories??[]),eventId.slice(FINANCE_STORY_PREFIX.length)]},amount=-(selected.money??0)
  switch(selected.financeStory){
   case 'familia':f.familySupport=safe(f.familySupport+amount);break
   case 'bem':f.assets=safe(f.assets+amount);break
   case 'risco':f.portfolio=safe(f.portfolio+amount);f.riskPortfolio=safe((f.riskPortfolio??0)+amount);break
   case 'reservar':f.portfolio=safe(f.portfolio+amount);break
   case 'quitar':f.personalDebt=safe((f.personalDebt??0)-amount)||undefined;if(!f.personalDebt)f.refinancedSeason=undefined;break
   case 'parcelar':
    f.personalDebt=safe((f.personalDebt??0)+(selected.principal??0));f.assets=safe(f.assets+amount+(selected.principal??0));break
   case 'oportunidade':
    f.venture={amount:safe(amount*(selected.agentAudit?1-B.investment.auditFee:1)),
     agentTrust:selected.agentAudit?100:safe(between(c.agentTrust??55,0,100)),season:c.year+1,kind:selected.vehicle,reviewed:selected.agentAudit?true:undefined};break
  }
  return f
 }
 if(eventId!==FINANCE_EVENT){
  const cost=-Math.min(0,choice.money??0)
  if(!cost||cost>c.money)return current
  if((eventId==='vida-ligada-vida-carro-luxo'||eventId==='vida-var-dinheiro-carro-esportivo')||
      (eventId==='investimento'&&choice.label==='Comprar carro de luxo'))return financeAcquireAsset(c,cost)
  if(['vida-ligada-vida-casa-da-mae','vida-var-dinheiro-busao-familia','vida-var-dinheiro-loja-kit','vida-var-dinheiro-entrada-moradia',
      'vida-var-dinheiro-bolsa-curso'].includes(eventId)){
   const f=profile(current)
   return {...f,familySupport:safe(f.familySupport+cost)}
  }
  return current
 }
 const action=(choice as Partial<FinanceChoice>).financeAction
 if(!action)return current
 const event=financeDecisionFor(c)
 const selected=(event?.choices as FinanceChoice[]|undefined)?.find(x=>x.financeAction===action&&x.money===choice.money)
 if(!selected)return current
 const f=profile(current),amount=Math.abs(selected.money??0)
 const risk=Math.max(0,f.riskPortfolio??0)
 const portfolio=safe(f.portfolio+(action==='investir'||action==='investir-risco'?amount:action==='retirar'?-amount:0))
 return {...f,lastDecisionSeason:c.year,
  portfolio,riskPortfolio:Math.min(portfolio,safe(risk+(action==='investir-risco'?amount:action==='retirar'&&f.portfolio>0?-amount*risk/f.portfolio:0)))||undefined,
  familySupport:safe(f.familySupport+(action==='familia'?amount:0))}
}
/** Registra um bem comprado sem transformá-lo em dinheiro disponível. */
export function financeAcquireAsset(c:FinanceCareer,price:number,kind:'movel'|'imovel'='movel'){
 const f=profile(c.finance), assets=safe(f.assets+safe(price))
 return {...f,assets,...(kind==='imovel'?{propertyAssets:Math.min(assets,safe((f.propertyAssets??0)+safe(price)))}:{})}
}

/** Ações no painel usam o mesmo preço e a mesma cadência do evento. */
export function takeLifeFinance(c:Career,index:number):Career{
 if(c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress)return c
 const event=financeDecisionFor(c),choice=event?.choices[index]
 if(!choice)return c
 const finance=financeAfterChoice(c,FINANCE_EVENT,choice)
 if(finance===c.finance)return c
 const life=c.life?{...c.life,metrics:{...c.life.metrics,
   family:between(c.life.metrics.family+(choice.effects.familia??0),0,100),
   discipline:between(c.life.metrics.discipline+(choice.effects.disciplina??0),0,100),
   mental:between(c.life.metrics.mental+(choice.effects.mental??0),0,100)},
  ...(choice.effects.familia?{people:{...c.life.people,mother:{
    ...c.life.people.mother,level:Math.min(100,c.life.people.mother.level+3),last:'Recebeu ajuda do atleta nesta temporada.'}}}:{})}:c.life
 return {...c,finance:financeMovement({...c,finance},choice.label,choice.money??0),life,money:c.money+(choice.money??0),history:[...c.history,{age:c.age,title:event!.title,choice:choice.label,outcome:choice.description}].slice(-120)}
}

/** Lista movimentações pontuais separadamente da folha anual. Não altera o caixa. */
export function financeMovement(c:FinanceCareer,label:string,n:number,meta?:{country?:string;season?:number;atClosing?:true;aggregate?:true}):LifeFinance|undefined{
 if(!n)return c.finance
 const f=profile(c.finance),country=meta?.country??(clubById(c.clubId??'')??clubByName(c.club))?.country
 const season=meta?.season??c.year+1
 const prior=meta?.aggregate?f.movements?.find(m=>m.season===season&&m.label===label&&m.country===country):undefined
 const retained=prior?f.movements?.filter(m=>m!==prior):f.movements
 return {...f,movements:[...(retained??[]),{season,label:label.slice(0,100),amount:signed(n+(prior?.amount??0)),country,
  ...(meta?.atClosing&&(!prior||prior.atClosing)?{atClosing:true as const}:{})}].slice(-B.movementLimit)}
}

/** Classificação contábil por motivo preservando o texto exato da decisão. */
export function choiceExpenseLabel(eventId:string,label:string,n:number){
 if(n>=0)return label
 const normalized=eventId.toLocaleLowerCase()
 const category=normalized.startsWith('vida-extracampo-luxo-')?'Agenda de luxo':
  /divorc|separa/.test(normalized)?'Separação e divisão de bens':
  /cirurgia|especialista/i.test(label)&&/medico|lesao/.test(normalized)?'Despesas médicas':
  /casam|vida-casar/.test(normalized)?'Cerimônia de casamento':
  /maternidade|chegada-(filho|jogo|segundo)/.test(normalized)?'Chegada de filho':
  /advog|process|jur[ií]d|defesa-direitos/.test(normalized+' '+label.toLocaleLowerCase())?'Honorários jurídicos':
  /fam[ií]lia|fam-obra/.test(normalized)?'Família':
  /multa|forcar-saida|rescis/.test(normalized)?'Multas e rescisões':
  /festa|balada|noitada/.test(normalized)?'Festas e entretenimento':undefined
 return category?category+' · '+label:label
}
