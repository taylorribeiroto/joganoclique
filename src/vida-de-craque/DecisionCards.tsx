import {SPORTING_REPUTATION_LABEL} from './reputation-metrics'
import { offPitchChoice } from './career-evolution'
import { medicalLockerChoice } from './locker-medicine'
import { HABIT_KEYS, HABITS, habitPreview } from './training-habits'
import type { Choice, Event, Stat } from './engine'
import { ArrowUpRight, AlertTriangle, BarChart3, Banknote, ChevronDown, Heart, Handshake, UsersRound, Minus, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react'
import './decision-cards.css'
import CareerPhoto from './CareerPhoto'
import SponsorOffers from './SponsorOffers'
import { BOOT_SPONSORSHIP_EVENT_ID } from './boot-sponsorship'
import { choicePhoto, type PhotoScene } from './career-visuals'

const labels:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:SPORTING_REPUTATION_LABEL,familia:'Família',disciplina:'Disciplina'}
type Effect={key:string;label:string;tone:'positive'|'negative'|'risk'|'neutral';strength:number;icon?:LucideIcon}

function effectsFor(choice:Choice,event:Event):Effect[]{
 const names=offPitchChoice(event)?{...labels,talento:'Forma',fisico:'Condição física',mental:'Moral',disciplina:'Confiança no clube'}:labels
 const effects:Effect[]=[]
 for(const [key,value] of Object.entries(choice.effects) as [Stat,number][])
  if(value)effects.push({key,label:names[key],tone:value>0?'positive':'negative',strength:Math.abs(value)})
 if(choice.fame)effects.push({key:'fame',label:'Exposição',tone:choice.fame>0?'positive':'negative',strength:Math.abs(choice.fame),icon:BarChart3})
 if(choice.readiness)effects.push({key:'readiness',label:'Preparação',tone:choice.readiness>0?'positive':'negative',strength:Math.abs(choice.readiness)})
 if(choice.money)effects.push({key:'money',label:choice.money>0?'Bônus':'Custo',tone:choice.money>0?'positive':'negative',strength:1,icon:Banknote})
 if(choice.coachTrust)effects.push({key:'coach',label:'Treinador',tone:choice.coachTrust>0?'positive':'negative',strength:Math.abs(choice.coachTrust),icon:UsersRound})
 if(choice.agentTrust)effects.push({key:'agent',label:'Agente',tone:choice.agentTrust>0?'positive':'negative',strength:Math.abs(choice.agentTrust),icon:Handshake})
 if(choice.wageSettlement)effects.push({key:'settlement',label:choice.wageSettlement+'% do atraso',tone:'positive',strength:6,icon:Banknote})
 if(choice.relationship)effects.push({key:'relationship',label:'Vida a dois',tone:'neutral',strength:0,icon:Heart})
 if(choice.risk)effects.push({key:'risk',label:'Risco extra',tone:'risk',strength:1})
 return effects
}

function habitText(shift:Choice['habitShift']){
 return HABIT_KEYS.flatMap(k=>{
  const value=shift?.[k]
  return value?[HABITS[k].title+': '+habitPreview(k,value)]:[]
 }).join(' · ')
}

function EffectChip({effect,expanded=false}:{effect:Effect;expanded?:boolean}){
 const {label,tone}=effect
 const Trend=tone==='positive'?TrendingUp:tone==='negative'?TrendingDown:tone==='risk'?AlertTriangle:Minus
 const Icon=expanded?(effect.icon??Trend):Trend
 const direction=tone==='positive'?'Ganho: ':tone==='negative'?'Custo: ':''
 return <span className={'vc-impact '+tone}>
  <Icon size={12} aria-hidden="true"/><span><span className={expanded?'':'sr-only'}>{direction}</span>{label}</span>
 </span>
}

function strongest(effects:Effect[],tone:Effect['tone']){
 return effects.filter(e=>e.tone===tone).sort((a,b)=>b.strength-a.strength)[0]
}
export type Scene=PhotoScene
export function DecisionPhoto({scene}:{scene:Scene}){
 return <div className="vc-choice-media"><CareerPhoto scene={scene}/></div>
}
export default function DecisionCards({event,onSelect,choiceHint}:{event:Event;onSelect:(index:number)=>void;choiceHint?:string}){
 if(event.id==='patrocinio'||event.id===BOOT_SPONSORSHIP_EVENT_ID)return <SponsorOffers event={event} onSelect={onSelect}/>
 const options=event.choices.map((choice,i)=>({choice,effects:effectsFor(choice,event),scene:choicePhoto(event,choice,i)}))
 return <div className="vc-decision-deck">
  <div className={'vc-story-choices'+(event.quick?' vc-quick-actions':'')} role="group" aria-label="Escolha como agir">
   {options.map(({choice,effects,scene},i)=>{
    const gain=strongest(effects,'positive')
    const cost=strongest(effects,'negative')??strongest(effects,'risk')
    const preview=[gain,cost].filter((e):e is Effect=>!!e)
    return <button type="button" className="vc-story-choice" key={choice.label} onClick={()=>onSelect(i)}>
     <span className="vc-play-image"><CareerPhoto scene={scene}/><span className="vc-play-index" aria-hidden="true">{String(i+1).padStart(2,'0')}</span></span>
     <span className="vc-play-info">
      <strong>{choice.label}</strong>
      {(choice.habitShift||choice.recoveryApproach||medicalLockerChoice(choice)||event.id==='coletiva-pos-jogo'||event.id.startsWith('vida-extracampo-luxo-')||choiceHint)&&<span className="vc-play-training-copy">{choice.description}</span>}
      <span className="vc-play-trades">
       {preview.length?preview.map(e=><EffectChip key={e.key} effect={e}/>):<span className="vc-impact neutral">{choiceHint??'Sem mudança imediata'}</span>}
      </span>
     </span>
     <ArrowUpRight className="vc-play-arrow" size={16} aria-hidden="true"/>
    </button>
   })}
  </div>
  <details className="vc-play-details" key={event.id}>
   <summary><BarChart3 size={15} aria-hidden="true"/> Detalhes das opções <ChevronDown size={15} className="vc-play-more" aria-hidden="true"/></summary>
   <ul className="vc-play-details-list">
    {options.map(({choice,effects})=><li key={choice.label}>
     <strong>{choice.label}</strong>
     <p>{choice.description}</p>
     <div className="vc-impact-list" aria-label="Impactos conhecidos da escolha">
      {effects.length?effects.map(e=><EffectChip key={e.key} effect={e} expanded/>):<span className="vc-impact neutral">{choiceHint??'Sem mudança imediata'}</span>}
     </div>
     {choice.habitShift&&<p className="vc-play-habit-effects">{habitText(choice.habitShift)}</p>}
    </li>)}
   </ul>
  </details>
 </div>
}
