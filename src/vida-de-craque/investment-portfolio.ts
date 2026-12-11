import {INVESTMENT_BALANCE as B} from './investment-balance.ts'
import {transferMoney} from './transfer-currency.ts'

export type InvestmentCategory=keyof typeof B.options
export type InvestmentPosition={value:number;opened:number;lastOrder:number;inception?:number}
export type InvestmentPortfolio=Partial<Record<InvestmentCategory,InvestmentPosition>>
export type InvestmentReceipt={category:InvestmentCategory;before:number;after:number;change:number;failure?:true}
export const COMPANY_ACTIONS=['reinvestir-empresa','dividendos-empresa','vender-parte-empresa'] as const
export type CompanyAction=typeof COMPANY_ACTIONS[number]
export const companyAction=(v:unknown):v is CompanyAction=>COMPANY_ACTIONS.some(x=>x===v)
export type InvestmentOrder={category:InvestmentCategory;action:'investir'|'resgatar'|'expandir'|'expandir-proprio'|'renegociar'|CompanyAction;amount:number}
export const INVESTMENT_CATEGORIES=Object.keys(B.options) as InvestmentCategory[]
export const investmentProduct=(category:InvestmentCategory)=>B.options[category]
export const investmentCategory=(v:unknown):v is InvestmentCategory=>typeof v==='string'&&Object.hasOwn(B.options,v)
const whole=(value:unknown,min=0):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=min
const cap=(n:number)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)))
const business=(category:InvestmentCategory)=>category!=='renda-fixa'&&category!=='imoveis'&&category!=='cripto'

// Separate salts for company failure and changes in valuation. Outcomes repeat after loading a save.
function sample(seed:number,season:number,category:InvestmentCategory,salt:string){
 const key=[seed,season,category,salt].join('|')
 let h=2166136261
 for(const char of key)h=Math.imul(h^char.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
export function settleInvestments(current:InvestmentPortfolio|undefined,season:number,seed:number,expandedCompany:boolean|'proprio'=false,
 companyPolicy?:CompanyAction,dividendHeadroom=Number.MAX_SAFE_INTEGER){
 if(!current)return {portfolio:undefined,receipts:[] as InvestmentReceipt[],change:0,dividend:0}
 const portfolio={...current},receipts:InvestmentReceipt[]=[]
 let dividend=0
 for(const category of INVESTMENT_CATEGORIES){
  const holding=current[category]
  if(!holding||holding.value<=0)continue
  const product=B.options[category]
  const expanded=expandedCompany&&category==='empresa-propria'
  const results=expanded?B.expansion:product
  const ownFunds=expanded&&expandedCompany==='proprio'
  const company=category==='empresa-propria',rapid=company&&companyPolicy==='reinvestir-empresa'
  const M=B.company
  const failureRate=(ownFunds?B.expansion.ownBankruptcy:results.bankruptcy)+
   (rapid?(expanded?M.rapidBankruptcyExtra:M.localRapidBankruptcyExtra):0)
  const failure=sample(seed,season,category,expanded?'encerrar-expansao':'encerrar')<failureRate
  const rate=results.returns[Math.floor(sample(seed,season,category,expanded?'mercados-novos':'balanco')*results.returns.length)]
  // Expansão passiva é lenta; para acelerar naquela temporada é preciso reinvestir e assumir a perda potencial.
  // Empresas grandes têm menos espaço para multiplicar e a expansão própria mantém menor alcance que a financiada.
  const growth=expanded?
   rate>0?rate*(rapid?M.rapidGrowth:M.steadyGrowth)/(1+holding.value/B.expansion.billionaire)*(ownFunds?B.expansion.ownGrowthScale:1):
    rate*(rapid?M.rapidLoss:M.steadyLoss):
   rapid?rate*(rate>0?M.localRapidGrowth:M.localRapidLoss):rate
  const gross=failure?0:cap(Math.round(holding.value*(1+growth)))
  const payout=company&&companyPolicy==='dividendos-empresa'?Math.min(cap(dividendHeadroom),cap((gross-holding.value)*M.dividendShare)):0
  const after=gross-payout
  dividend+=payout
  portfolio[category]={...holding,value:after}
  receipts.push({category,before:holding.value,after,change:after-holding.value,...(failure?{failure:true as const}:{})})
 }
 return {portfolio,receipts,dividend,change:Math.min(Number.MAX_SAFE_INTEGER,Math.max(-Number.MAX_SAFE_INTEGER,receipts.reduce((total,row)=>total+row.change,0)))}
}
export const investmentBook=(p?:InvestmentPortfolio)=>INVESTMENT_CATEGORIES.reduce((total,category)=>cap(total+(p?.[category]?.value??0)),0)

type QuoteInput={portfolio?:InvestmentPortfolio;category:InvestmentCategory;cash:number;wage:number;season:number;age:number;completed:boolean;allowDeposit?:boolean}
export function investmentQuote({portfolio,category,cash,wage,season,age,completed,allowDeposit=true}:QuoteInput){
 const product=B.options[category],holding=portfolio?.[category],value=holding?.value??0
 const eligible=!completed&&age>=B.minimumAge&&holding?.lastOrder!==season
 const room=cap(Math.min(wage*product.wageCap,cash*B.maxCashShare,cash-wage*B.reserveSalaryMonths))
 const locked=!!holding&&value>0&&season-holding.opened<product.lock
 return {minimum:product.minimum,max:eligible&&allowDeposit&&room>=product.minimum?room:0,eligible,locked,value,
  canRedeem:eligible&&value>0&&!locked,net:cap(Math.round(value*(1-product.exitFee)))}
}
export function commitInvestment(input:QuoteInput,order:InvestmentOrder){
 if(order.category!==input.category)return
 const {category}=order, q=investmentQuote(input), p=input.portfolio??{}
 const before=p[category]
 if(!q.eligible)return
 if(order.action==='investir'&&whole(order.amount,q.minimum)&&order.amount<=q.max){
  if(!whole(q.value+order.amount))return
  return {portfolio:{...p,[category]:{value:q.value+order.amount,opened:input.season,lastOrder:input.season,
    ...(category==='empresa-propria'?{inception:q.value>0?before?.inception??before?.opened??input.season:input.season}:{})}},
   movement:-order.amount,label:'Aporte · '+B.options[category].title}
 }
 if(order.action==='resgatar'&&order.amount===0&&before&&q.canRedeem){
  return {portfolio:{...p,[category]:{...before,value:0,lastOrder:input.season}},
   movement:q.net,label:'Resgate líquido · '+B.options[category].title}
 }
}
export function validInvestmentPortfolio(raw:unknown):raw is InvestmentPortfolio{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return false
 return Object.entries(raw).every(([key,v])=>investmentCategory(key)&&!!v&&typeof v==='object'&&whole(v.value)&&
  whole(v.opened,1)&&v.opened<=100&&whole(v.lastOrder,v.opened)&&v.lastOrder<=100&&
  (v.inception===undefined||key==='empresa-propria'&&whole(v.inception,1)&&v.inception<=v.opened))
}
export function validInvestmentReceipts(raw:unknown):raw is InvestmentReceipt[]{
 if(!Array.isArray(raw)||raw.length>INVESTMENT_CATEGORIES.length)return false
 const keys=new Set<InvestmentCategory>()
 return raw.every((entry:unknown)=>{
  if(!entry||typeof entry!=='object')return false
  const row=entry as Partial<InvestmentReceipt>
  const category=row.category
  if(!investmentCategory(category)||keys.has(category)||!whole(row.before,1)||!whole(row.after)||
     row.change!==row.after-row.before||(row.failure!==undefined&&(row.failure!==true||row.after!==0||!B.options[category].bankruptcy)))return false
  keys.add(category);return true
 })
}

export function investmentResultCopy(row:InvestmentReceipt){
 const p=B.options[row.category]
 const explain=row.failure?p.failure:row.change<0?p.loss:p.gain
 return row.change===0?p.title+' terminou a temporada sem alteração.':explain+' · '+(row.change<0?'perda de ':'ganho de ')+transferMoney(Math.abs(row.change))+'.'
}
export function investmentLegacy(rows:readonly (InvestmentReceipt&{season:number})[],capital:number,cash:number,debt:number,wage:number){
 const net=rows.reduce((total,r)=>total+r.change,0)
 const busGain=rows.reduce((total,r)=>total+(business(r.category)?r.change:0),0)
 const positive=new Set(rows.filter(r=>r.change>0).map(r=>r.season)).size
 const businessPositive=new Set(rows.filter(r=>business(r.category)&&r.change>0).map(r=>r.season)).size
 const bankruptcies=rows.filter(r=>r.failure).length
 const monthly=Math.max(wage,B.legacy.minimumMonthsCapitalFloor)
 const buffer=cash-debt>=monthly*B.legacy.minimumMonthsLiquidBuffer
 return {capital,net,bankruptcies,educator:buffer&&net>0&&positive>=B.legacy.minimumPositiveSeasons&&capital>=monthly*B.legacy.minimumMonthsCapital,
  entrepreneur:buffer&&busGain>0&&businessPositive>=B.legacy.minimumBusinessSeasons}
}
