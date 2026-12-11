import type { Career,Choice,Event,SeasonSummary } from './engine.ts'
import {CELEBRITY_BALANCE as B} from './celebrity-balance.ts'
import {celebrityInfo,CONTROVERSY_EVENTS,FICTIONAL_CELEBRITIES,PUBLIC_EVENTS,type CelebrityId,type PublicEvent,type PublicChoice,type PublicTag} from './celebrity-events.ts'
import {sponsorshipByName} from './sponsorship.ts'
type Romance='flertando'|'privado'|'publico'|'encerrado'
type Contact={affinity:number;romance?:Romance;last:string;season:number}
export type PublicImpact={label:string;before:number;after:number}
export type PublicStory={
 id:string;kind:PublicEvent['kind'];season:number;age:number;star:CelebrityId;headline:string;choice:string;detail:string;
 published:boolean;impacts:PublicImpact[]
}
type PublicDeal={name:'Quintal de Lua'|'Fagulha Onda';kind:'familia'|'alcance';season:number;amount:number}
export type CelebrityWorld={
 version:1;followers:number;engagement:number;image:number;directors:number;heat:number;
 tags:Partial<Record<PublicTag,number>>;contacts:Partial<Record<CelebrityId,Contact>>;stories:PublicStory[];
 seen:string[];deal?:PublicDeal;season?:number;affair?:CelebrityId
}
export type PublicSelection={id:string;option:string;star:CelebrityId}
const cap=(n:number,max=100)=>Math.min(max,Math.max(0,Math.round(n)))
const h=(s:string)=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0}
const uniform=(s:string)=>h(s)/4294967296
const allEvents=[...PUBLIC_EVENTS,...CONTROVERSY_EVENTS]
const lookup=new Map(allEvents.map(e=>[e.id,e]))
const plain=(s:unknown,max:number)=>typeof s==='string'&&s.length<=max
const int=(n:unknown,max:number)=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=max
const fieldNames=['image','engagement','directors','heat','followers'] as const
const labels={image:'Imagem pública',engagement:'Engajamento',directors:'Confiança da diretoria',heat:'Pressão da imprensa',followers:'Seguidores'} as const
const traits=[['romance','Galã'],['controversy','Polêmico'],['discretion','Discreto'],['party','Rei da balada'],['example','Ídolo exemplar']] as const
export const publicTraits=(p:CelebrityWorld)=>traits.filter(([k])=>(p.tags[k]??0)>=B.traitMin&&
 (k!=='example'||p.image>=64)&&(k!=='controversy'||p.heat>=25)).map(([,name])=>name)
export function publicOf(c:Career):CelebrityWorld{
 if(c.publicLife)return c.publicLife
 return {version:1,followers:cap(B.followerBase+c.fame*B.organic.perFame,B.followerCap),...B.initial,
  image:cap(Math.max(B.initial.image,c.stats.reputacao*.82)),tags:{},contacts:{},stories:[],seen:[]}
}
export const activateCelebrityWorld=(c:Career):Career=>c.life&&!c.publicLife&&!c.completed?{...c,publicLife:publicOf(c)}:c
export function validCelebrityWorld(x:unknown):x is CelebrityWorld{
 if(!x||typeof x!=='object')return false
 const p=x as CelebrityWorld
 return p.version===1&&int(p.followers,B.followerCap)&&[p.engagement,p.image,p.directors,p.heat].every(x=>int(x,100))&&
  !!p.tags&&typeof p.tags==='object'&&Object.entries(p.tags).length<=traits.length&&
   Object.entries(p.tags).every(([k,v])=>traits.some(([t])=>k===t)&&int(v,100))&&
  !!p.contacts&&typeof p.contacts==='object'&&Object.entries(p.contacts).length<=B.contactCount&&
   Object.entries(p.contacts).every(([id,c])=>!!celebrityInfo(id)&&!!c&&int(c.affinity,100)&&int(c.season,32)&&plain(c.last,145)&&
    (c.romance===undefined||['flertando','privado','publico','encerrado'].includes(c.romance)))&&
  Array.isArray(p.stories)&&p.stories.length<=B.historyCount&&p.stories.every(s=>!!s&&!!celebrityInfo(s.star)&&plain(s.id,90)&&int(s.season,32)&&int(s.age,40)&&
    ['convite','romance','polemica','publi'].includes(s.kind)&&plain(s.headline,160)&&plain(s.choice,120)&&plain(s.detail,420)&&typeof s.published==='boolean'&&
    Array.isArray(s.impacts)&&s.impacts.length<=15&&s.impacts.every(i=>!!i&&plain(i.label,70)&&int(i.before,B.followerCap)&&int(i.after,B.followerCap)))&&
  Array.isArray(p.seen)&&p.seen.length<=allEvents.length&&new Set(p.seen).size===p.seen.length&&p.seen.every(id=>lookup.has(id))&&
  (p.season===undefined||int(p.season,32))&&(p.affair===undefined||!!celebrityInfo(p.affair))&&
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
 if(e.kind!=='publi')return e.choices
 const {family,reach}=publicAdEligibility(c,p)
 return e.choices.filter(x=>x.action!=='familyDeal'&&x.action!=='viralDeal'||x.action==='familyDeal'&&family||x.action==='viralDeal'&&reach)
}
function optionsFor(c:Career,p:CelebrityWorld,e:PublicEvent){
 if(p.seen.includes(e.id)||c.fame<(e.fame??B.firstFame)||p.heat<(e.heat??0)||e.family&&!(c.relationship==='namorando'||c.relationship==='casado')||
  e.kind==='publi'&&(p.deal?.season??0)>=c.year+1||showOptions(c,p,e).length<2)return []
 // Normal romances require no existing commitment; no off-screen retcon or forced breakup.
 if(e.kind==='romance'&&!e.family&&c.life&&['namorando','casado'].includes(c.life.family.marital)&&!e.relationship)return []
 if(e.id==='flagra-dividido'&&p.affair)return [p.affair]
 return FICTIONAL_CELEBRITIES.filter(([id,,,,level])=>{
  const contact=p.contacts[id]
  if(e.id==='ex-na-rede'&&contact?.romance!=='encerrado')return false
  if(e.relationship&&contact?.romance!==e.relationship)return false
  if(!e.family&&e.id==='mensagem-depois'&&Object.values(p.contacts).some(x=>x.romance&&x.romance!=='encerrado'))return false
  if(e.contact&&(contact?.affinity??0)<e.contact)return false
  return c.fame+16>=level
 }).map(([id])=>id)
}
const fill=(s:string,c:Career,id:CelebrityId)=>s.replaceAll('{nome}',celebrityInfo(id)![1]).replaceAll('{atleta}',c.name)
const makeEvent=(c:Career,p:CelebrityWorld,e:PublicEvent,star:CelebrityId):Event=>({
 id:'celebridade-'+e.id,title:fill(e.title,c,star),story:fill(e.story,c,star),
 quick:e.timed||undefined,category:e.kind==='polemica'||e.kind==='publi'?'imagem':'pessoal',visual:e.kind==='polemica'?'career':e.kind==='romance'?'social':'fashion',
 // A variante não força a escolha de romance, briga ou campanha.
 choices:showOptions(c,p,e).map((x):Choice=>({
  label:x.label,description:fill(x.detail,c,star),effects:{},coachTrust:x.changes.coach,
  fame:x.changes.fame,readiness:x.changes.focus,fanImpact:x.changes.fans,
  publicSelection:{id:e.id,option:x.id,star},
 }))
})
/** O sorteio depende do save e do bloco. O Rápido não ganha uma tela extra. */
export function celebrityEventFor(c:Career,slot:string,force=false):Event|undefined{
 if(!c.life||c.completed||c.age<B.adultAge||c.year+1<B.firstAppearance||c.fame<B.firstFame)return
 const p=publicOf(c),k=c.seed+'|publico|'+c.year+'|'+slot,roll=uniform(k)
 const rapid=slot==='rapido'
 if(rapid&&p.stories.filter(s=>s.season===c.year+1).length>=B.invitation.rapidMaximum)return
 const candidates=allEvents.map(e=>({e,stars:optionsFor(c,p,e)})).filter(o=>o.stars.length)
 const appetite=Math.min(B.invitation.max,B.invitation.base+c.fame*B.invitation.fame)
 if(!force&&roll>appetite&&p.heat<B.controversy.high&&!p.affair)return
 const scandal=Math.min(B.controversy.max,B.controversy.base+p.heat*B.controversy.heat)
 const followups=candidates.filter(x=>x.e.relationship)
 const invites=candidates.filter(x=>x.e.kind==='convite')
 const romances=candidates.filter(x=>x.e.kind==='romance')
 const brands=candidates.filter(x=>x.e.kind==='publi')
 const crises=candidates.filter(x=>x.e.kind==='polemica'&&(p.heat>0||Object.values(p.contacts).some(t=>t.affinity>=55)))
 const leaked=p.affair?crises.find(x=>x.e.id==='flagra-dividido'):undefined
 const branch=uniform(k+'|tipo')
 const pool=leaked?[leaked]:followups.length&&branch<.63?followups:
   crises.length&&uniform(k+'|pressao')<scandal?crises:brands.length&&branch>.74?brands:
   romances.length&&branch<.45?romances:invites.length?invites:candidates
 if(!pool.length)return
 const {e,stars}=pool[h(k+'|cena')%pool.length]
 const weighted=[...stars,...stars.filter(id=>p.contacts[id])]
 const star=weighted[h(k+'|contato')%weighted.length]
 return makeEvent(c,p,e,star)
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

export function commitCelebrityChoice(before:Career,after:Career,event:Event,choice:Choice):Career{
 if(!before.life||!choice.publicSelection)return after
 const selection=choice.publicSelection,p=publicOf(before),e=lookup.get(selection.id)
 if(!e||!optionsFor(before,p,e).includes(selection.star))return after
 const x=showOptions(before,p,e).find(y=>y.id===selection.option)
 if(!x)return after
 const c={...after},d=x.changes,newContact:Contact={affinity:cap(p.contacts[selection.star]?.affinity??50),season:before.year+1,last:x.label,
  romance:p.contacts[selection.star]?.romance}
 newContact.affinity=cap(newContact.affinity+(x.relationship??0))
 const newTags={...p.tags}
 for(const tag of x.tags??[])newTags[tag]=cap((newTags[tag]??0)+1)
 const joined:CelebrityWorld={...p,image:cap(p.image+(d.image??0)),directors:cap(p.directors+(d.directors??0)),
  engagement:cap(p.engagement+(d.engagement??0)),heat:cap(p.heat+(d.heat??0)),
  followers:cap(p.followers+(d.followers??0)*(1+c.fame*B.fameAmplifier),B.followerCap),
  seen:[...p.seen,e.id],contacts:{...p.contacts,[selection.star]:newContact},tags:newTags}
 if(x.action==='flirt'||x.action==='private'||x.action==='announce'||x.action==='split'){
  newContact.romance=x.action==='flirt'?'flertando':x.action==='private'?'privado':x.action==='announce'?'publico':'encerrado'
  if(c.life&&x.action!=='flirt'){
   const marital=x.action==='split'?'separado':'namorando'
   c.life={...c.life,family:{...c.life.family,marital,engaged:undefined,home:marital==='separado'?'sozinho':c.life.family.home},
    people:{...c.life.people,partner:{name:celebrityInfo(selection.star)![1],level:newContact.affinity,last:x.detail}}}
   c.relationship=marital==='separado'?'solteiro':'namorando'
  }
 }
 if(x.action==='affair'){joined.affair=selection.star}
 if(e.id==='flagra-dividido'&&p.affair){
  joined.affair=undefined
  if(c.life)c.life={...c.life,people:{...c.life.people,partner:{...c.life.people.partner,
   level:cap(c.life.people.partner.level-18),last:'A imprensa revelou o encontro escondido.'}}}
 }
 if(c.life){
  const life=c.life,m=life.metrics
  const partner=life.people.partner
  c.life={...life,metrics:{...m,mental:cap(m.mental+(d.mental??0)),family:cap(m.family+(d.family??0)),form:cap(m.form+(d.focus??0)),
   condition:cap(m.condition+Math.min(0,(d.focus??0)/2)),image:cap(m.image+(d.image??0)),coach:c.coachTrust??m.coach,
   fans:cap(m.fans+(d.fans??0))},people:{...life.people,...(d.family?{partner:{...partner,level:cap(partner.level+d.family),last:x.detail}}:{})},
   history:[...life.history,{age:before.age,season:before.year+1,title:event.title,choice:x.label}].slice(-72)}
 }
 if(c.evolution)c.evolution={...c.evolution,morale:cap(c.evolution.morale+(d.mental??0)*.65),condition:cap(c.evolution.condition+Math.min(0,(d.focus??0)/2))}
 if(d.fans)c.fanAffinity=cap((before.fanAffinity??50)+d.fans)
 c.stats={...c.stats,reputacao:cap(c.stats.reputacao+(d.image??0)*.33),familia:cap(c.stats.familia+(d.family??0)*.4)}
 if(x.action==='familyDeal'||x.action==='viralDeal'){
  const family=x.action==='familyDeal'
  const amount=Math.round(Math.max(2500,before.monthlySalary??2500)*(family?B.traditional.stipend:B.viral.stipend))
  joined.deal={name:family?'Quintal de Lua':'Fagulha Onda',kind:family?'familia':'alcance',season:before.year+1,amount}
 }
 let lost=''
 if(joined.image<B.traditional.lossImage||joined.heat>=B.traditional.lossHeat){
  if(joined.deal?.kind==='familia'){lost=joined.deal.name;joined.deal=undefined}
  if(sponsorshipByName(c.sponsor)?.profile==='comunidade'){lost=lost?lost+' e '+c.sponsor:c.sponsor!;c.sponsor=undefined}
 }
 const headline=lost?'Patrocínio familiar de '+before.name+' é interrompido':
  e.id==='flagra-dividido'&&p.affair?'Encontro escondido de '+before.name+' com '+celebrityInfo(selection.star)![1]+' repercute':
  x.headline?fill(x.headline,before,selection.star):event.title+' · '+x.label
 const impacts=publicImpacts(p,joined)
 const contextual:PublicImpact[]=[{label:'Confiança do técnico',before:before.coachTrust??50,after:c.coachTrust??50},
  {label:'Relação com a torcida',before:before.fanAffinity??50,after:c.fanAffinity??50},
  {label:'Família',before:before.life.metrics.family,after:c.life?.metrics.family??before.life.metrics.family},
  {label:'Moral',before:before.evolution?.morale??before.stats.mental,after:c.evolution?.morale??c.stats.mental},
  {label:'Vínculo com '+celebrityInfo(selection.star)![1],before:p.contacts[selection.star]?.affinity??50,after:newContact.affinity}].filter(i=>i.before!==i.after)
 const publish=!!(x.headline||lost||e.id==='flagra-dividido'&&p.affair)
 const detail=(fill(x.detail,before,selection.star)+(lost?' '+lost+' suspendeu o contrato.':'')+(joined.deal&&joined.deal!==p.deal?
  ' O pagamento entra no fechamento da temporada se o contrato continuar ativo.':'')).slice(0,420)
 const story:PublicStory={id:e.id+'-'+before.year,kind:e.kind,season:before.year+1,age:before.age,star:selection.star,headline:headline.slice(0,160),
  choice:x.label,detail,published:publish,impacts:[...impacts,...contextual]}
 c.publicLife={...joined,stories:[...p.stories,story].slice(-B.historyCount)}
 // Keep the existing sports journal separate; the personal result still shows the committed choice.
 if(c.pendingNews?.eventId===event.id){
  const notice={...c.pendingNews,fanImpact:undefined,headline:story.headline,summary:detail,tone:lost?'ruim' as const:'mista' as const}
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
 const next={...p,season:s.season,followers:cap(p.followers+gain,B.followerCap),
  heat:cap(p.heat-(p.heat>65?B.heatPeakCooling:B.seasonCooling)),image:cap(p.image-slide),engagement:cap(p.engagement+(s.champion?3:-1)),directors:cap(p.directors+(s.champion?4:0))}
 return {...after,publicLife:next}
}
