import {personalityProgress} from './personality-growth.ts'
import type {Career} from './engine.ts'
import {fieldSummary,fieldTraits} from './field-career.ts'
import {conductSummary,conductTraits} from './conduct-events.ts'
import {publicCareerTotals,publicOf,publicTraits} from './celebrity-world.ts'

export const athleteTraitProgress=(c:Career)=>personalityProgress(c)
const grownNames=new Set(['Galã','Ídolo da torcida','Humilde','Arrogante'])

/** One vocabulary across the athlete profile, instant notices and the legacy. */
export function careerTraits(c:Career):string[]{
 const conduct=conductSummary(c),field=fieldSummary(c)
 const incidents=publicCareerTotals(c).scandals+field.incidents+conduct.suspensions
 const all=[...(c.life?.traits??[]),...publicTraits(publicOf(c)),...fieldTraits(c),...conductTraits(c)]
 const tracked=c.life?all.filter(t=>!grownNames.has(t)):all
 if(c.life)tracked.push(...athleteTraitProgress(c).filter(t=>t.active).map(t=>t.name))
 if(incidents>=3)tracked.push('Polêmico')
 return [...new Set(tracked)].filter(trait=>{
  if(trait==='Profissional exemplar')return conduct.suspensions===0
  return trait!=='Discreto'||incidents===0
 })
}

export const gainedTraits=(before:readonly string[],after:readonly string[])=>after.filter(trait=>!before.includes(trait))
