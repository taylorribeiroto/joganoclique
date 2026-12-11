import type {Career} from './engine.ts'
import type {MatchLine,Result} from './matches.ts'
import {recordedRivalryName} from './rival-transfers.ts'

type RecordedMatch=Pick<Result,'season'|'opponent'|'scoreUs'|'scoreThem'|'competition'|'line'>&{
 club?:string;round?:number;
}

export function matchWinningGoal(f:RecordedMatch):MatchLine|undefined {
 if(f.scoreUs<=f.scoreThem||!Array.isArray(f.line))return
 return f.line.filter(l=>l?.kind==='goal'&&l.scorer!=='opponent')[f.scoreThem]
}

export const isDecisiveFixture=(f:Pick<RecordedMatch,'competition'|'club'|'opponent'>)=>
 f.competition==='cup'||!!(f.club&&recordedRivalryName(f.club,f.opponent))

/** Old saves did not distinguish big-game winners from other goals or assists. Only use goals still verifiable from a result. */
export function decisiveKeyGoals(c:Career,exclude?:RecordedMatch):number {
 if(c.fieldCareer?.keyMatchWinningGoals!==undefined)return c.fieldCareer.keyMatchWinningGoals
 const seen=new Set<string>()
 for(const m of (c.matchHistory??[]) as RecordedMatch[]){
  if(!m||!Number.isInteger(m.season)||typeof m.opponent!=='string'||matchWinningGoal(m)?.scorer!=='athlete')continue
  const evidence=c.pressMatches?.filter(p=>p.season===m.season&&p.opponent===m.opponent&&p.competition===m.competition&&
   p.participated!==false&&p.scoreUs===m.scoreUs&&p.scoreThem===m.scoreThem&&(m.club===undefined||m.club===p.club)&&
   (m.round===undefined||m.round===p.round))
  const known=evidence?.length===1?evidence[0]:undefined
  const club=m.club??known?.club,round=m.round??known?.round
  if(exclude&&m.season===exclude.season&&m.opponent===exclude.opponent&&m.competition===exclude.competition&&
   (club===undefined||exclude.club===club)&&(round===undefined||exclude.round===round))continue
  if(isDecisiveFixture({...m,club}))seen.add(JSON.stringify([m.season,round,m.competition,club,m.opponent]))
 }
 return seen.size
}
