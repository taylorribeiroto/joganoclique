import { ROUTINE_IDS } from './professional-routines.ts'

export type RoutinePreference={scene:string;option:string;context:string}
const LIMIT=16
const CONTEXT_LIMIT=1800
const optionKey=(value:unknown):value is string=>typeof value==='string'&&/^o[0-2]$/.test(value)

export function validRoutinePreferences(value:unknown):value is RoutinePreference[]{
 if(!Array.isArray(value)||value.length>LIMIT)return false
 const scenes=new Set<string>()
 return value.every(pref=>{
  if(!pref||typeof pref!=='object'||typeof pref.scene!=='string'||!ROUTINE_IDS.has(pref.scene)||
   scenes.has(pref.scene)||!optionKey(pref.option)||typeof pref.context!=='string'||
   !pref.context.length||pref.context.length>CONTEXT_LIMIT)return false
  scenes.add(pref.scene)
  return true
 })
}

/** Store the actual scenario and visible changes, not a hash or a choice index by itself. */
export function routineKey(context:readonly unknown[]):string|undefined{
 const key=JSON.stringify(context)
 return key.length<=CONTEXT_LIMIT?key:undefined
}
export function rememberRoutinePreference(current:readonly RoutinePreference[]|undefined,preference:RoutinePreference):RoutinePreference[]{
 return [...(current??[]).filter(rule=>rule.scene!==preference.scene),preference].slice(-LIMIT)
}
