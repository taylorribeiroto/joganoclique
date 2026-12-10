import type { Career, Event } from './engine.ts'
import { footballVarietyFor } from './variety-football.ts'
import { frontOfficeFor } from './variety-front-office.ts'
import { lifeVarietyFor, type LifeVarietyEvent } from './variety-life.ts'

export function varietyHash(value:string):number {
 let key=2166136261
 for(const ch of value)key=Math.imul(key^ch.charCodeAt(0),16777619)
 key=Math.imul(key^(key>>>16),0x7feb352d)
 return (key^(key>>>15))>>>0
}

/** Every contextual variant represents a playable dilemma, not an answer button. */
export function drawCareerVariety(career:Career,salt:string,timing:'quick'|'regular',focus?:LifeVarietyEvent['chapter']):Event|undefined {
 if(career.varietyVersion!==1||career.completed)return
 const used=new Set([...(career.seenVariety??[]),...(career.newsArchive??[]).map(n=>n.eventId)])
 const titles=new Set(career.history.map(log=>log.title))
 const recent=(career.newsArchive??[]).slice(-5)
 const pool=[...footballVarietyFor(career),...lifeVarietyFor(career),...frontOfficeFor(career)]
 const available=pool.filter(e=>!!e.quick===(timing==='quick')&&!used.has(e.id)&&!titles.has(e.title)&&e.choices.length>=2&&
  (e.minAge??0)<=career.age&&(e.maxAge??99)>=career.age)
 const targeted=focus?available.filter(e=>'chapter' in e&&e.chapter===focus):[]
 const eligible=targeted.length?targeted:available
 const activeCategories=new Set(recent.slice(-2).map(n=>n.eventId.startsWith('fut-var-')?'campo':n.eventId.startsWith('vida-var-')?'vida':null))
 let best:Event|undefined,rank=Infinity
 for(const event of eligible){
  const choices=event.choices.filter(choice=>(choice.money??0)>=-career.money)
  if(choices.length<2)continue
  const category=event.id.startsWith('fut-var-')?'campo':'vida'
  const score=(activeCategories.has(category) ? .35 : 0)+varietyHash([career.seed,career.clubId,career.year,career.phase,salt,event.id].join('|'))/4294967296
  if(score<rank){best=choices.length===event.choices.length?event:{...event,choices};rank=score}
 }
 return best
}
