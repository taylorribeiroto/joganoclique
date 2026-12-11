import { applyExpressChoice, createExpressCareer, expressDecision, EXPRESS_SAVE_KEY, validExpressCareer, type ExpressCareer, type ExpressCareerInput } from './express-career.ts'
import { readCareerChallenge } from './challenge.ts'

export type ExpressTrio={target:number;seed:number}
export function readExpressTrio(search:string):ExpressTrio|undefined{
 const q=new URLSearchParams(search),target=readCareerChallenge(search),raw=q.get('s')
 if(q.get('modo')!=='express'||q.get('grupo')!=='3'||target===undefined||!raw||!/^[a-z0-9]{1,7}$/.test(raw))return
 const seed=parseInt(raw,36)
 if(seed>0xffffffff||seed.toString(36)!==raw)return
 return {target,seed}
}
export function expressSaveSlot(trio?:ExpressTrio){
 return trio?EXPRESS_SAVE_KEY+':trio:'+trio.seed.toString(36)+':'+trio.target:EXPRESS_SAVE_KEY
}
export function expressShareUrl(base:string,overall:number,trioSeed?:number){
 const target=new URL(base)
 target.searchParams.set('modo','express')
 target.searchParams.set('desafio',String(overall))
 if(trioSeed!==undefined){target.searchParams.set('grupo','3');target.searchParams.set('s',(trioSeed>>>0).toString(36))}
 return target.href
}
export function readExpressSlot(key=EXPRESS_SAVE_KEY):ExpressCareer|null{
 try{
  const raw=window.localStorage.getItem(key), data:unknown=raw?JSON.parse(raw):null
  return validExpressCareer(data)?data:null
 }catch{return null}
}
/** The choice of academy opens the first playable transfer window without another confirmation. */
export function beginExpressAtAcademy(input:ExpressCareerInput):ExpressCareer{
 const fresh=createExpressCareer(input)
 const steady=expressDecision(fresh)?.choices.find(x=>x.id.endsWith(':rotina'))
 if(!steady)throw Error('A primeira etapa do Express não está disponível')
 return applyExpressChoice(fresh,steady.id)
}

type ExpressWrite={ok:true}|{ok:false;reason:'changed';latest:ExpressCareer|null}|{ok:false;reason:'unavailable'}
export function compareExpressSave(
 storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>, key:string,
 expected:ExpressCareer|null, next:ExpressCareer|null,
):ExpressWrite{
 try{
  const raw=storage.getItem(key)
  const latest:unknown=raw===null?null:JSON.parse(raw)
  if(latest!==null&&!validExpressCareer(latest))return {ok:false,reason:'unavailable'}
  if(JSON.stringify(latest)!==JSON.stringify(expected))return {ok:false,reason:'changed',latest}
  if(next)storage.setItem(key,JSON.stringify(next))
  else storage.removeItem(key)
  return {ok:true}
 }catch{return {ok:false,reason:'unavailable'}}
}
export async function persistExpressSlot(key:string,expected:ExpressCareer|null,next:ExpressCareer|null):Promise<ExpressWrite>{
 const write=()=>{
  try{return compareExpressSave(window.localStorage,key,expected,next)}catch{return {ok:false,reason:'unavailable'} as const}
 }
 try{
  if(typeof navigator.locks?.request==='function')return await navigator.locks.request('vida-de-craque:'+key,write)
 }catch{/* graceful fallback where browser locks are disabled */}
 return write()
}
