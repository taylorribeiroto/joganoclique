import {validBudgetReviewBaseline,worsenedBudget,type BudgetReviewBaseline,type BudgetRisk} from './finance-review-baseline.ts'
import type { Career, Choice, Event } from './engine.ts'
import { financeDebt, financeLiquidity, financeMovement, financeNetWorth, fixedCommercialBudget, type LifeFinance } from './life-finance.ts'
import { LIFE_FINANCE_BALANCE as B } from './life-finance-balance.ts'
import { teamClosingCost } from './personal-team.ts'
import { annualWealthAssetCost } from './wealth-life-model.ts'
import {quoteWealthOrder,takeWealthOrder,wealthSummary,type WealthOrder} from './life-wealth.ts'
import { transferMoney } from './transfer-currency.ts'

export const SEASON_FINANCE_REVIEW='vida-balanco-privado'
type Plan='guardar'|'retirar'|'amortizar'|'familia'|'diversificar'|'proteger'|'vender-carro'|'vender-imovel'|'estilo-economico'|'manter'
type PlanChoice=Choice&{plan:Plan;riskMove?:number;wealthOrder?:WealthOrder}
type Scene={title:string;context:string;plans:readonly Plan[];signal:number}
const brl=(n:number)=>transferMoney(n)
const fallback=():LifeFinance=>({version:1,...B.opening,history:[]})
export function activateSeasonFinance(c:Career):Career{
 return c.life&&!c.completed&&c.financeReviewVersion!==1?{...c,financeReviewVersion:1}:c
}

/** Projects recurring commitments without moving funds or assuming renewals. */
export function seasonFinanceOutlook(c:Career){
 const season=c.age>=39?c.year+1:c.year+2,wage=Math.max(0,c.monthlySalary??0)
 const salaryKnown=c.contractUntilSeason!==undefined&&c.contractUntilSeason>=season&&wage>0
 const currentSponsors=fixedCommercialBudget(c)
 const fixedSponsors=fixedCommercialBudget(c,season)
 const {upkeep:assetUpkeep,styleCost}=wealthSummary(c,season)
 const staffCost=season===c.year+1?teamClosingCost(c):Object.values(c.personalTeam?.staff??{}).filter(job=>!job.noRenew).reduce((sum,job)=>sum+job.monthly*12,0)
 const commitments=assetUpkeep+styleCost+staffCost
 const last=c.finance?.history.at(-1),prior=last?.season===c.year?last:undefined
 const liquidity=financeLiquidity(c)
 const cashTight=liquidity.low||!!prior?.wealthReceipt?.unpaid
 const losses=[...new Set((c.commercial?.history??[]).filter(log=>log.season>=Math.max(1,c.year)&&log.season<=c.year+1&&
  (log.action==='ended'||log.action==='breach')).map(log=>log.season+':'+(log.slot??'-')+':'+(log.brandId??'sem-marca')))]
 const sponsorLoss=losses.length>0||currentSponsors>0&&fixedSponsors<currentSponsors*.8
 const highCosts=commitments>=Math.max(24_000,(wage*12+fixedSponsors)*.18)||commitments>0&&commitments>c.money*.5
 const debtHigh=liquidity.debt>0&&liquidity.debt>c.money*.25
 const priorWage=prior?.grossSalary?prior.grossSalary/12:0
 const wageShift=priorWage>0&&(wage>=priorWage*1.25||wage<=priorWage*.8)
 const changedClub=!!prior&&prior.club!==c.club
 const contractDue=c.contractUntilSeason===c.year+1
 const concerns=[
  ...(cashTight?['Caixa abaixo da reserva ou manutenção em aberto.']:[]),
  ...(sponsorLoss?['Patrocínio encerrado ou com receita menor se não houver renovação.']:[]),
  ...(highCosts?['Manutenção, estilo ou equipe pesam no orçamento.']:[]),
  ...(debtHigh?['Dívida relevante em relação ao caixa.']:[]),
  ...(changedClub?['O clube mudou desde o último balanço.']:[]),
  ...(wageShift?['O salário mudou em relação ao último balanço.']:[]),
  ...(contractDue?['O vínculo atual termina nesta temporada.']:[]),
 ]
 const risks:BudgetRisk[]=[]
 if(cashTight)risks.push('caixa')
 if(sponsorLoss)risks.push('patrocinio')
 if(highCosts)risks.push('custos')
 if(debtHigh)risks.push('divida')
 const amount=(value:number)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.round(value)))
 const snapshot:BudgetReviewBaseline={risks,losses,cash:amount(c.money),debt:amount(liquidity.debt),
  costs:amount(commitments),income:amount(wage*12+fixedSponsors)}
 const previous=c.finance?.budgetReviewBaseline
 const severe=!!prior?.wealthReceipt?.unpaid||liquidity.low&&c.money<liquidity.reserve*.5
 const stable=c.year>0&&wage>0&&!concerns.length
 const ongoing=!stable&&c.year>0&&wage>0&&risks.length>0&&!!previous&&!severe&&!changedClub&&!wageShift&&!contractDue&&
  !worsenedBudget(previous,snapshot,liquidity.reserve)
 const variant=stable?'stable' as const:ongoing?'ongoing' as const:'full' as const
 return {season,assetUpkeep,styleCost,staffCost,commitments,fixedSponsors,salaryKnown,concerns,variant,snapshot,
  brief:variant!=='full',adjustable:risks.length>0}
}
export function seasonFinanceOutlookText(o:ReturnType<typeof seasonFinanceOutlook>){
 return 'Previsão da temporada '+o.season+': compromissos estimados de '+brl(o.commitments)+
  ' (manutenção '+brl(o.assetUpkeep)+', estilo '+brl(o.styleCost)+', equipe '+brl(o.staffCost)+'). Patrocínio fixo previsto: '+brl(o.fixedSponsors)+
  '. Não inclui bônus, impostos, outras contas nem acordos ainda não renovados. '+(o.salaryKnown?'Estimativa ao salário atual.':'O salário atual é só referência para o custo de estilo; sem salário futuro confirmado.')
}

/** One private, meaningful decision per season. Baseline salary, sponsor and upkeep rules are unchanged. */
export function seasonFinanceReview(c:Career):Event|undefined{
 if(c.financeReviewVersion!==1||!c.life||c.completed||c.financeReviewSeason===c.year+1||
    c.pendingNews||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingMarket||c.pendingRoleDecision||c.pendingFixture)return
 const f=c.finance??fallback()
 const outlook=seasonFinanceOutlook(c)
 const cash=c.money,debt=financeDebt(f,c.rapidLuxuryDebt),wage=c.monthlySalary??0
 const liquid=Math.max(0,f.portfolio-(f.riskPortfolio??0)),risk=f.riskPortfolio??0
 const bills=teamClosingCost(c)+annualWealthAssetCost(f.wealth?.home)+annualWealthAssetCost(f.wealth?.car)
 const household=c.life.family.children+Number(c.life.family.marital==='casado')
 const target=Math.max(750,wage*(c.age<20?2:c.age>=33?5:3))+Math.round(bills*.25)+household*450
 const buffer=Math.max(0,cash-target)
 const space=Math.max(0,B.maxValue-f.portfolio)
 const setAside=Math.min(Math.floor(buffer*.24),Math.max(750,Math.round(wage*.90)),space)
 const controlled=Math.min(Math.floor(cash*.25),Math.max(500,Math.round(wage*.75)))
 const repay=Math.min(debt,controlled)
 const reserve=Math.min(liquid,Math.max(wage,750,Math.round(bills*.1)),B.maxValue-cash)
 const aid=Math.min(Math.floor(buffer*.15),Math.max(400,Math.round(wage*.45)),B.maxValue-f.familySupport)
 const canRisk=c.age>=21&&debt<=cash*.1&&(liquid>=target*.5||cash>=target*2)
 const diversify=canRisk?Math.min(Math.floor(buffer*.075),Math.max(500,Math.round(wage*.35)),space):0
 const protect=Math.min(risk,Math.max(wage,Math.floor(risk*.30),750))
 const last=f.history.at(-1),previousMonthly=last&&last.season===c.year?last.grossSalary/12:0
 const commercial=fixedCommercialBudget(c)
 const changedClub=!!last&&last.season===c.year&&last.club!==c.club
 const maturing=c.contractUntilSeason!==undefined&&c.contractUntilSeason===c.year+1
 const enough=setAside>=100&&debt<=cash*.5
 const aidEntry=aid>=100&&debt<=cash*.2
 const allowable:Partial<Record<Plan,PlanChoice>>={}
 function add(plan:Plan,label:string,description:string,money?:number,riskMove?:number){
  allowable[plan]={plan,label,description,effects:{},money,riskMove}
 }
 if(repay>=100)add('amortizar','Amortizar '+brl(repay),'Reduz o caixa e o principal da dívida no mesmo valor. Não é uma despesa nova.',-repay)
 if(enough)add('guardar','Separar '+brl(setAside)+' para a reserva','O valor sai do caixa e entra na aplicação conservadora. O rendimento é apurado no fechamento e também pode ser negativo.',-setAside)
 if(reserve>=100)add('retirar','Resgatar '+brl(reserve)+' da reserva','Traz o dinheiro da parte conservadora de volta ao caixa, sem virar renda nem aumentar o patrimônio.',reserve)
 if(aidEntry)add('familia','Ajudar a família com '+brl(aid),'Ajuda de uma vez, registrada no extrato. O valor é gasto, separado das despesas fixas da família.',-aid)
 if(diversify>=100)add('diversificar','Aplicar '+brl(diversify)+' com mais risco','É uma parcela pequena da sobra. Sai do caixa para uma aplicação volátil, que pode render mais ou perder valor no fechamento.',-diversify)
 if(protect>=100)add('proteger','Reduzir o risco de '+brl(protect)+' da carteira','Move essa parcela da aplicação volátil para a conservadora. Nada entra no caixa e o rendimento continua variável.',undefined,protect)
 const inCashCrisis=cash<target*.65&&(wage===0||debt>cash*.10||reserve>=100)
 const sizableDebt=debt>0&&(debt>cash*.25||last?.season===c.year&&!!last.wealthReceipt?.unpaid)
 const commonKeep='O saldo e a carteira ficam como estão. Você pode rever isso pela área de Finanças.'
 const scenes:Scene[]=[]
 function scene(when:boolean,title:string,context:string,plans:readonly Plan[],signal=0){
  if(when)scenes.push({title,context,plans,signal})
 }

 // Critical situations outrank discretionary decisions. Eligibility comes before variety.
 if(sizableDebt){
  scene(repay>=100,'Reduzir a dívida antes de gastar','A dívida pesa no caixa desta temporada. Amortizar reduz o saldo a pagar; resgatar a reserva só muda onde o dinheiro está.',['amortizar','retirar','proteger'])
  scene(reserve>=100,'Usar a reserva para atravessar o aperto','Existe dinheiro aplicado que pode voltar ao caixa. Isso melhora a liquidez, mas não quita a dívida automaticamente.',['retirar','amortizar','proteger'])
  scene(true,'Rever as contas sem assumir outra despesa','Parte do seu patrimônio está comprometida com a dívida. Organize o caixa e evite um novo gasto até ter margem.',['amortizar','proteger','retirar'])
 }else if(inCashCrisis){
  scene(reserve>=100,'Resgatar ou segurar a reserva?','Seu caixa está curto em relação aos compromissos. Você tem uma parte conservadora para resgatar se precisar.',['retirar','proteger'])
  scene(wage===0,'Sem salário confirmado nesta janela','O orçamento não conta com um salário mensal confirmado. Preserve o caixa ou use apenas dinheiro que já está na sua carteira.',['retirar','proteger'])
  scene(true,'Caixa para as próximas contas','A margem do caixa está curta. Se houver dinheiro aplicado que possa ser usado, dá para trazê-lo de volta; nada aqui é renda nova.',['retirar','proteger'])
 }else{
  scene(c.year===0,'Primeiro orçamento da carreira','Antes de contar com novas receitas, decida o que fazer com o dinheiro que já existe. O passe do clube não pode pagar suas contas.',['guardar','retirar'],3)
  scene(wage>0&&c.age<21,'Guardar parte dos primeiros salários','O salário já tem um valor mensal. Você pode separar parte da sobra e deixar o restante disponível para as despesas.',['guardar','familia'])
  scene(changedClub,'Organizar o dinheiro no clube novo','O clube atual é diferente daquele no último balanço. Vale deixar dinheiro acessível enquanto você se adapta ao novo contrato.',['guardar','retirar','proteger'],2)
  scene(maturing,'Reserva antes do fim do contrato','O vínculo atual consta até o fim desta temporada. Separe uma reserva ou aumente a liquidez; isso não pressupõe que haverá renovação.',['guardar','retirar','proteger'],2)
  scene(!!previousMonthly&&wage>=previousMonthly*1.25,'O que fazer com a alta do salário?','O salário mensal atual está acima da média salarial do último balanço. Você pode guardar parte da diferença em vez de subir os gastos.',['guardar','diversificar','familia'],2)
  scene(!!previousMonthly&&wage<=previousMonthly*.80,'Adaptar o caixa ao salário menor','O salário mensal atual está abaixo da média salarial do último balanço. Preserve suas opções antes de comprometer o caixa.',['retirar','guardar','proteger'],2)
  scene(bills>=Math.max(1_000,wage*1.5),'Temporada com compromissos fixos','Equipe e manutenção de bens somam uma previsão de '+brl(bills)+' no fechamento. A reserva ajuda se a receita diminuir, mas não quita essas contas agora.',['retirar','guardar','amortizar'],1)
  scene(commercial>0&&commercial>=wage*2,'Orçar sem depender de campanhas','A previsão de receitas fixas de patrocínio no ano é de '+brl(commercial)+'. Não conte com bônus ainda não recebidos.',['guardar','diversificar','proteger'],1)
  scene(c.age>=33,'Organizar a reserva para depois dos gramados','As próximas temporadas têm menos margem para depender só do salário. Guarde parte da sobra ou coloque a redução de risco em primeiro lugar.',['proteger','guardar','retirar'])
  scene(c.age>=36,'Preparar renda e liquidez para a despedida','Na reta final, decida quanto manter disponível e quanto preservar para depois do futebol. Isto não muda a data de aposentadoria.',['retirar','proteger','guardar'],1)
  scene(aidEntry&&(household>0||f.familySupport>0||c.life.metrics.family>=55),'Equilibrar ajuda à família e reserva','Além das despesas normais, você pode fazer uma contribuição extra ou deixar esse dinheiro reservado no seu nome.',['familia','guardar','amortizar'])
  scene(protect>=100,'Rever a parcela mais volátil','Sua aplicação de maior risco vale '+brl(risk)+'. É possível reduzir parte dessa exposição sem tirar dinheiro da carteira.',['proteger','retirar','guardar'])
  scene(diversify>=100,'Diversificar só a sobra do orçamento','Sua situação deixa margem para aplicar uma parcela pequena da sobra com mais risco. O saldo de segurança continua no caixa.',['diversificar','guardar','proteger'])
  scene(reserve>=100&&liquid>=wage*.5,'Dinheiro disponível ou aplicação?','Você tem '+brl(liquid)+' na parte conservadora. Resgatar dá acesso ao dinheiro agora; manter aplicado deixa esse dinheiro sujeito ao rendimento da temporada.',['retirar','guardar','amortizar'])
  scene(enough,'Separar uma reserva para imprevistos','Há margem para aplicar parte do dinheiro sem consumir o caixa de segurança desta janela.',['guardar','familia','amortizar'])
  scene(true,'Fechar o orçamento sem mexer no saldo','Compare o que você tem hoje com os compromissos da temporada. Não precisa gastar ou aplicar para avançar.',['guardar','amortizar','retirar'])
 }
 const applicable=scenes.filter(s=>s.plans.some(p=>allowable[p]))
 const eligible=applicable.length?applicable:scenes
 // Rotate eligible scenes, not stories whose premise is false. The existing bounded history
 // keeps consecutive seasons distinct without migrating saves or storing transient quotes.
 const availableTitles=new Set(eligible.map(s=>s.title))
 const lastTopic=c.history.slice().reverse().find(log=>availableTitles.has(log.title))?.title
 const pool=eligible.length>1?eligible.filter(s=>s.title!==lastTopic):eligible
 const counts=new Map<string,number>()
 for(const log of c.history)counts.set(log.title,(counts.get(log.title)??0)+1)
 const least=Math.min(...pool.map(s=>counts.get(s.title)??0))
 const fresh=pool.filter(s=>(counts.get(s.title)??0)===least)
 const strongest=Math.max(...fresh.map(s=>s.signal))
 const relevant=fresh.filter(s=>s.signal===strongest)
 const subject=relevant[((c.seed>>>0)+c.year+1)%relevant.length]!
 const choices=subject.plans.flatMap(plan=>allowable[plan]?[allowable[plan]!]:[])
 // Paying principal remains reachable in every scene when technically possible.
 if(allowable.amortizar&&!choices.some(x=>x.plan==='amortizar'))choices.splice(Math.min(choices.length,2),1,allowable.amortizar)
 if(outlook.adjustable){
  const orders=[
   {plan:'vender-carro',order:{action:'vender',slot:'car'}},
   {plan:'vender-imovel',order:{action:'vender',slot:'home'}},
   {plan:'estilo-economico',order:{action:'estilo',id:'economico'}},
  ] as const
  const currentWealth=wealthSummary(c)
  const corrective:PlanChoice[]=[]
  for(const {plan,order} of orders){
   const quote=quoteWealthOrder(c,order)
   if(quote.reason)continue
   if(order.action==='vender'&&quote.amount>0){
    const annual=annualWealthAssetCost(c.finance?.wealth?.[order.slot])
    corrective.push({plan,wealthOrder:order,label:'Vender '+quote.name+' · '+brl(quote.amount)+' líquidos',
     description:'Entra no caixa após a taxa de venda, mas o bem sai do patrimônio. Evita cerca de '+brl(annual)+' de manutenção anual.',effects:{}})
   }else if(order.action==='estilo'&&quote.cost<currentWealth.styleCost){
    corrective.push({plan,wealthOrder:order,label:'Reduzir para o padrão econômico',
     description:'Reduz a previsão de estilo de vida em '+brl(currentWealth.styleCost-quote.cost)+' nesta temporada. Não vende bens nem altera o caixa agora.',effects:{}})
   }
  }
  choices.push(...corrective)
 }
 choices.push({plan:'manter',label:outlook.brief?'Manter e continuar':choices.length?'Manter como está':'Acompanhar o caixa',
  description:choices.length?commonKeep:'Mantém o saldo. Não há uma movimentação apropriada nesta janela.',
  effects:{}})
 return {id:SEASON_FINANCE_REVIEW,title:subject.title,
  story:'Temporada '+(c.year+1)+' · Caixa: '+brl(cash)+' · Salário mensal: '+brl(wage)+
    ' · Patrimônio líquido: '+brl(financeNetWorth(f,cash,c.rapidLuxuryDebt))+
    (debt?' · Dívidas: '+brl(debt):'')+'. '+subject.context+(outlook.variant==='stable'?'':' '+outlook.concerns.join(' ')+' '+seasonFinanceOutlookText(outlook))+' Só você vê esta decisão.',
  category:'pessoal',visual:'career',choices}
}

function reviewFinance(finance:LifeFinance|undefined,outlook:ReturnType<typeof seasonFinanceOutlook>){
 if(outlook.variant==='ongoing')return finance
 if(finance&&outlook.variant==='full'&&validBudgetReviewBaseline(outlook.snapshot))return {...finance,budgetReviewBaseline:outlook.snapshot}
 if(!finance?.budgetReviewBaseline)return finance
 const {budgetReviewBaseline:_,...rest}=finance
 return rest
}

/** Committed by the currently displayed card, never from a stale quote. Nothing goes to the press. */
export function resolveSeasonFinanceReview(c:Career,index:number):Career{
 const event=seasonFinanceReview(c)
 const choice=event?.choices[index] as PlanChoice|undefined
 if(!event||!choice)return c
 const outlook=seasonFinanceOutlook(c)
 if(choice.wealthOrder){
  const next=takeWealthOrder(c,choice.wealthOrder)
  if(next===c)return c
  const existing=next.history.at(-1)
  const summary=(existing?.outcome??choice.description)+' Caixa: '+brl(c.money)+' → '+brl(next.money)+'.'
  return {...next,finance:reviewFinance(next.finance,outlook),financeReviewSeason:c.year+1,
   history:[...next.history.slice(0,-1),{...existing,age:c.age,title:event.title,choice:choice.label,outcome:summary}].slice(-120),
   pendingNews:{id:c.seed+'-balanco-privado-'+(c.year+1),eventId:event.id,age:c.age,club:c.club,
    headline:'Plano financeiro registrado',choice:choice.label,summary,future:'Sua temporada ainda não avançou.',tone:'mista',impacts:[],injury:false}}
 }
 const f={...(c.finance??fallback())},amount=Math.abs(choice.money??0)
 let rapidLuxuryDebt=c.rapidLuxuryDebt
 if(choice.plan==='guardar')f.portfolio+=amount
 if(choice.plan==='diversificar'){
  f.portfolio+=amount
  f.riskPortfolio=(f.riskPortfolio??0)+amount
 }
 if(choice.plan==='proteger'&&choice.riskMove)f.riskPortfolio=(f.riskPortfolio??0)-choice.riskMove||undefined
 if(choice.plan==='retirar')f.portfolio-=amount
 if(choice.plan==='familia')f.familySupport+=amount
 if(choice.plan==='amortizar'){
  const principal=Math.min(amount,f.personalDebt??0)
  f.personalDebt=(f.personalDebt??0)-principal||undefined
  if(!f.personalDebt)f.refinancedSeason=undefined
  rapidLuxuryDebt=Math.max(0,(rapidLuxuryDebt??0)-(amount-principal))||undefined
 }
 const nextCash=c.money+(choice.money??0)
 const finance=choice.plan==='manter'?c.finance:financeMovement({...c,finance:f},'Plano da temporada · '+choice.label,choice.money??0)??f
 const summary=choice.description+' Caixa: '+brl(c.money)+' → '+brl(nextCash)+'.'
 return {...c,money:nextCash,finance:reviewFinance(finance,outlook),financeReviewSeason:c.year+1,rapidLuxuryDebt,
  history:[...c.history,{age:c.age,title:event.title,choice:choice.label,outcome:summary}].slice(-120),
  pendingNews:choice.plan==='manter'?undefined:{id:c.seed+'-balanco-privado-'+(c.year+1),eventId:event.id,age:c.age,club:c.club,
   headline:'Plano financeiro registrado',choice:choice.label,summary,future:'Sua temporada ainda não avançou.',tone:'mista',impacts:[],injury:false}}
}
