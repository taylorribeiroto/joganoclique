import {fameRating,playerOverall,type Career,type Mode} from './engine.ts'
import {recordedCareerParticipation} from './goalkeeper-record.ts'
import {financeCareerStatus} from './life-finance.ts'
import {CAREER_SAVE_KEY} from './career-entry-state.ts'

const GALLERY_PREFIX=CAREER_SAVE_KEY+':galeria:v1:'
const LOCAL_MODES=['rapido','carreira','lenda'] as const
type GalleryMode=Mode|'profissional'
type GalleryBucket=Pick<Storage,'getItem'|'setItem'>
type GalleryStorage=Pick<Storage,'getItem'|'key'|'length'>
export type GalleryRecord={
 id:string;mode:GalleryMode;name:string;position:string;age:number;club:string;firstClub?:string;seasons?:number
 overall:number;partialOverall:boolean;games?:number;minutes?:number;goals:number;assists:number;titles:number;fame:number
 followers?:number;cash:number;worth?:number;savedAt?:number
}

const count=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>
 typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max
const money=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER
const optionalCount=(n:unknown)=>n===undefined||count(n)
// JSON tuple keeps identical athlete names with different seeds/modes distinct.
export const galleryCareerId=(career:Career,mode:GalleryMode)=>JSON.stringify([mode,career.seed,career.name])
const label=(value:unknown)=>typeof value==='string'&&!!value.trim()&&value.length<=160

function validGalleryRecord(value:unknown):value is GalleryRecord{
 if(!value||typeof value!=='object')return false
 const r=value as Partial<GalleryRecord>
 if(typeof r.id!=='string'||r.id.length>240||!label(r.name)||!label(r.position)||!label(r.club)||
   !(r.mode==='profissional'||LOCAL_MODES.includes(r.mode as Mode))||!count(r.age,16,120))return false
 const parts:unknown=JSON.parse(r.id)
 return Array.isArray(parts)&&parts.length===3&&parts[0]===r.mode&&typeof parts[1]==='number'&&Number.isFinite(parts[1])&&parts[2]===r.name&&
  (r.firstClub===undefined||label(r.firstClub))&&optionalCount(r.seasons)&&count(r.overall,0,99)&&typeof r.partialOverall==='boolean'&&
  optionalCount(r.games)&&optionalCount(r.minutes)&&count(r.goals)&&count(r.assists)&&count(r.titles)&&count(r.fame,0,10)&&
  optionalCount(r.followers)&&money(r.cash)&&(r.worth===undefined||money(r.worth))&&optionalCount(r.savedAt)
}

function snapshot(c:Career,professional:boolean):GalleryRecord|undefined{
 if(c.completed!==true)return
 const mode=professional?'profissional':c.mode
 const firstClub=c.clubPath?.[0]??c.seasonHistory?.find(row=>row.season===1)?.club
 const seasons=c.seasonHistory?.length
 const recorded=recordedCareerParticipation(c)
 const titles=(c.seasonReports??[]).flatMap(s=>Array.isArray(s.competitions)?s.competitions:[]).filter(r=>r?.champion).length
 const completeGames=!!seasons&&c.seasonHistory!.every(row=>count(row.matches))&&count(recorded.games)
 return {id:galleryCareerId(c,mode),mode,name:c.name,position:c.position,age:c.age,club:c.club,firstClub,seasons:seasons||undefined,
  overall:Math.max(playerOverall(c),c.previousOverall??0,c.peakOverall??0),partialOverall:c.peakOverall===undefined||c.peakOverallPartial===true,
  games:completeGames?recorded.games:undefined,minutes:completeGames&&count(recorded.minutes)?recorded.minutes:undefined,
  goals:c.goals,assists:c.assists,titles:Math.max(c.trophies,titles),fame:fameRating(c),followers:c.publicLife?.followers,cash:c.money,
  worth:c.finance||c.rapidLuxuryDebt!==undefined?financeCareerStatus(c).worth:undefined}
}

function parseRecord(raw:string|null):GalleryRecord|undefined{
 if(raw===null)return
 try{
  const r:unknown=JSON.parse(raw)
  return validGalleryRecord(r)?r:undefined
 }catch{return undefined}
}

/** Independent compact entries avoid overwrite/eviction when two tabs retire different players. */
export function saveGalleryCareer(storage:GalleryBucket,c:Career,professional=false,now=Date.now(),keepExisting=false):boolean{
 try{
  if(c.completed!==true)return false
  const key=GALLERY_PREFIX+galleryCareerId(c,professional?'profissional':c.mode)
  const raw=storage.getItem(key)
  const previous=parseRecord(raw)
  if(keepExisting&&previous)return true
  const r=snapshot(c,professional)
  if(!r||!validGalleryRecord(r))return false
  const next=JSON.stringify({...r,savedAt:previous?.savedAt??now})
  if(raw!==next)storage.setItem(key,next)
  return true
 }catch{return false} // optional history must never prevent saving/resuming a career
}

export function readCareerGallery(storage:GalleryStorage|undefined,fallback?:Career|null){
 const records=new Map<string,GalleryRecord>()
 let available=!!storage
 let fallbackOnly=false
 try{
  for(let i=0;storage&&i<storage.length;i++){
   const key=storage.key(i)
   if(!key?.startsWith(GALLERY_PREFIX))continue
   const r=parseRecord(storage.getItem(key))
   if(r&&key===GALLERY_PREFIX+r.id)records.set(r.id,r)
  }
 }catch{available=false}
 try{
  const recent=fallback?snapshot(fallback,false):undefined
  if(recent&&validGalleryRecord(recent)&&!records.has(recent.id)){records.set(recent.id,recent);fallbackOnly=true}
 }catch{/* Old career stats unavailable; keep the remaining gallery readable. */}
 return {available,fallbackOnly,entries:[...records.values()].sort((a,b)=>(b.savedAt??0)-(a.savedAt??0)||a.id.localeCompare(b.id))}
}
