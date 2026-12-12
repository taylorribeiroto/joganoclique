export const RECURRING_BUDGET_RISKS=['caixa','patrocinio','custos','divida'] as const
export type BudgetRisk=typeof RECURRING_BUDGET_RISKS[number]
export type BudgetReviewBaseline={risks:BudgetRisk[];losses:string[];cash:number;debt:number;costs:number;income:number}

export function validBudgetReviewBaseline(raw:unknown):raw is BudgetReviewBaseline{
 if(!raw||typeof raw!=='object')return false
 const x=raw as Partial<BudgetReviewBaseline>
 const amounts=[x.cash,x.debt,x.costs,x.income]
 return amounts.every(n=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0)&&
  Array.isArray(x.risks)&&x.risks.length>0&&x.risks.length<=RECURRING_BUDGET_RISKS.length&&
  new Set(x.risks).size===x.risks.length&&x.risks.every(r=>RECURRING_BUDGET_RISKS.includes(r))&&
  Array.isArray(x.losses)&&x.losses.length<=110&&new Set(x.losses).size===x.losses.length&&
  x.losses.every(k=>typeof k==='string'&&/^\d{1,3}:(?:principal|secundario|-):[a-z0-9-]{1,64}$/.test(k))
}

// Compare to the last detailed warning, not last year's compact reminder.
// Small declines must not accumulate indefinitely without surfacing.
const material=(a:number,b:number)=>a-b>=Math.max(300,Math.ceil(b*.12))
export function worsenedBudget(before:BudgetReviewBaseline,current:BudgetReviewBaseline,reserve:number){
 const has=(risk:BudgetRisk)=>current.risks.includes(risk)
 const limitedCash=current.cash<Math.max(reserve*2,current.costs*2)
 const costsWorse=material(current.costs,before.costs)&&
  current.costs/Math.max(1,current.income)>=before.costs/Math.max(1,before.income)*.9
 return current.risks.some(r=>!before.risks.includes(r))||current.losses.some(k=>!before.losses.includes(k))||
  has('custos')&&costsWorse||
  (has('custos')||has('patrocinio'))&&material(before.income,current.income)||
  has('divida')&&(material(current.debt,before.debt)||material(before.cash,current.cash))||
  (has('caixa')||has('custos')&&limitedCash)&&material(before.cash,current.cash)
}
