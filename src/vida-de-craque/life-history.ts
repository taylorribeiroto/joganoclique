import {LIFE_BALANCE as B} from './life-balance.ts'

export type LifeHistoryEntry={season:number;age:number;title:string;choice:string;eventId?:string}

const normalized=(text:string)=>text.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR')
const titleKey=(entry:LifeHistoryEntry)=>{
 const title=normalized(entry.title)
 // Old saves used one title for all training choices. Preserve the different drills.
 return title==='plano de treino'?JSON.stringify(['title',entry.season,title,normalized(entry.choice)]):JSON.stringify(['title',entry.season,title])
}
const eventKey=(entry:LifeHistoryEntry)=>JSON.stringify(['event',entry.season,entry.eventId])

/** Saved decisions use their event ID; old saves use the recorded title within each season. */
export function uniqueLifeHistory(entries:readonly LifeHistoryEntry[]){
 const idsByTitle=new Map<string,Set<string>>()
 for(const entry of entries){
  if(!entry.eventId)continue
  const title=titleKey(entry), ids=idsByTitle.get(title)??new Set<string>()
  ids.add(eventKey(entry))
  idsByTitle.set(title,ids)
 }
 const unique=new Map<string,LifeHistoryEntry>()
 for(const entry of entries){
  const title=titleKey(entry), aliases=idsByTitle.get(title)
  const alias=aliases?.size===1?aliases.values().next().value:undefined
  const key=entry.eventId?eventKey(entry):alias??title
  const recorded=unique.get(key)
  // Keep chronology and the last saved choice. If its legacy row has no ID, retain the known ID.
  unique.set(key,recorded?.eventId&&!entry.eventId?{...entry,eventId:recorded.eventId}:entry)
 }
 return [...unique.entries()].map(([key,entry])=>({key,entry}))
}

export function recordLifeHistory(history:readonly LifeHistoryEntry[],entry:LifeHistoryEntry):LifeHistoryEntry[]{
 return uniqueLifeHistory([...history,{...entry,title:entry.title.slice(0,160),choice:entry.choice.slice(0,300)}])
  .slice(-B.maxHistory).map(({entry})=>entry)
}
