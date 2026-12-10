import type {Career, Event} from './engine.ts'

export type ScheduledStoryHistory={seen:string[];veteran:number}
export type ScheduledStoryStage='regular'|'veteran'
const storyId=(id:string)=>id!=='story-campo-volta-medica'&&/^story-[a-z0-9-]{1,72}$/.test(id)
const limits={rapido:[2,1],carreira:[6,2],lenda:[9,3]} as const
const limitFor=(mode:Career['mode'])=> mode==='rapido'||mode==='carreira'||mode==='lenda'?limits[mode]:undefined
const mix=(value:string)=>{
 let hash=2166136261
 for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619)
 hash=Math.imul(hash^(hash>>>16),0x7feb352d)
 return (hash^(hash>>>15))>>>0
}
function slots(first:number,last:number,count:number,salt:string):number[]{
 const span=Math.max(0,last-first+1)
 const n=Math.min(span,count)
 return Array.from({length:n},(_,i)=>{
  const low=first+Math.floor(i*span/n)
  const high=first+Math.floor((i+1)*span/n)
  return low+mix(salt+'|'+i)%(high-low)
 })
}
export function offlineStorySlots(seed:number,mode:Career['mode'],span:number):number[]{
 const limit=limitFor(mode)
 return limit?slots(3,span-2,limit[0],seed+'|'+mode+'|story-opening'):[]
}
function oldStoryIds(c:Career){
 return (c.newsArchive??[]).map(n=>n.eventId).filter(storyId)
}
export function recordScheduledStory(c:Career,id:string,stage:ScheduledStoryStage):ScheduledStoryHistory|undefined{
 if(!storyId(id)||!limitFor(c.mode))return c.scheduledStories
 const seen=[...new Set([...(c.scheduledStories?.seen??[]),...oldStoryIds(c)])]
 if(seen.includes(id))return c.scheduledStories
 const veteran=c.scheduledStories?.veteran??new Set((c.newsArchive??[]).filter(n=>storyId(n.eventId)&&n.id.includes('-veterano-')).map(n=>n.eventId)).size
 return {seen:[...seen,id].slice(-24),veteran:Math.min(24,veteran+Number(stage==='veteran'))}
}
export function validScheduledStoryHistory(value:unknown):value is ScheduledStoryHistory{
 if(!value||typeof value!=='object')return false
 const h=value as Partial<ScheduledStoryHistory>
 return Array.isArray(h.seen)&&h.seen.length<=24&&h.seen.every(id=>typeof id==='string'&&storyId(id))&&new Set(h.seen).size===h.seen.length&&
  Number.isInteger(h.veteran)&&h.veteran!>=0&&h.veteran!<=h.seen.length
}
export function pickScheduledStory(c:Career,span:number,candidates:readonly Event[],stage:ScheduledStoryStage='regular'):Event|undefined{
 const limit=limitFor(c.mode)
 if(!limit||c.completed||!candidates.length)return
 const seen=new Set([...(c.scheduledStories?.seen??[]),...oldStoryIds(c)])
 const usedTitle=new Set(c.history.map(h=>h.title))
 const opened=stage==='regular'
  ?offlineStorySlots(c.seed,c.mode,span).filter(at=>at<=c.phase).length
  :slots((c.startAge??15)+17,39,limit[1],c.seed+'|'+c.mode+'|story-veteran').filter(at=>at<=c.age).length
 const used=stage==='regular'?seen.size:(c.scheduledStories?.veteran??new Set((c.newsArchive??[]).filter(n=>storyId(n.eventId)&&n.id.includes('-veterano-')).map(n=>n.eventId)).size)
 if(used>=opened||seen.size>=limit[0]+limit[1])return
 const salt=c.seed+'|'+c.mode+'|'+c.phase+'|'+c.year+'|'+stage
 return candidates.filter(e=>storyId(e.id)&&!seen.has(e.id)&&!usedTitle.has(e.title)&&e.choices.length>=2&&c.age>=(e.minAge??0)&&c.age<=(e.maxAge??99)&&
  !(c.footballPlan&&e.choices.some(option=>option.footballPlan)))
  .sort((a,b)=>mix(salt+'|'+a.id)-mix(salt+'|'+b.id)||a.id.localeCompare(b.id))[0]
}
