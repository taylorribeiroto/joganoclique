export type PublicCaseTopic='midia'|'campo'|'punicao'|'resposta'
export const publicStrategies=['silencio','nota','reconstruir'] as const
export type PublicStrategy=typeof publicStrategies[number]
export type PublicCase={
 id:string;topic:PublicCaseTopic;openedSeason:number;severity:1|2|3;progress:number;
 lastReview?:number;respondedSeason?:number;strategy?:PublicStrategy;
}
export type PublicCaseState={current?:PublicCase;recent?:PublicCase&{closedSeason:number}}
export const isPublicStrategy=(value:unknown):value is PublicStrategy=>publicStrategies.some(x=>x===value)
const season=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=26
const topics=['midia','campo','punicao','resposta']
export function validPublicCaseState(raw:unknown):raw is PublicCaseState{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return false
 const x=raw as PublicCaseState
 const valid=(y:PublicCase)=>!!y&&typeof y.id==='string'&&y.id.length>0&&y.id.length<=140&&
  topics.includes(y.topic)&&season(y.openedSeason)&&[1,2,3].includes(y.severity)&&Number.isInteger(y.progress)&&y.progress>=0&&y.progress<=3&&
  (y.lastReview===undefined||season(y.lastReview)&&y.lastReview>=y.openedSeason)&&
  (y.respondedSeason===undefined?y.strategy===undefined:season(y.respondedSeason)&&y.respondedSeason>=y.openedSeason&&isPublicStrategy(y.strategy))
 return (x.current!==undefined||x.recent!==undefined)&&(x.current===undefined||valid(x.current))&&
  (x.recent===undefined||valid(x.recent)&&season(x.recent.closedSeason)&&x.recent.closedSeason>=x.recent.openedSeason)&&
  (x.current===undefined||x.recent?.id!==x.current.id)
}
