import { COMMERCIAL_BRANDS, commercialBrand, type CommercialBrand, type CommercialGrade } from './commercial-brands.ts'
import {clubById,clubByName} from './clubs.ts'
import type {Career,SeasonSummary} from './engine.ts'

export type CommercialSlot='principal'|'secundario'
export type CommercialStage='Iniciante'|'Promessa'|'Consolidado'|'Estrela internacional'|'Lenda'
export type CommercialTerms={
 annual:number;monthly:number;duration:number;signingBonus:number;performanceBonus:number;campaigns:number;hours:number;
 followers:number;reputation:number;fame:number;physical:number;mental:number;exclusivity:string;
 terminationFee:number;obligations:string;strict:boolean;international:boolean
}
export type CommercialContract={id:string;brandId:string;slot:CommercialSlot;startSeason:number;startMonth:number;endSeason:number;terms:CommercialTerms;relationship:number}
export type CommercialOffer={id:string;brandId:string;slot:CommercialSlot;season:number;kind:'proposta'|'renovacao';terms:CommercialTerms;relationship:number;negotiation?:'accepted'|'rejected';negotiated?:true;blocked?:string}
export type CommercialLog={
 season:number;action:'signed'|'renewed'|'earned'|'bonus'|'ended'|'declined'|'negotiated'|'breach'|'campaign'|'crisis'|'gift'|'warning'|'recovered';
 brandId?:string;slot?:CommercialSlot;amount?:number;text:string
}
type BrandReview={season:number;strikes:number;ceiling:number;outcome:'warning'|'blocked'|'recovered'}
type CommercialReview={season:number;incidents:number;brands:Record<string,BrandReview>}
export type CommercialState={
 version:1;principal?:CommercialContract;secundario?:CommercialContract;
 relationships:Record<string,number>;history:CommercialLog[];totalEarned:number;everSigned?:true;
 lastOfferSeason?:number;review?:CommercialReview;window?:{season:number;offers:CommercialOffer[];closed:string[];timing?:'academy'|'senior';welcome?:'pending'|'seen'};paidThrough?:{season:number;month:number}
}
export type CommercialAction={kind:'sign'|'renew'|'decline'|'decline-all'|'negotiate-money'|'negotiate-time'|'terminate';slot:CommercialSlot;offerId?:string}
export type CommercialNews={action:'signed'|'renewed'|'ended'|'declined'|'breach'|'campaign'|'crisis';headline:string;summary:string;tone:'boa'|'ruim'|'mista';brandId:string;eventId:string}
export type CommercialEffects={followers:number;reputation:number;fame:number;physical:number;mental:number}
export type CommercialTransition={state:CommercialState;cashDelta:number;movements:{label:string;amount:number}[];effects?:CommercialEffects;message:string;news?:CommercialNews;otherNews?:CommercialNews[]}
type CareerFields='year'|'age'|'seed'|'level'|'club'|'clubId'|'name'|'stats'|'mode'|'fame'|'marketValue'|'evolution'|'publicLife'|'seasonReports'|'seasonHistory'|'trophies'|'injuries'|'nationalCaps'|'completed'|'chronologyVersion'|'professionalContractSeason'|'pendingFixture'|'pendingGoalMoment'|'pendingPostMatchPress'|'money'|'sponsor'|'nightlife'
export type CommercialCareer=Pick<Career,CareerFields>&{commercial?:CommercialState}
const slots:CommercialSlot[]=['principal','secundario']
const clamp=(x:number,min=0,max=100)=>Math.max(min,Math.min(max,x))
const bounded=(x:number)=>Math.round(clamp(x,0,100))
const recordLimit=110
const stateOf=(c:CommercialCareer):CommercialState=>c.commercial??{version:1,relationships:{},history:[],totalEarned:0}
const clock=(c:CommercialCareer)=>c.year+1
const open=(c:CommercialCareer)=>!c.completed&&!c.pendingFixture&&!c.pendingGoalMoment&&!c.pendingPostMatchPress
const money=(n:number)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.round(n)))
const fixed=(n:number,step=100)=>Math.round(n/step)*step
const fm=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
const rate=(s:string)=>{
 let h=2166136261
 for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}
const stageNames:CommercialStage[]=['Iniciante','Promessa','Consolidado','Estrela internacional','Lenda']
const weight:Record<CommercialGrade,number>={'Muito baixo':0,'Baixo':1,'Médio':2,'Alto':3,'Muito alto':4,'Elite':5}
const exposure=(c:CommercialCareer)=>c.publicLife?.followers??Math.round(180+c.fame*63)
const scandals=(c:CommercialCareer)=>(c.publicLife?.counts?.scandals??0)+Math.min(4,c.publicLife?.offPitchControversies??0)
// Count only publicly recorded behavior, not rumor, refused invites or private encounters.
const incidentCount=(c:CommercialCareer)=>{
 const p=c.publicLife
 // Older saves can infer provocative replies from stories; use the same fallback as the social engine.
 const replies=p?.publicReplies??p?.stories?.filter(x=>x.kind==='polemica'&&/^(Rebater|Responder|Usar a repercussão|Dar entrevista)/.test(x.choice)).length??0
 return replies+(p?.partyStats?.scandals??0)+(p?.offPitchControversies??0)
}
const newIncidents=(c:CommercialCareer,s:CommercialState,season:number)=>s.review?.season===season?
 Math.max(0,incidentCount(c)-s.review.incidents):0
export function commercialReputationPolicy(brand:CommercialBrand){
 return brand.strict||brand.sector==='humanitario'?'rigorosa':
  brand.sector==='energetico'||brand.sector==='apostas'?'tolera exposição':'equilibrada'
}
function reputationPressure(c:CommercialCareer,brand:CommercialBrand,incidents:number):0|1|2{
 const profile=commercialReputationPolicy(brand),strict=profile==='rigorosa',tolerant=profile==='tolera exposição'
 const image=c.publicLife?.image??c.stats.reputacao,heat=c.publicLife?.heat??0
 const severeImage=strict?42:tolerant?14:26,reviewImage=strict?59:tolerant?30:45
 const reviewHeat=strict?51:tolerant?74:60,severeHeat=strict?74:tolerant?90:82
 if(heat>=severeHeat||image<severeImage&&(heat>=(tolerant?63:50)||incidents>=2)||
  incidents>=3&&heat>=reviewHeat)return 2
 if(heat>=reviewHeat||image<reviewImage&&(heat>=20||image<severeImage)||incidents>=(strict?2:3))return 1
 return 0
}
function refusedByReputation(c:CommercialCareer,s:CommercialState,brand:CommercialBrand,season:number){
 const review=s.review?.brands[brand.id],pressure=reputationPressure(c,brand,newIncidents(c,s,season))
 return review?.outcome==='blocked'&&(review.season>=season-1||pressure>0)||
  pressure===2&&commercialReputationPolicy(brand)!=='tolera exposição'
}
const price=(c:CommercialCareer)=>c.marketValue??0
const latestReport=(c:CommercialCareer)=>c.seasonReports?.at(-1)
const latestSeason=(c:CommercialCareer)=>c.seasonHistory?.at(-1)
const ovr=(c:CommercialCareer)=>c.evolution?.seasonOverall??Math.round(c.stats.talento*.5+c.stats.fisico*.28+c.stats.mental*.22)
const country=(c:CommercialCareer)=>(clubById(c.clubId??'')??clubByName(c.club))?.country
/** Repeated first-team exposure can interest major brands even before a national call. */
function sustainedSpotlight(c:CommercialCareer){
 const current=clock(c),audience=exposure(c)
 const recent=(c.seasonReports??[]).filter(report=>report.season>=current-3&&report.season<current&&
  (report.stage==='Profissional'||report.stage==='Veterano')&&report.minutes>=1250&&report.averageRating>=6.8)
 return c.age>=23&&c.level>=4&&ovr(c)>=76&&c.fame>=80&&(c.publicLife?.image??c.stats.reputacao)>=62&&
  (c.publicLife?.heat??0)<65&&audience>=14_000&&new Set(recent.map(report=>report.season)).size>=2
}
export function commercialStage(c:CommercialCareer):CommercialStage{
 const fame=c.fame, followers=exposure(c), overall=ovr(c), reputation=c.publicLife?.image??c.stats.reputacao
 const summary=latestSeason(c), report=latestReport(c)
 const performance=report?clamp(report.averageRating-6, -1, 2)*4:0
 const clubs=(clubById(c.clubId??'')??clubByName(c.club))
 const league=clubs?.league??''
 const academy=summary?.squadTrack==='academy'
 const stage=overall*.37+clamp(fame,0,150)*.19+Math.log10(1+followers)*2.25+
  Math.log10(1+price(c))*1.45+reputation*.115+Math.min(c.trophies,10)*1.1+
  Math.min(c.nationalCaps??0,7)*1.3+Math.max(0,c.level-1)*2+performance-
  Math.min(10,c.injuries*.35+scandals(c)*.65)-Math.min(5,(c.publicLife?.heat??0)*.045)-
  (academy?7:/Série B|Segunda|Championship|2\. Bundesliga/i.test(league)?3:0)+(c.age>=27?2:0)+(c.stats.disciplina>=77?2:0)
 if(c.age>=28&&stage>=104&&followers>=200_000&&(c.nationalCaps??0)>=2&&c.trophies>=5)return 'Lenda'
 if(c.age>=22&&((stage>=81&&fame>=72&&(followers>=55_000||(c.nationalCaps??0)>=2))||stage>=74&&sustainedSpotlight(c)))return 'Estrela internacional'
 if(c.age>=19&&stage>=58)return 'Consolidado'
 if(stage>=42)return 'Promessa'
 return 'Iniciante'
}
// Conservative game eligibility, not a statement about real laws or permissions.
const alcoholMarkets=new Set(['Brasil','Portugal','Inglaterra','Espanha','Itália','Países Baixos','Alemanha','Estados Unidos','Canadá','Argentina','Japão'])
const bettingMarkets=new Set(['Brasil','Portugal','Inglaterra','Espanha','Países Baixos','Alemanha','Argentina'])
export function commercialBrandEligible(brand:CommercialBrand,c:CommercialCareer){
 if(!brand.adult)return true
 const market=country(c)
 return c.age>=((market==='Estados Unidos'||market==='Canadá')?21:18)&&!!market&&
  (brand.adult==='alcool'?alcoholMarkets:bettingMarkets).has(market)
}
export const commercialConflict=(a:string|undefined,b:string|undefined)=>{
 const x=commercialBrand(a),y=commercialBrand(b)
 const complementary=x?.sector==='higiene'&&y?.sector==='higiene'&&x.id!==y.id
 return !!x&&!!y&&(x.id===y.id||x.sector===y.sector&&!complementary)
}
const lastContract=(s:CommercialState,slot:CommercialSlot)=>s[slot]
// Historic seasonal endorsement reserves the primary slot only during its actual booked season.
const legacyPrimary=(c:CommercialCareer,season:number)=>c.publicLife?.deal?.season===season?c.publicLife.deal.name:undefined
export const commercialTerminationFee=(x:CommercialContract,season:number)=>x.terms.terminationFee*Math.max(0,x.endSeason-season+1)
const active=(contract:CommercialContract|undefined,season:number)=>!!contract&&contract.startSeason<=season&&contract.endSeason>=season
export function commercialActiveContracts(c:CommercialCareer,season=clock(c)):CommercialContract[]{
 const s=stateOf(c)
 return slots.flatMap(slot=>s[slot]&&active(s[slot],season)?[s[slot]!]:[])
}
const currentRelation=(s:CommercialState,brandId:string)=>s.relationships[brandId]??50
export const commercialRelationLabel=(n:number)=>n<20?'Relação crítica':n<40?'Insatisfeito':n<60?'Relação regular':n<80?'Satisfeito':'Parceiro estratégico'
function addLog(s:CommercialState,x:CommercialLog):CommercialState{
 return {...s,history:[...s.history,x].slice(-recordLimit)}
}
export function adjustCommercialRelationship(state:CommercialState|undefined,brandId:string,delta:number,_season:number):CommercialState{
 const s=state??{version:1 as const,relationships:{},history:[],totalEarned:0}
 if(!commercialBrand(brandId)||!Number.isFinite(delta))return s
 const ceiling=s.review?.brands[brandId]?.ceiling??100
 const relationship=Math.min(ceiling,bounded(currentRelation(s,brandId)+delta))
 return {...s,relationships:{...s.relationships,[brandId]:relationship},
  ...(s.principal?.brandId===brandId?{principal:{...s.principal,relationship}}:{}),
  ...(s.secundario?.brandId===brandId?{secundario:{...s.secundario,relationship}}:{})}
}
function quote(c:CommercialCareer,s:CommercialState,brand:CommercialBrand,slot:CommercialSlot,season:number,stage:number,relationship:number):CommercialTerms{
 const base=[.055,.16,.47,1.0,1.34][stage]
 const form=latestReport(c)?.averageRating??6.7
 const track=sustainedSpotlight(c)
 const audienceLift=stage>=2&&track?clamp(Math.log10(Math.max(1,exposure(c)/14_000))*.046+.04,0,.12):0
 const market=clamp((form-6.6)*.06+(relationship-50)*.0022+audienceLift,-.23,.26)
 const rand=rate([c.seed,season,brand.id,'condicoes'].join('|'))
 const profile=commercialReputationPolicy(brand)
 const pressure=reputationPressure(c,brand,newIncidents(c,s,season))
 const probation=s.review?.brands[brand.id]?.outcome==='warning'
 const discount=pressure===2?.72:pressure===1||probation?profile==='tolera exposição'?.90:.83:1
 const annual=brand.annual===0?0:Math.max(2_400,fixed(brand.annual*base*(.81+rand*.38+market)*(slot==='principal'?1:.49)*discount,1200))
 const workload=weight[brand.workload],risk=weight[brand.risk]
 const international=stage>=3&&weight[brand.prestige]>=3
 const duration=annual>0&&c.age<=37?(stage===4&&rand>.86&&c.year<=22?3:
  c.year+2<25&&(stage>=2&&rand>.60||stage>=3&&rand>.40)?2:1):1
 return {annual,monthly:annual/12,duration,performanceBonus:annual?fixed(annual*(.055+workload*.015),100):0,
  signingBonus:annual?fixed(annual*(.042+rand*.042),100):0,campaigns:slot==='principal'?workload+1:Math.max(1,workload-1),
  hours:Math.max(2,workload*3+(slot==='principal'?2:-1)),followers:Math.round((400+weight[brand.prestige]*1700)*(stage*.47+.25)*(slot==='principal'?1:.6)),
  reputation:brand.sector==='humanitario'?7:Math.max(-7,5-risk*3),fame:(international?2:1)+(slot==='principal'?1:0),
  physical:workload>=4?4:Math.max(0,workload-1),mental:Math.max(1,workload+(risk>=4?2:0)),
  exclusivity:brand.sector==='higiene'?'Cuidados com o cabelo e com a pele podem coexistir se forem campanhas distintas.':
   'Sem publicidade simultânea para outra empresa da mesma categoria.',terminationFee:annual?fixed(annual*(brand.strict?.23:.12),100):0,
  obligations:brand.obligation+' Bônus por desempenho exige ao menos seis meses de vínculo.',strict:!!brand.strict,international}
}
const basic=new Set(['claren-men','zavra','felipe','rays','nivora','unihope','gatorix'])
const promised=new Set(['ambrix','heinberg','volkwagen','beast-energy','kevin-klain','playsphere','burger-crown','macronalds','betaro','bet360','pepzy','red-bison'])
function minimumStage(brand:CommercialBrand){
 if(basic.has(brand.id))return 0
 if(promised.has(brand.id))return 1
 if(brand.prestige==='Elite')return 3
 return 2
}
function openWindow(c:CommercialCareer,s:CommercialState,season:number,cadence?:'welcome'|'return'|'regular'):NonNullable<CommercialState['window']>{
 const starter=cadence==='welcome'&&c.age<=20&&c.professionalContractSeason!==undefined&&season-c.professionalContractSeason<=1
 const idx=stageNames.indexOf(commercialStage(c)),draw=rate(c.seed+'|'+season+'|janela-comercial')
 const score=latestReport(c)?.averageRating??6.7
 const spotlight=idx>=3&&sustainedSpotlight(c)
 const quota=cadence==='welcome'||cadence==='return'?2:
  cadence==='regular'?
   // Not a standing seasonal obligation: sporting form helps and quiet years are intentional.
   draw<clamp([.19,.25,.31,.40,.47][idx]+(spotlight?.16:0)+(score-6.6)*.12-(scandals(c)>2?.1:0),.09,.68)?(draw<.12||spotlight&&draw<.28?3:2):0:
   draw<clamp([.31,.57,.75,.88,.94][idx]+(score-6.6)*.08-(scandals(c)>2?.12:0),.10,.98)?(draw<.26?4:3):0
 const free=slots.filter(slot=>!active(s[slot],season)&&(slot!=='principal'||!legacyPrimary(c,season)))
 const extended=slots.flatMap((slot)=>{
  const old=s[slot],brand=commercialBrand(old?.brandId)
  if(!free.includes(slot)||!old||old.endSeason!==season-1||!brand||!commercialBrandEligible(brand,c)||refusedByReputation(c,s,brand,season))return []
  const relation=currentRelation(s,brand.id)
  if(relation<25||brand.strict&&(c.publicLife?.heat??0)>=75||rate([c.seed,season,brand.id,'renovar'].join('|'))<clamp(.48-relation*.005+(score<6.3?.15:0),.04,.65))return []
  const terms=quote(c,s,brand,slot,season,idx,relation)
  const adjusted=score<6.5?fixed(terms.annual*.83,1200):terms.annual
  return [{id:[season,slot,brand.id,'r'].join('-'),brandId:brand.id,slot,season,kind:'renovacao' as const,relationship:relation,
   terms:{...terms,annual:adjusted,monthly:adjusted/12}}]
 })
 const selected=new Set([...extended.map(x=>x.brandId),...commercialActiveContracts({...c,commercial:s},season).map(x=>x.brandId)])
 const pool=COMMERCIAL_BRANDS.filter(brand=>!selected.has(brand.id)&&idx>=minimumStage(brand)&&commercialBrandEligible(brand,c)&&
  (!starter||basic.has(brand.id)&&!brand.adult&&brand.annual>0&&weight[brand.prestige]<=2)&&
  (c.age>=17||basic.has(brand.id))&&(!brand.strict||(c.publicLife?.heat??0)<65)&&!refusedByReputation(c,s,brand,season))
  .filter(brand=>free.some(slot=>!commercialConflict(brand.id,s[otherSlot(slot)]&&active(s[otherSlot(slot)],season)?s[otherSlot(slot)]!.brandId:undefined)))
  .map(brand=>({brand,order:rate([c.seed,season,c.club,brand.id,'mercado'].join('|'))+
   (minimumStage(brand)===idx?.14:0)+(spotlight&&weight[brand.prestige]>=4?.17:0)+(s.history.some(e=>e.season===season-1&&e.brandId===brand.id)?-.27:0)+(currentRelation(s,brand.id)-50)*.002}))
  .sort((a,b)=>b.order-a.order)
 const offers:CommercialOffer[]=[...extended]
 if(free.length&&quota>offers.length)for(const {brand} of pool){
  const fits=(slot:CommercialSlot)=>{
   const other=s[otherSlot(slot)]
   return !active(other,season)||!commercialConflict(brand.id,other?.brandId)
  }
  const preferred=free[offers.length%free.length]
  const slot=fits(preferred)?preferred:free.find(fits)
  if(!slot)continue
  const relation=currentRelation(s,brand.id)
  offers.push({id:[season,slot,brand.id].join('-'),brandId:brand.id,slot,season,kind:'proposta',relationship:relation,terms:quote(c,s,brand,slot,season,starter?0:idx,relation)})
  if(offers.length>=quota)break
 }
 return {season,offers,closed:[]}
}
function otherSlot(slot:CommercialSlot):CommercialSlot{return slot==='principal'?'secundario':'principal'}
/** Persistir o resultado uma vez ao abrir a temporada. Nenhum sorteio usa o RNG esportivo. */
export function prepareCommercialState(c:CommercialCareer):CommercialState{
 const base=stateOf(c),season=clock(c)
 if(c.completed)return base
 // A pre-review save is valid. Start counting from its first observation instead of charging it for old stories.
 const s=base.review?base:{...base,review:{season,incidents:incidentCount(c),brands:{}}}
 const current=s.window?.season===season?s.window:undefined
 if(c.chronologyVersion!==1)return current?s:{...s,window:openWindow(c,s,season)}
 const isSenior=c.professionalContractSeason!==undefined&&c.professionalContractSeason<=season
 // Preserve any offers or refusals already saved, including those from earlier versions.
 if(current?.offers.length){
  if(!isSenior||current.timing==='senior')return s
  const canPresent=!current.closed.length&&!s.everSigned&&!s.history.length&&
   current.offers.some(offer=>!offerBlock(c,s,offer))
  return {...s,lastOfferSeason:season,window:{...current,timing:'senior',...(canPresent?{welcome:'pending' as const}:{})}}
 }
 if(!isSenior)return current?.timing==='academy'?s:{...s,window:{season,offers:[],closed:[],timing:'academy'}}
 if(current?.timing==='senior')return s
 const lastOffer=s.lastOfferSeason??(s.window?.offers.length?s.window.season:undefined)??
  s.history.slice().reverse().find(x=>x.action==='signed'||x.action==='renewed'||x.action==='declined'||x.action==='negotiated')?.season
 const cadence=lastOffer===undefined?'welcome':season-lastOffer>=4?'return':'regular'
 const window=openWindow(c,s,season,cadence)
 return {...s,...(window.offers.length?{lastOfferSeason:season}:lastOffer!==undefined?{lastOfferSeason:lastOffer}:{}),
  window:{...window,timing:'senior',...(cadence==='welcome'&&window.offers.length?{welcome:'pending' as const}:{})}}
}
export function dismissCommercialWelcome(c:CommercialCareer):CommercialState{
 const s=prepareCommercialState(c)
 return s.window?.welcome==='pending'?{...s,window:{...s.window,welcome:'seen'}}:s
}
function offerBlock(c:CommercialCareer,s:CommercialState,offer:CommercialOffer):string|undefined{
 const brand=commercialBrand(offer.brandId),season=clock(c),other=s[otherSlot(offer.slot)]
 if(!brand||!commercialBrandEligible(brand,c))return 'A marca não está disponível para sua idade ou mercado na simulação.'
 if(refusedByReputation(c,s,brand,season))return 'A marca suspendeu a proposta por risco de imagem. Uma fase sem novas polêmicas pode reabrir a negociação.'
 if(offer.slot==='principal'&&legacyPrimary(c,season))return 'O patrocínio anterior ocupa o espaço principal até encerrar a temporada.'
 if(active(s[offer.slot],season))return 'Este espaço já tem um contrato vigente. Aguarde ou rescinda pelo painel.'
 if(other&&active(other,season)&&commercialConflict(other.brandId,offer.brandId))return 'Cláusula de exclusividade com '+commercialBrand(other.brandId)?.name+'.'
}
export function sponsorshipPanelView(c:CommercialCareer){
 const s=prepareCommercialState(c),season=clock(c),contracts=c.completed?[]:commercialActiveContracts({...c,commercial:s},season)
 const offers=s.window?.season===season&&!c.completed?s.window.offers.filter(x=>!s.window!.closed.includes(x.id)).map(x=>({
  ...x,relationship:currentRelation(s,x.brandId),blocked:offerBlock(c,s,x)
 })):[]
 const last=c.completed?'Carreira encerrada.':!open(c)?'Termine o lance ou a entrevista em andamento.':undefined
 const reviewNotices=Object.entries(s.review?.brands??{}).flatMap(([brandId,r])=>{
  const brand=commercialBrand(brandId)
  if(!brand||r.season<season-1)return []
  const inForce=contracts.some(x=>x.brandId===brandId)
  const message=r.outcome==='warning'?
   'Alerta de imagem. '+(inForce?'O vínculo segue, mas a próxima oferta pode ser menor.':'Se houver nova oferta, ela pode ser menor.')+
    ' Escolhas que melhorem a imagem e uma temporada sem novas polêmicas ajudam a retomar a confiança.':
   r.outcome==='blocked'?'A marca suspendeu novas negociações. A confiança pode voltar após uma temporada de recuperação.':
   'A marca retirou o alerta após a recuperação da imagem.'
  return [{brandId,name:brand.name,outcome:r.outcome,message}]
 })
 return {season,blocked:last,welcomePending:s.window?.welcome==='pending'&&offers.some(x=>!x.blocked),stage:commercialStage(c),contracts:contracts.map(x=>({...x,terminationQuote:commercialTerminationFee(x,season)})),offers,history:s.history,reviewNotices,totalEarned:s.totalEarned,
  annual:contracts.reduce((a,k)=>a+k.terms.annual,0),monthly:contracts.reduce((a,k)=>a+k.terms.monthly,0),legacy:legacyPrimary(c,season)??c.sponsor,legacyPrimary:legacyPrimary(c,season)}
}
function emptyTransition(state:CommercialState,message:string):CommercialTransition{
 return {state,cashDelta:0,movements:[],message}
}
export function endCommercialAgreement(state:CommercialState,slot:CommercialSlot,season:number,message:string,action:'ended'|'breach'='ended'):CommercialState{
 const a=state[slot]
 return !a?state:addLog({...state,[slot]:undefined},{season,action,brandId:a.brandId,slot,text:message})
}
function contractImpact(c:CommercialCareer,o:CommercialOffer,brand:CommercialBrand):CommercialEffects{
 const r=rate([c.seed,o.id,'reacao'].join('|'))
 const publicRisk=r<.17+weight[brand.risk]*.13
 const privateSupport=r>.10
 return {followers:privateSupport?Math.round(o.terms.followers*(r*.7+.5)):0,
  reputation:o.terms.reputation<0?(publicRisk?o.terms.reputation:-1):privateSupport?o.terms.reputation:0,
  fame:privateSupport?o.terms.fame:0,physical:publicRisk?-o.terms.physical:0,mental:publicRisk?-o.terms.mental:0}
}
export function resolveSponsorAction(c:CommercialCareer,a:CommercialAction,elapsedMonth=0):CommercialTransition|undefined{
 if(!open(c)||!a||!slots.includes(a.slot))return
 const s=prepareCommercialState(c),season=clock(c),window=s.window!,contract=lastContract(s,a.slot)
 if(a.kind==='terminate'){
  if(!contract||!active(contract,season))return
  const brand=commercialBrand(contract.brandId)!
  const fee=commercialTerminationFee(contract,season)
  if(fee>c.money)return
  const message='A parceria com '+brand.name+' foi encerrada'+(fee?' mediante multa de '+fm.format(fee):' sem multa')+'.'
  const state=adjustCommercialRelationship(endCommercialAgreement(s,a.slot,season,message),brand.id,-12,season)
  return {state,message,cashDelta:-fee,movements:fee?[{label:'Multa de patrocínio · '+brand.name,amount:-fee}]:[],
   news:{action:'ended',headline:'Atleta encerra parceria com '+brand.name,summary:message,tone:'mista',brandId:brand.id,eventId:'comercial-encerrou'}}
 }
 if(a.kind==='decline-all'){
  const waiting=window.offers.filter(x=>x.slot===a.slot&&!window.closed.includes(x.id))
  if(!waiting.length)return
  const message='Você recusou as propostas de patrocínio '+a.slot+' desta janela.'
  return emptyTransition(addLog({...s,window:{...window,closed:[...window.closed,...waiting.map(x=>x.id)]}},
   {season,action:'declined',slot:a.slot,text:message}),message)
 }
 const o=window.offers.find(x=>x.id===a.offerId&&x.slot===a.slot&&!window.closed.includes(x.id))
 if(!o)return
 const brand=commercialBrand(o.brandId)
 if(!brand)return
 const close={...window,closed:[...window.closed,o.id]}
 if(a.kind==='decline'){
  const message='Você recusou a proposta da '+brand.name+'.'
  return {...emptyTransition(addLog({...s,window:close},{season,action:'declined',slot:a.slot,brandId:brand.id,text:message}),message),
   ...(o.terms.annual>=1_000_000?{news:{action:'declined' as const,headline:'Atleta recusa proposta da '+brand.name,summary:message,tone:'mista' as const,brandId:brand.id,eventId:'comercial-recusou'}}:{})}
 }
 if(offerBlock(c,s,o))return
 if(a.kind==='negotiate-money'||a.kind==='negotiate-time'){
  if(o.negotiated||a.kind==='negotiate-money'&&o.terms.annual===0)return
  const chance=clamp(.45-reputationPressure(c,brand,newIncidents(c,s,season))*.12+(currentRelation(s,brand.id)-50)*.006+((latestReport(c)?.averageRating??6.7)-6.7)*.14,.14,.89)
  const accepted=rate([c.seed,o.id,a.kind,'contraproposta'].join('|'))<chance
  const annual=accepted&&a.kind==='negotiate-money'?fixed(o.terms.annual*1.13,1200):o.terms.annual
  const terms={...o.terms,annual,monthly:annual/12,...(accepted&&a.kind==='negotiate-time'?{
   campaigns:Math.max(1,o.terms.campaigns-1),hours:Math.max(1,o.terms.hours-3),physical:Math.max(0,o.terms.physical-1),mental:Math.max(1,o.terms.mental-1)
  }:{})}
  const message=accepted?(a.kind==='negotiate-money'?'A marca elevou o valor anual da proposta.':'A marca aceitou reduzir os compromissos.'):
   'A marca manteve a proposta original. Agora você pode aceitar ou recusar.'
  return emptyTransition(addLog({...s,window:{...window,offers:window.offers.map(x=>x.id===o.id?{
   ...o,terms,negotiated:true,negotiation:accepted?'accepted':'rejected'
  }:x)}},{season,action:'negotiated',slot:a.slot,brandId:brand.id,text:message}),message)
 }
 if(a.kind!=='sign'&&a.kind!=='renew'||a.kind==='renew'&&o.kind!=='renovacao')return
 const renew=o.kind==='renovacao',terms=o.terms,alreadyPaid=Math.max(s.paidThrough?.season===season?s.paidThrough.month:0,Math.floor(clamp(Number.isFinite(elapsedMonth)?elapsedMonth:0,0,12)))
 if(alreadyPaid>=12)return
 const value=terms.signingBonus,relationship=currentRelation(s,brand.id)
 const agreement:CommercialContract={id:o.id,brandId:brand.id,slot:o.slot,startSeason:season,startMonth:alreadyPaid+1,endSeason:season+terms.duration-1,terms,relationship}
 const message='Contrato '+(renew?'renovado':'assinado')+' com '+brand.name+' por '+terms.duration+(terms.duration===1?' temporada.':' temporadas.')
 const state=addLog({...s,[a.slot]:agreement,everSigned:true,window:close,totalEarned:money(s.totalEarned+value),relationships:{...s.relationships,[brand.id]:relationship}},
  {season,action:renew?'renewed':'signed',slot:a.slot,brandId:brand.id,amount:value||undefined,text:message})
 const effects=contractImpact(c,o,brand)
 const disputed=brand.sector==='apostas'&&effects.reputation<=-3
 const first=!s.everSigned&&!c.sponsor&&!s.history.some(x=>x.action==='signed'||x.action==='renewed')
 const headline=renew?'Atleta renova com '+brand.name:brand.sector==='humanitario'?'Atleta anuncia parceria social com '+brand.name:
  disputed?'Contrato com '+brand.name+' divide opiniões na torcida':first?c.name+' fecha seu primeiro patrocínio com '+brand.name:
  terms.annual>=1_000_000?brand.name+' anuncia acordo milionário com '+c.name:c.name+' anuncia parceria com '+brand.name
 return {state,cashDelta:value,movements:value?[{label:'Bônus de assinatura · '+brand.name,amount:value}]:[],
  effects,message,news:{action:renew?'renewed':'signed',headline,
   summary:message+(terms.annual?' Valor anual no simulador: '+fm.format(terms.annual)+'.':' Campanha sem pagamento.'),tone:disputed?'mista':'boa',brandId:brand.id,eventId:renew?'comercial-renovou':'comercial-assinou'}}
}
type Performance=Partial<Pick<SeasonSummary,'matches'|'goals'|'assists'|'champion'|'gamesMissed'>>&{averageRating?:number}
export function settleCommercialSeason(c:CommercialCareer,season:number,performance?:Performance,throughMonth=12):CommercialTransition|undefined{
 const s=c.commercial
 if(!s||!Number.isInteger(season)||season<1||season>25||!Number.isInteger(throughMonth)||throughMonth<1||throughMonth>12||
  s.paidThrough&&(s.paidThrough.season>season||s.paidThrough.season===season&&s.paidThrough.month>=throughMonth))return
 const previous=s.paidThrough?.season===season?s.paidThrough.month:0
 let state:CommercialState={...s,paidThrough:{season,month:throughMonth}},news:CommercialNews|undefined
 const movements:CommercialTransition['movements']=[],otherNews:CommercialNews[]=[]
 const pushNews=(value:CommercialNews)=>{if(news)otherNews.push(value);else news=value}
 const incidents=newIncidents(c,s,season)
 const reviewed={...(s.review?.brands??{})}
 const activeBrands=new Set<string>()
 const recover=(brand:CommercialBrand,slot?:CommercialSlot)=>{
  const previous=reviewed[brand.id]
  if(!previous||previous.outcome==='recovered'||incidents||reputationPressure(c,brand,incidents)>0||
   (c.publicLife?.image??c.stats.reputacao)<(commercialReputationPolicy(brand)==='rigorosa'?60:48))return
  reviewed[brand.id]={season,strikes:0,ceiling:100,outcome:'recovered'}
  state={...state,review:{season,incidents:incidentCount(c),brands:reviewed}}
  state=adjustCommercialRelationship(state,brand.id,previous.outcome==='blocked'?25:15,season)
  state=addLog(state,{season,action:'recovered',slot,brandId:brand.id,text:brand.name+' retirou o alerta: imagem recuperada e nenhuma polêmica nova na avaliação.'})
 }
 let earned=0, physical=0, mental=0
 for(const a of commercialActiveContracts(c,season)){
  const brand=commercialBrand(a.brandId)!
  const start=a.startSeason===season?a.startMonth:1
  const worked=Math.max(0,throughMonth-Math.max(start-1,previous))
  if(!worked)continue
  if(!commercialBrandEligible(brand,c)){
   if(throughMonth===12){
    state=endCommercialAgreement(state,a.slot,season,'Parceria encerrada porque a marca não está disponível no mercado atual da simulação.')
    pushNews({action:'ended',headline:'Atleta encerra parceria com '+brand.name,summary:'A mudança de mercado tornou o acordo indisponível nas regras do simulador.',tone:'mista',brandId:brand.id,eventId:'comercial-encerrou'})
   }
   continue
  }
  const base=money(a.terms.monthly*worked)
  if(base){
   earned+=base
   movements.push({label:'Receita de patrocínio · '+brand.name,amount:base})
   const booked=state.history.find(x=>x.action==='earned'&&x.season===season&&x.slot===a.slot&&x.brandId===brand.id)
   if(booked)state={...state,history:state.history.map(x=>x===booked?{...booked,amount:money((booked.amount??0)+base)}:x)}
   else state=addLog(state,{season,action:'earned',slot:a.slot,brandId:brand.id,amount:base,text:'Receita publicitária paga pelas parcelas decorridas da temporada.'})
  }
  if(throughMonth<12)continue
  const matches=performance?.matches??0,participation=(performance?.goals??0)+(performance?.assists??0)
  const committed=matches>=12&&(participation>=6||!!performance?.champion||(performance?.averageRating??0)>=7.0)||matches>=24
  if(committed&&start<=7&&a.terms.performanceBonus>0){
   const bonus=money(a.terms.performanceBonus*(13-start)/12)
   earned+=bonus
   movements.push({label:'Bônus comercial por desempenho · '+brand.name,amount:bonus})
   state=addLog(state,{season,action:'bonus',slot:a.slot,brandId:brand.id,amount:bonus,text:'O desempenho atingiu a meta; o bônus foi proporcional ao período do contrato.'})
  }
  activeBrands.add(brand.id)
  const profile=commercialReputationPolicy(brand)
  const pressure=reputationPressure(c,brand,incidents),prior=reviewed[brand.id]
  const relation=currentRelation(state,brand.id),heat=c.publicLife?.heat??0
  const delta=(committed?7:matches>=8?1:-5)+(c.stats.disciplina>=70?2:-1)
  const strikes=pressure===2?Math.min(3,1+(prior?.strikes??0)):prior?.strikes??0
  // Performance still counts, but cannot erase a serious conduct warning.
  const safetySuspension=a.terms.strict&&heat>=77||
   pressure===2&&(strikes>=(profile==='tolera exposição'?3:2)||a.endSeason===season&&profile!=='tolera exposição')
  if(pressure){
   const ceiling=safetySuspension?24:pressure===2?
    profile==='rigorosa'?43:profile==='tolera exposição'?64:51:
    profile==='rigorosa'?64:profile==='tolera exposição'?82:73
   reviewed[brand.id]={season,strikes,ceiling,outcome:safetySuspension?'blocked':'warning'}
   state={...state,review:{season,incidents:incidentCount(c),brands:reviewed}}
   state=adjustCommercialRelationship(state,brand.id,Math.min(-2,delta-(pressure===2?22:12)),season)
   if(!safetySuspension)state=addLog(state,{season,action:'warning',slot:a.slot,brandId:brand.id,
    text:brand.name+' registrou um alerta de imagem'+(incidents?' após '+incidents+(incidents===1?' nova polêmica pública':' novas polêmicas públicas'):' pela pressão pública')+
     '. O valor do contrato vigente não muda; a próxima negociação será reavaliada.'})
  }else{
   recover(brand,a.slot)
   state=adjustCommercialRelationship(state,brand.id,delta,season)
  }
  if(a.terms.hours>=8){physical-=Math.min(3,a.terms.physical);mental-=Math.min(3,a.terms.mental)}
  if(safetySuspension||relation+delta<20){
   const message=safetySuspension?'A '+brand.name+' '+(a.endSeason===season?'não renovou a parceria':'encerrou a parceria sem multa para o atleta')+
    ' por desgaste de imagem e cláusula de conduta.':'A '+brand.name+' encerrou a parceria por desgaste no relacionamento e cumprimento das obrigações.'
   state=endCommercialAgreement(state,a.slot,season,message,'breach')
   pushNews({action:'breach',headline:brand.name+' encerra parceria após desgaste',summary:message,tone:'ruim',brandId:brand.id,eventId:'comercial-quebra'})
  }else if(a.endSeason===season){
   state=addLog(state,{season,action:'ended',slot:a.slot,brandId:brand.id,text:'Prazo vigente encerrado; nova temporada depende de outra assinatura.'})
  }
 }
 if(throughMonth===12){
  for(const id of Object.keys(reviewed)){
   const brand=commercialBrand(id)
   if(brand&&!activeBrands.has(id))recover(brand)
  }
  state={...state,review:{season:season+1,incidents:incidentCount(c),brands:reviewed}}
 }
 state={...state,totalEarned:money(state.totalEarned+earned)}
 return {state,cashDelta:earned,movements,message:earned?'Pagamentos de patrocínio registrados.':'Janela comercial atualizada.',
  effects:physical||mental?{followers:0,reputation:0,fame:0,physical,mental}:undefined,news,...(otherNews.length?{otherNews}:{})}
}

export function validCommercialState(v:unknown):v is CommercialState{
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const s=v as CommercialState
 const integer=(x:unknown,min:number,max:number)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max
 const str=(x:unknown,max:number)=>typeof x==='string'&&x.length>0&&x.length<=max
 const m=(x:unknown)=>integer(x,0,100_000_000)
 const yr=(x:unknown)=>integer(x,1,26)
 const mo=(x:unknown)=>integer(x,1,12)
 const terms=(v:CommercialTerms|undefined)=>!!v&&m(v.annual)&&v.monthly===v.annual/12&&integer(v.duration,1,3)&&m(v.signingBonus)&&m(v.performanceBonus)&&
  integer(v.campaigns,1,20)&&integer(v.hours,1,60)&&m(v.followers)&&integer(v.reputation,-15,15)&&integer(v.fame,0,15)&&integer(v.physical,0,15)&&integer(v.mental,0,15)&&
  str(v.exclusivity,150)&&m(v.terminationFee)&&str(v.obligations,240)&&typeof v.strict==='boolean'&&typeof v.international==='boolean'
 const contract=(x:CommercialContract|undefined,slot:CommercialSlot)=>x===undefined||!!x&&str(x.id,100)&&x.slot===slot&&!!commercialBrand(x.brandId)&&yr(x.startSeason)&&
  mo(x.startMonth)&&yr(x.endSeason)&&x.endSeason>=x.startSeason&&terms(x.terms)&&x.endSeason-x.startSeason+1===x.terms.duration&&integer(x.relationship,0,100)
 const window=s.window,review=s.review
 if(review!==undefined&&(!review||!yr(review.season)||!integer(review.incidents,0,1000)||!review.brands||typeof review.brands!=='object'||Array.isArray(review.brands)||
  Object.entries(review.brands).some(([id,x])=>!commercialBrand(id)||!x||!yr(x.season)||!integer(x.strikes,0,3)||!integer(x.ceiling,0,100)||
   !['warning','blocked','recovered'].includes(x.outcome))))return false
 if(s.version!==1||s.lastOfferSeason!==undefined&&!yr(s.lastOfferSeason)||s.everSigned!==undefined&&s.everSigned!==true||!contract(s.principal,'principal')||!contract(s.secundario,'secundario')||!integer(s.totalEarned,0,Number.MAX_SAFE_INTEGER)||
  !s.relationships||typeof s.relationships!=='object'||Object.entries(s.relationships).some(([id,n])=>!commercialBrand(id)||!integer(n,0,100))||
  s.paidThrough!==undefined&&(!s.paidThrough||!yr(s.paidThrough.season)||!mo(s.paidThrough.month)))return false
 if(s.principal&&s.secundario&&commercialConflict(s.principal.brandId,s.secundario.brandId)&&
  Math.max(s.principal.startSeason,s.secundario.startSeason)<=Math.min(s.principal.endSeason,s.secundario.endSeason))return false
 if(!Array.isArray(s.history)||s.history.length>recordLimit||s.history.some(h=>!h||!yr(h.season)||!str(h.text,240)||
  !['signed','renewed','earned','bonus','ended','declined','negotiated','breach','campaign','crisis','gift','warning','recovered'].includes(h.action)||
  h.slot!==undefined&&!slots.includes(h.slot)||h.brandId!==undefined&&!commercialBrand(h.brandId)||h.amount!==undefined&&!integer(h.amount,-100_000_000,100_000_000)))return false
 if(window!==undefined){
  if(!window||!yr(window.season)||!Array.isArray(window.offers)||window.offers.length>4||!Array.isArray(window.closed)||window.closed.length>4||
   window.timing!==undefined&&window.timing!=='academy'&&window.timing!=='senior'||
   window.welcome!==undefined&&(window.welcome!=='pending'&&window.welcome!=='seen'||window.timing!=='senior'||!window.offers.length))return false
  const ids=new Set<string>(),brands=new Set<string>()
  for(const x of window.offers){
   if(!x||!str(x.id,100)||ids.has(x.id)||brands.has(x.brandId)||!commercialBrand(x.brandId)||x.season!==window.season||
    !slots.includes(x.slot)||!['renovacao','proposta'].includes(x.kind)||!terms(x.terms)||!integer(x.relationship,0,100)||
    x.negotiated!==undefined&&(x.negotiated!==true||!['accepted','rejected'].includes(x.negotiation??'')))return false
   ids.add(x.id);brands.add(x.brandId)
  }
  if(new Set(window.closed).size!==window.closed.length||window.closed.some(id=>!ids.has(id)))return false
 }
 return true
}
