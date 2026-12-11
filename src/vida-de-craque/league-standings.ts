import type { TableRow } from './matches.ts'
import type { Club } from './clubs.ts'
import { COMPETITION_BALANCE } from './competition-balance.ts'

type LeagueOutcome='Campeão'|'Permaneceu'|'Rebaixado'
type Participant=readonly [name:string,tier:number]
export type LeagueSnapshot={
 league:string; season:number; drawSeed:number; club:string; clubs:readonly Participant[];
 rounds:number; outcome:LeagueOutcome; relegationPlaces:number;
 featured?:{opponent:string;we:number;they:number;round:number}
}
type FixedMatch=NonNullable<LeagueSnapshot['featured']>
type FixtureScore={a:number;b:number;ga:number;gb:number;frozen?:true}
const BAL=COMPETITION_BALANCE.league
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b))
const hash=(s:string)=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
function seeded(seed:number){
 let v=seed>>>0||1
 return ()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/4294967296}
}
export function saveLeagueSnapshot({league,season,seed,team,roster,rounds,outcome,relegation,featured}:{
 league:string;season:number;seed:number;team:Club;roster:readonly Club[];rounds:number;
 outcome:LeagueOutcome;relegation:boolean;featured?:FixedMatch
}):LeagueSnapshot|undefined{
 const clubs=[...new Map([team,...roster.filter(c=>c.league===team.league)].map(c=>[c.name,c])).values()]
  .sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).map(c=>[c.name,c.tier] as const)
 if(clubs.length<4||clubs.length>36||!Number.isInteger(rounds)||rounds<BAL.minRounds||rounds>BAL.maxRounds)return
 // An odd number of clubs cannot each play an odd number of matches.
 const balancedRounds=clubs.length%2&&rounds%2?rounds-1:rounds
 return {league,season,drawSeed:hash([seed,'liga',season,league,team.name].join('|')),club:team.name,clubs,
  rounds:balancedRounds,outcome,relegationPlaces:relegation?Math.min(BAL.relegationPlaces,clubs.length-2):0,
  ...(featured&&clubs.some(entry=>entry[0]===featured.opponent)&&featured.opponent!==team.name?{featured}:{})}
}
const integer=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
export function validLeagueSnapshot(value:unknown):value is LeagueSnapshot{
 if(!value||typeof value!=='object')return false
 const v=value as LeagueSnapshot
 if(typeof v.league!=='string'||v.league.length>90||typeof v.club!=='string'||v.club.length>90||
    !integer(v.season,1,25)||!integer(v.drawSeed,0,0xffffffff)||!integer(v.rounds,BAL.minRounds,BAL.maxRounds)||
    !Array.isArray(v.clubs)||v.clubs.length<4||v.clubs.length>36||(v.clubs.length%2!==0&&v.rounds%2!==0)||
    !v.clubs.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].length>0&&x[0].length<=90&&integer(x[1],1,8))||
    new Set(v.clubs.map(x=>x[0])).size!==v.clubs.length||!v.clubs.some(x=>x[0]===v.club)||
    !['Campeão','Permaneceu','Rebaixado'].includes(v.outcome)||!integer(v.relegationPlaces,0,v.clubs.length-2)||
    v.outcome==='Rebaixado'&&v.relegationPlaces===0)return false
 return v.featured===undefined||!!v.featured&&v.featured.opponent!==v.club&&
  v.clubs.some(x=>x[0]===v.featured?.opponent)&&integer(v.featured.we,0,15)&&integer(v.featured.they,0,15)&&integer(v.featured.round,1,90)
}
const zero=(club:string):TableRow=>({club,played:0,win:0,draw:0,loss:0,goals:0,conceded:0,points:0})
function summarize(clubs:readonly Participant[],fixtures:readonly FixtureScore[]){
 const rows=clubs.map(x=>zero(x[0]))
 for(const {a,b,ga,gb} of fixtures){
  const A=rows[a],B=rows[b]
  A.played++;B.played++;A.goals+=ga;A.conceded+=gb;B.goals+=gb;B.conceded+=ga
  if(ga===gb){A.draw++;B.draw++;A.points++;B.points++}
  else if(ga>gb){A.win++;B.loss++;A.points+=3}
  else {B.win++;A.loss++;B.points+=3}
 }
 return rows.sort((a,b)=>b.points-a.points||(b.goals-b.conceded)-(a.goals-a.conceded)||b.goals-a.goals||a.club.localeCompare(b.club,'pt-BR'))
}
function score(x:number){
 let cursor=0
 for(const [i,chance] of BAL.nominalScore.entries()){cursor+=chance;if(x<cursor)return i}
 return BAL.nominalScore.length-1
}

/**
 * Complete the unshown league fixture results around the season verdict and
 * the closed featured match, never recomputing the in-game score.
 * Cyclic rotations keep the calendar balanced even in leagues with a partial roster.
 */
export function leagueStandings(input:LeagueSnapshot):TableRow[]{
 if(!validLeagueSnapshot(input))return []
 const {clubs,club,featured,outcome,drawSeed,rounds,relegationPlaces}=input
 const n=clubs.length, ours=clubs.findIndex(x=>x[0]===club), theirs=featured?clubs.findIndex(x=>x[0]===featured.opponent):-1
 const offsets=Array.from({length:n-1},(_,i)=>i+1)
 if(theirs>=0){const forced=(theirs-ours+n)%n;offsets.splice(offsets.indexOf(forced),1);offsets.unshift(forced)}
 const schedule:[number,number][]=[]
 for(let r=0;r<Math.floor(rounds/2);r++)for(let a=0;a<n;a++)schedule.push([a,(a+offsets[r%offsets.length])%n])
 if(rounds%2)for(let a=0;a<n;a+=2)schedule.push([a,a+1])
 const pinned=featured?schedule.findIndex(([a,b])=>(a===ours&&b===theirs)||(a===theirs&&b===ours)):-1
 const low=outcome==='Campeão'?0:outcome==='Rebaixado'?n-relegationPlaces:1
 const high=outcome==='Campeão'?0:outcome==='Rebaixado'?n-1:n-relegationPlaces-1
 const position=(rows:TableRow[])=>rows.findIndex(row=>row.club===club)
 const penalty=(place:number)=>Math.max(low-place,place-high,0)
 let result:FixtureScore[]=[]
 let current:TableRow[]=[]
 let minimum=Infinity
 // Re-roll only the unshown games to meet the stored verdict.
 for(let attempt=0;attempt<BAL.attempts;attempt++){
  const roll=seeded(drawSeed^Math.imul(attempt+1,0x9e3779b1))
  const power=clubs.map(([_,tier],i)=>tier*BAL.tierEdge+(roll()-.5)*BAL.tierEdge*3+
   (i===ours?outcome==='Campeão'?BAL.championEdge:outcome==='Rebaixado'?BAL.relegatedEdge:relegationPlaces?BAL.protectedEdge:0:0))
  const candidate=schedule.map(([a,b],i):FixtureScore=>{
   const advantage=power[a]-power[b]+BAL.bigClubEdge
   if(i===pinned&&featured)return {a,b,ga:a===ours?featured.we:featured.they,gb:b===ours?featured.we:featured.they,frozen:true}
   return {a,b,ga:score(clamp(roll()+advantage,0,.999)),gb:score(clamp(roll()-advantage,0,.999))}
  })
  const rows=summarize(clubs,candidate),delta=penalty(position(rows))
  if(delta===0)return rows
  if(delta<minimum){minimum=delta;current=rows;result=candidate}
 }
 // Rare edge cases: change the minimum number of unshown fixtures toward
 // the guaranteed outcome. Never touch the published score in the spotlight.
 for(const m of result.filter(f=>!f.frozen&&(f.a===ours||f.b===ours))){
  const rank=position(current)
  if(penalty(rank)===0)return current
  const up=rank>high, ownHome=m.a===ours, winHome=ownHome===up
  if(winHome&&m.ga<=m.gb)m.ga=m.gb+1
  else if(!winHome&&m.gb<=m.ga)m.gb=m.ga+1
  else continue
  current=summarize(clubs,result)
 }
 // If a challenger actually won the spotlight and tied our maximum
 // points, the other modelled games decide the title without altering it.
 if(outcome==='Campeão')for(const m of result){
  const rival=clubs.findIndex(x=>x[0]===current[0].club)
  if(rival===ours)return current
  if(m.frozen||m.a===ours||m.b===ours)continue
  if(m.a===rival&&m.ga>=m.gb)m.gb=m.ga+1
  else if(m.b===rival&&m.gb>=m.ga)m.ga=m.gb+1
  else continue
  current=summarize(clubs,result)
 }
 return current
}
