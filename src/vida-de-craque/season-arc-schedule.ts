import {CAREER_ARC_BALANCE as B} from './career-balance.ts'
import {celebrityEventFor,lateCelebrityRomanceAvailable,publicArcCounts} from './celebrity-world.ts'
import {familyEventFor,familyEventStage,professionalMilestoneFor} from './life-career.ts'
import {professionalMilestoneKind} from './professional-arc-events.ts'
import {financeStoryFor} from './life-finance.ts'
import {varietyHash} from './career-variety.ts'
import type {Career,Event} from './engine.ts'

type ArcKey=keyof typeof B.arcs
type Followup='follow-up'|'finance'|'reconcileCoach'|'reconcileRival'|'course'|'club'|'family-extra'
export type SeasonArcTrack=ArcKey|Followup
type Track=SeasonArcTrack
type ArcReceipt={id:string;season:number;track:Track}
export type SeasonArcSchedule={version:1;played:ArcReceipt[]}
const targets=Object.keys(B.arcs) as ArcKey[]
export const isArcTrack=(track:string):track is Track=>targets.includes(track as ArcKey)||
 ['follow-up','finance','reconcileCoach','reconcileRival','course','club','family-extra'].includes(track)
const playedFor=(c:Career)=>c.seasonArcs?.played??[]
const trackFor=(event:Event):Track|undefined=>event.seasonArc??professionalMilestoneKind(event.id)

export function recordSeasonArc(before:Career,after:Career,event:Event):Career{
 const track=trackFor(event)
 if(!track||!before.life)return after
 const season=before.year+1,played=playedFor(after)
 if(played.some(x=>x.season===season&&x.id===event.id))return after
 return {...after,seasonArcs:{version:1,played:[...played,{id:event.id,season,track}].slice(-B.maxReceipts)}}
}

export function validSeasonArcs(value:unknown):value is SeasonArcSchedule{
 if(!value||typeof value!=='object')return false
 const x=value as SeasonArcSchedule
 return x.version===1&&Array.isArray(x.played)&&x.played.length<=B.maxReceipts&&x.played.every((p,i,a)=>
  !!p&&typeof p.id==='string'&&p.id.length<=108&&Number.isInteger(p.season)&&p.season>=1&&p.season<=32&&
  typeof p.track==='string'&&isArcTrack(p.track)&&(i===0||a[i-1]!.season<=p.season)&&
  a.findIndex(e=>e?.id===p.id&&e.season===p.season)===i)
}

const random=(c:Career,season:number,salt:string)=>varietyHash([c.seed,season,'arcos',salt].join('|'))/4294967296
export function seasonArcEvent(c:Career,mode:'rapid'|'long'):Event|undefined{
 if(!c.life||c.completed||c.age>B.lastAge||c.year+1<B.firstSeason)return
 const season=c.year+1,played=playedFor(c),last=played.at(-1),publicCounts=publicArcCounts(c)
 const rapid=mode==='rapid'
 if(played.filter(x=>x.season===season).length>=(rapid?B.rapidMaxPerSeason:B.longMaxPerSeason))return
 const key=rapid?'rapido':'temporada-'+season
 const candidates:{event:Event;score:number;track:Track}[]=[]
 const offer=(event:Event|undefined,track:Track,score:number)=>{
  if(!event||last?.id===event.id||played.some(x=>x.id===event.id))return
  candidates.push({event,track,score:score+random(c,season,track)*.38})
 }
 const actualCounts=(t:ArcKey)=>t==='scandal'?publicCounts.scandals:t==='romance'?publicCounts.romanceInvites:
  played.filter(x=>x.track===t).length
 for(const track of targets){
  const policy=B.arcs[track]
  const count=actualCounts(track)
  if(season<policy.first||(count>=policy.min&&track!=='family'&&!(track==='romance'&&lateCelebrityRomanceAvailable(c))))continue
  const lastSeason=played.filter(x=>x.track===track).at(-1)?.season??0
  const minimumGap=season>=B.compressedMinimumFromSeason&&count<policy.min&&track==='scandal'?1:policy.interval
  if(lastSeason&&season-lastSeason<minimumGap)continue
  const phase=policy.first+Math.min(count,policy.min-1)*policy.interval
  if(season<phase)continue
  const urgency=policy.weight+Math.min(2,(season-phase)*.27)+(season>=policy.deadline?B.deadlinePriority+(season-policy.deadline)*.18:0)-
    (last?.track===track&&last.season>=season-1?B.sameArcPenalty:0)
  if(track==='family'){
   const event=familyEventFor(c,key,'arc')
   const stage=familyEventStage(event)
   // Marcos já habilitados disputam o slot existente, não um evento a mais no Rápido.
   const milestone=stage==='engagement'||stage==='wedding'||stage==='planning'||stage==='crisis'||stage==='casual'
   offer(event,'family',stage==='birth'?B.followupPriority+3:milestone?Math.max(urgency,B.followupPriority-.6):
    count>=policy.min?Math.min(2.8,urgency):urgency)
  }
  else if(track==='scandal'||track==='romance')
   offer(celebrityEventFor(c,key,true,track==='scandal'?'scandal':'romance-invite'),track,urgency)
  else offer(professionalMilestoneFor(c,track,key),track,urgency)
 }
 const followup=celebrityEventFor(c,key,true,'follow-up')
 // Um baile ou flerte recém-ocorrido pode ter continuação; nunca fabrica uma crise só por faltar um número.
 if(followup){
  const crisis=/^celebridade-(flagra-confirmado|conversa-apos-flagra|flagra-dividido)$/.test(followup.id)
  offer(followup,'follow-up',crisis?B.followupPriority+2:B.followupPriority-2)
 }
 for(const arc of ['reconcileCoach','reconcileRival'] as const)
  offer(professionalMilestoneFor(c,arc,key),arc,B.followupPriority-.7)
 if(candidates.length){
  const selected=candidates.sort((a,b)=>b.score-a.score)[0]!
  return {...selected.event,seasonArc:selected.track}
 }

 const flex=random(c,season,'folga')<(rapid?B.rapidFlexChance:B.longFlexChance)
 if(!flex)return
 const publicRoll=celebrityEventFor(c,key)
 if(publicRoll)offer(publicRoll,'follow-up',1)
 offer(familyEventFor(c,key,'optional'),'family-extra',1.1)
 if(season%B.financeModulo===c.seed%B.financeModulo||season>=B.oldSaveCatchupSeason)offer(financeStoryFor(c),'finance',1.2)
 if(season>=10)offer(professionalMilestoneFor(c,'course',key),'course',.9)
 offer(professionalMilestoneFor(c,'club',key),'club',.7)
 const selected=candidates.sort((a,b)=>b.score-a.score)[0]
 return selected?{...selected.event,seasonArc:selected.track}:undefined
}
