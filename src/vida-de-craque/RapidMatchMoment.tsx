import { ArrowUpRight,BarChart3,ChevronDown,Play,Swords } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import CareerPhoto from './CareerPhoto'
import type { PhotoScene } from './career-visuals'
import type { rapidSeasonMatch,RapidSeasonMatchAction } from './engine'
import type { MatchAction } from './matches'
import { isRapidPlayAction,rapidPlayOption,type RapidPlayAction } from './rapid-play-actions'
import './decision-cards.css'
import './rapid-match-moment.css'

const art:Record<Exclude<MatchAction,RapidPlayAction>,PhotoScene>={
 atacar:'training-drill',equilibrar:'training',segurar:'profissional-prancheta',
 'bater-falta':'training-drill','ceder-falta':'coach-talk','ensaiar-falta':'profissional-prancheta',
 'desviar-cruzamento':'training-drill','amortecer-e-servir':'training','proteger-e-rearmar':'career',
 'chutar-de-longe':'training-drill','tocar-na-infiltracao':'training','girar-a-posse':'profissional-prancheta',
}
export default function RapidMatchMoment({match,onChoose}:{
 match:NonNullable<ReturnType<typeof rapidSeasonMatch>>;onChoose:(action:RapidSeasonMatchAction)=>void
}){
 const {fixture}=match
 if(match.kind==='automatic')return <section className="vc-rapid-match" aria-label="Partida simulada">
  <div className="vc-pro-decision-heading vc-arena-decision-heading">
   <span className="vc-pro-heading-art" aria-hidden="true"><CareerPhoto scene={match.participation==='bench'?'bench':'health'}/></span>
   <span className="vc-pro-tag"><Swords size={14} aria-hidden="true"/> Rodada em destaque</span>
   <h2 className="vc-story-heading">{match.title}</h2>
   <p className="vc-story-narrative">{match.story}</p>
   <div className="vc-rapid-score" role="group" aria-label="Clubes da partida">
    <span><CraqueCrest name={fixture.club} size={25}/>{fixture.club}</span><strong>×</strong>
    <span><CraqueCrest name={fixture.opponent} size={25}/>{fixture.opponent}</span>
   </div>
  </div>
  <button type="button" className="vc-pro-primary vc-rapid-auto" onClick={()=>onChoose('automatico')}>
   <Play size={17} aria-hidden="true"/> Simular partida
  </button>
 </section>
 const sceneArt=isRapidPlayAction(match.options[0]?.id)?rapidPlayOption(match.options[0].id).photo:'training'
 const prompt=isRapidPlayAction(match.options[0]?.id)?match.story:fixture.distanceScenario?(match.story.startsWith('Fora do lance')?'Do banco, qual jogada você recomenda?':'De fora da área, você chuta ou toca?'):
  match.minute===57&&match.options[0]?.id==='bater-falta'?'Quem vai cobrar?':
  match.options[0]?.id==='desviar-cruzamento'?'A bola vem no cruzamento. O que você faz?':'O que você faz neste lance?'
 return <section className="vc-rapid-match" aria-label="Lance decisivo da temporada">
  <div className="vc-pro-decision-heading vc-arena-decision-heading">
   <span className="vc-pro-heading-art" aria-hidden="true"><CareerPhoto scene={sceneArt}/></span>
   <span className="vc-pro-tag"><Swords size={14} aria-hidden="true"/> Em campo · {match.minute}′</span>
   <div className="vc-rapid-score" role="group" aria-label="Placar no momento do lance">
    <span><CraqueCrest name={fixture.club} size={25}/>{fixture.club}</span>
    <strong>{fixture.scoreUs} × {fixture.scoreThem}</strong>
    <span><CraqueCrest name={fixture.opponent} size={25}/>{fixture.opponent}</span>
   </div>
   <h2 className="vc-story-heading">{match.title}</h2>
   <p className="vc-story-narrative">{prompt}{match.competitionNote&&<> <span>{match.competitionNote}</span></>}</p>
  </div>
  <div className="vc-decision-deck">
   <div className="vc-story-choices" role="group" aria-label="Escolhas do lance">
    {match.options.map(choice=><button type="button" className="vc-story-choice" key={choice.id} onClick={()=>onChoose(choice.id)}>
     <span className="vc-play-image"><CareerPhoto scene={isRapidPlayAction(choice.id)?rapidPlayOption(choice.id).photo:art[choice.id]}/></span>
     <span className="vc-play-info"><strong>{choice.label}</strong></span>
     <ArrowUpRight className="vc-play-arrow" size={16} aria-hidden="true"/>
    </button>)}
   </div>
   <details className="vc-play-details">
    <summary><BarChart3 size={15} aria-hidden="true"/> Detalhes das opções <ChevronDown size={15} className="vc-play-more" aria-hidden="true"/></summary>
    <ul className="vc-play-details-list">{match.options.map(choice=><li key={choice.id}><strong>{choice.label}</strong><p>{choice.detail}</p></li>)}</ul>
   </details>
  </div>
 </section>
}
