import {careerClub,clubsInCareer,type BrazilDivisions} from './brazil-divisions.ts'
import type {Club} from './clubs.ts'

type CupClub={seed:number;club:string;clubId?:string;brazilDivisions?:BrazilDivisions}
export type NationalCupRun={matches:number;finalOpponent?:Club}
const range=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
function draw(seed:number,key:string){
 let h=(seed^0x811c9dc5)>>>0
 for(const char of key)h=Math.imul(h^char.charCodeAt(0),16777619)>>>0
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}
export const knockoutWinChance=(a:number,b:number)=>range(.5+(a-b)*.082,.14,.86)

/** The seeded domestic knockout is resolved only up to the player's final.
 * League snapshots, derby selections and the player's personal choices never
 * grant a bye or a title. Each seed replay returns the same remaining final. */
export function nationalCupRun(c:CupClub,season:number):NationalCupRun|undefined{
 const own=careerClub(c)
 if(!own)return
 const entrants=clubsInCareer(c.brazilDivisions).filter(club=>club.country===own.country)
 if(entrants.length<2||!entrants.some(x=>x.id===own.id))return
 const pool=entrants.map(club=>({club,rank:draw(c.seed,season+'|'+own.country+'|semente|'+club.id)}))
  .sort((a,b)=>b.club.tier-a.club.tier||a.rank-b.rank||a.club.id.localeCompare(b.club.id))
 const size=2**Math.ceil(Math.log2(pool.length))
 let order=[1,2]
 for(let roundSize=4;roundSize<=size;roundSize*=2)order=order.flatMap(n=>[n,roundSize+1-n])
 let bracket=order.map<Club|undefined>(slot=>pool[slot-1]?.club)
 let matches=0
 while(bracket.length>1){
  const next:typeof bracket=[]
  for(let i=0;i<bracket.length;i+=2){
   const a=bracket[i],b=bracket[i+1]
   if(!a||!b){next.push(a??b);continue}
   const ours=a.id===own.id||b.id===own.id
   if(ours)matches++
   if(ours&&bracket.length===2)return {matches,finalOpponent:a.id===own.id?b:a}
   const winner=draw(c.seed,season+'|'+own.country+'|copa|'+bracket.length+'|'+a.id+'|'+b.id)<knockoutWinChance(a.tier,b.tier)?a:b
   if(ours&&winner.id!==own.id)return {matches}
   next.push(winner)
  }
  bracket=next
 }
 return {matches}
}
