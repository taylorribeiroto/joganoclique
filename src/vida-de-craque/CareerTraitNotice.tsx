import {useEffect,useRef,useState} from 'react'
import {Award} from 'lucide-react'
import type {Career} from './engine'
import {careerTraits,gainedTraits} from './career-traits'
import './career-legacy-stories.css'

export default function CareerTraitNotice({career}:{career:Career}){
 const key=[career.mode,career.seed,career.name].join(':')
 const traits=careerTraits(career).join('|')
 const prior=useRef({key,traits})
 const [notice,setNotice]=useState<string[]>([])
 useEffect(()=>{
  const previous=prior.current
  prior.current={key,traits}
  if(previous.key!==key){setNotice([]);return}
  const added=gainedTraits(previous.traits?previous.traits.split('|'):[],traits?traits.split('|'):[])
  if(added.length)setNotice(added)
 },[key,traits])
 useEffect(()=>{
  if(!notice.length)return
  const timer=window.setTimeout(()=>setNotice([]),8500)
  return ()=>window.clearTimeout(timer)
 },[notice])
 return <div className="vc-trait-notices" role="status" aria-live="polite" aria-atomic="true">
  {!!notice.length&&<div className="vc-trait-notice"><Award aria-hidden="true" size={21}/>
   <span><strong>{notice.length===1?'Novo traço':'Novos traços'}</strong>{notice.join(' · ')}</span>
   <button type="button" onClick={()=>setNotice([])} aria-label="Fechar aviso de traços">×</button></div>}
 </div>
}

export function CareerTraitList({career}:{career:Career}){
 const traits=careerTraits(career)
 return traits.length?<ul className="vc-life-chips vc-athlete-traits" aria-label="Traços do atleta">
  {traits.map(t=><li key={t}>{t}</li>)}
 </ul>:null
}
