import {useId} from 'react'
import {ArrowRight,WalletCards} from 'lucide-react'
import type {Career,Event} from './engine'
import {seasonFinanceOutlook} from './season-finance-review'
import './finance-review-card.css'

export default function FinanceReviewCard({career,event,onSelect,disabled=false,extras=[]}:{
 career:Career;event:Event;onSelect:(index:number)=>void;disabled?:boolean;extras?:{label:string;onSelect:()=>void}[]
}){
 const titleId=useId()
 const outlook=seasonFinanceOutlook(career)
 const last=event.choices.length-1
 const alternatives=event.choices.slice(0,last)
 const options=<div className="vc-fin-review-options" role="group" aria-label="Escolha como agir">
  {alternatives.map((option,index)=><button type="button" key={option.label} disabled={disabled} onClick={()=>onSelect(index)}>
   <strong>{option.label}</strong><span>{option.description}</span>
  </button>)}
 </div>
 return <section className="vc-fin-review" aria-labelledby={titleId} data-brief={outlook.brief}>
  <div className="vc-fin-review-kicker"><WalletCards size={16} aria-hidden="true"/> Vida financeira · Plano da temporada</div>
  <h2 id={titleId}>{outlook.brief?'Seu plano financeiro segue em dia':event.title}</h2>
  {outlook.brief?
   <p>Nenhuma mudança importante exige uma decisão agora. Dá para seguir sem movimentar o caixa.</p>:
   <p>{event.story}</p>}
  {!outlook.brief&&alternatives.length>0&&options}
  {last>=0&&<button type="button" className="vc-fin-review-continue" disabled={disabled} onClick={()=>onSelect(last)}>
   {event.choices[last].label}<ArrowRight size={17} aria-hidden="true"/>
  </button>}
  {outlook.brief&&alternatives.length>0&&<details>
   <summary>Ver saldo e outras opções</summary><p>{event.story}</p>{options}
  </details>}
  {extras.map(extra=><button type="button" key={extra.label} className="vc-fin-review-extra" disabled={disabled} onClick={extra.onSelect}>{extra.label}</button>)}
 </section>
}
