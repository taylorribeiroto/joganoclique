import type { Career } from './engine.ts'

export const isGuidedFirstSeason=(c:Pick<Career,'firstSeasonGuide'|'year'|'completed'>)=>
 c.firstSeasonGuide===1&&c.year===0&&!c.completed

const roles={reserva:'No banco',disputa:'Disputando vaga',titular:'Titular'} as const

// Team score, aggregate appearances and attributed minutes are distinct. In
// particular, the first featured fixture is not necessarily the athlete's debut.
export function firstSeasonOutcome(c:Career) {
 if(c.firstSeasonGuide!==1||c.year!==1)return
 const season=c.seasonHistory?.find(s=>s.season===1)
 if(!season)return
 const game=c.pressMatches?.find(s=>s.season===1)
 return {
  club:season.club,matches:season.matches,minutes:season.minutes,
  ...(game&&{opponent:game.opponent,clubScore:game.scoreUs,opponentScore:game.scoreThem,participated:game.participated}),
 }
}

export function firstSeasonRoleLine(c:Career) {
 const role=c.squadRole&&roles[c.squadRole]
 if(!role)return
 const confidence=c.coachTrust
 return role+(confidence===undefined?'':' · Confiança '+confidence+'/100')
}
