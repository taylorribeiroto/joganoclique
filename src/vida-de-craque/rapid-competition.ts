import type { Career, SquadRole } from './engine.ts'
import { clubById, clubByName } from './clubs.ts'

type Context=Partial<Pick<Career,'mode'|'decisionLimit'|'age'|'clubId'|'club'|'level'>>
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))

// Profiles belong only to the shortened interactive mode. They fade as a player
// matures, reaches first-team quality, or earns a starting place.
export function rapidCompetition(c:Context,quality:number,trust:number,role:SquadRole){
 const tier=clubById(c.clubId??'')?.tier??clubByName(c.club??'')?.tier??c.level??3
 const age=c.age??40
 const prospect=c.mode==='rapido'&&c.decisionLimit===17&&age<24
 const ageWeight=prospect?clamp((24-age)/4,0,1):0
 const elite=tier>=4
 const runway=ageWeight*(tier===5?1.12:elite?1:0)*clamp(1-Math.max(0,quality-.52)*1.9,.25,1)
 const confidence=clamp(1-Math.max(0,trust-48)*.012,.42,1)
 const depth=runway*confidence*(role==='reserva'?1:role==='disputa'?.63:0)
 const opening=ageWeight*(tier===1?.075:tier===2?.045:0)*(role==='reserva'?1:role==='disputa'?.6:0)
 return {
  prospect,elite,depth,
  disputeExtra:Math.round(runway*6),starterExtra:Math.round(runway*8),
  rotation:opening-depth*.17,starts:opening*.8-depth*.105,minutes:opening*48-depth*10,
  finishing:1-depth*.22,individualChance:depth*.08,
 }
}
