import { Swords } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import type { rapidSeasonMatch } from './engine'
import type { MatchAction } from './matches'
import './professional-match.css'

export default function RapidMatchMoment({match,onChoose}:{
 match:NonNullable<ReturnType<typeof rapidSeasonMatch>>;onChoose:(action:MatchAction)=>void
}){
 const {fixture}=match
 return <section className="vc-match-board" aria-label="Lance decisivo da temporada">
  <div className="vc-match-hero">
   <img className="vc-match-photo" src={import.meta.env.BASE_URL+'vida-de-craque-media/estadio-carreira.webp'} alt="" aria-hidden="true"/>
   <span className="vc-match-pill"><Swords size={16} aria-hidden="true"/> 2 de 2 · Futebol</span>
   <p className="vc-match-kicker">Temporada {fixture.season} · {match.minute}′</p>
  </div>
  <div className="vc-match-content">
   <p className="flex items-center justify-center gap-2 flex-wrap" aria-label="Placar no momento do lance">
    <CraqueCrest name={fixture.club} size={26}/> {fixture.club} <strong>{fixture.scoreUs} × {fixture.scoreThem}</strong> {fixture.opponent} <CraqueCrest name={fixture.opponent} size={26}/>
   </p>
   <h2>{match.title}</h2><p>{match.story}</p>
   <div className="vc-match-choices" aria-label="Escolhas do lance">{match.options.map((choice,i)=><button type="button" key={choice.id} onClick={()=>onChoose(choice.id)}>
    <b aria-hidden="true">{i+1}</b><span><strong>{choice.label}</strong><small>{choice.detail}</small></span>
   </button>)}</div>
  </div>
 </section>
}
