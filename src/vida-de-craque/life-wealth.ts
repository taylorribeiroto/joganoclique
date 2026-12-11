import {fameRating,type Career} from './engine.ts'
import {LIFE_FINANCE_BALANCE as B} from './life-finance-balance.ts'
import {financeCareerStatus,financeMovement,fixedCommercialBudget} from './life-finance.ts'
import {clubById,clubByName} from './clubs.ts'
import {transferMoney} from './transfer-currency.ts'
import {WEALTH_BUYS,WEALTH_STYLES,annualWealthAssetCost,lastWealthOrder,quoteWealthStyle,sellWealthAsset,
 wealthAssetId,wealthSlot,wealthStyle,type WealthAssetId,type WealthSlot,type WealthStyle} from './wealth-life-model.ts'

export type WealthOrder={action:'comprar';id:WealthAssetId}|{action:'vender';slot:WealthSlot}|{action:'estilo';id:WealthStyle}
const maxMoney=Number.MAX_SAFE_INTEGER
const hasMarket=(c:Career)=>!!(c.pendingMarket||c.pendingRoleDecision)
const gate=(c:Career)=>{
 if(c.completed)return 'Carreira encerrada.'
 if(!c.life)return 'Ative a carreira antes de operar.'
 if(hasMarket(c)||c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress)return 'Conclua a negociação ou o lance em andamento.'
 return undefined
}
const salary=(c:Career)=>Math.max(2_500,c.monthlySalary??2_500)
const reserve=(c:Career)=>Math.round(salary(c)*1.5)
const economyLocation=(c:Career)=>{
 const country=(clubById(c.clubId??'')??clubByName(c.club))?.country??''
 return Object.hasOwn(B.livingFactors,country)?B.livingFactors[country as keyof typeof B.livingFactors]:1
}

export function wealthSummary(c:Career){
 const w=c.finance?.wealth
 const fame=fameRating(c),location=economyLocation(c)
 const upkeep=annualWealthAssetCost(w?.car)+annualWealthAssetCost(w?.home)
 const budget={wages:Math.max(0,c.monthlySalary??0)*12,commercial:fixedCommercialBudget(c),fame,location,quick:c.mode==='rapido'}
 const styleCost=quoteWealthStyle(w?.style,budget)
 return {w,fame,upkeep,styleCost,commitments:upkeep+styleCost,
  estimatedLifestyle:(style:WealthStyle)=>quoteWealthStyle(style,budget)}
}
export function quoteWealthOrder(c:Career,order:WealthOrder){
 const w=c.finance?.wealth,season=c.year+1
 const common=gate(c)
 if(order?.action==='comprar'&&wealthAssetId(order.id)){
  const p=WEALTH_BUYS[order.id],owned=w?.[p.slot]
  const reason=common??(c.age<18?'Compra disponível a partir dos 18 anos.':
   w?.[lastWealthOrder(p.slot)]===season?'Já houve uma operação nesta categoria nesta temporada.':
   owned?'Venda o bem atual antes de comprar outro.':
   financeCareerStatus(c).insolvent?'Seu patrimônio está negativo. Você ainda pode vender bens.':
   c.money<p.cost+reserve(c)?'O saldo não cobre a compra e a reserva de emergência.':undefined)
  return {reason,amount:-p.cost,cost:annualWealthAssetCost({id:order.id,value:p.cost}),name:p.title}
 }
 if(order?.action==='vender'&&wealthSlot(order.slot)){
  const a=w?.[order.slot]
  const reason=common??(!a?'Nenhum bem registrado nesta categoria.':
   w?.[lastWealthOrder(order.slot)]===season?'A próxima venda só pode acontecer na temporada seguinte.':undefined)
  return {reason,amount:a?sellWealthAsset(a):0,cost:0,name:a?WEALTH_BUYS[a.id].title:'Bem'}
 }
 if(order?.action==='estilo'&&wealthStyle(order.id)){
  const cost=wealthSummary(c).estimatedLifestyle(order.id)
  const reason=common??(w?.lastStyleOrder===season?'Estilo de vida já decidido nesta temporada.':
   c.age<18&&order.id!=='economico'?'Disponível a partir dos 18 anos.':
   w?.style===order.id?'Já é seu estilo atual.':
   order.id==='ostentacao'&&fameRating(c)<5?'Disponível a partir de 5/10 de fama.':
   order.id==='ostentacao'&&!(w?.car?.id==='carro-esportivo'||w?.car?.id==='supercarro'||w?.home?.id==='mansao'||w?.home?.id==='cobertura')?
    'Compre um bem de luxo no catálogo antes de adotar esse estilo.':
   order.id==='vida-publica'&&fameRating(c)<3?'Disponível a partir de 3/10 de fama.':
   order.id!=='economico'&&financeCareerStatus(c).insolvent?'Com patrimônio negativo, reduza os gastos.':undefined)
  return {reason,amount:0,cost,name:WEALTH_STYLES[order.id].title}
 }
 return {reason:'Operação inválida.',amount:0,cost:0,name:''}
}

export function takeWealthOrder(c:Career,order:WealthOrder):Career{
 const q=quoteWealthOrder(c,order)
 if(q.reason||!c.life)return c
 const f=c.finance??{version:1 as const,...B.opening,history:[]},w=f.wealth??{},season=c.year+1
 const cash=c.money+q.amount
 if(!Number.isSafeInteger(cash)||cash<0)return c
 let finance,choice,outcome
 if(order.action==='estilo'){
  choice='Adotar estilo '+q.name.toLocaleLowerCase('pt-BR')
  finance={...f,wealth:{...w,style:order.id,lastStyleOrder:season}}
  outcome=WEALTH_STYLES[order.id].detail
 }else if(order.action==='comprar'){
  const p=WEALTH_BUYS[order.id],assets=f.assets+p.cost
  if(assets>maxMoney)return c
  choice='Compra de bem · '+q.name
  outcome=transferMoney(p.cost)+' pagos. O bem entrou no patrimônio; a manutenção será cobrada no fechamento.'
  finance={...f,assets,propertyAssets:p.slot==='home'?(f.propertyAssets??0)+p.cost:f.propertyAssets,
   wealth:{...w,[p.slot]:{id:order.id,value:p.cost},[lastWealthOrder(p.slot)]:season}}
 }else{
  const a=w[order.slot]
  if(!a)return c
  choice='Venda de bem · '+q.name
  outcome=transferMoney(q.amount)+' entraram no caixa já com a taxa de venda. Você deixou de pagar a manutenção desse bem.'
  finance={...f,assets:f.assets-a.value,propertyAssets:order.slot==='home'?(f.propertyAssets??0)-a.value:f.propertyAssets,
   wealth:{...w,[order.slot]:undefined,[lastWealthOrder(order.slot)]:season}}
 }
 if(q.amount)finance=financeMovement({...c,finance},choice,q.amount)??finance
 return {...c,money:cash,finance,history:[...c.history,{age:c.age,title:'Bens e estilo de vida',choice,outcome}].slice(-120)}
}
