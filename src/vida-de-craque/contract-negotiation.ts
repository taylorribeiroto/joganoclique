import { CAREER_BALANCE } from './career-balance.ts'
import type { Career, Offer } from './engine.ts'
import { renownedAgentById } from './renowned-agents.ts'

export const CONTRACT_BALANCE=CAREER_BALANCE.contracts


export const CONTRACT_PRIORITIES={
 salario:{label:'Priorizar salário',detail:'Aumenta o mensal em troca de luvas menores ou um vínculo mais protegido.'},
 luvas:{label:'Priorizar luvas',detail:'Aumenta o pagamento na assinatura em troca de multa maior.'},
 prazo:{label:'Pedir contrato mais curto',detail:'Reduz uma temporada em troca de luvas menores ou multa maior.'},
 multa:{label:'Pedir multa menor',detail:'Facilita uma saída futura em troca de luvas menores ou mais tempo de contrato.'},
} as const
export type ContractPriority=keyof typeof CONTRACT_PRIORITIES
export type NegotiationRequest=ContractPriority|'opcao-compra'
export const validContractPriority=(value:unknown):value is ContractPriority=>
 typeof value==='string'&&Object.hasOwn(CONTRACT_PRIORITIES,value)
export const validReleaseClause=(value:unknown):value is number=>
 typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=CONTRACT_BALANCE.releaseMax
export const isLoanOffer=(offer:Pick<Offer,'id'|'kind'>)=>offer.kind==='loan'||offer.id.startsWith('loan:')
const cap=(n:number,max:number)=>Math.min(Math.max(0,n),max)
const round=(n:number)=>Math.round(n/CONTRACT_BALANCE.round)*CONTRACT_BALANCE.round
const strictUp=(current:number,amount:number,max:number)=>cap(Math.max(current+CONTRACT_BALANCE.minBump,round(amount)),max)
const down=(current:number,amount:number)=>Math.max(0,Math.min(current-1,round(amount)))
const B=CONTRACT_BALANCE

export type LoanBuyOption={fee:number;salary:number;seasons:number}
export function validLoanBuyOption(value:unknown):value is LoanBuyOption{
 if(!value||typeof value!=='object')return false
 const o=value as Partial<LoanBuyOption>
 return validReleaseClause(o.fee)&&typeof o.salary==='number'&&Number.isInteger(o.salary)&&o.salary>0&&o.salary<=B.salaryMax&&
  o.seasons===B.loanPurchaseTerm
}

export function contractReleaseClause(offer:Offer):number{
 if(validReleaseClause(offer.releaseClause))return offer.releaseClause
 return cap(Math.max(B.round,round(Math.max(offer.salary*B.releaseSalaryMonths,(offer.fee??0)*B.releaseFeeRatio))),B.releaseMax)
}

export function clubFeeUnderClause(quoted:number,career:Pick<Career,'releaseClause'|'contractUntilSeason'>,season:number){
 return validReleaseClause(career.releaseClause)&&(career.contractUntilSeason??0)>season?
  Math.min(quoted,career.releaseClause):quoted
}

function representativeLeverage(c:Career){
 const profile=renownedAgentById(c.renownedAgentId)
 const agency=profile?(profile.focus==='terms'?B.maxProfileBoost:profile.multiplier):
  c.agent==='familia'||c.agent==='pai'||c.agent==='mae'?B.familyLeverage:B.independentLeverage
 const trust=(c.agentTrust??55)/100
 return agency*(.82+trust*.28)
}

/** Stateless counters: reopening an offer does not repeat/compound its benefits. */
export function negotiatedContract(c:Career,offer:Offer,request:NegotiationRequest):Offer|undefined{
 if(c.completed||(offer.isStay&&(c.pendingMarket?.storyContract||c.pendingMarket?.loanBuyout&&(c.contractUntilSeason??0)>c.pendingMarket.season))||offer.purchaseOption===true)return
 if(isLoanOffer(offer)){
  if(request!=='opcao-compra'||c.age>=39||offer.salary<=0)return
  const estimated=c.marketValue??(c.monthlySalary??offer.salary)*B.loanPurchaseWageMonths
  return {...offer,loanBuyOption:{
   fee:cap(Math.max(B.round,round(Math.max(estimated*B.loanPurchaseRatio,offer.salary*B.loanPurchaseWageMonths))),B.releaseMax),
   salary:strictUp(offer.salary,offer.salary*(1+B.loanWagePremium),B.salaryMax),seasons:B.loanPurchaseTerm,
  }}
 }
 if(!validContractPriority(request))return
 const leverage=representativeLeverage(c)
 const clause=contractReleaseClause(offer)
 let salary=offer.salary,bonus=offer.bonus,seasons=offer.seasons??2,releaseClause=clause
 const higherClause=()=>strictUp(clause,clause*(1+B.protectedClauseBump),B.releaseMax)
 switch(request){
  case 'salario':
   salary=strictUp(salary,salary*(1+B.salaryBump*leverage),B.salaryMax)
   if(bonus>0)bonus=down(bonus,bonus*(1-B.bonusCut))
   else if(seasons<B.maxSeasons)seasons++
   else releaseClause=higherClause()
   if(salary===offer.salary||(bonus===offer.bonus&&seasons===(offer.seasons??2)&&releaseClause===clause))return
   break
  case 'luvas':
   bonus=strictUp(bonus,bonus+salary*B.bonusMonths*leverage,B.bonusMax)
   releaseClause=higherClause()
   if(bonus===offer.bonus||releaseClause===clause)return
   break
  case 'prazo':
   if(seasons<=B.minSeasons)return
   seasons--
   if(bonus>0)bonus=down(bonus,bonus*(1-B.shorterBonusCut))
   else {releaseClause=higherClause();if(releaseClause===clause)return}
   break
  case 'multa':
   releaseClause=Math.max(B.round,down(clause,clause*(1-B.cheaperClause*leverage)))
   if(releaseClause>=clause)return
   if(bonus>0)bonus=down(bonus,bonus*(1-B.bonusCut))
   else if(seasons<B.maxSeasons)seasons++
   else return
   break
 }
 return {...offer,salary,bonus,seasons,releaseClause}
}

export function loanPurchaseAvailable(c:Pick<Career,'coachTrust'>,summary:{minutes?:number;clubMatches?:number}){
 return (c.coachTrust??0)>=B.loanEligibleTrust&&!!summary.clubMatches&&
  (summary.minutes??0)>=summary.clubMatches*90*B.loanEligibleMinutesShare
}
