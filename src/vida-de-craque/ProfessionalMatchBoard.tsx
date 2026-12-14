import { ArrowRight, CircleDot, Clock3, Flag, Goal, ShieldCheck } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import { clubArrivalArt } from './club-arrival-presentation'
import type { CSSProperties } from 'react'
import type { ProfessionalMatchView } from './professional-matches'
import type { ProfessionalChoice } from './professional-career'
import './professional-match.css'

const art=import.meta.env.BASE_URL+'vida-de-craque-media/estadio-carreira.webp'
const stateLabel={week:'SEMANA DE CLÁSSICO',pre:'PRÉ-JOGO',live:'BOLA ROLANDO · PLACAR PARCIAL',full:'FIM DE JOGO · PLACAR FINAL'} as const
const lineIcon={goal:Goal,save:ShieldCheck,chance:CircleDot,event:Flag} as const
type Props={
 match:ProfessionalMatchView
 title:string
 detail:string
 selected?:string
 disabled?:boolean
 choices?:readonly ProfessionalChoice[]
 onSelect?:(id:string)=>void
 onConfirm?:()=>void
 onContinue?:()=>void
}
export default function ProfessionalMatchBoard({match,title,detail,selected,disabled,choices,onSelect,onConfirm,onContinue}:Props){
 const outcome=match.finalWinner?(match.finalWinner==='athlete-club'?'Título':'Vice-campeonato')+(match.scoreUs===match.scoreThem?' nos pênaltis':''):match.scoreUs>match.scoreThem?'Vitória':match.scoreUs===match.scoreThem?'Empate':'Derrota'
 const cup=match.competition==='cup'
 const style=cup?{'--final-club':clubArrivalArt(match.club).clubColor} as CSSProperties:undefined
 return <section className="vc-match-board" data-cup-final={cup||undefined} style={style} aria-labelledby="vc-match-title">
  <div className="vc-match-hero" data-stage={match.status}>
   <img src={match.status==='week'?import.meta.env.BASE_URL+'vida-de-craque-media/opcoes/torcida-cobranca.webp':art} alt="" aria-hidden="true" className="vc-match-photo"/>
   <span className="vc-match-pill"><Clock3 size={15} aria-hidden="true"/> {stateLabel[match.status]}</span>
   {cup?<p className="vc-match-kicker vc-final-masthead"><Flag size={15} aria-hidden="true"/><strong>Final da copa</strong><span>Temporada {match.season}</span></p>:
    <p className="vc-match-kicker">{match.derby??'Rodada em destaque'} · Temporada {match.season}</p>}
   <div className="vc-match-score" aria-label={match.status==='week'?match.club+' contra '+match.opponent:match.club+' '+match.scoreUs+' a '+match.scoreThem+' '+match.opponent}>
    <div><CraqueCrest name={match.club} size={43}/><strong>{match.club}</strong></div>
    <div className="vc-match-numbers" aria-hidden="true">{match.status==='week'?<span>×</span>:<>{match.scoreUs}<span>:</span>{match.scoreThem}</>}</div>
    <div><CraqueCrest name={match.opponent} size={43}/><strong>{match.opponent}</strong></div>
   </div>
   {match.status==='full'&&<span className="vc-match-pill" data-result={outcome}>{outcome}</span>}
  </div>
  <div className="vc-match-content">
   <h2 id="vc-match-title">{title}</h2>
   <p>{detail}</p>
   {!!match.line.length&&<ol className="vc-match-log" aria-label="Lances da partida">{match.line.map((line,i)=>{
    const Icon=lineIcon[line.kind]
    return <li key={line.minute+'-'+i} data-kind={line.kind}><b>{line.minute}′</b><Icon size={16} aria-hidden="true"/><span>{line.text}</span></li>
   })}</ol>}
   {choices?.length?<div className="vc-match-choices" aria-label="Escolhas táticas">{choices.map(c=><button type="button" key={c.id}
    disabled={disabled} aria-pressed={selected===c.id} onClick={()=>onSelect?.(c.id)}><strong>{c.label}</strong><span>{c.description}</span></button>)}</div>:null}
   {onConfirm&&<button type="button" className="vc-pro-primary" disabled={disabled||!selected} onClick={onConfirm}>
    {match.status==='week'?'Confirmar preparação':match.status==='pre'?'Confirmar plano':'Confirmar escolha do lance'} <ArrowRight size={17} aria-hidden="true"/></button>}
   {onContinue&&<button type="button" className="vc-pro-primary" onClick={onContinue}>{match.status==='live'?'Continuar partida':'Continuar carreira'}
    <ArrowRight size={17} aria-hidden="true"/></button>}
  </div>
 </section>
}
