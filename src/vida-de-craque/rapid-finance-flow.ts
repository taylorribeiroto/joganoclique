import type {Career,Event} from './engine.ts'
import {financeCareerStatus,financeDecisionFor,financeDebt,financeStoryFor} from './life-finance.ts'

export function enableRapidFinance(c:Career):Career{
 return c.mode==='rapido'&&c.decisionLimit===17&&!c.completed&&c.rapidFinanceVersion!==1?{...c,rapidFinanceVersion:1}:c
}

export function rapidFinanceEvent(c:Career):Event|undefined{
 if(c.rapidFinanceVersion!==1||c.mode!=='rapido'||!c.life||c.completed||c.year<1||
  c.rapidFinanceSeason!==undefined&&c.year+1-c.rapidFinanceSeason<3||
  c.pendingFixture||c.pendingMarket||c.pendingRoleDecision||c.pendingNews||c.pendingPostMatchPress||c.pendingGoalMoment)return
 const moneyChoice=financeDecisionFor(c)
 const story=financeStoryFor(c)
 // The first money decision is visible soon after the first full paid season.
 // Later windows alternate balance-sheet decisions and more specific dilemmas.
 const pick=(c.rapidFinanceSeason===undefined||Math.floor((c.year+1)/3)%2!==0)?moneyChoice??story:story??moneyChoice
 if(pick)return pick
}

export function careerFinanceLabel(c:Career){
 const {billionaire,insolvent,worth}=financeCareerStatus(c)
 const wage=c.monthlySalary??0
 const months=wage>0?c.money/wage:undefined
 const debt=financeDebt(c.finance,c.rapidLuxuryDebt)
 const label=billionaire?'Patrimônio bilionário':insolvent?'Patrimônio negativo':worth>=1_000_000?'Patrimônio milionário':
  !c.money?'Sem saldo disponível':debt>c.money?'Dívida acima do caixa':months!==undefined&&months<2?'Reserva curta':'Caixa positivo'
 return {label,wage,worth}
}
