import type { CompetitionLoad, ScoringAppearance } from './season-simulation.ts'

/** Context from the same sampled calendar match that credited the goal. */
export type CalendarScore={opponent:string;minute:number;we:number;they:number;leagueRound:number}
export function simulateScoringMatch(
 opponents:readonly string[], seed:number, ordinal:number, competition:keyof CompetitionLoad,
 leagueRound:number, goals:number, assists:number, played:number, start:boolean,
):CalendarScore|undefined{
 const rival=opponents.length&&opponents[((seed>>>0)+ordinal-1)%opponents.length]
 if(!rival)return
 // An independent substream keeps the existing workload, goals and assists intact.
 let state=(seed^Math.imul(ordinal,0x9e3779b1)^0x791bc78f)>>>0||1
 const roll=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
 const minute=1+(start?0:90-played)+Math.floor(roll()*played)
 const teammates=assists+Math.floor(roll()*3)
 const they=Math.min(5,Math.floor(roll()*(competition==='continental'?4.4:3.7))+Number(roll()<.18))
 return {opponent:rival,minute,we:goals+teammates,they,leagueRound}
}

export function validCalendarScore(appearance:ScoringAppearance):appearance is ScoringAppearance&{match:CalendarScore}{
 const m=appearance.match
 return !!m&&typeof m.opponent==='string'&&m.opponent.length>0&&m.opponent.length<=90&&m.opponent!==appearance.club&&
  Number.isInteger(m.minute)&&m.minute>=1&&m.minute<=90&&Number.isInteger(m.we)&&m.we>=appearance.goals&&m.we<=15&&
  Number.isInteger(m.they)&&m.they>=0&&m.they<=15&&Number.isInteger(m.leagueRound)&&m.leagueRound>=1&&m.leagueRound<=40
}
