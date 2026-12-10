import { ArrowRight, CircleDot } from 'lucide-react'
import { useId, useState } from 'react'
import { CraqueCrest } from './CareerHub'
import type { GoalMoment } from './goal-moments'
import './professional-match.css'

type Props={
 moment:GoalMoment; title:string; context:string; selected?:string; disabled?:boolean;
 choices:readonly {id:string;label:string;description:string}[];
 onSelect?:(id:string)=>void; onConfirm:(id:string)=>void;
}
export default function GoalCelebration({moment,title,context,choices,selected,disabled,onSelect,onConfirm}:Props){
 const id=useId()
 const [local,setLocal]=useState<string>()
 const active=onSelect?selected:local
 return <section aria-labelledby={id} className="vc-match-board vc-goal-board">
  <div className="vc-match-hero">
   <img className="vc-match-photo" src={import.meta.env.BASE_URL+'vida-de-craque-media/estadio-carreira.webp'} alt="" aria-hidden="true"/>
   <span className="vc-match-pill"><CircleDot size={16} aria-hidden="true"/> {moment.kind==='first'?'MARCO DA CARREIRA':'LANCE DECISIVO'}</span>
   <p className="vc-match-kicker">Temporada {moment.season}{moment.minute?' · '+moment.minute+'′':''}</p>
   <div className="vc-goal-club"><CraqueCrest name={moment.club} size={44}/><strong>{moment.club}</strong></div>
  </div>
  <div className="vc-match-content">
   <h2 id={id}>{title}</h2>
   <p>{context}</p>
   <div className="vc-match-choices vc-goal-choices" aria-label="Escolhas de comemoração">{choices.map((c,i)=><button type="button" key={c.id}
    disabled={disabled} aria-pressed={active===c.id} onClick={()=>(onSelect??setLocal)(c.id)}>
    <b aria-hidden="true">{i+1}</b><span><strong>{c.label}</strong><small>{c.description}</small></span>
   </button>)}</div>
   <button type="button" className="vc-pro-primary" disabled={disabled||!active} onClick={()=>{if(active)onConfirm(active)}}>
    Confirmar comemoração <ArrowRight size={17} aria-hidden="true"/></button>
  </div>
 </section>
}
