import { isPrivateSocialDecision } from './private-social-event'
import { ArrowRight, ClipboardCheck, Newspaper, UsersRound } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { playerOverall, type Career, type NewsOutcome } from './engine'
import { formatPressImpactValue, type PressFact, type PressImpact } from './press-facts'
import { currentEditorialStory, opensEditorialStoryAutomatically } from './press-pacing'
import { alreadyReadHeadline, rememberHeadline } from './headline-receipt'
import { WorldBreakingNews } from './WorldPressDesk'
import CurrentPlayerCard from './CurrentPlayerCard'
import ClubArrivalScreen from './ClubArrivalScreen'
import { isSecondaryEdition } from './decision-result'
import { activeClubArrival, type ClubArrival } from './club-arrival'
import {familyRelocationShortcut,type CareerOpportunity} from './career-opportunities'
import TrophyMoment from './TrophyMoment'
import { rememberTeamTitles, unseenTeamTitles, type TeamTitle, type TrophyScope } from './trophy-moment'
import './consequence-news.css'
import './decision-consequence.css'

const toneLabels={boa:'Efeito positivo',ruim:'Efeito negativo',mista:'Ganhos e custos'}
const topImpact=['rating','wage','followers','publicImage','engagement','directors','publicHeat','cash','preparation','coach','fitness','fame','friends','locker','mental','technique','reputation','family','fans','discipline']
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
type ReceiptLinks={onOpenFamily?:()=>void;opportunity?:CareerOpportunity;onOpenOpportunity?:(kind:CareerOpportunity['kind'])=>void}

function FamilyRelocationLink({onOpen}:{onOpen:()=>void}){
 return <button type="button" className="vc-world-read" onClick={onOpen}><UsersRound size={16} aria-hidden="true"/> Planejar a mudança da família</button>
}

export function DecisionConsequence({career,title,detail,choice,tone,impacts,story,onContinue,onOpenJournal,feature,arrival,arrivalKey,teamTitles,trophyScope='offline',onOpenFamily,opportunity,onOpenOpportunity}:{
 career:Career;title:string;detail:string;choice?:string;tone?:NewsOutcome['tone'];impacts:readonly PressImpact[];
 story?:PressFact;onContinue:()=>void;onOpenJournal?:()=>void;feature?:ReactNode;arrival?:ClubArrival;arrivalKey?:string;teamTitles?:readonly TeamTitle[];trophyScope?:TrophyScope
}&ReceiptLinks){
 const [manualPaper,setManualPaper]=useState<string>()
 const [closedPaper,setClosedPaper]=useState<string>()
 const [viewedTitle,setViewedTitle]=useState(false)
 const [viewedArrival,setViewedArrival]=useState(false)
 const arrivalAnchor=useRef<HTMLElement>(null)
 const resultAnchor=useRef<HTMLElement>(null)
 const headlineAnchor=useRef<HTMLElement>(null)
 const freshTitles=!viewedTitle&&teamTitles?.length?unseenTeamTitles(trophyScope,career.seed,teamTitles):[]
 const available=story&&closedPaper!==story.id&&!alreadyReadHeadline(trophyScope,career,story.id)?story:undefined
 const automatic=!!available&&opensEditorialStoryAutomatically(available)
 const quickAdvance=automatic&&trophyScope==='offline'&&career.mode==='rapido'
 const arrivalReceipt=arrivalKey?'club-arrival:'+arrivalKey:undefined
 const showArrival=!!arrival&&!freshTitles.length&&!viewedArrival&&(!arrivalReceipt||!alreadyReadHeadline(trophyScope,career,arrivalReceipt))
 const openPaper=available&&!freshTitles.length&&!showArrival&&(automatic||manualPaper===available.id)?available:undefined
 useEffect(()=>{
  if(!openPaper)return
  let headlineFrame=0
  const openingFrame=requestAnimationFrame(()=>{
   // The step shell also sets focus when the result mounts. Announce the
   // headline after that handoff, without stealing focus from paper controls.
   headlineFrame=requestAnimationFrame(()=>{
    const node=headlineAnchor.current
    if(!node)return
    const title=node.querySelector<HTMLElement>('.vc-press-lead :is(h2,h3)')??node
    const active=document.activeElement
    if(active!==node&&node.contains(active))return
    title.focus({preventScroll:true})
    if(window.matchMedia('(max-width:700px)').matches)node.scrollIntoView({block:'start',behavior:'instant'})
   })
  })
  return ()=>{cancelAnimationFrame(openingFrame);cancelAnimationFrame(headlineFrame)}
 },[openPaper?.id])
 useEffect(()=>{
  if(!showArrival)return
  const frame=requestAnimationFrame(()=>{
   const node=arrivalAnchor.current
   if(!node)return
   node.focus({preventScroll:true})
   if(window.matchMedia('(max-width:700px)').matches)node.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[showArrival])
 const leavePaper=()=>{
  if(!openPaper)return
  rememberHeadline(trophyScope,career,openPaper.id)
  setClosedPaper(openPaper.id)
 }
 const opportunityButton=(before?:()=>void)=>opportunity&&onOpenOpportunity&&<button type="button" className="vc-world-read" onClick={()=>{
  before?.()
  onOpenOpportunity(opportunity.kind)
 }}>{opportunity.label} <ArrowRight size={16} aria-hidden="true"/></button>
 const showResult=()=>{
  leavePaper()
  requestAnimationFrame(()=>{
   const node=resultAnchor.current
   if(!node)return
   node.focus({preventScroll:true})
   if(window.matchMedia('(max-width:700px)').matches)node.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 if(freshTitles.length)return <TrophyMoment titles={freshTitles} onContinue={()=>{
  rememberTeamTitles(trophyScope,career.seed,freshTitles)
  setViewedTitle(true)
  requestAnimationFrame(()=>resultAnchor.current?.focus({preventScroll:true}))
 }}/>
 if(showArrival&&arrival)return <section ref={arrivalAnchor} tabIndex={-1} className="vc-result-sheet vc-arrival-result" aria-label="Anúncio oficial da transferência">
  <ClubArrivalScreen career={career} arrival={arrival}/>
  <div className="vc-result-actions"><button type="button" className="vc-world-continue" onClick={()=>{
   if(arrivalReceipt)rememberHeadline(trophyScope,career,arrivalReceipt)
   setViewedArrival(true)
   if(!automatic)requestAnimationFrame(()=>resultAnchor.current?.focus({preventScroll:true}))
  }}>{automatic?'Continuar para a manchete':'Ver a consequência'} <ArrowRight size={18} aria-hidden="true"/></button>
  {onOpenFamily&&familyRelocationShortcut(career,arrival)&&<FamilyRelocationLink onOpen={()=>{
   if(arrivalReceipt)rememberHeadline(trophyScope,career,arrivalReceipt)
   setViewedArrival(true)
   onOpenFamily()
  }}/>}
  </div>
 </section>
 const values=sortedImpacts(impacts).filter(i=>i.key!=='rating')
 const previousOverall=impacts.find(i=>i.key==='rating')?.before??(career.decisionPresentation?playerOverall(career):career.previousOverall)
 if(openPaper)return <section ref={headlineAnchor} tabIndex={-1} className="vc-world-pending vc-result-newspaper" aria-label="Manchete da carreira">
  <WorldBreakingNews career={career} story={openPaper} onOpenJournal={onOpenJournal?()=>{leavePaper();onOpenJournal()}:undefined}
   controls={quickAdvance?<div className="vc-rapid-result-inline" aria-label="Resumo da consequência">
    <div className="vc-rapid-result-summary">
     <strong><ClipboardCheck size={16} aria-hidden="true"/> Consequência da escolha</strong>
     {detail!==openPaper.summary&&<p>{detail}</p>}
     {impacts.length>0&&<ImpactRows values={sortedImpacts(impacts).slice(0,2)}/>}
    </div>
    <div className="vc-result-actions">
     <button type="button" className="vc-world-continue" onClick={()=>{leavePaper();onContinue()}}>
      Continuar minha carreira <ArrowRight size={19} aria-hidden="true"/>
     </button>
     <button type="button" className="vc-world-read" onClick={showResult}>Ver a consequência completa</button>
     {opportunityButton(leavePaper)}
    </div>
   </div>:<div className="vc-result-actions"><button type="button" className="vc-world-continue" onClick={automatic?showResult:()=>{leavePaper();onContinue()}}>
    {automatic?'Ver a consequência':'Continuar minha carreira'} <ArrowRight size={19} aria-hidden="true"/>
   </button>{opportunityButton(leavePaper)}</div>}/>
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
   {available?<><button type="button" className="vc-world-continue" onClick={()=>setManualPaper(available.id)}><Newspaper size={18} aria-hidden="true"/> Ver manchete <ArrowRight size={18} aria-hidden="true"/></button>
    <button type="button" className="vc-result-skip" onClick={onContinue}>Seguir sem ler</button></>:
   <button type="button" className="vc-world-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={18} aria-hidden="true"/></button>}
   {opportunityButton()}
  </div>
 </section>
}

export default function ConsequenceNews({career,news,onContinue,onOpenJournal,onOpenFamily,opportunity,onOpenOpportunity}:{career:Career;news:NewsOutcome;onContinue:()=>void;onOpenJournal?:()=>void}&ReceiptLinks){
 const presentation=career.decisionPresentation
 const arrival=activeClubArrival(career,news.clubArrival)
 const financeReceipt=news.eventId==='vida-balanco-privado'
 const privateReceipt=financeReceipt||isPrivateSocialDecision(news.eventId)
 // Older presentation metadata must never turn a private diary into a newspaper story.
 const story=!financeReceipt&&(!privateReceipt||presentation?.resultId===news.id)?currentEditorialStory(career,news):undefined
 if(!financeReceipt&&isSecondaryEdition(career)){
  if(arrival&&!alreadyReadHeadline('offline',career,'club-arrival:'+news.id)){
   return <section className="vc-result-sheet vc-arrival-result" aria-label="Anúncio oficial da transferência">
    <ClubArrivalScreen career={career} arrival={arrival}/>
    <div className="vc-result-actions"><button type="button" className="vc-world-continue" onClick={()=>{
     rememberHeadline('offline',career,'club-arrival:'+news.id)
     onContinue()
    }}>Continuar minha carreira <ArrowRight size={18} aria-hidden="true"/></button>
    {onOpenFamily&&familyRelocationShortcut(career,arrival)&&<FamilyRelocationLink onOpen={()=>{
     rememberHeadline('offline',career,'club-arrival:'+news.id)
     onOpenFamily()
    }}/>}
    </div>
   </section>
  }
  return <section className="vc-world-pending vc-result-newspaper" aria-label="Outra manchete da carreira">
   <WorldBreakingNews key={news.id} career={career} news={news} story={story} onOpenJournal={onOpenJournal}
    controls={<div className="vc-result-actions"><button type="button" className="vc-world-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={18} aria-hidden="true"/></button>
     {opportunity&&onOpenOpportunity&&<button type="button" className="vc-world-read" onClick={()=>onOpenOpportunity(opportunity.kind)}>{opportunity.label} <ArrowRight size={16} aria-hidden="true"/></button>}
    </div>}/>
  </section>
 }
 const measured=presentation?.resultId===news.id?presentation.impacts:news.press?.impacts??[]
 return <DecisionConsequence key={news.id} career={career} title={privateReceipt?news.headline:news.choice} choice={privateReceipt?news.choice:undefined}
  detail={news.summary} tone={news.tone} impacts={measured}
  arrival={arrival} arrivalKey={news.id}
  teamTitles={presentation?.resultId===news.id?presentation.teamTitles:undefined}
  story={story} onContinue={onContinue} onOpenJournal={onOpenJournal} onOpenFamily={onOpenFamily} opportunity={opportunity} onOpenOpportunity={onOpenOpportunity}/>
}
