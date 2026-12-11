import {staffMediaAdjustment} from './personal-team.ts'
import {validPublicCaseState,type PublicCaseState} from './public-reputation-state.ts'
import {audienceOf,recordAudience,validFollowerAudience,type FollowerAudience} from './follower-audience.ts'
import {validSocialNetwork,type SocialNetworkState} from './social-network-state.ts'
import {offPitchMediaOutcome,isOffPitchMedia} from './off-pitch-media.ts'
import {adjustCommercialRelationship,commercialActiveContracts} from './commercial-sponsorship.ts'
import {recordLifeHistory} from './life-history.ts'
import {activeRomance,careerRomanceHistory,careerRomanceTotal,writeRomance} from './romance-history.ts'
import {FAMILY_BALANCE as FAMILY} from './family-balance.ts'
import type { Career,Choice,Event,SeasonSummary } from './engine.ts'
import {CELEBRITY_BALANCE as B,PARTY_BALANCE as P} from './celebrity-balance.ts'
import {celebrityInfo,CONTROVERSY_EVENTS,FICTIONAL_CELEBRITIES,PUBLIC_EVENTS,PARTY_INVITATIONS,PARTY_FOLLOWUPS,NEW_ROMANCE_INVITES,NEW_SCANDALS,PUBLIC_CRISIS_FOLLOWUPS,NEW_ROMANCE_FOLLOWUPS,type CelebrityId,type PublicEvent,type PublicChoice,type PublicTag} from './celebrity-events.ts'
import {financeMovement} from './life-finance.ts'
import {settleFamilyDivorceFinances} from './life-career.ts'
import {sponsorshipByName} from './sponsorship.ts'
type Romance='flertando'|'privado'|'publico'|'encerrado'
type Contact={affinity:number;romance?:Romance;last:string;season:number}
export type PublicImpact={label:string;before:number;after:number}
export type PublicStory={
 id:string;kind:PublicEvent['kind'];season:number;age:number;star:CelebrityId;headline:string;choice:string;detail:string;
 published:boolean;editorial?:'festa'|'polemica'|'romance';impacts:PublicImpact[]
}
type PartyInvite={id:string;star:CelebrityId;season:number;visibility:'publica'|'privada'|'acompanhado'}
type PartyRecord={attended:number;drank:number;scandals:number}
type PartyWeek={attended:number;drank:number;season:number}
type PublicDeal={name:'Quintal de Lua'|'Fagulha Onda';kind:'familia'|'alcance';season:number;amount:number}
export type CelebrityWorld={
 version:1;followers:number;engagement:number;image:number;directors:number;heat:number;socialNetwork?:SocialNetworkState;audience?:FollowerAudience;publicCase?:PublicCaseState;
 tags:Partial<Record<PublicTag,number>>;contacts:Partial<Record<CelebrityId,Contact>>;stories:PublicStory[];
 seen:string[];deal?:PublicDeal;season?:number;affair?:CelebrityId;affairSince?:number;crisis?:CelebrityId;
 counts?:{scandals:number;romanceInvites:number};publicPartners?:CelebrityId[];publicReplies?:number;offPitchControversies?:number;offPitchSeen?:string[];offPitchWindow?:{season:number;early?:true;late?:true};
 romanticPartners?:CelebrityId[];pendingParty?:PartyInvite;partyStats?:PartyRecord;partyWeek?:PartyWeek
}
export type PublicSelection={id:string;option:string;star:CelebrityId}
const cap=(n:number,max=100)=>Math.min(max,Math.max(0,Math.round(n)))
const h=(s:string)=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0}
const uniform=(s:string)=>h(s)/4294967296
const allEvents=[...PUBLIC_EVENTS,...PARTY_INVITATIONS,...PARTY_FOLLOWUPS,...CONTROVERSY_EVENTS,...NEW_ROMANCE_INVITES,...NEW_SCANDALS,...PUBLIC_CRISIS_FOLLOWUPS,...NEW_ROMANCE_FOLLOWUPS]
const lookup=new Map(allEvents.map(e=>[e.id,e]))
const plain=(s:unknown,max:number)=>typeof s==='string'&&s.length<=max
const int=(n:unknown,max:number)=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=max
const fieldNames=['image','engagement','directors','heat','followers'] as const
const labels={image:'Imagem pública',engagement:'Engajamento',directors:'Confiança da diretoria',heat:'Pressão da imprensa',followers:'Seguidores'} as const
const traits=[['romance','Galã'],['controversy','Polêmico'],['discretion','Discreto'],['party','Rei da balada'],['example','Ídolo exemplar']] as const
const announcedPartners=(p:CelebrityWorld)=>p.publicPartners??Object.entries(p.contacts)
 .filter(([,contact])=>contact.romance==='publico').map(([id])=>id as CelebrityId)
const knownPartners=(p:CelebrityWorld)=>p.romanticPartners??[...new Set([...announcedPartners(p),...Object.entries(p.contacts)
 .filter(([,contact])=>contact.romance==='privado').map(([id])=>id as CelebrityId)])]
const priorPublicReplies=(p:CelebrityWorld)=>p.publicReplies??p.stories
 .filter(s=>s.kind==='polemica'&&/^(Rebater|Responder|Usar a repercussão|Dar entrevista)/.test(s.choice)).length
const scandalCount=(p:CelebrityWorld)=>p.counts?.scandals??p.seen.filter(id=>lookup.get(id)?.kind==='polemica').length
const traitCount=(p:CelebrityWorld,k:PublicTag)=>k==='romance'?knownPartners(p).length:
 k==='controversy'?Math.max(scandalCount(p)+(p.partyStats?.scandals??0)+(p.offPitchControversies??0),priorPublicReplies(p)):(p.tags[k]??0)
const hasTrait=(p:CelebrityWorld,k:PublicTag)=>{
 if(k==='discretion'&&(traitCount(p,'controversy')>0||announcedPartners(p).length>=2))return false
 // Keep legacy traits for pre-expansion saves, then require both attendance and drinks on new party arcs.
 if(k==='party'&&p.partyStats)return p.partyStats.attended>=P.traitAttended&&p.partyStats.drank>=P.traitDrinks
 return traitCount(p,k)>=B.traitThresholds[k]
}
export const publicTraits=(p:CelebrityWorld)=>traits.filter(([k])=>hasTrait(p,k)&&
 (k!=='example'||p.image>=64)).map(([,name])=>name)
export function publicCareerTotals(c:Career){
 const p=publicOf(c)
 return {romances:careerRomanceTotal(c),scandals:traitCount(p,'controversy'),
  parties:p.partyStats?.attended??p.tags.party??0,drank:p.partyStats?.drank??0}
}
export type PublicDraftKind='scandal'|'romance-invite'|'follow-up'
export function publicArcCounts(c:Career){
 const p=publicOf(c)
 return p.counts??{scandals:p.seen.filter(id=>lookup.get(id)?.kind==='polemica').length,
  romanceInvites:p.seen.filter(id=>lookup.get(id)?.arc==='romance-invite').length}
}
export function publicOf(c:Career):CelebrityWorld{
 if(c.publicLife)return c.publicLife
 return {version:1,followers:cap(B.followerBase+c.fame*B.organic.perFame,B.followerCap),...B.initial,
  image:cap(Math.max(B.initial.image,c.stats.reputacao*.82)),tags:{},contacts:{},stories:[],seen:[],partyStats:{attended:0,drank:0,scandals:0}}
}
export const activateCelebrityWorld=(c:Career):Career=>c.life&&!c.publicLife&&!c.completed?{...c,publicLife:publicOf(c)}:c
export function validCelebrityWorld(x:unknown):x is CelebrityWorld{
 if(!x||typeof x!=='object')return false
 const p=x as CelebrityWorld
 return p.version===1&&(p.socialNetwork===undefined||validSocialNetwork(p.socialNetwork))&&int(p.followers,B.followerCap)&&(p.audience===undefined||validFollowerAudience(p.audience,p.followers))&&(p.publicCase===undefined||validPublicCaseState(p.publicCase))&&[p.engagement,p.image,p.directors,p.heat].every(x=>int(x,100))&&
  !!p.tags&&typeof p.tags==='object'&&Object.entries(p.tags).length<=traits.length&&
   Object.entries(p.tags).every(([k,v])=>traits.some(([t])=>k===t)&&int(v,100))&&
  !!p.contacts&&typeof p.contacts==='object'&&Object.entries(p.contacts).length<=FICTIONAL_CELEBRITIES.length&&
   Object.entries(p.contacts).every(([id,c])=>!!celebrityInfo(id)&&!!c&&int(c.affinity,100)&&int(c.season,32)&&plain(c.last,145)&&
    (c.romance===undefined||['flertando','privado','publico','encerrado'].includes(c.romance)))&&
  Array.isArray(p.stories)&&p.stories.length<=B.historyCount&&p.stories.every(s=>!!s&&!!celebrityInfo(s.star)&&plain(s.id,90)&&int(s.season,32)&&int(s.age,40)&&
    ['convite','romance','polemica','publi'].includes(s.kind)&&plain(s.headline,160)&&plain(s.choice,120)&&plain(s.detail,420)&&typeof s.published==='boolean'&&
    (s.editorial===undefined||s.published&&['festa','polemica','romance'].includes(s.editorial))&&
    Array.isArray(s.impacts)&&s.impacts.length<=15&&s.impacts.every(i=>!!i&&plain(i.label,70)&&int(i.before,B.followerCap)&&int(i.after,B.followerCap)))&&
  Array.isArray(p.seen)&&p.seen.length<=allEvents.length&&new Set(p.seen).size===p.seen.length&&p.seen.every(id=>lookup.has(id))&&
  (p.season===undefined||int(p.season,32))&&(p.affair===undefined||!!celebrityInfo(p.affair))&&
  (p.affairSince===undefined||int(p.affairSince,32))&&(p.crisis===undefined||!!celebrityInfo(p.crisis))&&
  (p.counts===undefined||!!p.counts&&int(p.counts.scandals,allEvents.length)&&int(p.counts.romanceInvites,allEvents.length))&&
  (p.publicReplies===undefined||int(p.publicReplies,100))&&
  (p.offPitchSeen===undefined||(Array.isArray(p.offPitchSeen)&&p.offPitchSeen.every(isOffPitchMedia)&&
   new Set(p.offPitchSeen).size===p.offPitchSeen.length))&&
  (p.offPitchWindow===undefined||(!!p.offPitchWindow&&int(p.offPitchWindow.season,32)&&p.offPitchWindow.season>=1&&
   (p.offPitchWindow.early===undefined||p.offPitchWindow.early===true)&&
   (p.offPitchWindow.late===undefined||p.offPitchWindow.late===true)&&!!(p.offPitchWindow.early||p.offPitchWindow.late)))&&
  (p.offPitchControversies===undefined||int(p.offPitchControversies,p.offPitchSeen?.length??0))&&
  (p.publicPartners===undefined||Array.isArray(p.publicPartners)&&p.publicPartners.length<=FICTIONAL_CELEBRITIES.length&&
   new Set(p.publicPartners).size===p.publicPartners.length&&p.publicPartners.every(x=>!!celebrityInfo(x)))&&
  (p.romanticPartners===undefined||Array.isArray(p.romanticPartners)&&p.romanticPartners.length<=FICTIONAL_CELEBRITIES.length&&
   new Set(p.romanticPartners).size===p.romanticPartners.length&&p.romanticPartners.every(x=>!!celebrityInfo(x)))&&
  (p.pendingParty===undefined||!!p.pendingParty&&lookup.get(p.pendingParty.id)?.arc==='party-invite'&&
   !!celebrityInfo(p.pendingParty.star)&&int(p.pendingParty.season,32)&&['publica','privada','acompanhado'].includes(p.pendingParty.visibility))&&
  (p.partyStats===undefined||!!p.partyStats&&int(p.partyStats.attended,100)&&
   int(p.partyStats.drank,p.partyStats.attended)&&int(p.partyStats.scandals,p.partyStats.drank))&&
  (p.partyWeek===undefined||!!p.partyWeek&&int(p.partyWeek.season,32)&&int(p.partyWeek.attended,12)&&
   int(p.partyWeek.drank,p.partyWeek.attended))&&
  (p.deal===undefined||(!!p.deal&&['Quintal de Lua','Fagulha Onda'].includes(p.deal.name)&&['familia','alcance'].includes(p.deal.kind)&&int(p.deal.season,32)&&int(p.deal.amount,10000000)))
}
export function publicImpacts(before:CelebrityWorld,after:CelebrityWorld):PublicImpact[]{
 return fieldNames.filter(k=>before[k]!==after[k]).map(k=>({label:labels[k],before:before[k],after:after[k]}))
}
type Profile={family:boolean;reach:boolean}
export function publicAdEligibility(c:Career,p=publicOf(c)):Profile{
 return {family:c.fame>=B.firstFame&&p.followers>=B.traditional.minFollowers&&p.image>=B.traditional.minImage&&p.heat<=B.traditional.maxHeat,
  reach:c.fame>=B.firstFame&&(p.followers>=B.viral.minFollowers||p.heat>=B.viral.minHeat)}
}
const showOptions=(c:Career,p:CelebrityWorld,e:PublicEvent)=>{
 if(e.arc==='party-invite'&&!committed(c))return e.choices.filter(o=>o.action!=='partyTogether')
 if(e.family&&e.arc==='romance-invite'&&(p.seen.includes('flagra-confirmado')||publicArcCounts(c).scandals>=B.schedule.scandals.max))
  return e.choices.filter(x=>x.action!=='affair')
 if(e.kind!=='publi')return e.choices
 const {family,reach}=publicAdEligibility(c,p)
 return e.choices.filter(x=>x.action!=='familyDeal'&&x.action!=='viralDeal'||x.action==='familyDeal'&&family||x.action==='viralDeal'&&reach)
}
const committed=(c:Career)=>['namorando','noivo','casado'].includes(c.life?.family.marital??'')||c.relationship==='namorando'||c.relationship==='casado'
const follows=(e:PublicEvent,p:CelebrityWorld)=>e.arc==='crisis'||e.relationship||isLeak(e,p)
function incidentFits(c:Career,p:CelebrityWorld,incident:PublicEvent['incident']){
 if(!incident)return true
 switch(incident){
  case 'party':return (p.partyStats?.attended??0)>0||c.nightlife==='farra'||(p.tags.party??0)>0||c.history.slice(-10).some(x=>/festa|madrugada|camarote/i.test(x.choice))
  case 'purchase':return c.history.slice(-12).some(x=>/comprar|financiar|dar entrada|rolex|adquirir/i.test(x.choice))
  case 'media':return p.stories.slice(-8).some(s=>s.published)||p.heat>=12
  case 'training':return (p.partyStats?.scandals??0)>0||(p.tags.party??0)>0||c.nightlife==='farra'||c.history.slice(-6).some(x=>/chegar.*tarde|atraso|madrugada/i.test(x.choice))
 }
}
export function lateCelebrityRomanceAvailable(c:Career){
 if(c.age<=FAMILY.romance.middleThrough||committed(c)||activeRomance(c)||c.fame<B.firstFame)return false
 const p=publicOf(c)
 return publicArcCounts(c).romanceInvites<B.schedule.romanceInvites.max&&
  !p.stories.some(story=>story.age>FAMILY.romance.middleThrough&&lookup.get(story.id.replace(/-\d+$/,''))?.arc==='romance-invite')
}
function optionsFor(c:Career,p:CelebrityWorld,e:PublicEvent,forced=false){
 if(e.arc==='party-follow-up'){
  const pending=p.pendingParty
  return pending&&pending.id===e.party&&c.age>=P.minAge&&c.year+1-pending.season<=1&&!p.seen.includes(e.id)?[pending.star]:[]
 }
 if(e.arc==='party-invite'&&(
  p.pendingParty&&c.year+1-p.pendingParty.season<=1||
  c.year+1<P.inviteFirstSeason||
  p.seen.filter(id=>lookup.get(id)?.arc==='party-invite').length>=P.maxPerCareer||
  (p.partyWeek?.season===c.year+1?p.partyWeek.attended:0)>=P.maxPerSeason||
  p.stories.some(s=>lookup.get(s.id.replace(/-\d+$/,''))?.arc==='party-invite'&&s.season<c.year+1&&c.year+1-s.season<P.inviteGap)))return []
 const priority=e.arc==='crisis'||isLeak(e,p)
 if(p.seen.includes(e.id)||e.id==='flagra-confirmado'&&!p.affair||!priority&&c.fame<(e.fame??B.firstFame)-
  (forced&&e.kind==='polemica'&&!e.incident?2:0)||!priority&&p.heat+(forced?B.cadence.forcedHeatSlack:0)<(e.heat??0)||
  e.family&&!committed(c)||e.needs&&!hasTrait(p,e.needs)||e.avoids&&hasTrait(p,e.avoids)||!incidentFits(c,p,e.incident)||
  e.kind==='publi'&&(p.deal?.season??0)>=c.year+1||showOptions(c,p,e).length<2)return []
 if(c.age<(e.minAge??0))return []
 const counts=publicArcCounts(c)
 const casual=activeRomance(c)?.status==='conhecendo'?activeRomance(c):undefined
 if(e.arc==='crisis')return p.crisis?[p.crisis]:[]
 if(e.kind==='polemica'&&counts.scandals>=B.schedule.scandals.max)return []
 if(e.id==='flagra-confirmado')return p.affair&&c.year+1>(p.affairSince??0)?[p.affair]:[]
 if(e.arc==='romance-invite'){
  const cap=B.schedule.romanceInvites.max-Number(c.age<=FAMILY.romance.middleThrough)
  if(counts.romanceInvites>=cap||casual&&!e.family||p.affair||p.crisis&&committed(c))return []
  if(committed(c)!==!!e.family)return []
  if(!e.family&&Object.values(p.contacts).some(x=>x.romance==='flertando'))return []
 }
 // A scene that advances an old flirt cannot replace a new partner off-screen.
 if(e.relationship==='flertando'&&committed(c))return []
 return FICTIONAL_CELEBRITIES.filter(([id,,,,level])=>{
  const contact=p.contacts[id]
  if(e.id==='ex-na-rede'&&contact?.romance!=='encerrado')return false
  if(e.host&&!e.host.test(celebrityInfo(id)?.[2]??''))return false
  if(e.relationship&&contact?.romance!==e.relationship)return false
  if(e.relationship==='flertando'&&casual&&casual.name!==celebrityInfo(id)?.[1])return false
  if((e.relationship==='privado'||e.relationship==='publico')&&
     (!committed(c)||c.life?.people.partner.name!==celebrityInfo(id)?.[1]))return false
  if(e.contact&&(contact?.affinity??0)<e.contact)return false
  if(e.family&&celebrityInfo(id)?.[1]===c.life?.people.partner.name)return false
  if(e.id==='autodromo-fechado'&&id!=='isadora-vilarte')return false
  if(e.id==='convite-na-radio-local'&&level>25)return false
  return c.fame+16>=level
 }).map(([id])=>id)
}
const fill=(s:string,c:Career,id:CelebrityId)=>s.replaceAll('{nome}',celebrityInfo(id)![1]).replaceAll('{atleta}',c.name)
const isLeak=(e:PublicEvent,p:CelebrityWorld)=>e.id==='flagra-confirmado'&&!!p.affair
const wage=(c:Career)=>Math.max(1500,c.monthlySalary??2500)
function partyOutcome(c:Career,p:CelebrityWorld,e:PublicEvent,x:PublicChoice){
 if(e.arc!=='party-follow-up'||x.action!=='partyDrink')return
 const slot=[c.seed,p.pendingParty?.season,e.id,'festa'].join('|')
 const visibility=p.pendingParty?.visibility
 const leaked=uniform(slot+'|registro')<Math.min(P.leakMax,P.leakBase+(visibility==='publica'?P.publicLeakBonus:0)+p.heat*P.heatLeakScale)
 const late=uniform(slot+'|atraso')<Math.min(P.lateMax,P.lateBase+(p.partyStats?.drank??0)*P.repeatsLateBonus)
 const conflict=committed(c)&&(leaked||late||(p.partyStats?.drank??0)>0)&&visibility!=='acompanhado'
 return {leaked,late,conflict}
}
const cashCost=(c:Career,e:PublicEvent,x:PublicChoice)=>{
 const fine=e.incident==='training'||e.id==='atraso-no-ct'?Math.round(wage(c)*B.crisisCost.clubFineWages):0
 const reaction=x.cost?Math.round(wage(c)*B.crisisCost[x.cost]):0
 return Math.min(c.money,fine+reaction)
}
const makeEvent=(c:Career,p:CelebrityWorld,e:PublicEvent,star:CelebrityId):Event=>({
 id:'celebridade-'+e.id,title:fill(e.title,c,star),story:isLeak(e,p)?
  'Um registro do encontro escondido com '+celebrityInfo(star)![1]+' foi divulgado e sua parceira reconheceu o que aconteceu. Como você responde à repercussão?':
  c.commercial&&e.kind==='publi'
  ?'Seu agente reuniu duas campanhas avulsas com '+celebrityInfo(star)![1]+'. Nenhuma ocupa vaga em Patrocínios; são trabalhos de uma só vez.'
  :fill(e.story,c,star),
 quick:e.timed||undefined,category:e.kind==='polemica'||e.kind==='publi'?'imagem':'pessoal',visual:e.kind==='polemica'?'career':e.kind==='romance'?'social':'fashion',
 // A variante não força a escolha de romance, briga ou campanha.
 choices:showOptions(c,p,e).map((x):Choice=>{
  const outcome=partyOutcome(c,p,e,x)
  const late=outcome?.late===true
  return {
  label:c.commercial&&e.kind==='publi'?x.label.replace('Assinar com','Participar da campanha da'):x.label,
  description:c.commercial&&x.action==='familyDeal'?'Cachê único pela campanha e compromisso de preservar a imagem.':
   c.commercial&&x.action==='viralDeal'?'Cachê único por gravação. A agenda toma parte do tempo livre de treino.':fill(x.detail,c,star),
  effects:{},coachTrust:(x.changes.coach??0)-(isLeak(e,p)?B.affair.discoveredCoachLoss:0)-(late?4:0),
  fame:outcome?.leaked?P.exposureFame:x.changes.fame,readiness:x.changes.focus,fanImpact:x.changes.fans,
  money:-cashCost(c,e,x)||undefined,
  publicSelection:{id:e.id,option:x.id,star},
  }
 })
})
/** The pending visit and its resolution are stored in the same save as the invitation. */
export function pendingCelebrityPartyEvent(c:Career):Event|undefined{
 if(c.completed||!c.life||c.age<P.minAge||c.pendingNews||c.pendingFixture||c.pendingRoleDecision||c.pendingMarket)return
 const p=publicOf(c),pending=p.pendingParty
 const event=pending?lookup.get(pending.id+'-na-festa'):undefined
 if(event&&pending&&optionsFor(c,p,event).includes(pending.star))return makeEvent(c,p,event,pending.star)
}
export function celebrityPartyPerformance(c:Career,season=c.year+1):number{
 const week=c.publicLife?.partyWeek
 if(!week||week.season!==season)return 0
 return Math.min(P.matchPenaltyMax,Math.max(0,week.attended-1)*P.repeatMatchPenalty+week.drank*P.drinkMatchPenalty)
}

/** O convite ocupa a escolha pessoal do período; a ida à festa é resolvida separadamente. */
export function celebrityEventFor(c:Career,slot:string,force=false,kind?:PublicDraftKind):Event|undefined{
 if(!c.life||c.completed||c.age<B.adultAge||c.year+1<B.firstAppearance)return
 if(!kind||kind==='follow-up'){
  const party=pendingCelebrityPartyEvent(c)
  if(party)return party
 }
 const p=publicOf(c),k=c.seed+'|publico|'+c.year+'|'+slot,roll=uniform(k)
 if(c.fame<B.firstFame&&!p.affair&&!p.crisis)return
 const rapid=slot==='rapido'
 if(rapid&&p.stories.filter(s=>s.season===c.year+1).length>=B.invitation.rapidMaximum)return
 const candidates=allEvents.map(e=>({e,stars:optionsFor(c,p,e,!!kind)})).filter(o=>o.stars.length)
 const appetite=Math.min(B.invitation.max,B.invitation.base+c.fame*B.invitation.fame)
 if(!force&&!kind&&roll>appetite&&p.heat<B.controversy.high&&!p.affair&&!p.crisis)return
 const scandal=Math.min(B.controversy.max,B.controversy.base+p.heat*B.controversy.heat+c.fame*B.cadence.exposureWeight+
  (hasTrait(p,'controversy')?B.cadence.traitWeight:0)+(hasTrait(p,'party')||c.nightlife==='farra'?B.cadence.nightlifeWeight:0))
 const followups=candidates.filter(x=>follows(x.e,p))
 const invites=candidates.filter(x=>x.e.kind==='convite')
 const romances=candidates.filter(x=>x.e.kind==='romance')
 const brands=candidates.filter(x=>x.e.kind==='publi')
 const lastScandal=p.stories.filter(s=>s.kind==='polemica').at(-1)?.season??0
 const lastRomance=p.stories.filter(s=>lookup.get(s.id.replace(/-\d+$/,''))?.arc==='romance-invite').at(-1)?.season??0
 const crises=candidates.filter(x=>x.e.kind==='polemica'&&(!lastScandal||c.year+1-lastScandal>=B.cadence.scandalCooldown))
 const romanticInvites=(!lastRomance||c.year+1-lastRomance>=B.cadence.romanceCooldown)?
  candidates.filter(x=>x.e.arc==='romance-invite'):[]
 const veteranInvites=romanticInvites.filter(x=>x.e.minAge!==undefined)
 const linked=followups.find(x=>x.e.arc==='crisis'||isLeak(x.e,p))
 const branch=uniform(k+'|tipo')
 const pool=kind==='scandal'?(linked&&isLeak(linked.e,p)?[linked]:crises):
  kind==='romance-invite'?(veteranInvites.length?veteranInvites:romanticInvites):kind==='follow-up'?(linked?[linked]:followups):
  linked?[linked]:followups.length&&branch<.63?followups:
   crises.length&&uniform(k+'|pressao')<scandal?crises:brands.length&&branch>.74?brands:
   romanticInvites.length&&branch<.54?romanticInvites:romances.length&&branch<.58?romances.filter(x=>x.e.arc!=='romance-invite'):
   invites.length?invites:candidates.filter(x=>x.e.arc!=='romance-invite')
 const partyInvites=invites.filter(x=>x.e.arc==='party-invite')
 const partyPool=!kind&&!linked&&partyInvites.length&&uniform(k+'|agenda')<P.inviteChance?
  partyInvites:pool
 if(!partyPool.length)return
 const {e,stars}=partyPool[h(k+'|cena')%partyPool.length]
 const weighted=[...stars,...stars.filter(id=>p.contacts[id])]
 const star=weighted[h(k+'|contato')%weighted.length]
 return makeEvent(c,p,e,star)
}
export const invitedToPartyThisSeason=(c:Career)=>publicOf(c).stories.some(s=>
 s.season===c.year+1&&lookup.get(s.id.replace(/-\d+$/,''))?.arc==='party-invite')

export function celebrityPartyInvitation(c:Career,slot:string):Event|undefined{
 if(!c.life||c.completed||c.age<P.minAge||c.age>=40||c.fame<B.firstFame)return
 const p=publicOf(c)
 if(p.affair||p.crisis)return
 const k=[c.seed,c.year,slot,'agenda-de-eventos'].join('|')
 const choices=PARTY_INVITATIONS.map(e=>({e,stars:optionsFor(c,p,e)})).filter(x=>x.stars.length)
 if(!choices.length)return
 const {e,stars}=choices[h(k+'|cena')%choices.length]
 return makeEvent(c,p,e,stars[h(k+'|pessoa')%stars.length]!)
}
export function publicSponsorsOffered(c:Career,choices:Choice[]):Choice[]{
 if(!c.publicLife||c.year<2)return choices
 const p=c.publicLife,eligible=publicAdEligibility(c,p)
 const candidates=choices.filter(x=>{
  const spec=sponsorshipByName(x.sponsor?.name)
  if(!spec)return true
  if(spec.profile==='comunidade')return eligible.family
  if(spec.profile==='vitrine')return p.followers>=B.traditional.minFollowers
  return true
 })
 return candidates.length>1?candidates:choices.filter(x=>!x.sponsor||sponsorshipByName(x.sponsor.name)?.profile==='desempenho')
}
export function celebrityScouting(c:Career){
 const p=c.publicLife
 if(!p)return {penalty:0,eliteBlocked:false}
 return {penalty:p.heat>=B.transfer.pressureHeat&&p.image<B.transfer.minImage?B.transfer.pressurePenalty:0,
  eliteBlocked:p.heat>=B.transfer.noEliteHeat&&p.image<B.transfer.minImage}
}
export function publicSponsorRevenue(c:Career,season:number){return c.publicLife?.deal?.season===season?c.publicLife.deal.amount:0}
export function activeFamilySponsor(c:Career){
 return Boolean(c.publicLife?.deal?.kind==='familia'&&c.publicLife.deal.season>=c.year+1||
  sponsorshipByName(c.sponsor)?.profile==='comunidade')
}
function committedPartyChoice(event:Event,choice:Choice){
 return /festa|balada|camarote|festival|madrugada/i.test(event.title)&&
  /^(ficar|virar|ir).*(fim|final|até|madrugada|balada)|^aproveitar.*(festa|noite)|^aceitar.*(festa|balada)/i.test(choice.label)
}

function commitOffPitchMedia(before:Career,after:Career,event:Event,choice:Choice):Career{
 const result=offPitchMediaOutcome(event,choice)
 if(!result||!before.life||!after.life||before.mode==='rapido'||
  before.publicLife?.offPitchSeen?.includes(event.id))return after
 const p=publicOf(after),support=staffMediaAdjustment(before,result)
 const d={...result.terms,image:result.terms.image+(support?.savedImage??0),heat:result.terms.heat-(support?.savedHeat??0)}
 let commercial=after.commercial
 const activated=commercialActiveContracts(after,before.year+1)
 const sponsors:string[]=[]
 for(const contract of activated){
  // Um contrato com cláusulas de imagem reage mais à polêmica, mas continua
  // ativo até sua avaliação contratual normal; não há rescisão inventada.
  const relation=d.sponsor+(contract.terms.strict&&result.viral?-3:0)
  if(!relation)continue
  const next=adjustCommercialRelationship(commercial,contract.brandId,relation,before.year+1)
  const change=(next.relationships[contract.brandId]??50)-contract.relationship
  if(change)sponsors.push((change>0?'+':'')+change)
  commercial=next
 }
 const tags={...p.tags}
 if(result.kind==='social'&&result.action==='public')tags.example=cap((p.tags.example??0)+1)
 if(result.action==='cooperative'&&result.kind==='debate')tags.example=cap((p.tags.example??0)+1)
 const season=before.year+1
 const window=p.offPitchWindow?.season===season?p.offPitchWindow:{season}
 const pub:CelebrityWorld={...p,tags,offPitchSeen:[...(p.offPitchSeen??[]),event.id],
  offPitchWindow:{...window,[result.slot]:true},...recordAudience(p,cap(p.followers+d.followers,B.followerCap),'entretenimento'),image:cap(p.image+d.image),
  heat:cap(p.heat+d.heat),engagement:cap(p.engagement+d.engagement),directors:cap(p.directors+d.directors),
  ...(result.viral?{offPitchControversies:cap((p.offPitchControversies??0)+1)}:{})}
 const newest=after.life.history.at(-1)
 const life={...after.life,history:newest?.eventId===event.id&&newest.season===before.year+1?after.life.history:
  recordLifeHistory(after.life.history,{season:before.year+1,age:before.age,title:event.title,choice:choice.label,eventId:event.id})}
 const pending=after.pendingNews
 if(!pending||pending.eventId!==event.id)return {...after,life,publicLife:pub,commercial}
 const actual=publicImpacts(p,pub).filter(x=>x.label==='Imagem pública'||x.label==='Seguidores')
  .map(x=>x.label+': '+x.before.toLocaleString('pt-BR')+' → '+x.after.toLocaleString('pt-BR'))
 const recap=[...actual,...(sponsors.length?['Relação com patrocinador(es): '+sponsors.join(' / ')]:[])].join(' · ')
 const summary=(pending.summary+(support?' '+support.detail:'')+(recap?' '+recap+'.':'')).slice(0,649)
 const news:NewsOutcomeForMedia={...pending,summary, tone:pending.injury?pending.tone:result.viral?'ruim':result.action==='decline'?'mista':pending.tone}
 const history=after.history.map((h,i)=>i===after.history.length-1&&h.title===event.title?{...h,outcome:summary}:h)
 return {...after,history,life,publicLife:pub,commercial,pendingNews:news,newsArchive:after.newsArchive?.map(n=>n.id===pending.id?news:n)}
}
type NewsOutcomeForMedia=NonNullable<Career['pendingNews']>

export function commitCelebrityChoice(before:Career,after:Career,event:Event,choice:Choice):Career{
 if(!before.life)return after
 if(isOffPitchMedia(event.id))return commitOffPitchMedia(before,after,event,choice)
 if(!choice.publicSelection){
  if(!committedPartyChoice(event,choice))return after
  const prior=publicOf(after)
  const season=before.year+1
  const week=prior.partyWeek?.season===season?prior.partyWeek:{season,attended:0,drank:0}
  const total=prior.partyStats??{attended:0,drank:0,scandals:0}
  return {...after,publicLife:{...prior,tags:{...prior.tags,party:cap((prior.tags.party??0)+1)},
   partyWeek:{...week,attended:cap(week.attended+1,12)},partyStats:{...total,attended:cap(total.attended+1)}}}
 }
 const selection=choice.publicSelection,p=publicOf(before),e=lookup.get(selection.id)
 if(!e||!optionsFor(before,p,e,true).includes(selection.star))return after
 const x=showOptions(before,p,e).find(y=>y.id===selection.option)
 if(!x)return after
 const leaked=isLeak(e,p),l=B.affair
 const d={...x.changes}
 const night=partyOutcome(before,p,e,x)
 if(night?.late){
  d.directors=(d.directors??0)-7;d.image=(d.image??0)-4
 }
 if(night?.leaked){
  d.followers=(d.followers??0)+P.exposureFollowers;d.engagement=(d.engagement??0)+5
  d.heat=(d.heat??0)+12;d.image=(d.image??0)-6
 }
 if(night?.conflict){
  d.family=(d.family??0)+P.conflictFamily;d.mental=(d.mental??0)+P.conflictMental
 }
 const nightScandal=!!(night?.leaked||night?.late)
 if(leaked){
  d.image=(d.image??0)-l.discoveredImageLoss;d.family=(d.family??0)-l.discoveredFamilyLoss
  d.fans=(d.fans??0)-l.discoveredFansLoss;d.directors=(d.directors??0)-l.discoveredDirectorLoss
  d.heat=(d.heat??0)+l.discoveredHeat;d.mental=(d.mental??0)-l.discoveredMentalLoss
 }
 const c={...after}
 if(night?.late){
  const fine=Math.min(c.money,Math.round(wage(before)*P.lateFineWages))
  c.money-=fine
  c.finance=financeMovement(c,'Multa do clube · atraso após festa',-fine,{season:before.year+1})
 }
 const newContact:Contact={affinity:cap(p.contacts[selection.star]?.affinity??50),season:before.year+1,last:x.label,
  romance:p.contacts[selection.star]?.romance}
 newContact.affinity=cap(newContact.affinity+(x.relationship??0))
 const newTags={...p.tags}
 for(const tag of x.tags??[])newTags[tag]=cap((newTags[tag]??0)+1)
 const counts=publicArcCounts(before)
 const joined:CelebrityWorld={...p,image:cap(p.image+(d.image??0)),directors:cap(p.directors+(d.directors??0)),
  engagement:cap(p.engagement+(d.engagement??0)),heat:cap(p.heat+(d.heat??0)),
  ...recordAudience(p,cap(p.followers+(d.followers??0)*(1+c.fame*B.fameAmplifier),B.followerCap),'entretenimento'),
  seen:[...p.seen,e.id],contacts:{...p.contacts,[selection.star]:newContact},tags:newTags,
  counts:{scandals:counts.scandals+Number(e.kind==='polemica'),romanceInvites:counts.romanceInvites+Number(e.arc==='romance-invite')},
  publicReplies:cap(priorPublicReplies(p)+Number(e.kind==='polemica'&&x.tags?.includes('controversy')===true)),
  publicPartners:x.action==='announce'?[...new Set([...announcedPartners(p),selection.star])]:announcedPartners(p)}
 if(x.action==='partyPublic'||x.action==='partyPrivate'||x.action==='partyTogether'){
  const season=before.year+1
  const week=p.partyWeek?.season===season?p.partyWeek:{season,attended:0,drank:0}
  const total=p.partyStats??{attended:0,drank:0,scandals:0}
  joined.pendingParty={id:e.id,season,star:selection.star,
   visibility:x.action==='partyPublic'?'publica':x.action==='partyTogether'?'acompanhado':'privada'}
  joined.partyWeek={...week,attended:cap(week.attended+1,12)}
  joined.partyStats={...total,attended:cap(total.attended+1)}
 }
 if(e.arc==='party-follow-up'){
  joined.pendingParty=undefined
  if(x.action==='partyDrink'&&p.partyStats&&p.partyWeek){
   const season=before.year+1
   joined.partyWeek=p.partyWeek.season===season?{...p.partyWeek,drank:p.partyWeek.drank+1}:{season,attended:1,drank:1}
   joined.partyStats={...p.partyStats,drank:p.partyStats.drank+1,scandals:p.partyStats.scandals+Number(nightScandal)}
  }
 }
 if(x.action==='private'||x.action==='announce'||x.action==='casual')joined.romanticPartners=[...new Set([...knownPartners(p),selection.star])]
 if(x.action==='flirt'||x.action==='casual'||x.action==='private'||x.action==='announce'||x.action==='split'){
  newContact.romance=x.action==='flirt'||x.action==='casual'?'flertando':x.action==='private'?'privado':x.action==='announce'?'publico':'encerrado'
  if(c.life&&x.action!=='flirt'){
   const old=c.life.family,name=celebrityInfo(selection.star)![1],same=c.life.people.partner.name===name
   if(x.action!=='split'||same){
    const casual=x.action==='casual'
    const continuing=old.marital==='namorando'||old.marital==='casado'
    const marital=x.action==='split'?'separado':casual?old.marital:same&&old.marital==='casado'?'casado':'namorando'
    c.life={...c.life,family:{...old,marital,engaged:same&&marital!=='separado'?old.engaged:undefined,
     togetherSince:marital==='separado'||!casual&&!(same&&continuing)?before.year:old.togetherSince,
     home:marital==='separado'&&old.home==='parceiro'?'sozinho':old.home},
     people:{...c.life.people,partner:{name,level:newContact.affinity,last:fill(x.detail,before,selection.star)}}}
    if(x.action==='split'&&same){
     c.life=writeRomance(before,c.life,{type:'end'})
     if(old.marital==='casado')Object.assign(c,settleFamilyDivorceFinances(before,c))
    }else if(x.action!=='split'){
     c.life=writeRomance(before,c.life,{type:'start',name,kind:'celebridade',stage:casual?'conhecendo':
      marital==='casado'?'casado':old.engaged&&same?'noivado':'namorando'})
    }
    c.relationship=marital==='separado'?'solteiro':marital
   }
  }
 }
 if(x.action==='affair'){
  const chance=Math.max(l.minChance,Math.min(l.maxChance,l.baseChance+p.heat*l.heatScale+
   (hasTrait(p,'party')?l.partyBonus:0)-(hasTrait(p,'discretion')?l.discretionReduction:0)))
  if(before.age<39&&uniform(before.seed+'|discovery|'+before.year+'|'+selection.star)<chance){
   joined.affair=selection.star;joined.affairSince=before.year+1
  }
 }
 if(leaked){
  joined.affair=undefined
  joined.affairSince=undefined
  joined.crisis=committed(before)?selection.star:undefined
 }
 if(e.arc==='crisis'){
  joined.crisis=undefined
  if(x.action==='endCommitment'&&c.life){
   const prior=c.life.family,spouse=Object.entries(joined.contacts).find(([id])=>celebrityInfo(id)?.[1]===c.life?.people.partner.name)
   c.life={...c.life,family:{...prior,marital:'separado',engaged:undefined,togetherSince:undefined,home:prior.home==='parceiro'?'sozinho':prior.home}}
   c.relationship='solteiro'
   c.life=writeRomance(before,c.life,{type:'end'})
   if(spouse)joined.contacts={...joined.contacts,[spouse[0]]:{...spouse[1],romance:'encerrado'}}
   if(prior.marital==='casado')Object.assign(c,settleFamilyDivorceFinances(before,c))
  }
 }
 if(c.life){
  const life=c.life,m=life.metrics
  const partner=life.people.partner
  c.life={...life,metrics:{...m,mental:cap(m.mental+(d.mental??0)),family:cap(m.family+(d.family??0)),form:cap(m.form+(d.focus??0)),
   condition:cap(m.condition+Math.min(0,(d.focus??0)/2)),image:cap(m.image+(d.image??0)),coach:c.coachTrust??m.coach,
   fans:cap(m.fans+(d.fans??0))},people:{...life.people,...(d.family||leaked?{partner:{...partner,
    level:cap(partner.level+(d.family??0)-(leaked?l.discoveredPartnerLoss:0)),
    last:leaked?'A relação perdeu confiança porque o encontro escondido veio a público.':fill(x.detail,before,selection.star)}}:{})},
   history:recordLifeHistory(life.history,{age:before.age,season:before.year+1,title:event.title,choice:x.label,eventId:event.id})}
 }
 if(c.evolution)c.evolution={...c.evolution,morale:cap(c.evolution.morale+(d.mental??0)*.65),condition:cap(c.evolution.condition+Math.min(0,(d.focus??0)/2)),
  form:e.arc==='party-follow-up'?cap(c.evolution.form+(d.focus??0)):c.evolution.form}
 if(d.fans)c.fanAffinity=cap((before.fanAffinity??50)+d.fans)
 c.stats={...c.stats,reputacao:cap(c.stats.reputacao+(d.image??0)*.33),familia:cap(c.stats.familia+(d.family??0)*.4)}
 if(x.action==='familyDeal'||x.action==='viralDeal'){
  const family=x.action==='familyDeal'
  const amount=Math.round(Math.max(2500,before.monthlySalary??2500)*(family?B.traditional.stipend:B.viral.stipend))
  if(before.commercial){
   const name=family?'Quintal de Lua':'Fagulha Onda'
   c.money+=amount
   c.finance=financeMovement(c,'Cachê avulso · '+name,amount,{season:before.year+1})
  }else joined.deal={name:family?'Quintal de Lua':'Fagulha Onda',kind:family?'familia':'alcance',season:before.year+1,amount}
 }
 let lost=''
 if(leaked||joined.image<B.traditional.lossImage||joined.heat>=B.traditional.lossHeat){
  if(joined.deal?.kind==='familia'){lost=joined.deal.name;joined.deal=undefined}
  if(sponsorshipByName(c.sponsor)?.profile==='comunidade'){lost=lost?lost+' e '+c.sponsor:c.sponsor!;c.sponsor=undefined}
 }
 const nightHeadline=night?.leaked?'Registro vazado após festa de '+before.name:
  night?.late?'Clube cobra atraso de '+before.name+' após festa':undefined
 const headline=nightHeadline??(lost&&leaked?'Encontro revelado: patrocínio familiar de '+before.name+' é interrompido':lost?'Patrocínio familiar de '+before.name+' é interrompido':
  leaked?'Encontro escondido de '+before.name+' com '+celebrityInfo(selection.star)![1]+' repercute: '+x.label:
  x.headline?fill(x.headline,before,selection.star):event.title+' · '+x.label)
 const impacts=publicImpacts(p,joined)
 const contextual:PublicImpact[]=[{label:'Confiança do técnico',before:before.coachTrust??50,after:c.coachTrust??50},
  {label:'Relação com a torcida',before:before.fanAffinity??50,after:c.fanAffinity??50},
  {label:'Família',before:before.life.metrics.family,after:c.life?.metrics.family??before.life.metrics.family},
  {label:'Moral',before:before.evolution?.morale??before.stats.mental,after:c.evolution?.morale??c.stats.mental},
  {label:'Vínculo com a parceira',before:before.life.people.partner.level,after:c.life?.people.partner.level??50},
  {label:'Contrato familiar ativo',before:Number(p.deal?.kind==='familia'||sponsorshipByName(before.sponsor)?.profile==='comunidade'),
   after:Number(joined.deal?.kind==='familia'||sponsorshipByName(c.sponsor)?.profile==='comunidade')},
  {label:'Vínculo com '+celebrityInfo(selection.star)![1],before:p.contacts[selection.star]?.affinity??50,after:newContact.affinity}].filter(i=>i.before!==i.after)
 const publish=!!(x.headline||lost||leaked||nightScandal)
 const finePaid=night?.late?after.money-c.money:0
 const nightDetail=(night?.late?' Depois da festa, você se atrasou para o treino. '+(finePaid>0?'A multa foi descontada do caixa.':'O clube registrou o atraso, mas não havia saldo para desconto.'):'')+
  (night?.leaked?' Um registro da noite vazou. A exposição trouxe seguidores, mas prejudicou sua imagem.':'')+
  (night?.conflict?' O episódio também abalou a relação em casa.':'')
 const detail=((leaked?'O encontro foi confirmado. ':'')+(before.commercial&&e.kind==='publi'?choice.description:fill(x.detail,before,selection.star))+nightDetail+(lost?' '+lost+' suspendeu o contrato.':'')+(before.commercial&&(x.action==='familyDeal'||x.action==='viralDeal')?' O cachê avulso entrou no caixa, sem criar contrato pessoal.':'')+(joined.deal&&joined.deal!==p.deal?
  ' O pagamento entra no fechamento da temporada se o contrato continuar ativo.':'')).slice(0,420)
 const editorial=publish?(nightScandal||e.kind==='polemica'?'polemica':
  e.arc==='party-invite'?'festa':e.kind==='romance'?'romance':undefined):undefined
 const story:PublicStory={id:e.id+'-'+before.year,kind:nightScandal?'polemica':e.kind,season:before.year+1,age:before.age,star:selection.star,headline:headline.slice(0,160),
  choice:choice.label,detail,published:publish,editorial,impacts:[...impacts,...contextual]}
 c.publicLife={...joined,stories:[...p.stories,story].slice(-B.historyCount)}
 // Keep the existing sports journal separate; the personal result still shows the committed choice.
 if(c.pendingNews?.eventId===event.id){
  const notice=c.pendingNews.injury?
   {...c.pendingNews,summary:(c.pendingNews.summary+' '+detail).slice(0,649)}:
   {...c.pendingNews,fanImpact:undefined,headline:story.headline,summary:detail,tone:lost||nightScandal?'ruim' as const:'mista' as const}
  c.pendingNews=notice
  c.newsArchive=c.newsArchive?.map(n=>n.id===notice.id?notice:n)
 }
 return c
}
export function settlePublicSeason(before:Career,after:Career,s:SeasonSummary):Career{
 if(!before.life||after.year<=before.year)return after
 const p=publicOf(after)
 if(p.season===s.season)return after
 const f=B.organic
 const gain=(s.minutes??0)*f.perMinute+s.goals*f.perGoal+Math.max(0,after.fame-before.fame)*f.perFame+(s.champion?f.champion:0)
 const slide=Math.round((p.image-(after.life?.metrics.image??64))*B.imageSeasonDrift)
 const contacts={...p.contacts}
 const history=careerRomanceHistory(after),current=activeRomance(after)
 for(const [id,contact] of Object.entries(contacts)){
  const name=celebrityInfo(id)?.[1]
  if(contact.romance==='flertando'&&current?.name===name&&committed(after)){
   contacts[id as CelebrityId]={...contact,romance:'privado',last:'Vocês decidiram começar a namorar.',season:s.season}
   continue
  }
  if(contact.romance==='flertando'&&current?.name!==name&&history.some(r=>r.name===name&&r.status==='encerrado'&&(r.endSeason??0)>=contact.season)){
   contacts[id as CelebrityId]={...contact,romance:'encerrado',last:'O romance chegou ao fim.',season:s.season}
   continue
  }
  if((contact.romance==='privado'||contact.romance==='publico')&&(!committed(after)||after.life?.people.partner.name!==celebrityInfo(id)?.[1]))
   contacts[id as CelebrityId]={...contact,romance:'encerrado',last:'A relação chegou ao fim.',season:s.season}
 }
 const next={...p,contacts,crisis:committed(after)?p.crisis:undefined,season:s.season,
  pendingParty:p.pendingParty&&s.season<=p.pendingParty.season?p.pendingParty:undefined,
  partyWeek:p.partyWeek&&p.partyWeek.season>s.season?p.partyWeek:undefined,...recordAudience(p,cap(p.followers+gain,B.followerCap),'clube'),
  heat:cap(p.heat-(p.heat>65?B.heatPeakCooling:B.seasonCooling)),image:cap(p.image-slide),engagement:cap(p.engagement+(s.champion?3:-1)),directors:cap(p.directors+(s.champion?4:0))}
 return {...after,publicLife:next}
}

/** A convocação confirmada atrai uma audiência própria, sem creditar mero interesse do clube. */
export function creditNationalAudience(before:Career,after:Career):Career{
 const p=after.publicLife,report=after.seasonReports?.at(-1),season=after.year
 if(!p||!report?.calledUp||!report.nationalTeam||report.season!==season||season<=before.year||
   (after.nationalCaps??0)<=(before.nationalCaps??0)||(p.audience?.lastCallSeason??0)>=season)return after
 const appearances=report.nationalCampaign?.matches.filter(m=>m.played)??[]
 const goals=appearances.filter(m=>m.scored).length
 const champion=report.nationalCampaign?.champion&&appearances.length>0
 const amount=Math.round((500+appearances.length*100+goals*195+(champion?700:0))*(1+Math.min(1.5,after.fame*.008)))
 const credited=recordAudience(p,cap(p.followers+amount,B.followerCap),'selecao')
 return {...after,publicLife:{...p,...credited,audience:{...audienceOf(credited),lastCallSeason:season}}}
}
