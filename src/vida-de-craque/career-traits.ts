import type {Career} from './engine.ts'
import {fieldSummary,fieldTraits} from './field-career.ts'
import {conductSummary,conductTraits} from './conduct-events.ts'
import {publicCareerTotals,publicOf,publicTraits} from './celebrity-world.ts'

/** One vocabulary across the athlete profile, instant notices and the legacy. */
export function careerTraits(c:Career):string[]{
 const conduct=conductSummary(c),field=fieldSummary(c)
 const incidents=publicCareerTotals(c).scandals+field.incidents+conduct.suspensions
 const all=[...(c.life?.traits??[]),...publicTraits(publicOf(c)),...fieldTraits(c),...conductTraits(c)]
 if(incidents>=3)all.push('Polêmico')
 return [...new Set(all)].filter(trait=>trait!=='Discreto'||incidents===0)
}

export const gainedTraits=(before:readonly string[],after:readonly string[])=>after.filter(trait=>!before.includes(trait))
