import type { Event } from './engine'
import DecisionCards from './DecisionCards'
import CareerPhoto from './CareerPhoto'
import TimedDecision from './TimedDecision'

export default function QuickDecision({event,onSelect,disabled=false}:{event:Event;onSelect:(index:number)=>void|Promise<boolean>;disabled?:boolean}){
 return <TimedDecision<number> key={event.id} disabled={disabled} onSelect={onSelect}
  story={<div className="vc-quick-story">
   <div className="vc-quick-visual"><CareerPhoto scene={event.visual??'night'}/></div>
   <div><h2>{event.title}</h2><p>{event.story}</p></div>
  </div>}
  renderChoices={pick=><DecisionCards event={event} onSelect={pick}/>}/>
}
