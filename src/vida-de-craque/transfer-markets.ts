import type { Club } from './clubs.ts'

export type TransferMarket='brasil'|'saudita'|'catar'|'emirados'|'mls'|'asia'|'outros'

// Cenários de carreira e multiplicadores fictícios. DP é uma vaga especial,
// não um salário padrão na MLS; os clubes do Golfo também têm orçamentos distintos.
export function transferMarket(club:Pick<Club,'country'|'league'>):TransferMarket{
 if(club.league==='MLS')return 'mls'
 switch(club.country){
  case 'Brasil':return 'brasil'
  case 'Arábia Saudita':return 'saudita'
  case 'Catar':return 'catar'
  case 'Emirados Árabes Unidos':return 'emirados'
  case 'Japão':case 'Coreia do Sul':return 'asia'
  default:return 'outros'
 }
}
export type MarketPlayerProfile={age:number;overall:number;form:number;matches:number;prestige:number;fame:number;caps:number;nationality?:string}
export function recruitingProfile(p:MarketPlayerProfile){
 const established=p.matches>=12&&(p.overall>=71||p.form>=14||p.prestige>=5)
 const recognized=p.overall>=76||p.prestige>=6||p.fame>=7||p.caps>=3
 return {established,recognized,featured:established&&recognized&&p.age>=30}
}
type Recruiting=ReturnType<typeof recruitingProfile>
const gulf=(market:TransferMarket)=>market==='saudita'||market==='catar'||market==='emirados'
export function marketBudget(club:Club,p:MarketPlayerProfile,recruiting:Recruiting,dp:boolean){
 const market=transferMarket(club)
 if(gulf(market)){
  const strength=club.tier>=4?1.12:1
  return strength*(recruiting.featured?(market==='saudita'?1.60:1.29):p.age>=32?1.05:.96)
 }
 if(market==='mls')return dp?1.68:1.03
 if(market==='brasil')return recruiting.established&&p.age>=30?1.12:1
 return 1
}
export function veteranInterest(club:Club,p:MarketPlayerProfile,dp:boolean,returning:boolean):string|undefined{
 const market=transferMarket(club)
 if(dp)return 'A diretoria separou uma vaga especial de Jogador Designado (DP): quer um nome de destaque e pode oferecer um salário acima do orçamento normal do elenco.'
 if(p.age<31)return
 switch(market){
  case 'saudita':return 'A direção procura um veterano para dar experiência ao elenco. O orçamento do clube permite uma proposta salarial mais alta no simulador.'
  case 'catar':return 'O clube quer um jogador experiente para liderar o elenco, com um contrato curto e salário competitivo.'
  case 'emirados':return 'O clube quer experiência e oferece um contrato curto para medir sua adaptação à liga.'
  case 'mls':return 'A diretoria busca experiência, mas essa proposta usa o orçamento normal do elenco. Nem todo contrato da MLS é de Jogador Designado.'
  case 'asia':return 'O clube busca experiência e cobra adaptação à intensidade da liga. A vaga no time depende do rendimento.'
  case 'brasil':return returning?'Clube brasileiro oferece a volta ao país. A proposta valoriza adaptação, proximidade da família e experiência.':'A diretoria quer manter um veterano em atividade no futebol brasileiro, com salário dentro do orçamento local.'
 }
}

interface WageBand { juniorScale:number; regularScale:number; monthlyFloor:number; monthlyCeiling:number; feeCeiling:number }
function wageBand(club:Club,dp:boolean):WageBand{
 switch(transferMarket(club)){
  case 'brasil':return club.league==='Série B'
   ? {juniorScale:1.4,regularScale:5.5,monthlyFloor:5500,monthlyCeiling:135000,feeCeiling:27000000}
   : {juniorScale:1.7,regularScale:9.2,monthlyFloor:13000,monthlyCeiling:480000,feeCeiling:205000000}
  case 'saudita':return {juniorScale:1.2,regularScale:7.1,monthlyFloor:40000,monthlyCeiling:1350000,feeCeiling:470000000}
  case 'catar':return {juniorScale:1.2,regularScale:5.8,monthlyFloor:33000,monthlyCeiling:720000,feeCeiling:210000000}
  case 'emirados':return {juniorScale:1.2,regularScale:5.4,monthlyFloor:28000,monthlyCeiling:650000,feeCeiling:185000000}
  case 'mls':return dp
   ? {juniorScale:1.2,regularScale:10.6,monthlyFloor:305000,monthlyCeiling:1750000,feeCeiling:175000000}
   : {juniorScale:1.2,regularScale:4.6,monthlyFloor:38000,monthlyCeiling:288000,feeCeiling:93000000}
  case 'asia':return {juniorScale:1.2,regularScale:4.1,monthlyFloor:23500,monthlyCeiling:355000,feeCeiling:116000000}
  default:
   if(club.league==='Premier League')return {juniorScale:2,regularScale:16,monthlyFloor:90000,monthlyCeiling:2900000,feeCeiling:910000000}
   if(club.league==='Eredivisie')return {juniorScale:2,regularScale:7.8,monthlyFloor:33000,monthlyCeiling:680000,feeCeiling:290000000}
   if(club.league==='Liga Portugal')return {juniorScale:1.6,regularScale:7,monthlyFloor:26000,monthlyCeiling:700000,feeCeiling:320000000}
   return club.country==='Argentina'
   ? {juniorScale:1.5,regularScale:5,monthlyFloor:11000,monthlyCeiling:185000,feeCeiling:89000000}
   : {juniorScale:1.25,regularScale:club.tier>=5?10.2:7.6,monthlyFloor:26000,monthlyCeiling:1700000,feeCeiling:900000000}
 }
}
const europeanAccess=new Set(['Alemanha','Áustria','Bélgica','Bulgária','Chipre','Croácia','Dinamarca','Eslováquia',
 'Eslovênia','Espanha','Estônia','Finlândia','França','Grécia','Hungria','Irlanda','Islândia','Itália','Letônia',
 'Liechtenstein','Lituânia','Luxemburgo','Malta','Noruega','Países Baixos','Polônia','Portugal','República Tcheca',
 'Romênia','Suécia','Suíça','Tchéquia'])

/** Referências arredondadas do jogo, não regras de visto ou salários reais de clubes. */
export function professionalOfferFloor(club:Club,profile:MarketPlayerProfile):number {
 // MLS 2026: referência do elenco sênior, distinta de reserva e vagas DP.
 if(club.league==='MLS'&&profile.age>=18)return 50000
 // A regra publicada no Staatscourant 2025, 6118 estendeu a faixa reduzida até os 20 anos.
 // Usamos a referência arredondada do IND (€300 mil/ano dos 18 aos 20,
 // €600 mil a partir dos 21), não uma regra de visto. O câmbio do jogo é R$6/€.
 if(club.league==='Eredivisie'&&profile.age>=18&&profile.nationality&&!europeanAccess.has(profile.nationality))
  return profile.age<21?150000:300000
 if(club.league==='Premier League'&&profile.age>=18)return 55000
 return 0
}
const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const toMoney=(n:number,unit:number)=>Math.round(n/unit)*unit
const roleFactor=(role:TransferQuoteInput['role'])=>role==='Para o time titular'?1.10:role==='Opção de elenco'?.88:1

export interface TransferQuoteInput {
 club:Club
 profile:MarketPlayerProfile
 strength:number
 remaining:number
 valuation:number
 agencyMultiplier?:number
 dp?:boolean
 role?:'Para o time titular'|'Disputa por vaga'|'Opção de elenco'
}
export interface TransferTerms { salary:number; bonus:number; fee:number }

/** Salário mensal, luvas brutas do atleta e taxa entre clubes são valores separados, em BRL. */
export function quoteTransferTerms(input:TransferQuoteInput,rng:()=>number):TransferTerms {
 const {club,profile,strength,remaining,valuation}=input
 const market=transferMarket(club)
 const recruiting=recruitingProfile(profile)
 const dp=input.dp===true&&market==='mls'&&recruiting.featured
 const band=wageBand(club,dp)
 const budget=marketBudget(club,profile,recruiting,dp)
 const junior=profile.age<19
 const initial=band.monthlyFloor*.55+club.salary*(junior?band.juniorScale:band.regularScale)
 const performance=bound(.60+strength/195+profile.form*.013+Math.min(30,profile.matches)*.004,.74,1.78)
 const lateCareer=profile.age>=34&&!recruiting.featured?Math.max(.67,1-(profile.age-33)*.062):1
 const wagesForLevel=junior?1:bound(.78+(profile.overall-61)*.026+Math.min(10,profile.caps)*.014,.72,1.92)
 const marketFloor=professionalOfferFloor(club,profile)
 // Um grande clube não oferece salário de estrela para contratar uma
 // opção de elenco em desenvolvimento. Não confundir com o orçamento de
 // contratações veteranas do Golfo ou com a vaga DP da MLS.
 const rotationWage=market==='outros'&&club.tier>=5&&profile.age>=19&&profile.age<30&&input.role==='Opção de elenco'
  ? 1-bound((81-profile.overall)*.022,0,.20):1
 const wageFloor=Math.max(marketFloor,junior?club.salary:band.monthlyFloor)
 // Evite que um único mês supere a avaliação do passe numa compra ordinária.
 // Contrato livre, salário mínimo da liga e contratação veterana/premium têm lógica própria.
 const regularPaidMove=remaining>0&&valuation>0&&profile.age>=20&&profile.age<30&&!dp&&!gulf(market)
 const ceiling=regularPaidMove?Math.min(band.monthlyCeiling,Math.max(wageFloor,Math.floor(valuation/100)*100)):band.monthlyCeiling
 const salary=toMoney(bound(initial*performance*wagesForLevel*(.93+.14*rng())*(input.agencyMultiplier??1)*budget*lateCareer*roleFactor(input.role)*rotationWage,
  wageFloor,ceiling),100)
 // Luvas podem compensar um passe livre, mas não são nem repassam o pagamento ao clube.
 const playerLeverage=.75+profile.prestige*.034+profile.fame*.024
 const bonusMonths=(remaining<=0?1.55:0.65)+rng()*(remaining<=0?3.4:2.4)
 const bonus=toMoney(Math.min(6000000,salary*bonusMonths*playerLeverage),100)
 const feePressure=.65+bound(remaining,0,5)*.17+rng()*.29
 const destinationBudget=bound(.32+club.tier*.16+band.monthlyCeiling/800000,.55,1.8)
 const fee=remaining<=0?0:toMoney(Math.min(1000000000,band.feeCeiling*(.45+club.tier*.11),Math.max(0,valuation)*feePressure*destinationBudget),1000)
 return {salary,bonus,fee}
}

// Renovar é uma proposta nova. Um grande contrato salvo nunca vira um corte silencioso.
export function quoteRenewalSalary(currentSalary:number,club:Club|undefined,profile:MarketPlayerProfile,strength:number,rng:()=>number,expired=false) {
 // Uma renovação oferecida agora segue a faixa atual, sem regravar um acordo ativo.
 const dutchFloor=club?.league==='Eredivisie'?professionalOfferFloor(club,profile):0
 const raised=Math.max(dutchFloor,currentSalary+1,Math.round(currentSalary*(1.03+rng()*.12)))
 if(!club||profile.age<19)return raised
 const comparable=quoteTransferTerms({club,profile,strength,remaining:1,valuation:0},rng).salary
 // Só a nova oferta pode cair: o contrato atual não é tocado. Veterano de
 // baixo rendimento fora da faixa não recebe aumento automático todo ano.
 if(expired&&profile.age>=32&&!recruitingProfile(profile).featured&&profile.form<12&&currentSalary>comparable*1.55){
  const retention=bound(.88-(profile.age-32)*.02+profile.form*.004,.68,.93)
  return Math.min(10000000,Math.max(dutchFloor,comparable,Math.round(currentSalary*retention)))
 }
 return Math.min(10000000,Math.max(raised,Math.round(comparable*.82)))
}
