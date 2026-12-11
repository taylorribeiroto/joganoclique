import { ArrowRight, Check, CircleDot, Flag, Heart, Radio, Shield, Target, UsersRound, Volume2, Waves, type LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { CraqueCrest } from './CareerHub'
import type { GoalMoment } from './goal-moments'
import './goal-celebration.css'

type Props={
 moment:GoalMoment; title:string; context:string; selected?:string; disabled?:boolean;
 choices:readonly {id:string;label:string;description:string}[];
} & (
 {onSelect?:(id:string)=>void;onConfirm:(id:string)=>void;receipt?:undefined} |
 {onSelect?:undefined;onConfirm?:undefined;receipt:{choice:string;summary:string;onContinue:()=>void}}
)

const ART:Record<string,{image:string;icon:LucideIcon;tone:string}> = {
 arquibancada:{image:'imprensa-estreia.webp',icon:Volume2,tone:'home'},
 adversaria:{image:'opcoes/torcida-cobranca.webp',icon:Flag,tone:'rival'},
 grupo:{image:'imprensa-jogo.webp',icon:UsersRound,tone:'team'},
 reinicio:{image:'editorial-partida.webp',icon:Target,tone:'focus'},
 escudo:{image:'profissional-atleta-costas.webp',icon:Shield,tone:'badge'},
 danca:{image:'imprensa-jogo.webp',icon:Waves,tone:'dance'},
 dedicacao:{image:'opcoes/primeiro-contrato-familia.webp',icon:Heart,tone:'family'},
 silencio:{image:'editorial-partida.webp',icon:Radio,tone:'quiet'},
}
const fallback={image:'estadio-carreira.webp',icon:CircleDot,tone:'home'}
const photo=(image:string)=>import.meta.env.BASE_URL+'vida-de-craque-media/'+image

export default function GoalCelebration({moment,title,context,choices,selected,disabled,onSelect,onConfirm,receipt}:Props){
 const id=useId()
 const [local,setLocal]=useState<string>()
 const active=onSelect?selected:local
 const selectedChoice=choices.find(choice=>choice.id===active)
 return <section aria-labelledby={id} className="vc-goal-celebration">
  <header className="vc-goal-header">
   <img className="vc-goal-stadium" src={photo('estadio-carreira.webp')} alt=""/>
   <div className="vc-goal-meta">
    <span className="vc-goal-kind"><CircleDot size={15} aria-hidden="true"/> {moment.kind==='first'?'Marco da carreira':'Lance decisivo'}</span>
    <span>Temporada {moment.season}{moment.minute?' · '+moment.minute+'′':''}</span>
   </div>
   <div className="vc-goal-headline">
    <div><h2 id={id}>{title}</h2><p>{context}</p></div>
    <div className="vc-goal-badge"><CraqueCrest name={moment.club} size={40}/><strong>{moment.club}</strong></div>
   </div>
  </header>
  {receipt?<div className="vc-goal-receipt">
   <h3>{receipt.choice}</h3><p>{receipt.summary}</p>
   <button type="button" className="vc-goal-confirm" onClick={receipt.onContinue}>Continuar minha carreira <ArrowRight size={17} aria-hidden="true"/></button>
  </div>:<>
  <div className="vc-goal-options" role="group" aria-label="Escolhas de comemoração">
   {choices.map(choice=>{
    const {image,icon:Icon,tone}=ART[choice.id]??fallback
    return <button type="button" key={choice.id} className="vc-goal-option" data-tone={tone}
     disabled={disabled} aria-pressed={active===choice.id} onClick={()=>(onSelect??setLocal)(choice.id)}>
     <img className="vc-goal-option-photo" src={photo(image)} alt="" decoding="async"/>
     <span className="vc-goal-option-icon"><Icon size={19} aria-hidden="true"/></span>
     <span className="vc-goal-option-copy"><strong>{choice.label}</strong><small>{choice.description}</small></span>
     <span className="vc-goal-option-mark" aria-hidden="true"><Check size={14}/></span>
    </button>
   })}
  </div>
  <footer className="vc-goal-footer">
   <span>{selectedChoice?'Opção selecionada':'Escolha sua comemoração'}</span>
   <button type="button" className="vc-goal-confirm" disabled={disabled||!selectedChoice} onClick={()=>{if(selectedChoice)onConfirm?.(selectedChoice.id)}}>
    Confirmar comemoração <ArrowRight size={17} aria-hidden="true"/>
   </button>
  </footer>
  </>}
 </section>
}
