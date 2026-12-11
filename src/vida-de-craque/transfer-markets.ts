import type { Club } from './clubs.ts'
import { MARKET_BALANCE } from './market-balance.ts'
import { LIFE_FINANCE_BALANCE } from './life-finance-balance.ts'
import { roundTransferQuote } from './transfer-currency.ts'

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
export type MarketPlayerProfile={
 age:number;overall:number;form:number;matches:number;prestige:number;fame:number;caps:number;nationality?:string
 potential?:number;minutes?:number;goals?:number;assists?:number;trust?:number;role?:'reserva'|'disputa'|'titular'
 clubMatches?:number;starts?:number;averageRating?:number
}
const markets=MARKET_BALANCE
const minutesOf=(p:MarketPlayerProfile)=>p.minutes??p.matches*(p.role==='reserva'?28:65)
const tierRule=(tier:number)=>markets.tiers[Math.max(1,Math.min(6,tier)) as keyof typeof markets.tiers]
export const recruitingTier=(tier:number)=>tierRule(tier).label
export const belowRecruitingConfidence=(p:MarketPlayerProfile)=>p.role==='reserva'&&(p.trust??45)<markets.scouting.lowTrust
function promising(p:MarketPlayerProfile){
 return p.age<=markets.scouting.youngUntil&&(p.potential??p.overall)>=markets.scouting.youngPotential
}
export function canRecruitAbroad(p:MarketPlayerProfile){
 return p.age>=18&&!belowRecruitingConfidence(p)&&
  (p.overall>=markets.scouting.abroadFloor||promising(p)&&p.overall>=markets.scouting.abroadYouthFloor)&&
  (minutesOf(p)>=markets.scouting.abroadMinMinutes||p.caps>=2)
}
export function recruitmentScore(p:MarketPlayerProfile){
 const upside=promising(p)?bound(((p.potential??p.overall)-p.overall)*.19,0,markets.scouting.potentialMaxBonus):0
 const exposure=bound(p.fame*.13+p.caps*.12,0,3.2)
 const playing=bound(minutesOf(p)/markets.scouting.seniorMinutes,0,1)*3.2
 const contribution=bound(((p.goals??0)+(p.assists??0))*.2,0,3)
 const roleImpact=p.role==='reserva'?-2:p.role==='titular'?1:0
 return p.overall+upside+exposure+playing+contribution+bound((p.trust??45)-45,-35,45)*.055+
  bound(p.form,0,25)*.13+roleImpact-(p.age>=35?Math.min(4,(p.age-34)*.7):0)
}
/** Overall is a hard screen; scoring and fame rank candidates who clear it, never replace it. */
export function clubCanRecruit(club:Pick<Club,'tier'>,p:MarketPlayerProfile,originTier:number){
 if(belowRecruitingConfidence(p)&&club.tier>originTier)return false
 const threshold=tierRule(club.tier)
 const youthSlack=promising(p)&&club.tier<=5?markets.scouting.youthSlack:0
 const minutes=minutesOf(p)
 if(p.overall<threshold.overall-youthSlack)return false
 if(club.tier===1&&club.tier<=originTier)return true
 if(minutes<threshold.minutes*(p.caps>=3?.6:promising(p)?.75:1))return false
 return recruitmentScore(p)>=threshold.overall+(club.tier>originTier?1.6:0)
}
export function recruitingProfile(p:MarketPlayerProfile){
 const established=p.matches>=12&&minutesOf(p)>=750&&p.overall>=67&&(p.overall>=71||p.form>=14||p.prestige>=5)
 const recognized=p.overall>=76||p.overall>=71&&(p.fame>=7||p.caps>=3)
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

function wageBand(club:Club,dp:boolean){
 const bands=markets.wages
 switch(transferMarket(club)){
  case 'brasil':return club.league==='Série B'?bands.brazilB:bands.brazilA
  case 'mls':return dp?bands.mlsDP:bands.mls
  case 'saudita':return bands.saudita
  case 'catar':return bands.catar
  case 'emirados':return bands.emirados
  case 'asia':return bands.asia
  default:
   if(club.league==='Premier League')return bands.england
   if(club.league==='Eredivisie')return bands.netherlands
   if(club.league==='Liga Portugal')return bands.portugal
   if(club.country==='Argentina')return bands.argentina
   return club.tier>=5?{...bands.europe,regularScale:bands.europeEliteScale}:bands.europe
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
export const salaryScaledPrice=(salary:number,months:number)=>Math.max(1_000,toMoney(salary*months,1_000))
const roleFactor=(role:TransferQuoteInput['role'])=>role==='Para o time titular'?1.10:role==='Opção de elenco'?.88:1

function premiumForPotential(p:MarketPlayerProfile){
 return p.age<=markets.scouting.youngUntil?1+bound((p.potential??p.overall)-p.overall,0,28)*.006:1
}
export function arrivalTrust(p:MarketPlayerProfile,originTier:number,club:Pick<Club,'tier'>,role:TransferQuoteInput['role'],foreign=false){
 const range=role==='Para o time titular'?markets.trust.starter:role==='Opção de elenco'?markets.trust.reserve:markets.trust.rotation
 const engagement=bound(((p.trust??45)-45)*.11,-4,5)+Math.min(5,minutesOf(p)/440)
 const expectation=bound((originTier-club.tier)*1.6,-4,4)+(foreign?-markets.trust.foreignAdjustment:0)
 return Math.round(bound((range[0]+range[1])/2+engagement+expectation,range[0],range[1]))
}
export function seasonFameGain(input:{
 overall:number;level:number;age:number;matches:number;minutes?:number;goals:number;assists:number;
 expectedContribution:number;titles:number;calledUp:boolean
}){
 const involvement=bound((input.minutes??input.matches*60)/1900,0,1)
 if(!input.matches||input.age<17)return 0
 const productivity=bound((input.goals+input.assists)-input.expectedContribution*Math.min(input.matches,24),
 0,markets.exposure.contributionCap/markets.exposure.productionWeight)*markets.exposure.productionWeight*involvement
 const stage=bound((input.overall-56)/18,0,1)
 const competitive=bound(.36+input.level*.12,.48,1.08)
 const trophies=Math.min(markets.exposure.trophyCap,input.titles*markets.exposure.trophyWeight)*involvement
 return Math.round(bound((stage*involvement*2.6+productivity+trophies)*competitive+(input.calledUp?3.5:0),0,markets.exposure.maxEarnedPerSeason))
}
export function earnedFameCeiling(overall:number,tier:number,caps:number){
 if(overall>=markets.exposure.minimumWorldStar&&tier>=4&&(caps>=3||overall>=86))return markets.exposure.maxRaw
 return bound(Math.round(31+(overall-50)*2.45+Math.max(0,tier-2)*6+Math.min(caps,10)*2),25,134)
}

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
export interface TransferTerms { salary:number; bonus:number; fee:number; releaseClause:number }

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
 const veteran=LIFE_FINANCE_BALANCE.veteran
 const ageLoss=Math.max(0,profile.age-veteran.start)
 const soughtAfter=recruiting.featured&&profile.overall>=veteran.primeOVR
 const lowLevel=bound((veteran.lowOVR-profile.overall)/22,0,.5)
 const veteranRate=soughtAfter?veteran.markedDemandDecay:veteran.decayPerYear*(1+lowLevel)
 const rotationPenalty=ageLoss>0&&input.role==='Opção de elenco'&&!soughtAfter?veteran.rolePenalty:0
 const lateCareer=Math.max(1-veteran.maxDecay,1-ageLoss*veteranRate-rotationPenalty)
 const clubWageShare=junior?1:bound(.78+club.tier*.07,.82,1.2)
 const upside=premiumForPotential(profile)
 const wagesForLevel=junior?upside:bound(.78+(profile.overall-61)*.026+Math.min(10,profile.caps)*.014,.72,1.92)*upside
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
 const salary=roundTransferQuote(initial*performance*wagesForLevel*(.93+.14*rng())*(input.agencyMultiplier??1)*budget*lateCareer*roleFactor(input.role)*rotationWage*clubWageShare,
  club.country,'monthly',{min:wageFloor,max:ceiling})
 // Luvas podem compensar um passe livre, mas não são nem repassam o pagamento ao clube.
 const playerLeverage=.75+profile.prestige*.034+profile.fame*.024
 const bonusMonths=(remaining<=0?1.55:0.65)+rng()*(remaining<=0?3.4:2.4)
 const bonus=roundTransferQuote(salary*bonusMonths*playerLeverage,club.country,'bonus',{max:6_000_000})
 const feePressure=.65+bound(remaining,0,5)*.17+rng()*.29
 const destinationBudget=bound(.32+club.tier*.16+band.monthlyCeiling/800000,.55,1.8)
 const fee=remaining<=0?0:roundTransferQuote(Math.max(0,valuation)*feePressure*destinationBudget,club.country,'fee',{max:Math.min(1_000_000_000,band.feeCeiling*(.45+club.tier*.11))})
 const contractYears=profile.age>=markets.contracts.veteranAge?2:profile.age<markets.contracts.seniorAge?2:4
 const releaseClause=roundTransferQuote(Math.max(fee*1.2,valuation*(1.12+.11*club.tier)*upside,salary*12*contractYears),club.country,'fee',
  {min:markets.contracts.minimumClause,max:markets.contracts.maximumClause})
 return {salary,bonus,fee,releaseClause}
}

/** Avalia participação e rendimento na última temporada, sem usar a fama ou
 * o valor estimado do passe como substitutos da produção dentro de campo. */
export function veteranRenewalStanding(p:MarketPlayerProfile){
 const minutes=minutesOf(p)
 const possible=(p.clubMatches??Math.max(32,p.matches))*90
 const minuteShare=bound(minutes/Math.max(90,possible),0,1)
 const trustedStarter=p.role==='titular'&&(p.trust??50)>=62
 const credits=(p.goals??0)+(p.assists??0)
 const performance=p.averageRating??(credits>0?6.25+Math.min(1.5,credits*90/Math.max(90,minutes)*1.6):6.25+Math.min(1.1,p.form*.053))
 if(minuteShare>=.54&&minutes>=1500&&p.matches>=20&&performance>=7.35&&
    (trustedStarter||p.role!=='reserva'&&(p.starts??0)>=18))return 'destaque'
 if(p.matches<12||minutes<900||minuteShare<.24||performance<6.4||
    p.role==='reserva'&&minuteShare<.46)return 'rotacao'
 return 'regular'
}

// Renovar é uma proposta nova. Um grande contrato salvo nunca vira um corte silencioso.
export function quoteRenewalSalary(currentSalary:number,club:Club|undefined,profile:MarketPlayerProfile,strength:number,rng:()=>number,expired=false) {
 const dutchFloor=club?.league==='Eredivisie'?professionalOfferFloor(club,profile):0
 const variation=rng()
 const raised=roundTransferQuote(currentSalary*(1.03+variation*.12),club?.country,'monthly',{min:Math.max(dutchFloor,currentSalary+1),max:10_000_000})
 if(!club||profile.age<19)return raised
 const comparable=quoteTransferTerms({club,profile,strength,remaining:1,valuation:0},rng).salary
 if(!expired||profile.age<markets.contracts.veteranAge)
  return roundTransferQuote(comparable*.82,club.country,'monthly',{min:raised,max:10_000_000})
 const standing=veteranRenewalStanding(profile)
 const floor=Math.max(professionalOfferFloor(club,profile),wageBand(club,false).monthlyFloor)
 // Um destaque pode renovar acima do comparável (inclusive um destaque real da
 // MLS), mas não há reajuste progressivo se o salário anterior já está inflado.
 const premium=standing==='destaque'?(transferMarket(club)==='mls'&&recruitingProfile(profile).featured?1.65:1.27):
  standing==='regular'?1.07:.87
 // Corrija salários que ficaram fora da faixa ao longo de várias renovações,
 // sem jogar um contrato de referência diretamente no piso após um único ano.
 const retentionFloor=standing==='destaque'?Math.max(.65,.85-(profile.age-32)*.024):
  standing==='regular'?Math.max(.55,.77-(profile.age-32)*.025):Math.max(.45,.65-(profile.age-32)*.026)
 const bandTop=Math.max(floor,comparable*premium,currentSalary*retentionFloor)
 const target=standing==='destaque'?Math.max(currentSalary*(1.025+variation*.05),comparable*.9):
  standing==='regular'?currentSalary*Math.max(.88,1-Math.max(0,profile.age-34)*.018):
  currentSalary*Math.max(.65,.88-Math.max(0,profile.age-32)*.025)
 const ceiling=standing==='destaque'?bandTop:Math.min(currentSalary,bandTop)
 return roundTransferQuote(target,club.country,'monthly',{min:floor,max:Math.max(floor,Math.min(10_000_000,ceiling))})
}
