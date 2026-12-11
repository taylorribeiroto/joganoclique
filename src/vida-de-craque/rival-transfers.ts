import { clubById, clubByName, type Club } from './clubs.ts'
import { careerClub, careerClubEntry } from './brazil-divisions.ts'
import type { Career, Offer } from './engine.ts'
import type { SeasonWorkload } from './season-simulation.ts'

export type RivalAction='accept'|'decline'|'counter'
export type RivalWindow={
 season:number;fromClub:string;offer:Offer;currentSalary:number;rivalry:string;
 phaseLabel?:string;revised?:boolean;firstHalf?:SeasonWorkload;oldTeammate?:{name:string;trust:number}
}
export type RivalSeason={
 season:number;club:string;salary:number;firstHalf:SeasonWorkload;appearanceEarned?:number
}

const derbies:[string,string,string][]=[
 ['flamengo','fluminense','Fla-Flu'],
 ['flamengo','vasco','Clássico dos Milhões'],
 ['palmeiras','corinthians','Derby Paulista'],
 ['sao-paulo','corinthians','Majestoso'],
 ['santos','palmeiras','Clássico da Saudade'],
 ['atletico-mg','cruzeiro','Clássico Mineiro'],
 ['gremio','internacional','Gre-Nal'],
 ['bahia','vitoria','Ba-Vi'],
 ['brasil-b','fortaleza','Clássico-Rei'],
 ['corinthians','santos','Clássico Alvinegro'],
 ['river','boca','Superclássico argentino'],
 ['benfica','sporting','Dérbi de Lisboa'],
 ['benfica','porto','O Clássico'],
 ['ajax','ned-feyenoord','De Klassieker'],
 ['arsenal','eng-chelsea','Dérbi de Londres'],
 ['liverpool','eng-united','Clássico do Noroeste'],
 ['man-city','eng-united','Dérbi de Manchester'],
 ['milan','inter','Dérbi de Milão'],
 ['bayern','ger-dortmund','Der Klassiker'],
 ['psg','marseille','Le Classique'],
 ['real-madrid','barcelona','El Clásico'],
 ['real-madrid','atletico','Dérbi de Madri'],
 ['esp-betis','esp-sevilla','Dérbi de Sevilha'],
 ['ksa-al-hilal','ksa-al-nassr','Dérbi de Riade'],
 ['ksa-al-ittihad','ksa-al-ahli','Dérbi de Jedá'],
 ['qat-al-sadd','qat-al-rayyan','Clássico do Catar'],
 ['uae-al-ain','uae-al-wahda','Clássico dos Emirados'],
 ['mls-los-angeles','mls-la-galaxy','El Tráfico'],
 ['mls-toronto','mls-montreal','Clássico canadense'],
]
type RivalClub=Pick<Career,'clubId'|'club'|'brazilDivisions'>
function rivalsInLeague(c:RivalClub,pairs:readonly [string,string,string][]):{club:Club;label:string}[]{
 const from=careerClub(c)
 if(!from)return []
 return pairs.flatMap(([a,b,label])=>{
   const rival=from.id===a?b:from.id===b?a:undefined
   const entry=clubById(rival??'')
   const club=entry?careerClubEntry(entry,c.brazilDivisions):undefined
   return club&&club.country===from.country&&club.league===from.league?[{club,label}]:[]
 })
}
export function clubRivals(c:RivalClub):{club:Club;label:string}[]{
 // A investida continua restrita aos pares pré-existentes na janela de transferência.
 return rivalsInLeague(c,derbies)
}
const extraMatchDerbies:[string,string,string][]=[
 ['vila-nova','brasil-b5','Clássico goiano'],
 ['vila-nova','atletico-go','Clássico goiano'],
 ['brasil-b5','atletico-go','Clássico goiano'],
 ['brasil-b4','brasil-b3','Atletiba'],
 ['brasil-b2','nautico','Clássico dos Clássicos'],
 ['brasil-b2','santa-cruz','Clássico das Multidões'],
 ['nautico','santa-cruz','Clássico das Emoções'],
 ['flamengo','botafogo','Clássico da Rivalidade'],
 ['fluminense','vasco','Clássico dos Gigantes'],
 ['botafogo','fluminense','Clássico Vovô'],
 ['botafogo','vasco','Clássico da Amizade'],
 ['sao-paulo','palmeiras','Choque-Rei'],
 ['sao-paulo','santos','San-São'],
]
export function featuredMatchRivals(c:RivalClub):{club:Club;label:string}[]{
 return [...clubRivals(c),...rivalsInLeague(c,extraMatchDerbies)]
}
export function recordedRivalryName(club:string,opponent:string):string|undefined{
 const a=clubByName(club)?.id,b=clubByName(opponent)?.id
 return [...derbies,...extraMatchDerbies].find(([x,y])=>(a===x&&b===y)||(a===y&&b===x))?.[2]
}
const sum=(data:SeasonWorkload)=>data.calendar.league+data.calendar.cup+data.calendar.continental===data.clubMatches
export function validRivalSeason(v:unknown):v is RivalSeason {
 if(!v||typeof v!=='object')return false
 const c=v as Partial<RivalSeason>, f=c.firstHalf
 const integer=(x:unknown,min:number,max:number)=>typeof x==='number'&&Number.isInteger(x)&&x>=min&&x<=max
 const parts=(shape:unknown)=>!!shape&&typeof shape==='object'&&
  ['league','cup','continental'].every(k=>integer((shape as Record<string,unknown>)[k],0,65))
 return integer(c.season,1,25)&&typeof c.club==='string'&&c.club.length<=80&&integer(c.salary,0,1e7)&&
  (c.appearanceEarned===undefined||integer(c.appearanceEarned,1,65*250000))&&
  !!f&&parts(f.calendar)&&parts(f.appearances)&&integer(f.clubMatches,1,65)&&integer(f.matches,0,f.clubMatches)&&
  integer(f.starts,0,f.matches)&&integer(f.minutes,0,90*f.matches)&&integer(f.gamesMissed,0,f.clubMatches)&&
  integer(f.goals,0,4*f.matches)&&integer(f.assists,0,4*f.matches)&&sum(f)
}
