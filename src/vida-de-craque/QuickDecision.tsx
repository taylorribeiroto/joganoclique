import { useEffect, useRef, useState } from 'react'
import { Clock3, RotateCcw, Zap } from 'lucide-react'
import type { Event } from './engine'
import './quick-decision.css'
import DecisionCards from './DecisionCards'
import CareerPhoto from './CareerPhoto'

const LIMIT=12
type TimerMode='timed'|'expired'|'untimed'

export default function QuickDecision({event,onSelect,disabled=false}:{event:Event;onSelect:(index:number)=>void|Promise<boolean>;disabled?:boolean}){
 const [seconds,setSeconds]=useState(LIMIT)
 const [mode,setMode]=useState<TimerMode>('timed')
 const actionArea=useRef<HTMLFieldSetElement>(null)
 const restartButton=useRef<HTMLButtonElement>(null)
 const returnFocus=useRef(false)
 const remaining=useRef(LIMIT*1000)
 const resolved=useRef(false)
 const pick=useRef(onSelect)
 useEffect(()=>{pick.current=onSelect},[onSelect])
 useEffect(()=>{
  if(mode!=='timed'||disabled)return
  const actions=actionArea.current
  let visible=typeof IntersectionObserver==='undefined'
  let last=performance.now()
  const observer=typeof IntersectionObserver==='undefined'?undefined:new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.15
   last=performance.now()
  },{threshold:.15})
  if(actions)observer?.observe(actions)
  const resetClock=()=>{last=performance.now()}
  document.addEventListener('visibilitychange',resetClock)
  const timer=window.setInterval(()=>{
   const now=performance.now()
   if(visible&&!document.hidden&&!resolved.current){
    remaining.current=Math.max(0,remaining.current-(now-last))
    setSeconds(Math.ceil(remaining.current/1000))
    if(remaining.current===0){
     returnFocus.current=!!actions?.contains(document.activeElement)
     setMode('expired')
    }
   }
   last=now
  },100)
  return ()=>{
   observer?.disconnect()
   document.removeEventListener('visibilitychange',resetClock)
   window.clearInterval(timer)
  }
 },[mode,event.id,disabled])
 useEffect(()=>{
  if(returnFocus.current&&mode==='expired'){
   restartButton.current?.focus()
   returnFocus.current=false
  }
 },[mode])
 const choose=(i:number)=>{
  if(disabled||resolved.current||mode==='expired'||(mode==='timed'&&remaining.current<=0))return
  resolved.current=true
  const result=pick.current(i)
  // An unsuccessful cloud save leaves this choice available on the same screen.
  if(result)void result.then(ok=>{if(!ok)resolved.current=false},()=>{resolved.current=false})
 }
 const restart=()=>{remaining.current=LIMIT*1000;setSeconds(LIMIT);setMode('timed')}
 return <section className="vc-quick-event" aria-label="Decisão rápida com tempo limitado">
  <div className="vc-quick-top"><span><Zap size={15} aria-hidden="true"/> Momento relâmpago</span><span className="vc-quick-clock"><Clock3 size={15} aria-hidden="true"/> {mode==='untimed'?'Sem tempo limite':seconds+'s'}</span></div>
  {mode!=='untimed'&&<div className="vc-quick-timer" role="progressbar" aria-label="Tempo restante para escolher" aria-valuemin={0} aria-valuemax={LIMIT} aria-valuenow={seconds}><div style={{width:(seconds/LIMIT*100)+'%'}}/></div>}
  <div className="vc-quick-story">
   <div className="vc-quick-visual"><CareerPhoto scene={event.visual??'night'}/></div>
   <div><h2>{event.title}</h2><p>{event.story}</p></div>
  </div>
  {mode==='expired'?<div className="vc-quick-recovery">
   <p role="status">Tempo esgotado. Nenhuma opção foi escolhida por você.</p>
   <button ref={restartButton} type="button" onClick={restart}><RotateCcw size={14} aria-hidden="true"/> Reiniciar {LIMIT}s</button>
   <button type="button" onClick={()=>setMode('untimed')}>Escolher sem cronômetro</button>
  </div>:<>
   <fieldset className="vc-quick-area vc-quick-options" disabled={disabled} ref={actionArea}><DecisionCards event={event} onSelect={choose}/></fieldset>
   {mode==='timed'&&<div className="vc-quick-help"><small>O relógio conta quando as opções aparecem na tela.</small><button type="button" onClick={()=>setMode('untimed')}>Escolher sem cronômetro</button></div>}
  </>}
 </section>
}
