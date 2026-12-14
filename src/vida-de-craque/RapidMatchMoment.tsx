import {isPositionalAction,positionalPhoto} from './positional-play'
import { ArrowUpRight,BarChart3,ChevronDown,Swords } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import { clubArrivalArt } from './club-arrival-presentation'
import type { CSSProperties } from 'react'
import CareerPhoto from './CareerPhoto'
import TimedDecision from './TimedDecision'
import type { PhotoScene } from './career-visuals'
import { rapidBenchPlans,type rapidSeasonMatch } from './engine'
import type { MatchAction,MatchChoice } from './matches'
import { isFieldMatchAction, isTeammateMatchAction } from './field-career'
import type { FieldMatchAction } from './field-career'
import { isRapidPlayAction,rapidPlayOption,type RapidPlayAction } from './rapid-play-actions'
import './decision-cards.css'
import './rapid-match-moment.css'

const art:Record<Exclude<MatchAction,RapidPlayAction|FieldMatchAction>,PhotoScene>={
 atacar:'jogo-finalizacao',equilibrar:'jogo-passe',segurar:'jogo-defesa',
 'bater-falta':'jogo-finalizacao','ceder-falta':'coach-talk','ensaiar-falta':'profissional-prancheta',
 'desviar-cruzamento':'jogo-cruzamento','amortecer-e-servir':'jogo-passe','proteger-e-rearmar':'jogo-defesa',
 'chutar-de-longe':'jogo-finalizacao','tocar-na-infiltracao':'jogo-passe','girar-a-posse':'jogo-defesa',
}
function matchChoiceArt(choice:MatchAction):PhotoScene{
 if(isPositionalAction(choice))return positionalPhoto(choice)
 if(isRapidPlayAction(choice))return rapidPlayOption(choice).photo
 if(isTeammateMatchAction(choice))return choice==='companheiro-foco'?'jogo-defesa':'coach-talk'
 if(isFieldMatchAction(choice)){
  switch(choice){
   case 'decisivo-responsa':case 'penalti-assumir':return 'jogo-finalizacao'
   case 'decisivo-time':return 'jogo-passe'
   case 'decisivo-recuar':case 'arbitro-voltar':return 'jogo-defesa'
   case 'penalti-ceder':case 'arbitro-dialogar':return 'coach-talk'
   default:return 'torcida-cobranca'
  }
 }
 return art[choice]
}
export default function RapidMatchMoment({match,onChoose,paused=false,onSimulate,onBenchPlan}:{
 match:NonNullable<ReturnType<typeof rapidSeasonMatch>>;onChoose:(action:MatchAction)=>void;paused?:boolean;onSimulate?:()=>void;onBenchPlan?:(choice:MatchChoice)=>void
}){
 const {fixture}=match
 if(match.kind==='automatic')return onSimulate?<div className="vc-rapid-dnp">
  <p className="vc-story-narrative">{match.story}</p>
  {match.participation==='bench'&&onBenchPlan&&<details className="vc-play-details">
   <summary>Dar uma sugestão do banco <small>Opcional</small></summary>
   <p>A comissão pode seguir seu plano nos 57′. Você continua fora do jogo, sem gol ou assistência pessoal.</p>
   {rapidBenchPlans.map(plan=><button className="vc-world-continue" type="button" key={plan.id} disabled={paused} onClick={()=>onBenchPlan(plan.id)}>
    {plan.label}<ArrowUpRight size={17} aria-hidden="true"/></button>)}
  </details>}
  <button type="button" className="vc-world-continue" disabled={paused} onClick={onSimulate}>Simular a rodada <ArrowUpRight size={17} aria-hidden="true"/></button>
 </div>:<p role="status" className="vc-story-narrative">{match.story} Rodada sendo simulada automaticamente.</p>
 const sceneArt=match.options[0]?matchChoiceArt(match.options[0].id):'training'
 const prompt=isRapidPlayAction(match.options[0]?.id)||isFieldMatchAction(match.options[0]?.id)?match.story:fixture.distanceScenario?(match.story.startsWith('Fora do lance')?'Do banco, qual jogada você recomenda?':'De fora da área, você chuta ou toca?'):
  match.minute===57&&match.options[0]?.id==='bater-falta'?'Quem vai cobrar?':
  match.options[0]?.id==='desviar-cruzamento'?'A bola vem no cruzamento. O que você faz?':'O que você faz neste lance?'
 const cup=fixture.competition==='cup'
 const style=cup?{'--final-club':clubArrivalArt(fixture.club).clubColor} as CSSProperties:undefined
 return <section className="vc-rapid-match" data-cup-final={cup||undefined} style={style} aria-label="Lance decisivo da temporada">
  <div className="vc-pro-decision-heading vc-arena-decision-heading">
   <span className="vc-pro-heading-art" aria-hidden="true"><CareerPhoto scene={sceneArt}/></span>
   {cup?<p className="vc-final-masthead"><Swords size={15} aria-hidden="true"/><strong>Final da copa</strong><span>{match.minute}′ · Temporada {fixture.season}</span></p>:
    <span className="vc-pro-tag"><Swords size={14} aria-hidden="true"/> Em campo · {match.minute}′</span>}
   <div className="vc-rapid-score" role="group" aria-label="Placar no momento do lance">
    <span><CraqueCrest name={fixture.club} size={25}/>{fixture.club}</span>
    <strong>{fixture.scoreUs} × {fixture.scoreThem}</strong>
    <span><CraqueCrest name={fixture.opponent} size={25}/>{fixture.opponent}</span>
   </div>
   <h2 className="vc-story-heading">{match.title}</h2>
   <p className="vc-story-narrative">{prompt}{match.competitionNote&&<> <span>{match.competitionNote}</span></>}</p>
  </div>
  <TimedDecision<MatchAction> key={fixture.season+':'+fixture.round+':'+fixture.moment} onSelect={onChoose} disabled={paused} renderChoices={pick=><div className="vc-decision-deck">
   <div className="vc-story-choices" role="group" aria-label="Escolhas do lance">
    {match.options.map(choice=><button type="button" className="vc-story-choice" key={choice.id} onClick={()=>pick(choice.id)}>
     <span className="vc-play-image"><CareerPhoto scene={matchChoiceArt(choice.id)}/></span>
     <span className="vc-play-info"><strong>{choice.label}</strong></span>
     <ArrowUpRight className="vc-play-arrow" size={16} aria-hidden="true"/>
    </button>)}
   </div>
   <details className="vc-play-details">
    <summary><BarChart3 size={15} aria-hidden="true"/> Detalhes das opções <ChevronDown size={15} className="vc-play-more" aria-hidden="true"/></summary>
    <ul className="vc-play-details-list">{match.options.map(choice=><li key={choice.id}><strong>{choice.label}</strong><p>{choice.detail}</p></li>)}</ul>
   </details>
  </div>}/>
 </section>
}
