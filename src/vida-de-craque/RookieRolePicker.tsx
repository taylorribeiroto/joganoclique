import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { careerRoleThresholds, ROLE_CHOICES, type Career, type RoleChoice } from './engine'
import {isGuidedFirstSeason} from './career-first-season'
import CareerPhoto from './CareerPhoto'
import CareerMomentHero from './CareerMomentHero'
import type { PhotoScene } from './career-visuals'
import './career-entry.css'

const illustrations:Record<RoleChoice,PhotoScene>={reserva:'bench',disputar:'training-drill',titular:'coach-talk',
 versatil:'training',mentoria:'career',individual:'health'}
const benefit:Record<RoleChoice,string>={reserva:'Disciplina',disputar:'Confiança',titular:'Chance com risco',
 versatil:'Versatilidade',mentoria:'Leitura de jogo',individual:'Técnica'}

export default function RookieRolePicker({career,onPick}:{career:Career;onPick:(choice:RoleChoice)=>void}){
 const threshold=careerRoleThresholds(career)
 const confidence=career.coachTrust??28
 const opening=isGuidedFirstSeason(career)
 return <section className="vc-rookie-choice vc-entry-role" data-compact-opening={opening||undefined} aria-label="Definição de titularidade">
  <CareerMomentHero kind="rookie" compactOpening={opening} title="Conquiste sua vaga" description={opening?'Como você quer conquistar espaço? A escolha muda sua relação com a comissão.':'A comissão do '+career.club+' quer saber como você pretende conquistar espaço. Escolha sua abordagem antes de entrar em campo.'} club={career.club} season={career.year+1}/>
  <div className="vc-trust-strip"><span>Confiança do técnico</span><b>{confidence}/100</b>
    <progress value={confidence} max={100} aria-label="Confiança do técnico"/></div>
  <div className="vc-rookie-options vc-entry-role-options" role="group" aria-label="Seis caminhos para entrar no elenco">
   {ROLE_CHOICES.map((choice,i)=><button type="button" key={choice.id} className="vc-choice vc-role-option" onClick={()=>onPick(choice.id)}>
    <span className="vc-choice-thumb"><CareerPhoto scene={illustrations[choice.id]}/><b className="vc-moment-index" aria-hidden="true">{String(i+1).padStart(2,'0')}</b></span>
    <span className="vc-entry-role-text">
     <strong>{choice.label}</strong><span className="vc-entry-role-description">{choice.description}</span>
     <small className={choice.id==='titular'?'vc-entry-role-risk':''}>{benefit[choice.id]}</small>
    </span>
    <ArrowUpRight size={15} aria-hidden="true"/>
   </button>)}
  </div>
  <details className="vc-rookie-details"><summary>Como ganhar espaço? <ChevronDown size={13} aria-hidden="true"/></summary>
   <p>{threshold.dispute}/100 para disputar vaga e {threshold.starter}/100 para virar titular. Lesão e comportamento também pesam.</p>
  </details>
 </section>
}
