import type { Career, Mode } from './engine.ts'

export const CAREER_HISTORY_LIMIT=20
export const CAREER_HISTORY_MAX_BYTES=200_000
export type ArchivedMode=Mode|'profissional'
export type ArchivedSeason={season:number;age:number;club:string;matches:number;goals:number;assists:number;champion:boolean}
export type ArchivedCareer={
 id:string;mode:ArchivedMode;name:string;position:string;nationality:string;club:string;age:number;
 peakOverall:number;goals:number;assists:number;titles:number;seasons:ArchivedSeason[];savedAt:number
}
const bounded=(v:unknown,max:number,min=0):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max
const str=(v:unknown,max:number,min=1):v is string=>typeof v==='string'&&v.length>=min&&v.length<=max
const object=(v:unknown,fields:string[]):v is Record<string,unknown>=>{
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const keys=Object.keys(v)
 return keys.length===fields.length&&fields.every(k=>Object.hasOwn(v,k))
}
function validSeason(v:unknown):v is ArchivedSeason{
 return object(v,['season','age','club','matches','goals','assists','champion'])&&
  bounded(v.season,25,1)&&bounded(v.age,40,15)&&str(v.club,90)&&bounded(v.matches,200)&&
  bounded(v.goals,10_000)&&bounded(v.assists,10_000)&&typeof v.champion==='boolean'
}
export function validArchivedCareer(v:unknown):v is ArchivedCareer{
 return object(v,['id','mode','name','position','nationality','club','age','peakOverall','goals','assists','titles','seasons','savedAt'])&&
  (v.mode==='rapido'||v.mode==='carreira'||v.mode==='lenda'||v.mode==='profissional')&&
  str(v.id,24)&&new RegExp('^'+v.mode+':[a-z0-9]{1,7}$').test(v.id)&&
  str(v.name,32)&&str(v.position,35)&&str(v.nationality,40,0)&&str(v.club,90)&&bounded(v.age,40,15)&&
  bounded(v.peakOverall,99,50)&&bounded(v.goals,10_000)&&bounded(v.assists,10_000)&&bounded(v.titles,1_000)&&
  Array.isArray(v.seasons)&&v.seasons.length<=25&&v.seasons.every((s,i,a)=>validSeason(s)&&(i===0||a[i-1].season<s.season))&&
  bounded(v.savedAt,8_640_000_000_000_000,1)
}
export function archivedCareer(c:Career,overall:number,professional=false,now=Date.now()):ArchivedCareer|null{
 if(!c.completed)return null
 const mode=professional?'profissional':c.mode
 const entry={
  id:mode+':'+c.seed.toString(36),mode,name:c.name,position:c.position,nationality:c.nationality??'',club:c.club,age:c.age,
  peakOverall:Math.min(99,Math.max(50,overall,c.peakOverall??0,c.previousOverall??0)),goals:c.goals,assists:c.assists,titles:c.trophies,savedAt:now,
  seasons:(c.seasonHistory??[]).map(({season,age,club,matches,goals,assists,champion})=>({season,age,club,matches,goals,assists,champion})),
 }
 return validArchivedCareer(entry)?entry:null
}
export function decodeCareerHistory(payload:unknown):ArchivedCareer[]{
 if(typeof payload!=='string'||new TextEncoder().encode(payload).length>CAREER_HISTORY_MAX_BYTES)throw new Error('history/invalid')
 const data:unknown=JSON.parse(payload)
 if(!Array.isArray(data)||data.length>CAREER_HISTORY_LIMIT||!data.every(validArchivedCareer)||
    new Set(data.map(x=>x.id)).size!==data.length)throw new Error('history/invalid')
 return data.sort((a,b)=>b.savedAt-a.savedAt)
}
export function historyWithEntry(entries:ArchivedCareer[],entry:ArchivedCareer){
 if(!validArchivedCareer(entry))throw new Error('history/invalid')
 if(entries.some(x=>x.id===entry.id))return entries
 if(entries.length===CAREER_HISTORY_LIMIT)throw new Error('history/full')
 return [entry,...entries].sort((a,b)=>b.savedAt-a.savedAt)
}
