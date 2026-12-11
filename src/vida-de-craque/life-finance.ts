import type { Career, Choice, Event } from './engine.ts'
import { clubById,clubByName } from './clubs.ts'
import { LIFE_FINANCE_BALANCE as B } from './life-finance-balance.ts'
import { transferMoney } from './transfer-currency.ts'

export type FinanceEntry={
 season:number; club:string; country?:string; grossSalary:number; sponsors:number; withheldSalary:number; recoveredSalary:number;
 openingCash?:number; tax:number; costs:number; familyCosts?:number; debtPaid:number; investmentGain:number; choiceChange:number; closingCash:number;
}
export type FinanceMovement={season:number;label:string;amount:number;country?:string}
export type LifeFinance={
 movements?:FinanceMovement[]; riskPortfolio?:number; propertyAssets?:number;
 version:1; portfolio:number; assets:number; familySupport:number; lastDecisionSeason:number; history:FinanceEntry[];
}
export type FinanceSeasonInput={
 season:number; age:number; club:string; country?:string; cash:number;
 grossSalary:number;sponsors:number; withheldSalary?:number; recoveredSalary?:number;choiceChange?:number;
 debt?:number;preset?:'equilibrada'|'farra'|'disciplinada';
 marketSeed?:number;
 family?:{marital:'solteiro'|'namorando'|'casado'|'separado';children:number;home:'familia'|'sozinho'|'parceiro'};
}
const safe=(x:number)=>Math.round(Math.max(0,Math.min(B.maxValue,Number.isFinite(x)?x:0)))
const signed=(x:number)=>Math.round(Math.min(B.maxValue,Math.max(-B.maxValue,Number.isFinite(x)?x:0)))
const between=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x))
const profile=(f:LifeFinance|undefined):LifeFinance=>f??{version:1,...B.opening,history:[]}
type ListedCountry=keyof typeof B.livingFactors
const countryFactor=(values:Record<ListedCountry,number>,key?:string)=>Object.hasOwn(values,key??'')?values[key as ListedCountry]:1
function taxFor(amount:number,country?:string){
 let due=0,start=0
 for(const band of B.incomeBands){
  due+=Math.max(0,Math.min(amount,band.until)-start)*band.rate
  if(amount<=band.until)break
  start=band.until
 }
 return safe(due*countryFactor(B.taxFactors,country))
}
function annualReturn(seed:number,season:number,table:readonly number[]){
 let h=(seed>>>0)^Math.imul(season+1,0x9e3779b1)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return table[((h^(h>>>16))>>>0)%table.length]
}
/** Fecha uma folha por temporada. Nunca retroage em saves, nunca cobra duas vezes. */
export function settleSeasonFinances(previous:LifeFinance|undefined,input:FinanceSeasonInput){
 const f=profile(previous),latest=f.history.at(-1)
 if(latest&&latest.season>=input.season)return {finance:f,cash:safe(input.cash),debtPaid:0}
 const grossSalary=safe(input.grossSalary),sponsors=safe(input.sponsors)
 const withheldSalary=Math.min(grossSalary,safe(input.withheldSalary??0)),recoveredSalary=safe(input.recoveredSalary??0)
 const opening=safe(input.cash)
 const taxable=grossSalary-withheldSalary+sponsors+recoveredSalary
 const tax=taxFor(taxable,input.country)
 const choiceChange=Math.max(-Math.max(0,opening+taxable-tax),signed(input.choiceChange??0))
 const usable=Math.max(0,opening+taxable+choiceChange-tax)
 const livingRate=input.age<B.lowAge?B.annualLivingRate.academy:input.preset==='farra'?B.annualLivingRate.lavish:B.annualLivingRate.adult
 const location=countryFactor(B.livingFactors,input.country)
 const recurringBudget=Math.min(usable,safe(taxable*B.maxIncomeCosts+opening*.03))
 const housing=B.housing[input.family?.home??'familia']
 const costs=Math.min(recurringBudget,safe(Math.min(taxable*B.maxLivingShare+opening*.01,taxable*livingRate+B.annualLivingFloor*location*housing)))
 const dependants=B.dependants
 const children=between(Math.floor(input.family?.children??0),0,9)
 const partner=input.family?.marital==='casado'?1:0
 const familyCosts=Math.min(recurringBudget-costs,safe(Math.min(
  (children*dependants.childFloor+partner*dependants.partnerFloor)*location+
   taxable*(children*dependants.childShare+partner*dependants.partnerShare),
  taxable*dependants.maxIncomeShare+opening*.02)))
 const debtPaid=Math.min(safe(input.debt??0),Math.max(0,usable-costs-familyCosts),safe((grossSalary-withheldSalary)*B.debtPaymentShare))
 const variable=between(f.riskPortfolio??0,0,f.portfolio)
 const seed=input.marketSeed??0
 const newRisk=safe(variable*(1+annualReturn(seed^0x719, input.season,B.investment.variable)))
 const portfolio=safe(newRisk+(f.portfolio-variable)*(1+annualReturn(seed,input.season,B.investment.conservative)))
 const investmentGain=portfolio-f.portfolio
 const openingProperty=Math.min(f.assets,f.propertyAssets??0)
 const property=safe(openingProperty*(1-B.annualPropertyMaintenanceWeight))
 const assets=safe(property+(f.assets-openingProperty)*(1-B.annualAssetDepreciation))
 const closingCash=safe(usable-costs-familyCosts-debtPaid)
 const statement:FinanceEntry={season:input.season,club:input.club,country:input.country,openingCash:opening,grossSalary,sponsors,withheldSalary,recoveredSalary,
  tax,costs,familyCosts,debtPaid,investmentGain,choiceChange,closingCash}
 return {finance:{...f,portfolio,riskPortfolio:newRisk||undefined,propertyAssets:property||undefined,assets,
  history:[...f.history,statement].slice(-B.historyLimit)},cash:closingCash,debtPaid}
}

/** Valor do patrimônio financeiro; o valor de mercado do passe nunca é patrimônio. */
export function financeNetWorth(f:LifeFinance|undefined,cash:number,externalDebt=0){
 return safe(cash)+(f?.portfolio??0)+(f?.assets??0)-safe(externalDebt)
}
export function validLifeFinance(v:unknown):v is LifeFinance{
 if(!v||typeof v!=='object')return false
 const f=v as Partial<LifeFinance>
 const amount=(n:unknown,min=0):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=B.maxValue
 if(f.movements!==undefined&&(!Array.isArray(f.movements)||f.movements.length>36||!f.movements.every(m=>!!m&&Number.isSafeInteger(m.season)&&m.season>=1&&m.season<=100&&typeof m.label==='string'&&m.label.length<=100&&amount(m.amount,-B.maxValue)&&(m.country===undefined||typeof m.country==='string'&&m.country.length<=60))))return false
 if(f.version!==1||!amount(f.portfolio)||!amount(f.assets)||!amount(f.familySupport)||!amount(f.lastDecisionSeason,-1)||
    !Array.isArray(f.history)||f.history.length>B.historyLimit)return false
 if(f.propertyAssets!==undefined&&(!amount(f.propertyAssets)||f.propertyAssets>f.assets))return false
 if(f.riskPortfolio!==undefined&&(!amount(f.riskPortfolio)||f.riskPortfolio>f.portfolio))return false
 let season=0
 return f.history.every(entry=>{
  if(!entry||!Number.isInteger(entry.season)||entry.season<=season||entry.season>100||
   typeof entry.club!=='string'||entry.club.length<1||entry.club.length>90||
   (entry.country!==undefined&&(typeof entry.country!=='string'||entry.country.length>60)))return false
  season=entry.season
  const unsigned=['grossSalary','sponsors','withheldSalary','recoveredSalary','tax','costs','debtPaid','closingCash'] as const
  return (entry.openingCash===undefined||amount(entry.openingCash))&&(entry.familyCosts===undefined||amount(entry.familyCosts))&&
   amount(entry.investmentGain,-B.maxValue)&&unsigned.every(k=>amount(entry[k]))&&amount(entry.choiceChange,-B.maxValue)&&entry.withheldSalary<=entry.grossSalary
 })
}

type FinanceCareer=Pick<Career,'year'|'age'|'club'|'clubId'|'monthlySalary'|'money'|'completed'>&{finance?:LifeFinance}
export const FINANCE_EVENT='vida-financas-planejamento'
export type FinanceAction='investir'|'investir-risco'|'retirar'|'familia'|'preservar'
type FinanceChoice=Choice&{financeAction:FinanceAction}
const available=(c:FinanceCareer)=>{
 const current=clubById(c.clubId??'')??clubByName(c.club)
 const f=profile(c.finance)
 const wage=Math.max(1500,c.monthlySalary??current?.salary??2500)
 const disposable=between(c.money-wage*B.event.reserveWages,0,c.money*B.event.depositCapShare)
 return {f,invest:safe(Math.min(wage*B.event.investWages,disposable)),aid:safe(Math.min(wage*B.event.aidWages,disposable)),
  withdrawal:safe(Math.min(wage*B.event.investWages,f.portfolio))}
}
export function financeDecisionFor(c:FinanceCareer):Event|undefined{
 const {f,invest,aid,withdrawal}=available(c)
 if(c.completed||c.age<B.lowAge||c.year<B.event.firstSeason||c.year-f.lastDecisionSeason<B.event.repeatAfter||!(invest||aid||withdrawal))return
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
 const life=c.life&&choice.effects.familia?{...c.life,metrics:{...c.life.metrics,
   family:Math.min(100,c.life.metrics.family+choice.effects.familia)},people:{...c.life.people,mother:{
    ...c.life.people.mother,level:Math.min(100,c.life.people.mother.level+3),last:'Recebeu ajuda do atleta nesta temporada.'}}}:c.life
 return {...c,finance:financeMovement({...c,finance},choice.label,choice.money??0),life,money:c.money+(choice.money??0),history:[...c.history,{age:c.age,title:event!.title,choice:choice.label,outcome:choice.description}].slice(-120)}
}

/** Lista movimentações pontuais separadamente da folha anual. Não altera o caixa. */
export function financeMovement(c:FinanceCareer,label:string,n:number):LifeFinance|undefined{
 if(!n)return c.finance
 const f=profile(c.finance),country=(clubById(c.clubId??'')??clubByName(c.club))?.country
 return {...f,movements:[...(f.movements??[]),{season:c.year+1,label:label.slice(0,100),amount:signed(n),country}].slice(-36)}
}
