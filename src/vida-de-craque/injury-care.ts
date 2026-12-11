import type {Career} from './engine.ts'
import {EVOLUTION_BALANCE as B} from './evolution-balance.ts'
import {lifeMatchModifiers} from './life-career.ts'
export type InjuryKind='muscular'|'ankle'|'knee'
export type InjurySeverity='leve'|'moderada'|'grave'
export const INJURY_CARE_EVENT='boletim-medico-tratamento'
export const severityLabel=(s:InjurySeverity)=>({leve:'Leve',moderada:'Moderada',grave:'Grave'})[s]
function hash(s:string){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)/0x100000000}
export function injuryForCalendar(c:Career):{kind:InjuryKind;severity:InjurySeverity}|undefined{
 if(!c.life||!c.evolution||c.year<3||c.medicalForecastSeason===c.year+1||c.recovery||c.injurySeasons||c.completed||c.age>=40)return
 const seed=c.seed+'|boletim-medico|'+c.year,i=B.injury
 const chance=Math.min(i.forecastMax,(i.forecastBase+Math.max(0,c.age-29)*i.forecastAge+
  Math.max(0,70-c.evolution.condition)*i.forecastCondition+(c.squadRole==='titular'?i.forecastStarter:0))*lifeMatchModifiers(c).injury)
 if(hash(seed+'|sorteio')>=chance)return
 const r=hash(seed+'|local'),kind=r<.36?'muscular':r<.68?'ankle':'knee'
 return {kind,severity:kind!=='muscular'&&hash(seed+'|gravidade')<i.forecastGrave?'grave':'moderada'}
}
export function injuryForChoice(c:Career,kind:InjuryKind,severity?:InjurySeverity){
 const base=B.injury[kind]
 if(!c.life||!severity)return {kind,gamesRemaining:base.games,overallPenalty:base.overall}
 const [gamesRemaining,overallPenalty]=B.injury.severity[severity][kind]
 return {kind,severity,gamesRemaining,overallPenalty}
}
