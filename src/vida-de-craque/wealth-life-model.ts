export const WEALTH_BUYS={
 'carro-usado':{slot:'car',title:'Carro usado',cost:36_000,annualRate:.075,fee:.07,detail:'Transporte próprio sem comprometer tanto o orçamento.'},
 'carro-sedan':{slot:'car',title:'Sedã executivo',cost:165_000,annualRate:.085,fee:.075,detail:'Mais conforto. Seguro, documentação e revisão custam mais.'},
 'carro-esportivo':{slot:'car',title:'Carro esportivo',cost:890_000,annualRate:.10,minimumUpkeep:.65,fee:.10,detail:'Seguro e revisão continuam caros mesmo quando o carro desvaloriza.'},
 'supercarro':{slot:'car',title:'Supercarro de coleção',cost:3_600_000,annualRate:.12,minimumUpkeep:.65,fee:.12,detail:'Seguro especial, garagem e revisão cara. A exposição depende da rotina que você escolher.'},
 apartamento:{slot:'home',title:'Apartamento',cost:245_000,annualRate:.021,fee:.06,detail:'Um imóvel próprio com taxas e manutenção previstas no balanço.'},
 casa:{slot:'home',title:'Casa com espaço para a família',cost:890_000,annualRate:.025,fee:.07,detail:'Mais espaço e privacidade, com manutenção maior.'},
 mansao:{slot:'home',title:'Mansão',cost:4_800_000,annualRate:.042,fee:.09,detail:'Privacidade e conforto de alto padrão. A manutenção não cai quando o salário diminui.'},
 cobertura:{slot:'home',title:'Cobertura de luxo',cost:12_000_000,annualRate:.045,fee:.09,detail:'Endereço de alto padrão com portaria e custos fixos de condomínio e manutenção.'},
} as const
export const WEALTH_STYLES={
 economico:{title:'Econômico',detail:'Limita gastos de rotina e reduz o efeito da fama no orçamento. Não traz exposição adicional.'},
 confortavel:{title:'Confortável',detail:'Paga por mais descanso e lazer fora do clube. Se couber no orçamento, ajuda o bem-estar.'},
 'vida-publica':{title:'Vida pública',detail:'Mais viagens e eventos sociais. Custa mais, aumenta a exposição de quem já é conhecido e pode atrapalhar o descanso.'},
 ostentacao:{title:'Ostentação · Perfil playboy',detail:'Viagens VIP e eventos públicos. Se pagar a agenda, pode ganhar exposição, mas perde mais descanso. Não garante fama nem bons contratos.'},
} as const
export type WealthAssetId=keyof typeof WEALTH_BUYS
export type WealthStyle=keyof typeof WEALTH_STYLES
type WealthAsset={id:WealthAssetId;value:number}
export type WealthSlot='car'|'home'
export type WealthLife={
 car?:WealthAsset; home?:WealthAsset; style?:WealthStyle
 lastCarOrder?:number; lastHomeOrder?:number; lastStyleOrder?:number
}
export type WealthStatement={car:number;home:number;lifestyle:number;unpaid:number;valuation:number;style?:WealthStyle}
const exact=(n:unknown,min=0):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
export const wealthAssetId=(id:unknown):id is WealthAssetId=>typeof id==='string'&&Object.hasOwn(WEALTH_BUYS,id)
export const wealthStyle=(id:unknown):id is WealthStyle=>typeof id==='string'&&Object.hasOwn(WEALTH_STYLES,id)
export const wealthSlot=(id:unknown):id is WealthSlot=>id==='car'||id==='home'
export const lastWealthOrder=(slot:WealthSlot)=>slot==='car'?'lastCarOrder':'lastHomeOrder'
const checked=(n:number)=>Math.round(Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,n)))
const maxStyleFee=1_080_000

export function validWealthLife(w:unknown,assets:number,property:number){
 if(!obj(w))return false
 for(const s of ['car','home'] as const){
  const last=w[lastWealthOrder(s)],a=w[s]
  if(last!==undefined&&(!exact(last,1)||last>100))return false
  if(a!==undefined&&(!obj(a)||!wealthAssetId(a.id)||WEALTH_BUYS[a.id].slot!==s||!exact(a.value)||
    a.value>(s==='home'?property:assets-property)||last===undefined))return false
 }
 const last=w.lastStyleOrder
 if(last!==undefined&&(!exact(last,1)||last>100))return false
 return w.style===undefined||wealthStyle(w.style)&&last!==undefined
}
export function validWealthStatement(s:unknown){
 return obj(s)&&exact(s.car)&&exact(s.home)&&exact(s.lifestyle)&&exact(s.unpaid)&&Number.isSafeInteger(s.valuation)&&
  (s.style===undefined||wealthStyle(s.style))
}
export const annualWealthAssetCost=(a?:WealthAsset)=>{
 if(!a)return 0
 const asset=WEALTH_BUYS[a.id]
 const minimum='minimumUpkeep' in asset?asset.cost*asset.minimumUpkeep:0
 return checked(Math.max(a.value,minimum)*asset.annualRate)
}
export const sellWealthAsset=(a:WealthAsset)=>checked(a.value*(1-WEALTH_BUYS[a.id].fee))
export type LifestyleBudget={wages:number;commercial?:number;fame:number;location:number;quick?:boolean}
export function quoteWealthStyle(style:WealthStyle|undefined,{wages,commercial=0,fame,location,quick}:LifestyleBudget){
 const status=Math.max(0,Math.min(10,fame))
 // One-off bonuses, asset sales and savings don't commit the athlete to a more expensive routine.
 const recurring=Math.max(0,wages)+Math.max(0,commercial)
 const showy=style==='ostentacao'
 const normal=showy?(185_000+wages*.14+status*14_000):style==='confortavel'?(7_800+wages*.037+status*1_200):
  style==='vida-publica'?(21_600+wages*.10+status*5_500):0
 const rate=style==='economico'?0:showy?.31:style==='vida-publica'?.21:style==='confortavel'?.09:.085*Math.max(0,(status-3)/7)
 const extra=Math.max(0,Math.min(recurring,2_000_000)-360_000)*rate*.5+Math.max(0,recurring-2_000_000)*rate
 return checked(Math.min(showy?1_750_000:maxStyleFee,normal*location)*(showy&&quick?.65:1)+extra*location*(quick?.5:1))
}
export function allocateWealthCosts(w:WealthLife|undefined,cash:number,budget:LifestyleBudget){
 const desiredHome=annualWealthAssetCost(w?.home),desiredCar=annualWealthAssetCost(w?.car)
 const home=Math.min(cash,desiredHome),car=Math.min(cash-home,desiredCar)
 const desiredLifestyle=quoteWealthStyle(w?.style,budget)
 // Lazer é cancelado se não há caixa. Manutenção necessária vira dívida pessoal quando não paga.
 const lifestyle=desiredLifestyle<=cash-home-car?desiredLifestyle:0
 const unpaid=desiredHome-home+desiredCar-car
 return {home,car,lifestyle,unpaid,style:w?.style}
}
export function revalueWealthLife(w:WealthLife|undefined,season:number,seed:number){
 if(!w)return {wealth:undefined,deltaHome:0,deltaCar:0}
 const shock=((Math.imul(seed^(season+77),0x45d9f3b)>>>0)%11-4)/100
 const home=w.home?{...w.home,value:checked(w.home.value*(1+shock))}:undefined
 const car=w.car?{...w.car,value:checked(w.car.value*(w.car.id==='supercarro'?.84:w.car.id==='carro-esportivo'?.87:w.car.id==='carro-sedan'?.89:.92))}:undefined
 return {wealth:{...w,home,car},deltaHome:(home?.value??0)-(w.home?.value??0),deltaCar:(car?.value??0)-(w.car?.value??0)}
}
export function divideWealthHome(w:WealthLife|undefined,original:number,remaining:number):WealthLife|undefined{
 if(!w?.home||!original||remaining===original)return w
 const value=checked(w.home.value*(remaining/original))
 return {...w,home:value?{...w.home,value}:undefined}
}
