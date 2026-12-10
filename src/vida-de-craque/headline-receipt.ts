import type { Career } from './engine.ts'
import type { TrophyScope } from './trophy-moment.ts'

const RECEIPTS='jnc:vida-de-craque:headline-viewed:v1'
const LIMIT=200
type CareerRef=Pick<Career,'seed'|'name'|'mode'>
const receipt=(scope:TrophyScope,c:CareerRef,id:string)=>JSON.stringify([scope,c.seed,c.name,c.mode,id])
function restore():string[]{
 try{
  const value=JSON.parse(globalThis.localStorage?.getItem(RECEIPTS)??'[]')
  return Array.isArray(value)?value.filter(x=>typeof x==='string'&&x.length<=600).slice(-LIMIT):[]
 }catch{return []}
}
export function alreadyReadHeadline(scope:TrophyScope,c:CareerRef,id:string):boolean{
 return restore().includes(receipt(scope,c,id))
}
export function rememberHeadline(scope:TrophyScope,c:CareerRef,id:string):void{
 try{
  const known=new Set(restore())
  known.add(receipt(scope,c,id))
  globalThis.localStorage?.setItem(RECEIPTS,JSON.stringify([...known].slice(-LIMIT)))
 }catch{/* Browser storage is optional; React still tracks the current result. */}
}
