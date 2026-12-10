import { ArrowRight, ClipboardCheck, Newspaper } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { playerOverall, type Career, type NewsOutcome } from './engine'
import { formatPressImpactValue, type PressFact, type PressImpact } from './press-facts'
import { currentEditorialStory } from './press-pacing'
import { WorldBreakingNews } from './WorldPressDesk'
import CurrentPlayerCard from './CurrentPlayerCard'
import ClubArrivalScreen from './ClubArrivalScreen'
import { activeClubArrival } from './club-arrival'
import TrophyMoment from './TrophyMoment'
import { rememberTeamTitles, unseenTeamTitles, type TeamTitle, type TrophyScope } from './trophy-moment'
import './consequence-news.css'
import './decision-consequence.css'

const toneLabels={boa:'Efeito positivo',ruim:'Efeito negativo',mista:'Ganhos e custos'}
const topImpact=['rating','cash','preparation','coach','fitness','fame','friends','locker','mental','technique','reputation','family','fans','discipline']
function sortedImpacts(values:readonly PressImpact[]){
 const ordered=(key:string)=>topImpact.includes(key)?topImpact.indexOf(key):topImpact.length
 return [...values].sort((a,b)=>ordered(a.key)-ordered(b.key))
}
function ImpactRows({values}:{values:readonly PressImpact[]}){
 return <ul className="vc-result-impacts" aria-label="Alterações confirmadas">{values.map(i=><li key={i.key} data-trend={i.direction}>
  <span>{i.label}<small>{formatPressImpactValue(i.before,i.unit)} → {formatPressImpactValue(i.after,i.unit)}</small></span>
  <strong>{i.delta>0?'+':'−'}{formatPressImpactValue(Math.abs(i.delta),i.unit)}</strong>
 </li>)}</ul>
}
export function DecisionConsequence({career,title,detail,choice,tone,impacts,story,onContinue,onOpenJournal,feature,teamTitles,trophyScope='offline'}:{
 career:Career;title:string;detail:string;choice?:string;tone?:NewsOutcome['tone'];impacts:readonly PressImpact[];
 story?:PressFact;onContinue:()=>void;onOpenJournal?:()=>void;feature?:ReactNode;teamTitles?:readonly TeamTitle[];trophyScope?:TrophyScope
}){
 const [paper,setPaper]=useState(false)
 const [viewedTitle,setViewedTitle]=useState(false)
 const resultAnchor=useRef<HTMLElement>(null)
 const freshTitles=!viewedTitle&&teamTitles?.length?unseenTeamTitles(trophyScope,career.seed,teamTitles):[]
 if(freshTitles.length)return <TrophyMoment titles={freshTitles} onContinue={()=>{
  rememberTeamTitles(trophyScope,career.seed,freshTitles)
  setViewedTitle(true)
  requestAnimationFrame(()=>resultAnchor.current?.focus({preventScroll:true}))
 }}/>
 const values=sortedImpacts(impacts).filter(i=>i.key!=='rating')
 const previousOverall=impacts.find(i=>i.key==='rating')?.before??(career.decisionPresentation?playerOverall(career):career.previousOverall)
 if(paper&&story)return <section className="vc-world-pending vc-result-newspaper" aria-label="Manchete da carreira">
  <WorldBreakingNews career={career} story={story} onOpenJournal={onOpenJournal}
   controls={<button type="button" className="vc-world-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={19} aria-hidden="true"/></button>}/>
 </section>
 return <section className="vc-result-sheet" ref={resultAnchor} tabIndex={-1} aria-label="Consequência da escolha">
  <div className="vc-result-overline"><ClipboardCheck size={17} aria-hidden="true"/> CONSEQUÊNCIA DA ESCOLHA</div>
  {feature}
  <CurrentPlayerCard career={{...career,previousOverall}} showDelta/>
  {tone&&<span className="vc-result-tone" data-tone={tone}>{toneLabels[tone]}</span>}
  {!feature&&<h2>{title}</h2>}
  {choice&&choice!==title&&<p className="vc-result-choice">Você escolheu: <strong>{choice}</strong></p>}
  {!feature&&<p className="vc-result-detail">{detail}</p>}
  {career.decisionPresentation?.seasonClosed&&<p className="vc-result-choice">Os números também incluem o fechamento da temporada.</p>}
  {values.length>0&&<ImpactRows values={values.slice(0,4)}/>}
  {values.length>4&&<details className="vc-result-more"><summary>Mais alterações</summary><ImpactRows values={values.slice(4)}/></details>}
  <div className="vc-result-actions">
   {story?<><button type="button" className="vc-world-continue" onClick={()=>setPaper(true)}><Newspaper size={18} aria-hidden="true"/> Ver manchete <ArrowRight size={18} aria-hidden="true"/></button>
    <button type="button" className="vc-result-skip" onClick={onContinue}>Seguir sem ler</button></>:
   <button type="button" className="vc-world-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={18} aria-hidden="true"/></button>}
  </div>
 </section>
}

export default function ConsequenceNews({career,news,onContinue,onOpenJournal}:{career:Career;news:NewsOutcome;onContinue:()=>void;onOpenJournal?:()=>void}){
 const presentation=career.decisionPresentation
 const arrival=activeClubArrival(career,news.clubArrival)
 const measured=presentation?.resultId===news.id?presentation.impacts:news.press?.impacts??[]
 return <DecisionConsequence key={news.id} career={career} title={news.choice}
  detail={news.summary} tone={news.tone} impacts={measured}
  feature={arrival&&<ClubArrivalScreen career={career} arrival={arrival}/>}
  teamTitles={presentation?.resultId===news.id?presentation.teamTitles:undefined}
  story={currentEditorialStory(career,news)} onContinue={onContinue} onOpenJournal={onOpenJournal}/>
}
