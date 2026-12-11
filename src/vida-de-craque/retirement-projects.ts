import type {Career} from './engine.ts'
import {financeDebt} from './life-finance.ts'
import {transferMoney} from './transfer-currency.ts'

export type RetirementPath={
 id:string;title:string;text:string;eligible:boolean
 requirements?:{label:string;current:number;target:number;met:boolean;detail?:string}[]
}

const RESERVE_YEARS=2
const MIN_PER_YEAR=30_000

/** Reuses actual recorded expenses; transfer-market value and company shares are not liquid. */
export function retirementReserve(c:Pick<Career,'money'|'finance'|'rapidLuxuryDebt'>){
 const recent=c.finance?.history.at(-1)
 const costs=(recent?.costs??0)-(recent?.recurring?.commission??0)+(recent?.familyCosts??0)
 const luxury=recent?.wealthReceipt
 const annual=Math.max(MIN_PER_YEAR,Math.round(costs+(luxury?.car??0)+(luxury?.home??0)+(luxury?.lifestyle??0)))
 const liquid=Math.max(0,Math.round(c.money+(c.finance?.investments?.['renda-fixa']?.value??0)))
 const debt=financeDebt(c.finance,c.rapidLuxuryDebt)
 const months=Math.floor(12*liquid/annual)
 return {annual,liquid,debt,months,eligible:debt===0&&liquid>=annual*RESERVE_YEARS}
}

/** These two projects only appear when their underlying situation is supported by the save. */
export function retirementFundingPaths(c:Career):RetirementPath[]{
 const paths:RetirementPath[]=[]
 const holding=c.finance?.investments?.['empresa-propria']
 if(holding&&holding.value>0)paths.push({
  id:'tocar-empresa',title:'Assumir sua empresa',eligible:true,
  text:'Você tem '+transferMoney(holding.value)+' registrados na operação própria. O primeiro projeto é acompanhar o balanço e decidir quanto reinvestir, sem tratar a participação como dinheiro em caixa.',
 })
 const reserve=retirementReserve(c)
 if(reserve.eligible)paths.push({
  id:'viver-patrimonio',title:'Viver do patrimônio',eligible:true,
  text:'Sem dívida registrada. Caixa e renda fixa cobrem cerca de '+reserve.months.toLocaleString('pt-BR')+' meses no orçamento anual estimado de '+
   transferMoney(reserve.annual)+'. Seu primeiro projeto é manter essa reserva sem depender de salário, patrocínio ou rendimento garantido.',
 })
 return paths
}

export function savedRetirementProject(c:Pick<Career,'postCareer'|'history'>):string|undefined{
 if(!c.postCareer)return
 const item=[...c.history].reverse().find(h=>h.title==='Novo capítulo após a aposentadoria'&&h.choice===c.postCareer)
 return item?.outcome
}
