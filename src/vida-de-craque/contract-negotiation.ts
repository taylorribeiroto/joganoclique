import {MAX_APPEARANCE_BONUS} from './appearance-incentive.ts'
import { CAREER_BALANCE } from './career-balance.ts'
import type { Career, Offer } from './engine.ts'
import { renownedAgentById } from './renowned-agents.ts'
import { roundTransferQuote } from './transfer-currency.ts'

export const CONTRACT_BALANCE=CAREER_BALANCE.contracts


export const CONTRACT_PRIORITIES={
 salario:{label:'Priorizar salário',detail:'Aumenta o mensal em troca de luvas menores ou um vínculo mais protegido.'},
 luvas:{label:'Priorizar luvas',detail:'Aumenta o pagamento na assinatura em troca de multa maior.'},
 prazo:{label:'Pedir contrato mais curto',detail:'Reduz uma temporada em troca de luvas menores ou multa maior.'},
 jogos:{label:'Trocar parte do fixo por bônus por jogo',detail:'Menos fixo por mês e um bônus só nas partidas em que você entrar. Ficar no banco sem jogar não conta.'},
 estabilidade:{label:'Pedir um contrato mais longo',detail:'Uma temporada extra, aceitando luvas menores ou um fixo ligeiramente menor.'},
 multa:{label:'Pedir multa menor',detail:'Facilita uma saída futura em troca de luvas menores ou mais tempo de contrato.'},
} as const
export type ContractPriority=keyof typeof CONTRACT_PRIORITIES
export type NegotiationRequest=ContractPriority|'opcao-compra'
export const validContractPriority=(value:unknown):value is ContractPriority=>
 typeof value==='string'&&Object.hasOwn(CONTRACT_PRIORITIES,value)
export const validReleaseClause=(value:unknown):value is number=>
 typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=CONTRACT_BALANCE.releaseMax
export const loanTerm=(offer:Pick<Offer,'seasons'>)=>offer.seasons??1
export const loanReturnSeason=(career:Pick<Career,'year'>,offer:Pick<Offer,'seasons'>)=>career.year+loanTerm(offer)
export const keepsVeteranDeal=(c:Pick<Career,'age'|'contractUntilSeason'>,season:number)=>
 c.age>=CAREER_BALANCE.market.contracts.veteranAge&&(c.contractUntilSeason??0)>season

export function keepsMarketContract(c:Pick<Career,'age'|'contractUntilSeason'|'pendingMarket'>,offer:Pick<Offer,'isStay'>){
 const market=c.pendingMarket
 return !!(offer.isStay&&market&&(market.storyContract||
  market.loanBuyout&&(c.contractUntilSeason??0)>market.season||keepsVeteranDeal(c,market.season)))
}

export function loanMotive(c:Pick<Career,'pendingMarket'|'squadRole'|'age'>,offer:Pick<Offer,'club'|'projectedRole'>){
 const action=c.pendingMarket?.storyContract?.action
 if(action==='pedir-emprestimo')return 'Você pediu mais minutos em particular. Seu representante encontrou espaço no elenco do '+offer.club+'.'
 if(action==='forcar-emprestimo')return 'Após sua cobrança pública, a diretoria aceitou ceder você ao '+offer.club+' sem encerrar seu contrato.'
 if(c.squadRole==='reserva')return 'Você está na reserva. O '+offer.club+' ofereceu uma nova disputa por minutos; a vaga não é garantida.'
 if(c.age<=21)return 'A comissão quer dar rodagem a você antes de reavaliar sua função. O '+offer.club+' está disposto a receber você.'
 if(offer.projectedRole==='Para o time titular')return 'O '+offer.club+' busca reforço imediato e prevê você entre os titulares, sujeito ao rendimento.'
 return 'O '+offer.club+' quer reforçar o elenco e oferece a chance de disputar mais minutos.'
}

export const isLoanOffer=(offer:Pick<Offer,'id'|'kind'>)=>offer.kind==='loan'||offer.id.startsWith('loan:')
type QuoteKind='monthly'|'bonus'|'fee'
const strictUp=(current:number,amount:number,max:number,offer:Offer,kind:QuoteKind)=>{
 const min=current+CONTRACT_BALANCE.minBump
 return min>max?current:roundTransferQuote(amount,offer.country,kind,{min,max})
}
const down=(current:number,amount:number,offer:Offer,kind:QuoteKind,min=0)=>
 current<=min?current:roundTransferQuote(amount,offer.country,kind,{min,max:current-1})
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
 return roundTransferQuote(Math.max(offer.salary*B.releaseSalaryMonths,(offer.fee??0)*B.releaseFeeRatio),offer.country,'fee',{min:B.round,max:B.releaseMax})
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
 if(c.completed||keepsMarketContract(c,offer)||offer.purchaseOption===true)return
 if(isLoanOffer(offer)){
  if(request!=='opcao-compra'||c.age>=39||offer.salary<=0)return
  const estimated=c.marketValue??(c.monthlySalary??offer.salary)*B.loanPurchaseWageMonths
  return {...offer,loanBuyOption:{
   fee:roundTransferQuote(Math.max(estimated*B.loanPurchaseRatio,offer.salary*B.loanPurchaseWageMonths),offer.country,'fee',{min:B.round,max:B.releaseMax}),
   salary:strictUp(offer.salary,offer.salary*(1+B.loanWagePremium),B.salaryMax,offer,'monthly'),seasons:B.loanPurchaseTerm,
  }}
 }
 if(!validContractPriority(request))return
 const leverage=representativeLeverage(c)
 const clause=contractReleaseClause(offer)
 const veteranRenewal=offer.isStay&&c.age>=CAREER_BALANCE.market.contracts.veteranAge
 const limited=veteranRenewal&&offer.projectedRole!=='Para o time titular'
 const wageMax=veteranRenewal?Math.max(offer.salary,Math.min(B.salaryMax,limited?c.monthlySalary??offer.salary:offer.salary*1.08)):B.salaryMax
 let salary=offer.salary,bonus=offer.bonus,seasons=offer.seasons??2,releaseClause=clause,appearanceBonus=offer.appearanceBonus
 const higherClause=()=>strictUp(clause,clause*(1+B.protectedClauseBump),B.releaseMax,offer,'fee')
 switch(request){
  case 'salario':
   salary=strictUp(salary,salary*(1+B.salaryBump*leverage),wageMax,offer,'monthly')
   if(bonus>0)bonus=down(bonus,bonus*(1-B.bonusCut),offer,'bonus')
   else if(!veteranRenewal&&seasons<B.maxSeasons)seasons++
   else releaseClause=higherClause()
   if(salary===offer.salary||(bonus===offer.bonus&&seasons===(offer.seasons??2)&&releaseClause===clause))return
   break
  case 'luvas':
   bonus=strictUp(bonus,bonus+salary*B.bonusMonths*leverage,B.bonusMax,offer,'bonus')
   releaseClause=higherClause()
   if(bonus===offer.bonus||releaseClause===clause)return
   break
  case 'prazo':
   if(seasons<=B.minSeasons)return
   seasons--
   if(bonus>0)bonus=down(bonus,bonus*(1-B.shorterBonusCut),offer,'bonus')
   else {releaseClause=higherClause();if(releaseClause===clause)return}
   break
  case 'jogos':{
   const fixed=down(salary,salary*.88,offer,'monthly',Math.max(1500,Math.floor(salary*.72)))
   if(fixed>=salary||offer.isStay&&c.loanParentClub)return
   const unit=Math.max(1,Math.round((salary-fixed)*12/22))
   if(unit>MAX_APPEARANCE_BONUS)return
   salary=fixed;appearanceBonus=unit
   break
  }
  case 'estabilidade':
   if(seasons>=B.maxSeasons||c.age+seasons>=40)return
   seasons++
   if(bonus>0)bonus=down(bonus,bonus*.75,offer,'bonus')
   else {salary=down(salary,salary*.955,offer,'monthly',1500);if(salary===offer.salary)return}
   break
  case 'multa':
   releaseClause=down(clause,clause*(1-B.cheaperClause*leverage),offer,'fee',B.round)
   if(releaseClause>=clause)return
   if(bonus>0)bonus=down(bonus,bonus*(1-B.bonusCut),offer,'bonus')
   else if(!veteranRenewal&&seasons<B.maxSeasons)seasons++
   else return
   break
 }
 return {...offer,salary,bonus,seasons,releaseClause,...(appearanceBonus?{appearanceBonus}:{})}
}

export function loanPurchaseAvailable(c:Pick<Career,'coachTrust'>,summary:{minutes?:number;clubMatches?:number}){
 return (c.coachTrust??0)>=B.loanEligibleTrust&&!!summary.clubMatches&&
  (summary.minutes??0)>=summary.clubMatches*90*B.loanEligibleMinutesShare
}
