import type {Career,Offer} from './engine.ts'
import type {SeasonWorkload} from './season-simulation.ts'

export const MAX_APPEARANCE_BONUS=250_000
export type AppearanceIncentive={club:string;firstSeason:number;untilSeason:number;perMatch:number}
const integer=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
export const validAppearanceBonus=(n:unknown)=>integer(n,1,MAX_APPEARANCE_BONUS)
export const validAppearanceIncentive=(x:unknown,year:number)=>{
 if(!x||typeof x!=='object')return false
 const a=x as Partial<AppearanceIncentive>
 return typeof a.club==='string'&&a.club.length>0&&a.club.length<=80&&validAppearanceBonus(a.perMatch)&&
  integer(a.firstSeason,1,Math.min(25,year+2))&&integer(a.untilSeason,a.firstSeason!,29)
}
export function agreedAppearanceIncentive(offer:Offer,firstSeason:number,untilSeason:number):AppearanceIncentive|undefined{
 if(!validAppearanceBonus(offer.appearanceBonus)||!Number.isInteger(untilSeason)||untilSeason<firstSeason)return
 return {club:offer.club,firstSeason,untilSeason,perMatch:offer.appearanceBonus!}
}
export function appearancePayment(c:Pick<Career,'club'|'appearanceIncentive'>,season:number,matches:number){
 const a=c.appearanceIncentive
 if(!a||a.club!==c.club||season<a.firstSeason||season>a.untilSeason||!validAppearanceBonus(a.perMatch)||!integer(matches,0,65))return 0
 return a.perMatch*matches
}
export function seasonAppearancePayment(c:Pick<Career,'club'|'appearanceIncentive'|'rivalSeason'>,season:number,workload:Pick<SeasonWorkload,'matches'|'clubSpells'>){
 const split=c.rivalSeason?.season===season&&c.rivalSeason.club!==c.club?c.rivalSeason:undefined
 if(!split)return appearancePayment(c,season,workload.matches)
 const played=workload.clubSpells?.find(spell=>spell.club===c.club)?.matches??0
 return (split.appearanceEarned??0)+appearancePayment(c,season,played)
}
