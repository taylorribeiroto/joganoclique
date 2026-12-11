import type { Career, Choice, Event } from './engine.ts'
import { financeDebt, financeMovement, financeNetWorth, type LifeFinance } from './life-finance.ts'
import { LIFE_FINANCE_BALANCE as B } from './life-finance-balance.ts'
import { transferMoney } from './transfer-currency.ts'

export const SEASON_FINANCE_REVIEW='vida-balanco-privado'
type Plan='guardar'|'retirar'|'amortizar'|'familia'|'manter'
type PlanChoice=Choice&{plan:Plan}
const brl=(n:number)=>transferMoney(n)
const fallback=():LifeFinance=>({version:1,...B.opening,history:[]})
export function activateSeasonFinance(c:Career):Career{
 return c.life&&!c.completed&&c.financeReviewVersion!==1?{...c,financeReviewVersion:1}:c
}

/** One decision per season in the deeper modes. The opening budget also works before a first salary. */
export function seasonFinanceReview(c:Career):Event|undefined{
 if(c.financeReviewVersion!==1||!c.life||c.completed||c.financeReviewSeason===c.year+1||
    c.pendingNews||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingMarket||c.pendingRoleDecision||c.pendingFixture)return
 const f=c.finance??fallback()
 const cash=c.money,debt=financeDebt(f,c.rapidLuxuryDebt)
 const wage=c.monthlySalary??0
 const safe=Math.max(0,cash-Math.max(500,wage*2))
 const setAside=Math.min(Math.round(safe*.32),Math.max(750,Math.round(wage*.85)),Math.max(0,B.maxValue-f.portfolio))
 const controlled=Math.min(Math.round(cash*.25),Math.max(500,Math.round(wage*.75)))
 const repay=Math.min(debt,controlled)
 const reserve=Math.min(Math.max(0,f.portfolio-(f.riskPortfolio??0)),Math.max(wage,750),B.maxValue-cash)
 const aid=Math.min(Math.floor(safe*.18),Math.max(400,Math.round(wage*.40)),B.maxValue-f.familySupport)
 const choices:PlanChoice[]=[]
 function add(plan:Plan,label:string,description:string,money?:number){
  choices.push({plan,label,description,effects:{},money})
 }
 if(repay>=100)add('amortizar','Amortizar '+brl(repay),'Reduz o caixa e o principal da dívida no mesmo valor. Não é uma despesa nova.',-repay)
 if(setAside>=100&&debt<=cash)add('guardar','Separar '+brl(setAside)+' para a reserva','O valor sai do caixa e entra na aplicação conservadora. O rendimento é apurado no fechamento.',-setAside)
 if(reserve>=100&&(debt>cash*.20||cash<Math.max(1200,wage*4)||c.year%3===0))add('retirar','Resgatar '+brl(reserve)+' da reserva','Traz o dinheiro de volta ao caixa, sem entrar como renda nem aumentar o patrimônio.',reserve)
 if(aid>=100&&debt<=cash*.35&&choices.length<3&&c.year%3!==1)add('familia','Ajudar a família com '+brl(aid),'O valor sai do caixa e entra como ajuda à família no extrato.',-aid)
 add('manter',choices.length?'Manter como está':'Acompanhar o caixa',choices.length?
   'Não há cobrança nem movimentação. Você ainda pode abrir Finanças, Patrocínios ou Contratos durante a temporada.':
   'Preserva o saldo. Ainda não há margem para assumir uma movimentação nesta janela.')
 const title=debt>cash*.3?'Ano de reorganizar as contas':cash<Math.max(1200,wage*2)?'Ano de proteger o caixa':
  ['Plano de dinheiro da temporada','Onde colocar o dinheiro?','Hora de rever a reserva'][c.year%3]
 return {id:SEASON_FINANCE_REVIEW,title,
  story:'Temporada '+(c.year+1)+' · Caixa: '+brl(cash)+' · Salário mensal: '+brl(wage)+
    ' · Patrimônio líquido: '+brl(financeNetWorth(f,cash,c.rapidLuxuryDebt))+
    (debt?' · Dívidas: '+brl(debt):'')+'. Só você vê esta decisão.',
  category:'pessoal',visual:'career',choices}
}

/** Committed by the currently displayed card, never from a stale quote. Nothing goes to the press. */
export function resolveSeasonFinanceReview(c:Career,index:number):Career{
 const event=seasonFinanceReview(c)
 const choice=event?.choices[index] as PlanChoice|undefined
 if(!event||!choice)return c
 const f={...(c.finance??fallback())},amount=Math.abs(choice.money??0)
 let rapidLuxuryDebt=c.rapidLuxuryDebt
 if(choice.plan==='guardar')f.portfolio+=amount
 if(choice.plan==='retirar')f.portfolio-=amount
 if(choice.plan==='familia')f.familySupport+=amount
 if(choice.plan==='amortizar'){
  const principal=Math.min(amount,f.personalDebt??0)
  f.personalDebt=(f.personalDebt??0)-principal||undefined
  if(!f.personalDebt)f.refinancedSeason=undefined
  rapidLuxuryDebt=Math.max(0,(rapidLuxuryDebt??0)-(amount-principal))||undefined
 }
 const nextCash=c.money+(choice.money??0)
 const finance=financeMovement({...c,finance:f},'Plano da temporada · '+choice.label,choice.money??0)??f
 const summary=choice.description+' Caixa: '+brl(c.money)+' → '+brl(nextCash)+'.'
 return {...c,money:nextCash,finance,financeReviewSeason:c.year+1,rapidLuxuryDebt,
  history:[...c.history,{age:c.age,title:event.title,choice:choice.label,outcome:summary}].slice(-120),
  pendingNews:{id:c.seed+'-balanco-privado-'+(c.year+1),eventId:event.id,age:c.age,club:c.club,
   headline:'Plano financeiro registrado',choice:choice.label,summary,future:'Sua temporada ainda não avançou.',tone:'mista',impacts:[],injury:false}}
}
