import MobileOptionPager from './MobileOptionPager'
import type { CareerVisual, Choice, Event, Stat } from './engine'
import { ArrowUpRight, Activity, ShieldCheck, Sparkles, FileSignature, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import './decision-cards.css'
import CareerPhoto from './CareerPhoto'

const labels:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}
export type Scene=CareerVisual
function sceneFor(event:Event,choice:Choice,index:number):Scene{
 if(choice.visual)return choice.visual
 const s=(event.id+' '+event.title+' '+choice.label).toLowerCase()
 if(event.id.startsWith('polemica-'))return 'social'
 if(/les[aã]o|recuper|joelho|médic|f[ií]sic|sa[uú]de/.test(s))return 'health'
 if(/farra|festa|noitada|balada|noite/.test(s))return index===0?'night':index===1?'rest':'home'
 if(/patroc[ií]n|marca|entrevista|m[ií]dia|torcida/.test(s))return 'social'
 if(/fam[ií]lia|amigos|casa|saudade/.test(s))return 'home'
 if(/t[ií]tulo|cl[aá]ssico|sele[cç][aã]o|trof[eé]u/.test(s))return 'trophy'
 if(/transfer|contrato|empres[aá]rio|carreira/.test(s))return 'career'
 if(/descans|calma|recuar|pausa|equil[ií]brio/.test(s))return 'rest'
 if(/treino|t[eé]cnic|condicion|jog/.test(s))return index===1?'training':index===2?'rest':'training'
 return (['training','career','rest'] as const)[index%3]
}
export function DecisionPhoto({scene}:{scene:Scene}){
 return <div className="vc-choice-media"><CareerPhoto scene={scene}/></div>
}
export function EffectTags({choice}:{choice:Choice}){
 const effects=(Object.entries(choice.effects) as [Stat,number][]).filter(([,value])=>value!==0)
 return <div className="vc-impact-list" aria-label="Impactos conhecidos da escolha">
  {effects.map(([key,value])=><span key={key} className={'vc-impact '+(value>0?'positive':'negative')}>
   {value>0?<TrendingUp size={13}/>:<TrendingDown size={13}/>}
   <span>{value>0?'Melhora':'Prejudica'} {labels[key].toLocaleLowerCase('pt-BR')}</span></span>)}
  {!!choice.fame&&<span className="vc-impact positive"><TrendingUp size={13}/> +{choice.fame} fama</span>}
  {!!choice.readiness&&<span className={'vc-impact '+(choice.readiness>0?'positive':'negative')}>
   {choice.readiness>0?<TrendingUp size={13}/>:<TrendingDown size={13}/>}
   {choice.readiness>0?'+':''}{choice.readiness} na preparação para o jogo
  </span>}
  {(choice.risk||0)>0&&<span className="vc-impact risk"><AlertTriangle size={13}/> Risco adicional</span>}
  {effects.length===0&&<span className="vc-impact neutral"><ShieldCheck size={13}/> Sem alteração imediata</span>}
 </div>
}
export default function DecisionCards({event,onSelect}:{event:Event;onSelect:(index:number)=>void}){
 const sponsorship=event.id==='patrocinio'
 return <MobileOptionPager key={event.id} className={'vc-story-choices '+(sponsorship?'vc-sponsor-choices':'')} aria-label="Escolha como agir">
  {event.choices.map((choice,i)=>{
   const imageEffect=choice.effects.reputacao||0
   const sponsorTone=choice.sponsor?(imageEffect>0?'positive':'negative'):'neutral'
   const scene=sceneFor(event,choice,i)
   return <button type="button" className={'vc-story-choice '+(sponsorship?'vc-sponsor-option '+sponsorTone:'')} key={i} onClick={()=>onSelect(i)}>
    <div className="vc-story-choice-top"><strong>{choice.label}</strong><ArrowUpRight size={17}/></div>
    <div className="vc-story-choice-layout">
     {sponsorship?<div className="vc-sponsor-brand">
      {choice.sponsor?<><span>{choice.sponsor.category}</span>
       <strong>{imageEffect>0?'Imagem em alta':'Risco de imagem'}</strong></>:<span>Sem novo contrato</span>}
     </div>:<DecisionPhoto scene={scene}/>}
     <div className="vc-story-choice-info">
      <p>{choice.description}</p>
      <EffectTags choice={choice}/>
     </div>
    </div>
    <span className="vc-story-choice-action">{sponsorship?<FileSignature size={13}/>:<Activity size={13}/>} {sponsorship?(choice.sponsor?'Assinar contrato':'Recusar patrocínio'):'Escolher caminho'} <Sparkles size={13}/></span>
   </button>
  })}
 </MobileOptionPager>
}
