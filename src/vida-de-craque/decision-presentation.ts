import type { PressFact, PressImpact } from './press-facts.ts'
import { validTeamTitles, type TeamTitle } from './trophy-moment.ts'

/** This describes one committed turn; it never determines stats or advances the simulation. */
export type DecisionPresentation={
 at:number
 lastAt:number
 resultId?:string
 storyKey?:string
 lastKind?:PressFact['kind']
 seasonClosed?:boolean
 teamTitles?:TeamTitle[]
 impacts:PressImpact[]
}

export function validDecisionPresentation(value:unknown):value is DecisionPresentation{
 if(!value||typeof value!=='object')return false
 const d=value as DecisionPresentation
 return Number.isSafeInteger(d.at)&&d.at>=1&&d.at<=10000&&Number.isSafeInteger(d.lastAt)&&d.lastAt>=-2&&d.lastAt<=d.at&&
  (d.resultId===undefined||(typeof d.resultId==='string'&&d.resultId.length<=150))&&
  (d.storyKey===undefined||(typeof d.storyKey==='string'&&d.storyKey.length<=450))&&
  (d.seasonClosed===undefined||typeof d.seasonClosed==='boolean')&&
  (d.teamTitles===undefined||validTeamTitles(d.teamTitles))&&
  (d.lastKind===undefined||(typeof d.lastKind==='string'&&d.lastKind.length<=24))&&Array.isArray(d.impacts)&&d.impacts.length<=33&&
  d.impacts.every(i=>i&&typeof i.key==='string'&&i.key.length<=30&&typeof i.label==='string'&&i.label.length<=60&&
   Number.isFinite(i.before)&&Number.isFinite(i.after)&&Number.isFinite(i.delta)&&i.delta===i.after-i.before&&
   ['pts','R$','jogos','clubes'].includes(i.unit)&&['up','down'].includes(i.direction))
}
