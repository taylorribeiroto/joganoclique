import { CLUBS, clubById, clubByName, type Club } from './clubs.ts'

export type BrazilDivision='Brasileirão'|'Série B'
export type BrazilDivisions=Partial<Record<string,BrazilDivision>>
export type BrazilDivisionMove={from:BrazilDivision;to:BrazilDivision}
type LeagueState={brazilDivisions?:BrazilDivisions}
type CurrentClub=LeagueState&{clubId?:string;club?:string}

const isDivision=(value:unknown):value is BrazilDivision=>value==='Brasileirão'||value==='Série B'
export function brazilDivision(club?:Club):BrazilDivision|undefined{
 return club?.country==='Brasil'&&isDivision(club.league)?club.league:undefined
}
export function careerClubEntry(club:Club,divisions?:BrazilDivisions):Club{
 const starting=brazilDivision(club)
 const current=starting&&divisions&&Object.hasOwn(divisions,club.id)?divisions[club.id]:undefined
 if(!isDivision(current)||current===starting)return club
 return {...club,league:current,tier:Math.max(1,club.tier+(current==='Brasileirão'?1:-1))}
}
export function careerClub(c:CurrentClub):Club|undefined{
 const club=clubById(c.clubId??'')??clubByName(c.club??'')
 return club?careerClubEntry(club,c.brazilDivisions):undefined
}
export function clubsInCareer(divisions?:BrazilDivisions):Club[]{
 return divisions?CLUBS.map(club=>careerClubEntry(club,divisions)):CLUBS
}
export function validBrazilDivisions(value:unknown):value is BrazilDivisions{
 if(!value||typeof value!=='object'||Array.isArray(value))return false
 const entries=Object.entries(value)
 return entries.length<=40&&entries.every(([id,division])=>!!brazilDivision(clubById(id))&&isDivision(division))
}
/** Applies just the followed club's confirmed movement, relative to the original catalogue. */
export function withBrazilDivisionMove<T extends CurrentClub&{level:number}>(c:T,move?:BrazilDivisionMove):T{
 if(!move)return c
 const active=careerClub(c)
 if(!active||brazilDivision(active)!==move.from||move.from===move.to)return c
 const original=clubById(active.id)!
 const brazilDivisions={...c.brazilDivisions}
 if(move.to===original.league)delete brazilDivisions[active.id]
 else brazilDivisions[active.id]=move.to
 const overrides=Object.keys(brazilDivisions).length?brazilDivisions:undefined
 return {...c,brazilDivisions:overrides,level:careerClubEntry(original,overrides).tier}
}

export const brazilDivisionLabel=(league:string)=>league==='Brasileirão'?'Série A':league
