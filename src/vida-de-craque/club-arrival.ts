import type { Career, NewsOutcome } from './engine.ts'

export type ClubArrivalKind='transfer'|'loan'|'return'
export type ClubArrival = {
 kind: ClubArrivalKind
 from: string
 club: string
 salary?: number
 term?: number
 untilSeason?: number
 bonus?: number
}

const clubName=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=80
const range=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max
const optionalInt=(v:unknown,min:number,max:number)=>v===undefined||(range(v,min,max)&&Number.isInteger(v))

export function validClubArrival(raw:unknown):raw is ClubArrival{
 if(!raw||typeof raw!=='object')return false
 const v=raw as Partial<ClubArrival>
 return (v.kind==='transfer'||v.kind==='loan'||v.kind==='return')&&clubName(v.from)&&clubName(v.club)&&v.from!==v.club&&
  (v.salary===undefined||range(v.salary,0,10_000_000))&&(v.bonus===undefined||range(v.bonus,0,10_000_000))&&
  optionalInt(v.term,1,4)&&optionalInt(v.untilSeason,1,29)
}

export function confirmedClubArrival(from:string,club:string,kind:ClubArrivalKind,terms:Omit<ClubArrival,'from'|'club'|'kind'>={}):ClubArrival|undefined{
 const arrival={kind,from,club,...terms}
 return validClubArrival(arrival)?arrival:undefined
}

export function activeClubArrival(career:{club:string;completed:boolean},arrival?:ClubArrival):ClubArrival|undefined{
 return !career.completed&&validClubArrival(arrival)&&arrival.club===career.club?arrival:undefined
}

/** Velhas manchetes não carregam o marcador explícito. Não derive um anúncio do título ou do arquivo. */
export function isCurrentClubArrival(career:{club:string;completed:boolean},edition:{clubArrival?:ClubArrival}){
 return !!activeClubArrival(career,edition.clubArrival)
}

/** O leitor pode dispensar matérias secundárias sem pular uma chegada confirmada. */
export function acknowledgeKeepingClubArrivals(career:Career,keepEdition?:(edition:NewsOutcome)=>boolean):Career {
 if(!career.pendingNews&&!career.newsQueue?.length)return career
 const seen=new Set<string>(career.pendingNews?[career.pendingNews.id]:[])
 const [next,...remaining]=(career.newsQueue??[]).filter(edition=>{
  if(seen.has(edition.id)||(!isCurrentClubArrival(career,edition)&&!keepEdition?.(edition)))return false
  seen.add(edition.id)
  return true
 })
 return {...career,pendingNews:next,newsQueue:remaining.length?remaining:undefined}
}
