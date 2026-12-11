import type { TableRow } from './matches.ts'
import type { Club } from './clubs.ts'
import { COMPETITION_BALANCE } from './competition-balance.ts'

type LeagueOutcome='Campeão'|'Permaneceu'|'Rebaixado'
type Participant=readonly [name:string,tier:number]
export type LeagueSnapshot={
 league:string; season:number; drawSeed:number; club:string; clubs:readonly Participant[];
 rounds:number; outcome:LeagueOutcome; relegationPlaces:number;
 featured?:FixedMatch; scoringMatch?:FixedMatch; athlete?:LeagueContribution
}
type FixedMatch={opponent:string;we:number;they:number;round:number;contributions?:number}
type LeagueContribution={goals:number;assists:number;minutes:number;edge:number}
const matchPoints=(a:number,b:number)=>a>b?3:a===b?1:0
/** Points directly affected by goal actions in a recorded game, not a career forecast. */
export const recordedLeaguePoints=(m:FixedMatch)=>matchPoints(m.we,m.they)-matchPoints(Math.max(0,m.we-(m.contributions??0)),m.they)

type FixtureScore={a:number;b:number;ga:number;gb:number;frozen?:true}
const BAL=COMPETITION_BALANCE.league
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b))
const hash=(s:string)=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
function seeded(seed:number){
 let v=seed>>>0||1
 return ()=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)/4294967296}
}
export function saveLeagueSnapshot({league,season,seed,team,roster,rounds,outcome,relegation,featured,scoringMatch,athlete}:{
 league:string;season:number;seed:number;team:Club;roster:readonly Club[];rounds:number;
 outcome:LeagueOutcome;relegation:boolean;featured?:FixedMatch;scoringMatch?:FixedMatch;athlete?:Omit<LeagueContribution,'edge'>
}):LeagueSnapshot|undefined{
 const clubs=[...new Map([team,...roster.filter(c=>c.league===team.league)].map(c=>[c.name,c])).values()]
  .sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')).map(c=>[c.name,c.tier] as const)
 if(clubs.length<4||clubs.length>36||!Number.isInteger(rounds)||rounds<BAL.minRounds||rounds>BAL.maxRounds)return
 // An odd number of clubs cannot each play an odd number of matches.
 const balancedRounds=clubs.length%2&&rounds%2?rounds-1:rounds
 const context=(m?:FixedMatch)=>m&&clubs.some(entry=>entry[0]===m.opponent)&&m.opponent!==team.name?m:undefined
 const featuredFixture=context(featured), scored=context(scoringMatch)
 const production=athlete&&{...athlete,
  edge:Math.round(1000*Math.min(BAL.athleteMaxEdge,(athlete.goals+athlete.assists*BAL.athleteAssistWeight)/balancedRounds*BAL.athleteEdge))/1000}
 return {league,season,drawSeed:hash([seed,'liga',season,league,team.name].join('|')),club:team.name,clubs,
  rounds:balancedRounds,outcome,relegationPlaces:relegation?Math.min(BAL.relegationPlaces,clubs.length-2):0,
  ...(featuredFixture?{featured:featuredFixture}:{}),
  ...(scored&&scored.round!==featuredFixture?.round?{scoringMatch:scored}:{}),...(production?{athlete:production}:{})}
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
 const validFixed=(m?:FixedMatch)=>m===undefined||!!m&&m.opponent!==v.club&&v.clubs.some(x=>x[0]===m.opponent)&&
  integer(m.we,0,15)&&integer(m.they,0,15)&&integer(m.round,1,90)&&
  (m.contributions===undefined||integer(m.contributions,0,m.we))
 return validFixed(v.featured)&&validFixed(v.scoringMatch)&&(v.athlete===undefined||!!v.athlete&&
  integer(v.athlete.goals,0,200)&&integer(v.athlete.assists,0,200)&&integer(v.athlete.minutes,0,9000)&&
  Number.isFinite(v.athlete.edge)&&v.athlete.edge>=0&&v.athlete.edge<=.2)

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
 const {clubs,club,featured,scoringMatch,outcome,drawSeed,rounds,relegationPlaces,athlete}=input
 const n=clubs.length, ours=clubs.findIndex(x=>x[0]===club)
 const fixed=[featured,scoringMatch].flatMap(m=>m?[{match:m,theirs:clubs.findIndex(x=>x[0]===m.opponent)}]:[])
 const firstOffsets=[...new Set(fixed.map(x=>(x.theirs-ours+n)%n))]
 const offsets=[...firstOffsets,...Array.from({length:n-1},(_,i)=>i+1).filter(i=>!firstOffsets.includes(i))]
 const schedule:[number,number][]=[]
 for(let r=0;r<Math.floor(rounds/2);r++)for(let a=0;a<n;a++)schedule.push([a,(a+offsets[r%offsets.length])%n])
 if(rounds%2)for(let a=0;a<n;a+=2)schedule.push([a,a+1])
 const pinned=new Map<number,FixedMatch>()
 for(const {match,theirs} of fixed){
  const slot=schedule.findIndex(([a,b],i)=>!pinned.has(i)&&((a===ours&&b===theirs)||(a===theirs&&b===ours)))
  if(slot>=0)pinned.set(slot,match)
 }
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
   (i===ours?(athlete?.edge??0)+(outcome==='Campeão'?BAL.championEdge:outcome==='Rebaixado'?BAL.relegatedEdge:relegationPlaces?BAL.protectedEdge:0):0))
  const candidate=schedule.map(([a,b],i):FixtureScore=>{
   const advantage=power[a]-power[b]+BAL.bigClubEdge
   const known=pinned.get(i)
   if(known)return {a,b,ga:a===ours?known.we:known.they,gb:b===ours?known.we:known.they,frozen:true}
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
