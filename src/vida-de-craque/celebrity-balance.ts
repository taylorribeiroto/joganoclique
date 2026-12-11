export {CELEBRITY_BALANCE} from './career-balance.ts'

/** These odds only drive fictional career consequences, with no real substance detail. */
export const PARTY_BALANCE={
 minAge:18, inviteFirstSeason:3, inviteGap:2, maxPerCareer:6, maxPerSeason:2, inviteChance:.67, rapidShowcaseSeasons:[7,13,19],
 leakBase:.19, publicLeakBonus:.21, heatLeakScale:.004, leakMax:.87,
 lateBase:.36, repeatsLateBonus:.09, lateMax:.85, lateFineWages:.24,
 exposureFollowers:430, exposureFame:2, conflictFamily:-6, conflictMental:-3,
 repeatMatchPenalty:.015, drinkMatchPenalty:.035, matchPenaltyMax:.12,
 traitAttended:3, traitDrinks:2,
} as const
