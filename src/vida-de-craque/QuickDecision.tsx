import { useEffect, useRef, useState } from 'react'
import { Clock3, Zap, ArrowUpRight } from 'lucide-react'
import type { Event } from './engine'
import './quick-decision.css'
import { EffectTags } from './DecisionCards'
import CareerPhoto from './CareerPhoto'
import { choicePhoto } from './career-visuals'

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
  <div className="vc-quick-visual"><CareerPhoto scene={event.visual??'night'}/></div>
  <h2>{event.title}</h2><p>{event.story}</p>
  <div className="vc-quick-actions">
   {event.choices.map((choice,i)=><button type="button" key={choice.label} onClick={()=>choose(i)}>
    <span className="vc-choice-thumb"><CareerPhoto scene={choicePhoto(event,choice,i)}/></span>
    <span><strong>{choice.label}</strong><small>{choice.description}</small></span><ArrowUpRight size={16}/>
    <EffectTags choice={choice}/>
   </button>)}
  </div>
  <small>Se o tempo acabar, você recusa o convite e prioriza o jogo.</small>
 </section>
}
