import { useEffect, useRef, useState } from 'react'
import { Clock3, Zap, Check, X } from 'lucide-react'
import type { Event } from './engine'
import './quick-decision.css'

const LIMIT=12
export default function QuickDecision({event,onSelect}:{event:Event;onSelect:(index:number)=>void}){
 const [seconds,setSeconds]=useState(LIMIT)
 const pick=useRef(onSelect)
 const resolved=useRef(false)
 useEffect(()=>{pick.current=onSelect},[onSelect])
 useEffect(()=>{
  resolved.current=false
  const deadline=Date.now()+LIMIT*1000
  const timer=window.setInterval(()=>{
   const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
   setSeconds(left)
   if(left===0&&!resolved.current){resolved.current=true;window.clearInterval(timer);pick.current(1)}
  },100)
  return ()=>window.clearInterval(timer)
 },[event.id])
 const choose=(i:number)=>{if(resolved.current)return;resolved.current=true;pick.current(i)}
 return <section className="vc-quick-event" aria-label="Decisão rápida com tempo limitado">
  <div className="vc-quick-top"><span><Zap size={15}/> MOMENTO RELÂMPAGO</span><span className="vc-quick-clock"><Clock3 size={15}/> {seconds}s</span></div>
  <div className="vc-quick-timer" role="progressbar" aria-label="Tempo restante para escolher" aria-valuemin={0} aria-valuemax={LIMIT} aria-valuenow={seconds}><div style={{width:(seconds/LIMIT*100)+'%'}}/></div>
  <h2>{event.title}</h2><p>{event.story}</p>
  <div className="vc-quick-actions">
   <button type="button" onClick={()=>choose(0)}><Check size={17}/>{event.choices[0].label}</button>
   <button type="button" onClick={()=>choose(1)}><X size={17}/>{event.choices[1].label}</button>
  </div>
  <small>Se o tempo acabar, o jogador escolhe descansar e preservar o foco. A consequência entra na carreira normalmente.</small>
 </section>
}
