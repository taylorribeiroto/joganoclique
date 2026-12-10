import { clubById,clubByName,type Club } from './clubs.ts'
import type { AgentType, Career, Offer } from './engine.ts'

export type EarlyForeignAction='accept'|'decline'
export type EarlyForeignOffer={
 fromClub:string;
 currentSalary:number;
 offer:Offer;
 agent:AgentType;
 agentLabel:string;
 commission:number;
}
export const EARLY_FOREIGN_MIN_AGE=18
export const EARLY_FOREIGN_MAX_AGE=20

// Early offers come from clubs where a young player can plausibly contend for minutes,
// not an automatic shortcut to a global giant. Names are from the existing game roster.
const DESTINATION_IDS=[
 'arg-racing','arg-independiente','arg-san-lorenzo','por-braga','por-vitoria','ned-utrecht','ned-az',
 'fra-lille','esp-betis','ger-frankfurt','mls-dallas','mls-montreal','jpn-fc-tokyo','kor-jeju',
 'bahia','fortaleza','cuiaba','brasil-b2',
]
export function earlyForeignDestinations(c:Pick<Career,'clubId'|'club'|'clubPath'|'level'>):Club[]{
 const origin=clubById(c.clubId??'')??clubByName(c.club)
 if(!origin)return []
 return DESTINATION_IDS.flatMap(id=>clubById(id)??[]).filter(club=>
  club.country!==origin.country&&club.id!==origin.id&&!(c.clubPath??[]).includes(club.name)
  &&club.tier<=Math.min(3,Math.max(2,c.level+1)))
}
