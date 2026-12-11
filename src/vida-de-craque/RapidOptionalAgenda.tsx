import { CalendarClock } from 'lucide-react'
import type { Event } from './engine'
import DecisionCards from './DecisionCards'

export default function RapidOptionalAgenda({events,onSelect,onToggle}:{
 events:readonly Event[];onSelect:(event:Event,index:number)=>void;onToggle:(open:boolean)=>void
}){
 return <details className="vc-play-details vc-rapid-agenda" onToggle={e=>onToggle(e.currentTarget.open)}>
  <summary><CalendarClock size={15} aria-hidden="true"/> Oportunidades da temporada <small>Opcional</small></summary>
  <p>Você pode decidir agora ou jogar a rodada direto. Nenhuma escolha será feita por você.</p>
  {events.map(event=><section key={event.id} aria-label={event.title}>
   <h3 className="vc-story-heading">{event.title}</h3>
   <p className="vc-story-narrative">{event.story}</p>
   <DecisionCards event={event} onSelect={i=>onSelect(event,i)}/>
  </section>)}
 </details>
}
