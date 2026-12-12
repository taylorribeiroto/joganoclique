import FinanceReviewCard from './FinanceReviewCard'
import {seasonFinanceReview,SEASON_FINANCE_REVIEW} from './season-finance-review'
import CareerResumeCard from './CareerResumeCard'
import {resumeCareerKey,shouldShowCareerResume} from './career-resume'
import {formerTeammateMatch} from './former-teammate'
import {discussClubProject} from './club-project'
import {resolvePublicCase} from './public-reputation'
import {chooseFamilyRelocation} from './family-relocation'
import {FAMILY_RELOCATION_FOCUS,familyRelocationShortcut,receiptOpportunity,type CareerOpportunity} from './career-opportunities'
import {professionalSeasonLabel,professionalStatus} from './professional-status'
import SocialNetworkPanel from './SocialNetworkPanel'
import {publishSocialPost} from './social-network'
import CareerPillars from './CareerPillars'
import FameHub from './FameHub'
import FinanceManagement from './FinanceManagement'
import {takeWealthOrder} from './life-wealth'
import {takePersonalTeamAction} from './personal-team'
import RapidMoneyCard from './RapidMoneyCard'
import {careerCommercialCampaign,hideCareerCommercialWelcome} from './career-commercial'
import CommercialWindowCard from './CommercialWindowCard'
import SponsorshipPanel from './SponsorshipPanel'
import {applyProfessionalSponsorship,applyProfessionalSponsorshipCampaign,attachProfessionalCommercial} from './professional-career'
import { startingShirtNumber } from './field-career'
import CareerStoryLegacy from './CareerStoryLegacy'
import CareerTraitNotice from './CareerTraitNotice'
import SeasonGoalsCard,{ LatestSeasonGoalResult } from './SeasonGoalsCard'
import { selectSeasonGoal } from './season-goals'
import { professionalResultKey } from './decision-result'
import { alreadyReadHeadline, rememberHeadline } from './headline-receipt'
import CareerLifeLegacy from './CareerLifeLegacy'
import {takeCareerInvestment,takeLifeFinance} from './life-finance'
import {choosePostCareer} from './progression'
import LegacyCard from './LegacyCard'
import ProfessionalGalleryButton from './ProfessionalGalleryButton'
import CareerFinishActions from './CareerFinishActions'
import { CareerCondition } from './OverallProgress'
import { careerUiSeason } from './career-chronology'
import MarketBoard from './MarketBoard'
import type { ContractPriority, NegotiationRequest } from './contract-negotiation'
import { bootBrandLabel, setBootAutoRenew } from './boot-sponsorship'
import { useCareerTabVisible } from './use-career-tab-visible'
import PressLanguagePreference from './PressLanguagePreference'
import { DEFAULT_PRESS_LANGUAGE,type PressLanguage } from './press-language'
import AgentPicker from './AgentPicker'
import type { RenownedAgentId } from './renowned-agents'
import type { SelectableAgent } from './engine'
import NationalMomentHeading from './NationalMomentHeading'
import { isNationalMoment } from './national-moments'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
 ArrowDown,ArrowLeft,ArrowRight,BedDouble,CalendarDays,Check,ChevronDown,Cloud,Footprints,
 HeartPulse,Infinity as InfinityIcon,MapPin,Newspaper,ShieldCheck,TrafficCone,Trophy,UsersRound,
} from 'lucide-react'
import { activateStoryPack, createCareer, fameRating, careerRoleThresholds, playerOverall, POSITIONS, type Career, type SeasonSummary } from './engine'
import { COUNTRIES, clubById, starterClubs, starterLeagueForCountry } from './clubs'
import CareerPhoto from './CareerPhoto'
import BaseOffers from './BaseOffers'
import CareerMomentHero from './CareerMomentHero'
import FirstSeasonBand from './FirstSeasonBand'
import {isGuidedFirstSeason} from './career-first-season'
import { careerClub } from './brazil-divisions'
import { ArenaPlayerPortrait, ClubOverview, MarketValueIndicator } from './CareerConsole'
import { ArenaFinances, ArenaOptions, ArenaRail, ArenaSeason, type ArenaDestination } from './ArenaNavigation'
import ArenaRightRail from './ArenaRightRail'
import CareerDashboard from './CareerDashboard'
import { CareerTimeline } from './CareerHub'
import PlayerProfile from './PlayerProfile'
import { FinanceScreen, RelationshipsScreen, StatisticsScreen, TrainingScreen } from './CareerLifeScreens'
import { takeLifeTraining } from './life-career'
import './arena-navigation.css'
import './pro-broadcast-menu.css'
import './career-next-action.css'
import ProfessionalMatchBoard from './ProfessionalMatchBoard'
import GoalCelebration from './GoalCelebration'
import { DecisionConsequence } from './ConsequenceNews'
import { activeClubArrival } from './club-arrival'
import { currentEditorialStory } from './press-pacing'
import CareerMediaDesk,{PublicLifeLegacy} from './CelebrityPortal'
import QuickDecision from './QuickDecision'
import { NationalCampaignArchive } from './SeasonPositionSummary'
import ClubLeagueStatus from './ClubLeagueStatus'
import SponsorOffers from './SponsorOffers'
import SponsorshipDesk from './SponsorshipDesk'
import ContractDesk from './ContractDesk'
import {applyAndRememberProfessionalRoutine,applyProfessionalContractRaise,applyProfessionalVoluntaryRelease,clearProfessionalRoutinePreferences,professionalContractProgress} from './professional-career'
import { advanceAbsentProfessionalMatch, applyProfessionalChoice, createProfessionalCareer, professionalDecision, updateProfessionalCareerLife, PROFESSIONAL_SEASON_TARGET, validProfessionalSave, type ProfessionalSave } from './professional-career'
import { useProfessionalSave } from './use-professional-save'
import type { ProfessionalChoice } from './professional-career'
import './professional-career.css'

const humanError=(err:unknown)=>{
 const code=typeof err==='object'&&err!==null&&'code' in err?String(err.code):''
 switch(code){
  case 'auth/invalid-email':return 'Confira o endereço de e-mail.'
  case 'auth/invalid-credential':case 'auth/wrong-password':return 'Confira seu e-mail e sua senha.'
  case 'auth/email-already-in-use':return 'Se você já tem conta com esse e-mail, entre ou redefina a senha.'
  case 'auth/weak-password':return 'Use uma senha com pelo menos 8 caracteres.'
  case 'auth/too-many-requests':return 'Muitas tentativas. Aguarde um pouco e tente de novo.'
  case 'pro/conflict':return 'Outra aba ou aparelho salvou primeiro. Atualize pra ver a escolha que ficou registrada.'
  case 'pro/not-verified':return 'Confirme seu e-mail antes de salvar na sua conta.'
  case 'pro/invalid-state':return 'O save não passou na verificação. Não foi substituído.'
  case 'pro/too-large':return 'O histórico ficou grande demais. O save anterior foi preservado.'
  case 'pro/busy':return 'A conta ainda está salvando. Aguarde um instante.'
  default:return 'Não consegui concluir. Confira sua conexão e tente de novo.'
 }
}
const sceneIcon=[BedDouble,TrafficCone,UsersRound] as const
const travelArt=import.meta.env.BASE_URL+'vida-de-craque-media/profissional-viagem.webp'

function ProChoiceCopy({choice,index}:{choice:ProfessionalChoice;index:number}){
 const Icon=sceneIcon[index%sceneIcon.length]
 const fragments=choice.description.split(' · ')
 const quantified=fragments.length>0&&fragments.every(p=>/[+−-]\s*\d+$/.test(p.trim()))
 return <>
   <span className="vc-pro-choice-art" aria-hidden="true"><CareerPhoto scene={choice.photo}/><span className="vc-pro-choice-icon"><Icon size={26}/></span></span>
   <span className="vc-pro-choice-copy"><strong>{choice.label}</strong>
    {quantified?<span className="vc-pro-choice-effects" role="list">{fragments.map((part,i)=><span role="listitem" data-effect={/\+\s*\d+$/.test(part)?'up':'down'} key={i}><ChevronDown size={15} aria-hidden="true"/>{part}</span>)}</span>:<span>{choice.description}</span>}
   </span>
 </>
}


function SeasonParticipation({reports,performance=false}:{reports:readonly SeasonSummary[];performance?:boolean}){
 return <ol className="vc-pro-history" aria-label={performance?'Números por temporada':'Participação por temporada'}>
  {[...reports].reverse().map(report=><li key={report.season}>
   <span>Temporada {report.season} · {report.club}</span>
   <strong>Atuou em {report.matches} {report.matches===1?'partida':'partidas'}</strong>
   {(report.clubMatches!==undefined||report.gamesMissed!==undefined)&&<p>
    {report.clubMatches!==undefined&&<>No calendário: {report.clubMatches}</>}
    {report.clubMatches!==undefined&&report.gamesMissed!==undefined&&' · '}
    {report.gamesMissed!==undefined&&<>Perdeu por lesão: {report.gamesMissed}</>}
   </p>}
   {performance&&<>
    <p>{report.goals} {report.goals===1?'gol':'gols'} · {report.assists} {report.assists===1?'assistência':'assistências'}</p>
    {report.minutes!==undefined&&<p>{report.minutes.toLocaleString('pt-BR')} minutos em campo</p>}
   </>}
  </li>)}
 </ol>
}

export default function ProfessionalCareer({draft,onBack,onBackToCover,onChooseMode,onAccountHistory,onGallery}:{draft?:Career;onBack:()=>void;onBackToCover:()=>void;onChooseMode?:()=>void;onAccountHistory?:()=>void;onGallery?:(id?:string)=>void}){
 const visible=useCareerTabVisible()
 const cloud=useProfessionalSave<ProfessionalSave>(validProfessionalSave)
 const [login,setLogin]=useState<'login'|'register'|'reset'>('login')
 const [negotiationPriority,setNegotiationPriority]=useState<ContractPriority|undefined>(draft?.negotiationPriority)
 const [setupAgent,setSetupAgent]=useState<SelectableAgent>(draft?.agent==='renomado'?'renomado':draft?.agent==='familia'?'familia':'independente')
 const [setupAgentId,setSetupAgentId]=useState<RenownedAgentId|undefined>(draft?.renownedAgentId)
 const [tab,setTab]=useState<ArenaDestination>('inicio')
 const [sponsorInitialTab,setSponsorInitialTab]=useState<'overview'|'offers'>('overview')
 const [operation,setOperation]=useState(false)
 const block=useRef(false)
 const [feedback,setFeedback]=useState<{error:boolean;text:string}|null>(null)
 const [dismissed,setDismissed]=useState<string>()
 const resultAnchor=useRef<HTMLDivElement>(null)
 const panelAnchor=useRef<HTMLDivElement>(null)
 const mobileMenu=useRef<HTMLDetailsElement>(null)
 const [selected,setSelected]=useState<string>()
 const [rememberRoutine,setRememberRoutine]=useState(false)
 const [routineReview,setRoutineReview]=useState<string>()
 const [confirmErase,setConfirmErase]=useState(false)
 const [optionsOpen,setOptionsOpen]=useState(false)
 const optionsOpener=useRef<HTMLElement|null>(null)
 const [name,setName]=useState(draft?.name??'')
 const [nationality,setNationality]=useState(draft?.nationality??'Brasil')
 const [position,setPosition]=useState(draft?.position??'Centroavante')
 const [clubId,setClubId]=useState(draft?.clubId??'')
 const [startAge,setStartAge]=useState<16|17>(draft?.startAge??16)
 const [pressLanguage,setPressLanguage]=useState<PressLanguage>(draft?.pressLanguage??DEFAULT_PRESS_LANGUAGE)
 const initialClub=clubById(draft?.clubId??'')
 const [clubCountry,setClubCountry]=useState(initialClub?.country??nationality)
 const [clubLeague,setClubLeague]=useState(initialClub?.league??starterLeagueForCountry(nationality)??'')
 const [clubDraw,setClubDraw]=useState(0)
 const [seed,setSeed]=useState(()=>Math.floor(Math.random()*0xffffffff))
 // Opening from the mode selector creates a new draft; opening from the
 // career menu without one remains a resume action.
 const [newJourney,setNewJourney]=useState(!!draft)
 const [setupDraft,setSetupDraft]=useState(draft)
 const setupHeading=useRef<HTMLHeadingElement>(null)

 const record=cloud.record
 const state=record?.state
 const previousCareer=state?.career
 const career=newJourney?undefined:previousCareer
 const decision=career&&state?professionalDecision(state):null
 const financeReview=career&&decision?.id.endsWith(':'+SEASON_FINANCE_REVIEW)?seasonFinanceReview(career):undefined
 const routineDefault=decision?.choices.find(choice=>choice.id===decision.routinePreference?.savedChoice)
 const oldTeammate=career&&decision?.match?formerTeammateMatch(career,decision.match):undefined
 const simulateMatch=decision?.automaticMatch===true
 const busy=operation||cloud.status==='saving'
 const sessionUser=cloud.user?.uid
 const consideredResume=useRef<string|undefined>(undefined)
 const [resumeCard,setResumeCard]=useState<string>()
 const activeResumeKey=career&&sessionUser?sessionUser+':'+resumeCareerKey(career):undefined
 useEffect(()=>{
  if(!career||!state||!record||!activeResumeKey||cloud.status!=='ready'||consideredResume.current===activeResumeKey)return
  consideredResume.current=activeResumeKey
  setResumeCard(shouldShowCareerResume(career,record.savedAtMs,state.decisionCount)?activeResumeKey:undefined)
 },[activeResumeKey,career,cloud.status,record,state])
 const triedAutoMatch=useRef<string|undefined>(undefined)

 useEffect(()=>{setSelected(undefined);setFeedback(null);setTab('inicio');setConfirmErase(false);setOptionsOpen(false)},[sessionUser])
 useEffect(()=>{setSelected(undefined);setRememberRoutine(false);setRoutineReview(undefined)},[decision?.id,record?.revision])
 useEffect(()=>{
  if(!newJourney||cloud.status!=='ready')return
  const frame=requestAnimationFrame(()=>{
   setupHeading.current?.focus({preventScroll:true})
   setupHeading.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[newJourney,cloud.status])
 const selectClubCountry=(country:string)=>{
  setClubCountry(country);setClubLeague(starterLeagueForCountry(country)??'');setClubId('');setClubDraw(0)
 }
 const clubs=useMemo(()=>{
  const defaults=starterClubs(clubCountry,clubLeague,clubDraw,seed)
  return clubDraw===0&&initialClub?.country===clubCountry&&initialClub.league===clubLeague&&!defaults.some(x=>x.id===initialClub.id)?
   [initialClub,...defaults].slice(0,4):defaults
 },[clubCountry,clubLeague,clubDraw,seed,initialClub])
 const startingClub=clubs.find(c=>c.id===clubId)??clubs[0]
 const run=async(action:()=>Promise<unknown>,message?:string)=>{
  if(block.current)return false
  block.current=true;setOperation(true);setFeedback(null)
  try{await action();if(message)setFeedback({error:false,text:message});return true}
  catch(error){setFeedback({error:true,text:humanError(error)});return false}
  finally{block.current=false;setOperation(false)}
 }
 const authSubmit=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  const data=new FormData(event.currentTarget)
  const email=String(data.get('email')??'').trim()
  const password=String(data.get('password')??'')
  if(login==='register')void run(()=>cloud.register(email,password),'Confira o link de confirmação no seu e-mail.')
  else if(login==='reset')void run(async()=>{
   try{await cloud.resetPassword(email)}
   catch(err){if(typeof err!=='object'||err===null||!('code' in err)||err.code!=='auth/user-not-found')throw err}
  },'Se houver uma conta com esse e-mail, o link vai chegar na sua caixa de entrada.')
  else void run(()=>cloud.logIn(email,password))
 }
 const prepareNewJourney=()=>{
  setName('');setNationality('Brasil');setPosition('Centroavante');setStartAge(16)
  selectClubCountry('Brasil');setSetupAgent('independente');setSetupAgentId(undefined)
  setNegotiationPriority(undefined);setPressLanguage(DEFAULT_PRESS_LANGUAGE);setSeed(Math.floor(Math.random()*0xffffffff))
  setFeedback(null);setDismissed(undefined);setTab('inicio');setSetupDraft(undefined);setNewJourney(true)
 }
 const create=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  if(!name.trim()||!startingClub||cloud.status!=='ready'||(setupAgent==='renomado'&&!setupAgentId))return
  if(previousCareer&&!previousCareer.completed&&!window.confirm('Iniciar uma nova carreira no Profissional vai substituir o progresso atual da sua conta. Quer continuar?'))return
  const useDraft=setupDraft&&name.trim()===setupDraft.name&&position===setupDraft.position&&nationality===setupDraft.nationality&&startingClub.id===setupDraft.clubId&&startAge===(setupDraft.startAge??16)&&setupAgent===setupDraft.agent&&(setupAgent!=='renomado'||setupAgentId===setupDraft.renownedAgentId)
  const source=useDraft?setupDraft:activateStoryPack(createCareer(name.trim(),position,'lenda',seed,setupDraft?.shirtName??name.trim(),setupDraft?.dominantFoot??'Direita',startingShirtNumber(setupDraft?.shirtNumber),startingClub.id,nationality,startAge,setupAgent,setupDraft?.lifestyle,setupAgentId))
  // The rendered record's revision still protects an explicit replacement.
  // Do not delete the existing save before the new one is committed.
  void run(()=>cloud.commit(createProfessionalCareer({...source,firstSeasonGuide:1,pressLanguage,negotiationPriority},true,true),record?'progress':'setup'),'Carreira criada. Seu progresso fica separado do modo sem conta.')
   .then(ok=>{if(ok){setNewJourney(false);setDismissed(undefined);setTab('inicio')}})
 }
 const pick=(id:string,request?:NegotiationRequest)=>{
  if(!decision||!state||busy||cloud.status!=='ready')return Promise.resolve(false)
  return run(()=>cloud.commit(attachProfessionalCommercial(applyProfessionalChoice(state,id,true,request)),'progress'))
 }
 const confirmProfessionalRoutine=(id:string)=>{
  if(!state||!rememberRoutine||!decision?.routinePreference?.eligible.includes(id)){void pick(id);return}
  if(busy||cloud.status!=='ready')return
  void run(()=>cloud.commit(attachProfessionalCommercial(applyAndRememberProfessionalRoutine(state,id)),'progress'))
 }
 const chooseAuth=(m:typeof login)=>{setLogin(m);setFeedback(null)}
 const onCareer=tab==='inicio'||tab==='carreira'
 const closeOptions=()=>{
  setOptionsOpen(false);setConfirmErase(false)
  requestAnimationFrame(()=>{
   const opener=optionsOpener.current,menu=mobileMenu.current
   // Closed details can still report a layout rect for its hidden buttons.
   if(menu&&!menu.open&&opener&&menu.contains(opener)){menu.querySelector('summary')?.focus({preventScroll:true});return}
   if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true})
   else if(menu?.getClientRects().length)menu.querySelector('summary')?.focus({preventScroll:true})
  })
 }
 const onTab=(value:ArenaDestination,nextDecision=false,focusId?:string)=>{
  if(value==='opcoes'){
   optionsOpener.current=document.activeElement instanceof HTMLElement?document.activeElement:null
   setConfirmErase(false);setOptionsOpen(true)
   if(mobileMenu.current)mobileMenu.current.open=false
   return
  }
  if(value!=='patrocinios')setSponsorInitialTab('overview')
  setTab(value);if(!nextDecision||!onCareer)setSelected(undefined);setConfirmErase(false)
  if(mobileMenu.current)mobileMenu.current.open=false
  requestAnimationFrame(()=>{
   const target=panelAnchor.current?.querySelector<HTMLElement>(focusId?'#'+focusId:nextDecision?'#vc-pro-next-decision':'#vc-pro-active-life-screen')??panelAnchor.current
   target?.focus({preventScroll:true})
   if(window.matchMedia('(max-width: 1179px)').matches)target?.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 const displayOutcome=state?.lastOutcome
 const clubArrival=career&&activeClubArrival(career,displayOutcome?.clubArrival)
 const resultReceipt=career&&displayOutcome?professionalResultKey(career,displayOutcome.atDecision,[displayOutcome.title,displayOutcome.summary,displayOutcome.match?.season,displayOutcome.match?.round,displayOutcome.match?.status].join('|')):undefined
 const resultKey=resultReceipt?sessionUser+':'+resultReceipt:undefined
 const dismissResult=()=>{
  if(career&&resultReceipt)rememberHeadline('professional',career,resultReceipt)
  setDismissed(resultKey)
 }
 const showingResult=!!career&&!career.completed&&!!displayOutcome&&!simulateMatch&&!state?.pendingCelebration&&!career?.pendingPostMatchPress&&dismissed!==resultKey&&(!resultReceipt||!alreadyReadHeadline('professional',career,resultReceipt))
 const openFamilyPlan=()=>onTab('relacionamentos',false,FAMILY_RELOCATION_FOCUS)
 const concreteOffer=showingResult&&career?receiptOpportunity(career,!!decision?.id.includes(':mercado-'),!!state?.pendingMatch||busy||cloud.status!=='ready'):undefined
 const openReceiptOpportunity=(kind:CareerOpportunity['kind'])=>{
  if(kind==='sponsors'){onTab('patrocinios');setSponsorInitialTab('offers');return}
  dismissResult();onTab('carreira',true)
 }
 const editorialCareer=career&&state?.pendingCelebration?{...career,pendingGoalMoment:state.pendingCelebration}:career
 const resultStory=useMemo(()=>showingResult&&career&&!state?.pendingMatch?currentEditorialStory(career):undefined,[showingResult,career,state?.pendingMatch])
 const automaticRevision=simulateMatch&&sessionUser&&record?sessionUser+':'+record.revision+':'+decision?.id:undefined
 useEffect(()=>{
  if(!visible||document.visibilityState!=='visible'||!automaticRevision||!state||!onCareer||confirmErase||optionsOpen||busy||block.current||cloud.status!=='ready'||
    triedAutoMatch.current===automaticRevision)return
  triedAutoMatch.current=automaticRevision
  void run(async()=>{
   const next=advanceAbsentProfessionalMatch(state)
   if(next===state)return
   // The cloud hook binds this commit to the displayed revision. On a stale
   // or failed write, reload the record rather than applying this round again.
   await cloud.commit(attachProfessionalCommercial(next),'progress')
  })
 },[visible,automaticRevision,state,onCareer,confirmErase,optionsOpen,busy,cloud.status,cloud.commit])

 useEffect(()=>{
  if(!showingResult||!onCareer)return
  const frame=requestAnimationFrame(()=>{
   const node=resultAnchor.current
   if(!node)return
   node.focus({preventScroll:true})
   if(window.matchMedia('(max-width: 700px)').matches)node.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[resultKey,showingResult,onCareer])
 const decisionTitle=decision?.title
 const focusMoment=decision?.id.endsWith(':estadio')?'rookie':decision?.id.endsWith(':primeiro-contrato')?'contract':decision?.id.endsWith(':memoria-da-estreia')?'debut':undefined
 const categoryName=decision?({treino:'Treino',elenco:'Elenco',saude:'Saúde','vida-pessoal':'Vida pessoal',imprensa:'Imprensa',clube:'Clube',mercado:'Mercado',carreira:'Carreira'} as Record<string,string>)[decision.category]??decision.category:null

 const season=career?Math.max(1,decision?.match?.season??careerUiSeason(career)):1
 const campaign=career&&state&&!state.pendingMatch&&!state.pendingCelebration?careerCommercialCampaign(career,state.seasonProgress):undefined
 const progress=state?Math.min(state.seasonProgress,PROFESSIONAL_SEASON_TARGET):0
 const blockOfSeason=Math.min(10,1+Math.floor(progress*10/PROFESSIONAL_SEASON_TARGET))
 const progressPct=Math.round(progress/PROFESSIONAL_SEASON_TARGET*100)
 const seasonLabel=professionalSeasonLabel(season,blockOfSeason,!!career?.completed)
 const actualTitles=career?.seasonReports?.flatMap(r=>(r.competitions??[]).filter(c=>c.champion).map(c=>({season:r.season,title:c.name,club:r.club})))??[]
 const match=decision?.match
 const stage=career?.completed?'Carreira encerrada':match?(match.status==='live'?'Partida em andamento':match.status==='week'?'Semana de clássico':'Pré-jogo'):
  career?.pendingMarket?'Janela de transferências':categoryName??'Etapa da temporada'
 const availableFixture=match&&match.status!=='full'?match:undefined
 const reports=career?.seasonHistory??[]
 const recordedMatches=career?.pressMatches??[]
 const trustTarget=career?careerRoleThresholds(career).starter:undefined
 const travelHeading=!!decisionTitle&&/delegaç|viaj|ônibus|hotel|aeroporto|madrugada/i.test(decisionTitle)
 const decisionHeroArt=decision?.choices[0]?.photo??'training-drill'
 return <div className="vc-console-scene vc-pro-arena"><main className={'vida-craque-shell vc-console vc-pro'+(career?' vc-pro-has-career vc-pro-broadcast vc-arena-broadcast-menu':'')} aria-label="Modo Profissional">
  <header className={career?'vc-pro-mast vc-pro-broadcast-mast':'vc-pro-mast'}>
   {career&&state?<>
    <button type="button" className="vc-pro-lockup" onClick={onBack} disabled={busy} aria-label="Voltar ao Vida de Craque">
     <strong className="vc-pro-vc-mark" aria-hidden="true">VC</strong><span><b>VIDA DE CRAQUE</b><small>MODO PROFISSIONAL</small></span>
    </button>
    <CareerPillars active={tab} go={onTab}/>
    <div className="vc-pro-broadcast-mast-actions"><ArenaSeason career={career} season={season} go={onTab}/></div>
   </>:<>
    <button type="button" className="vc-pro-secondary" onClick={onBack} disabled={busy}><ArrowLeft size={16} aria-hidden="true"/> Vida de Craque</button>
    <div className="vc-pro-id"><Trophy aria-hidden="true"/><div><span>VIDA DE CRAQUE</span><h1>Profissional</h1></div></div>
    {cloud.user?.emailVerified&&<button type="button" className="vc-pro-secondary" onClick={()=>void run(cloud.signOut)} disabled={busy}>Sair da conta</button>}
   </>}
  </header>
  {!career&&<div className="vc-pro-intro">
   <div><span className="vc-pro-tag">CARREIRA DE LONGA DURAÇÃO</span><h2>Sua carreira, no seu ritmo.</h2>
    <p>Treine, tome decisões e acompanhe o seu atleta da base à aposentadoria. Jogue quantas decisões quiser, sem esperar pelo dia seguinte. Seu progresso fica salvo na conta e separado dos modos sem cadastro.</p></div>
   <div className="vc-pro-intro-icon" aria-hidden="true"><CalendarDays size={50}/></div>
  </div>}
  {(cloud.status==='off'||!cloud.enabled)&&<div className="vc-pro-panel" role="status"><h2>Modo Profissional em preparação</h2><p>A carreira com conta ainda não está disponível neste ambiente. Você pode jogar os outros modos normalmente.</p></div>}
  {cloud.enabled&&cloud.status==='loading'&&<div className="vc-pro-panel" role="status">Buscando sua conta…</div>}
  {cloud.enabled&&cloud.status==='signed-out'&&<section className="vc-pro-panel vc-pro-auth" aria-labelledby="vc-pro-auth-title">
   <h2 id="vc-pro-auth-title">{login==='register'?'Crie sua conta':login==='reset'?'Redefina sua senha':'Entre para jogar'}</h2>
   <p>O e-mail serve para confirmar sua conta e recuperar o acesso. Ele não aparece nas notícias nem no perfil do atleta. <a href={import.meta.env.BASE_URL+'privacidade/'}>Política de Privacidade</a>.</p>
   <form onSubmit={authSubmit} key={login} className="vc-pro-fields">
    <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    {login!=='reset'&&<label>Senha<input name="password" type="password" autoComplete={login==='register'?'new-password':'current-password'} required minLength={login==='register'?8:undefined} maxLength={128}/></label>}
    <button type="submit" className="vc-pro-primary" disabled={busy}>{login==='register'?'Criar conta':login==='reset'?'Enviar link de recuperação':'Entrar no Profissional'}<ArrowRight size={17}/></button>
   </form>
   <div className="vc-pro-rows">{login==='login'?<><button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('register')}>Criar uma conta</button><button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('reset')}>Esqueci minha senha</button></>:<button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('login')}>Voltar para entrar</button>}</div>
  </section>}
  {cloud.enabled&&cloud.status==='verify-email'&&<section className="vc-pro-panel">
   <h2>Confirme seu e-mail</h2><p>Abra o link de confirmação que você recebeu. Depois volte para liberar a carreira com a sua conta.</p>
   <div className="vc-pro-rows">
    <button type="button" className="vc-pro-primary" disabled={busy} onClick={()=>void run(async()=>{if(!await cloud.refreshVerification())setFeedback({error:true,text:'O e-mail ainda não está confirmado.'})})}>Já confirmei</button>
    <button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>void run(cloud.resendVerification,'Link de confirmação reenviado.')}>Reenviar link</button>
    <button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>void run(cloud.signOut)}>Trocar de conta</button>
   </div>
  </section>}
  {cloud.enabled&&cloud.status==='error'&&<section className="vc-pro-panel">
   <h2>Não deu para sincronizar</h2><p>{cloud.error?humanError({code:cloud.error}):'Seu progresso não foi substituído. Tente buscar a versão salva.'}</p>
   <div className="vc-pro-rows"><button type="button" className="vc-pro-primary" disabled={busy} onClick={()=>{triedAutoMatch.current=undefined;void run(cloud.refresh)}}>Atualizar progresso</button></div>
  </section>}
  {cloud.enabled&&(cloud.status==='ready'||cloud.status==='saving')&&!career&&<section className="vc-pro-panel vc-pro-setup">
   <h2 ref={setupHeading} tabIndex={-1}>Crie seu atleta</h2><p>Escolha a posição e o clube de base. Seu save dos outros modos não muda.</p>
   {newJourney&&previousCareer&&<div className="vc-pro-rows">
    {previousCareer.completed&&onAccountHistory&&<button type="button" className="vc-pro-secondary" onClick={onAccountHistory} disabled={busy}>Guardar carreira anterior no meu histórico</button>}
    <button type="button" className="vc-pro-secondary" onClick={()=>setNewJourney(false)} disabled={busy}>{previousCareer.completed?'Voltar ao legado anterior':'Continuar a carreira atual'}</button>
   </div>}
   <form onSubmit={create} className="vc-pro-fields">
    <label>Nome do atleta<input value={name} onChange={e=>setName(e.target.value)} maxLength={32} required autoComplete="off"/></label>
    <label>Nacionalidade<select value={nationality} onChange={e=>{setNationality(e.target.value);selectClubCountry(e.target.value)}}>{COUNTRIES.map(country=><option key={country}>{country}</option>)}</select></label>
    <label>Posição<select value={position} onChange={e=>setPosition(e.target.value)}>{POSITIONS.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
    <div className="vc-pro-base-offers">
     <BaseOffers name={name.trim()||'Seu craque'} position={position} shirtNumber={startingShirtNumber(setupDraft?.shirtNumber)} nationality={nationality}
      startAge={startAge} overall={playerOverall(createCareer(name.trim()||'Seu craque',position,'lenda',seed,'',setupDraft?.dominantFoot??'Direita',10,startingClub?.id,nationality,startAge))}
      country={clubCountry} league={clubLeague} clubOptions={clubs} starterClubId={startingClub?.id??''}
      selectCountry={selectClubCountry} selectLeague={league=>{setClubLeague(league);setClubId('');setClubDraw(0)}}
      rotateClubs={()=>{setClubId('');setClubDraw(n=>n+1)}} selectStarterClub={setClubId} setStartAge={setStartAge}/>
    </div>
    <section className="vc-pro-agent-picker" aria-label="Quem vai representar o atleta"><h3>Quem vai representar seu atleta?</h3>
     <AgentPicker agent={setupAgent} onAgent={setSetupAgent} profile={setupAgentId} onProfile={setSetupAgentId} priority={negotiationPriority} onPriority={setNegotiationPriority}/>
    </section>
    <PressLanguagePreference value={pressLanguage} onChange={setPressLanguage}/>
    <button type="submit" className="vc-pro-primary" disabled={busy||!startingClub||!name.trim()||setupAgent==='renomado'&&!setupAgentId}>Começar carreira online <ArrowRight size={17}/></button>
   </form>
  </section>}
  {career&&state&&<div className="vc-pro-desk">
   <div className="vc-pro-rail-desktop"><ArenaRail active={tab} go={onTab} showFame/></div>
   <button type="button" className="vc-next-decision-link vc-pro-next-link" onClick={()=>onTab('carreira',true)}>
    <span><strong>{career.completed?'Ver legado':showingResult?'Ver consequência':'Próxima decisão'}</strong><small>{career.completed?'Carreira encerrada':showingResult?displayOutcome?.title??'Resultado da escolha':decisionTitle??stage}</small></span>
    <ArrowDown size={18} aria-hidden="true"/>
   </button>
   <details ref={mobileMenu} className="vc-pro-rail-mobile">
    <summary>Mais seções da carreira <ChevronDown size={17} aria-hidden="true"/></summary>
    <ArenaRail active={tab} go={onTab} showFame/>
   </details>
   <div ref={panelAnchor} tabIndex={-1} className="vc-pro-main">
    <header className="vc-pro-feature">
     <div><span>VIDA DE CRAQUE</span><h1>Modo Profissional</h1></div>
     <small>{seasonLabel}</small>
    </header>
    {tab==='inicio'&&!career.completed&&!!resumeCard&&resumeCard===activeResumeKey&&<CareerResumeCard career={career}
     match={decision?.match} decision={decision?.title} showRival={decision?.id.includes(':rival-')}
     onDismiss={()=>setResumeCard(undefined)} onContinue={()=>{setResumeCard(undefined);onTab('carreira',true)}}/>}
    <CareerTraitNotice career={career}/>
    {feedback&&<p className="vc-pro-feedback" role={feedback.error?'alert':'status'}>{feedback.text}</p>}
    {onCareer&&!career.completed&&<CommercialWindowCard career={career} campaign={campaign}
     paused={!!(state.pendingMatch||state.pendingCelebration||career.pendingPostMatchPress)}
     onOpen={section=>{onTab('patrocinios');setSponsorInitialTab(section)}}
     onDismiss={()=>{
      if(busy)return
      const next=updateProfessionalCareerLife(state,hideCareerCommercialWelcome)
      if(next!==state)void run(()=>cloud.commit(next,'progress'))
     }}/>}
    {onCareer&&<div id="vc-pro-next-decision" tabIndex={-1} className="vc-pro-panel vc-pro-decision">
    {!showingResult&&<SeasonGoalsCard career={career}
     earlyWindow={state.seasonProgress<Math.floor(PROFESSIONAL_SEASON_TARGET/4)&&!state.pendingMatch&&!state.pendingCelebration}
     disabled={busy||cloud.status!=='ready'} onChoose={choice=>{
      if(busy||cloud.status!=='ready')return
      const next=updateProfessionalCareerLife(state,c=>selectSeasonGoal(c,choice,state.seasonProgress<Math.floor(PROFESSIONAL_SEASON_TARGET/4)))
      if(next!==state)void run(()=>cloud.commit(next,'progress'))
     }}/>}
     <FirstSeasonBand career={career} match={!!decision?.match} result={showingResult&&(displayOutcome?.match?.status==='full'||career.decisionPresentation?.seasonClosed===true)}/>
     <div className="vc-pro-meter" aria-label="Progresso da carreira" aria-live="polite"><span><CalendarDays size={20} aria-hidden="true"/> {state.decisionCount} decisões na carreira</span><b><InfinityIcon size={22} aria-hidden="true"/> Sem limite diário</b></div>
     {!showingResult&&!state.pendingMatch&&!state.pendingCelebration&&familyRelocationShortcut(career)&&
      <button type="button" className="vc-life-action vc-family-plan-shortcut" onClick={openFamilyPlan}>Planejar a mudança da família</button>}
     {!career.completed&&!showingResult&&!state.pendingCelebration&&!career.pendingPostMatchPress&&displayOutcome&&<div className="vc-pro-last-choice" aria-label="Última escolha">
      <Check size={20} aria-hidden="true"/><span><strong>ÚLTIMA ESCOLHA</strong><small>{displayOutcome.title}</small></span>
      <span className="vc-pro-last-status">Decisão tomada <ArrowRight size={16} aria-hidden="true"/></span>
     </div>}
     {showingResult&&displayOutcome?<div ref={resultAnchor} tabIndex={-1} className="vc-pro-result-anchor">
       {state.seasonProgress===0&&career.decisionPresentation?.seasonClosed&&<LatestSeasonGoalResult career={career}/>}
       {displayOutcome.match?.status==='live'?<ProfessionalMatchBoard key={resultKey} match={displayOutcome.match} title={displayOutcome.title}
         detail={displayOutcome.summary} onContinue={dismissResult}/>:
       <DecisionConsequence key={resultKey} career={career} title={displayOutcome.title} detail={displayOutcome.summary}
        choice={displayOutcome.choice} tone={displayOutcome.tone} impacts={state.pendingMatch?[]:career.decisionPresentation?.impacts??[]}
        teamTitles={state.pendingMatch?undefined:career.decisionPresentation?.teamTitles} trophyScope="professional"
        arrival={clubArrival} arrivalKey={String(displayOutcome.atDecision)}
        onOpenFamily={busy||cloud.status!=='ready'?undefined:openFamilyPlan} opportunity={concreteOffer} onOpenOpportunity={openReceiptOpportunity}
        feature={displayOutcome.match?<ProfessionalMatchBoard match={displayOutcome.match} title={displayOutcome.title} detail={displayOutcome.summary}/>:undefined}
        story={resultStory} onContinue={dismissResult} onOpenJournal={()=>onTab('midia')}/>}
     </div>:null}
     {!showingResult&&(!decision?<><h2>Seu legado ficou registrado</h2><p>Confira as temporadas e as notícias que marcaram sua carreira.</p>{career.completed&&<CareerFinishActions onNew={prepareNewJourney} onHome={onBackToCover} disabled={busy}/>}
     {career.completed&&onGallery&&<ProfessionalGalleryButton career={career} onOpen={onGallery} disabled={busy}/>}
     {onAccountHistory&&<button className="vc-pro-primary" type="button" disabled={busy} onClick={onAccountHistory}>Guardar carreira no meu histórico</button>}{career.completed&&<><LegacyCard career={career}/><CareerStoryLegacy career={career}/><PublicLifeLegacy career={career}/><CareerLifeLegacy career={career} busy={busy||cloud.status!=='ready'}
       onChoose={id=>void run(()=>cloud.commit(updateProfessionalCareerLife(state,c=>choosePostCareer(c,id)),'progress'))}/></>}</>:
      decision.celebration?<GoalCelebration key={decision.id} moment={decision.celebration} title={decision.title}
       context={decision.context} choices={decision.choices} selected={selected} onSelect={setSelected}
       disabled={busy||cloud.status!=='ready'} onConfirm={id=>void pick(id)}/>:
      simulateMatch?<p role="status">{decision.context} Rodada sendo simulada automaticamente.</p>:
      decision.match?<ProfessionalMatchBoard key={decision.id} match={decision.match} title={decision.title}
       detail={decision.context+(oldTeammate?' '+oldTeammate.text:'')} choices={decision.choices} selected={selected} onSelect={setSelected}
       disabled={busy||cloud.status!=='ready'} onConfirm={()=>{if(selected)void pick(selected)}}/>:
      career.pendingMarket&&decision.id.includes(':mercado-')?<MarketBoard career={career} disabled={busy||cloud.status!=='ready'}
       onAccept={(id,request)=>void pick(decision.id+':'+id,request)} onAthlete={()=>onTab('desempenho')} onJournal={()=>onTab('midia')}
       onRetire={()=>void pick(decision.id+':aposentar')}/>:
      financeReview?<FinanceReviewCard key={decision.id} career={career} event={financeReview} disabled={busy||cloud.status!=='ready'}
       onSelect={index=>{const selected=decision.choices[index];if(selected)void pick(selected.id)}}
       extras={decision.choices.slice(financeReview.choices.length).map(option=>({label:option.label,onSelect:()=>void pick(option.id)}))}/>:
      decision.event?.quick?<QuickDecision key={decision.id} disabled={busy||cloud.status!=='ready'} event={decision.event}
       onSelect={index=>pick(decision.choices[index].id)}/>:
      decision.event?<section aria-labelledby="vc-pro-decision-title"><span className="vc-pro-tag">{categoryName}</span>
       <h2 id="vc-pro-decision-title">{decisionTitle}</h2><p>{decision.context}</p>
       <fieldset className="vc-pro-sponsor" disabled={busy||cloud.status!=='ready'}>
        <SponsorOffers key={decision.id} event={decision.event} onSelect={index=>void pick(decision.choices[index].id)}/>
       </fieldset></section>:
      <section className={'vc-pro-decision-standard'+(focusMoment?' vc-moment-focus':'')} aria-labelledby="vc-pro-decision-title">
       {isNationalMoment(decision.id)?<NationalMomentHeading career={career} id={decision.id} title={decision.title} story={decision.context} headingId="vc-pro-decision-title"/>:focusMoment?<CareerMomentHero kind={focusMoment} compactOpening={focusMoment==='rookie'&&isGuidedFirstSeason(career)} headingId="vc-pro-decision-title" title={focusMoment==='rookie'?'Conquiste sua vaga':decision.title} description={decision.context} club={focusMoment==='debut'?career.debutMemory?.club:career.club} season={focusMoment==='debut'?career.debutMemory?.season:season}/>:<div className="vc-pro-decision-heading">
        <span className="vc-pro-heading-art" aria-hidden="true">{travelHeading?<img className="vc-pro-heading-photo" src={travelArt} alt=""/>:<CareerPhoto scene={decisionHeroArt}/>}</span>
        <span className="vc-pro-tag">{decision.category==='saude'&&<HeartPulse size={16} aria-hidden="true"/>}{categoryName}</span>
        <h2 id="vc-pro-decision-title">{decisionTitle}</h2>
        <p className="vc-pro-decision-meta"><MapPin size={16} aria-hidden="true"/> Temporada {season} · Bloco {blockOfSeason}/10 · {career.club}</p>
        <p>{decision.context.replace(/^Temporada \d+ · bloco \d+\/10 · [^.]+\.\s*/i,'')}</p>
       </div>}
       {routineDefault&&routineReview!==decision.id?<div className="vc-pro-routine-default" aria-label="Orientação guardada">
        <p><strong>Orientação guardada:</strong> {routineDefault.label}. A situação e os efeitos são os mesmos.</p>
        <p>{routineDefault.description}</p>
        <div className="vc-pro-rows"><button type="button" className="vc-pro-primary" disabled={busy||cloud.status!=='ready'}
         onClick={()=>void pick(routineDefault.id)}>Seguir orientação guardada</button>
         <button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>{setRoutineReview(decision.id);setSelected(routineDefault.id)}}>
          Escolher outra opção</button></div>
       </div>:<>
       <div className="vc-pro-choices" aria-label="Escolhas da carreira">{decision.choices.map((c,i)=><button key={c.id} type="button"
        aria-pressed={selected===c.id} disabled={busy||cloud.status!=='ready'} onClick={()=>{setSelected(c.id);setRememberRoutine(false)}}>
        <ProChoiceCopy choice={c} index={i}/>
       </button>)}</div>
       {selected&&decision.routinePreference?.eligible.includes(selected)&&<label className="vc-pro-routine-opt-in">
        <input type="checkbox" checked={rememberRoutine} disabled={busy} onChange={e=>setRememberRoutine(e.target.checked)}/>
        Guardar esta orientação para quando a situação for igual
       </label>}
       <div className="vc-pro-confirm" data-selected={selected!==undefined||undefined}><button type="button" className="vc-pro-primary" disabled={!selected||busy||cloud.status!=='ready'} onClick={()=>{if(selected)confirmProfessionalRoutine(selected)}}>
        <Check size={21} aria-hidden="true"/> Confirmar decisão <ArrowRight size={20} aria-hidden="true"/>
       </button></div></>}
       {state.decisionCount===0&&<p className="vc-pro-press-note"><Newspaper size={16} aria-hidden="true"/> As manchetes aparecem aqui depois de acontecimentos importantes.</p>}
      </section>)}
    </div>}
    {tab==='fama'&&<FameHub career={career} headingId="vc-pro-active-life-screen" onBack={()=>onTab('carreira')} onMedia={()=>onTab('midia')}>
     <SocialNetworkPanel career={career} busy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration)} professional
      onManageCase={strategy=>{
       const updated=updateProfessionalCareerLife(state,c=>resolvePublicCase(c,strategy))
       return updated===state?false:run(()=>cloud.commit(attachProfessionalCommercial(updated),'progress'))
      }} onPost={kind=>{
       const updated=updateProfessionalCareerLife(state,c=>publishSocialPost(c,kind,{depth:'profissional'}))
       return updated===state?false:run(()=>cloud.commit(attachProfessionalCommercial(updated),'progress'))
      }}/>
    </FameHub>}
    {tab==='midia'&&<CareerMediaDesk career={editorialCareer??career}/>}
    {tab==='calendario'&&<div className="vc-pro-broadcast-stack">
     <section className="vc-pro-panel" aria-label="Calendário da carreira">
      <h2>Calendário</h2><p>{seasonLabel}{!career.completed?' · '+stage:''}</p>
      {availableFixture?<ProfessionalMatchBoard match={availableFixture} title={availableFixture.status==='live'?'Partida em andamento':'Próxima partida em destaque'}
       detail="Acompanhe os lances da partida. Para decidir em campo, volte à central da carreira." onContinue={()=>onTab('carreira')}/>:
       <p>Não há uma partida em destaque pendente agora. As próximas rodadas aparecem conforme a carreira avança.</p>}
      <h3>Placares em destaque</h3>
      <p>Até 12 partidas em destaque com placar registrado. As outras partidas entram no calendário simulado da temporada, sem placar individual aqui.</p>
      {recordedMatches.length?<ol className="vc-pro-history" aria-label="Placares das partidas em destaque">{recordedMatches.slice(-12).reverse().map((m,i)=><li key={m.season+'-'+m.round+'-'+i}>
       <span>Temporada {m.season} · Rodada {m.round}</span><strong>{m.club} {m.scoreUs} × {m.scoreThem} {m.opponent}</strong>
       {career.position==='Goleiro'&&<p>{m.participated===false?'Goleiro não entrou em campo.':
        m.goalkeeping?.appeared?(m.scoreThem===0?'Atuou · o time não sofreu gol.':'Participação do goleiro confirmada.'):'Participação individual não detalhada.'}
        {m.goalkeeping?.saves!==undefined?' · '+m.goalkeeping.saves+(m.goalkeeping.saves===1?' defesa registrada':' defesas registradas'):''}</p>}
       {(career.position!=='Goleiro'||m.playerGoals>0||m.playerAssists>0)&&<p>{m.playerGoals} {m.playerGoals===1?'gol':'gols'} · {m.playerAssists} {m.playerAssists===1?'assistência':'assistências'} do atleta</p>}</li>)}</ol>:
       career.matchHistory?.length?<ol className="vc-pro-history" aria-label="Placares das partidas em destaque">{career.matchHistory.slice(-12).reverse().map((m,i)=><li key={m.season+'-'+i}>
        <span>Temporada {m.season}</span><strong>Contra {m.opponent}: {m.scoreUs} × {m.scoreThem}</strong></li>)}</ol>:
       <p>Seu primeiro placar aparecerá depois da partida simulada.</p>}
      {reports.length>0&&<><h3>Participação por temporada</h3><SeasonParticipation reports={reports}/></>}
     </section>
     <ClubLeagueStatus career={career} confirmed={decision?.match&&{...decision.match,finished:decision.match.status==='full'}}/>
     <ClubOverview career={career}/>
     <CareerDashboard career={career}/>
    </div>}
    {tab==='desempenho'&&<PlayerProfile career={career}/>}
    {tab==='treino'&&<TrainingScreen career={career} season={season} headingId="vc-pro-active-life-screen" onBack={()=>onTab('inicio')}
     onPendingChoice={decision?.category==='treino'?()=>onTab('carreira'):undefined} trainingBusy={busy||cloud.status!=='ready'}
     trainingBlocked={state.pendingMatch||state.pendingCelebration?'Conclua a partida antes de marcar outro treino.':undefined}
     onTraining={action=>{
      if(busy||cloud.status!=='ready')return false
      const next=updateProfessionalCareerLife(state,c=>takeLifeTraining(c,action))
      return next===state?false:run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))
     }}/>}
    {tab==='financas'&&<FinanceScreen career={career} season={season} headingId="vc-pro-active-life-screen" onBack={()=>onTab('inicio')}
     financeBusy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration||career.pendingPostMatchPress||career.pendingMarket)}
     onFinance={index=>{const next=updateProfessionalCareerLife(state,c=>takeLifeFinance(c,index));if(next!==state)void run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))}}
     onInvest={order=>{const next=updateProfessionalCareerLife(state,c=>takeCareerInvestment(c,order));if(next!==state)void run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))}}
     management={<FinanceManagement career={career} elapsed={Math.floor(state.seasonProgress*12/PROFESSIONAL_SEASON_TARGET)}
      busy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration||career.pendingPostMatchPress||career.pendingMarket)}
      onWealth={order=>{
       const next=updateProfessionalCareerLife(state,c=>takeWealthOrder(c,order))
       if(next!==state)void run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))
      }}
      onTeam={action=>{
       const next=updateProfessionalCareerLife(state,c=>takePersonalTeamAction(c,action,Math.floor(state.seasonProgress*12/PROFESSIONAL_SEASON_TARGET)))
       return next===state?false:run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))
      }}/>}
     onSponsors={()=>onTab('patrocinios')}
     onPendingChoice={career.pendingMarket||decision?.event?.id==='vida-financas-planejamento'?()=>onTab('carreira'):undefined}
     details={<SponsorshipDesk career={career} event={decision?.event??null}/>}/>}
    {tab==='patrocinios'&&<div id="vc-pro-active-life-screen" tabIndex={-1}>
     <SponsorshipPanel career={career} initialTab={sponsorInitialTab} onBack={()=>onTab('inicio')} campaign={campaign}
      onCampaign={async index=>{
       if(!campaign)return false
       const next=applyProfessionalSponsorshipCampaign(state,campaign.id,index)
       return next===state?false:run(()=>cloud.commit(next,'progress'))
      }}
      busy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration||career.pendingPostMatchPress)}
      onAction={async action=>{
       const next=applyProfessionalSponsorship(state,action)
       return next===state?false:run(()=>cloud.commit(next,'progress'))
      }}/>
    </div>}
    {tab==='contratos'&&<div className="vc-pro-broadcast-stack">
     <h2 className="vc-pro-subsection-title">Contratos</h2>
     <button type="button" className="vc-pro-secondary" onClick={()=>onTab('patrocinios')}>Abrir Patrocínios pessoais</button>
     <ArenaFinances career={career}/>
     <ContractDesk career={career} progress={professionalContractProgress(state)} busy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration)}
      onProjectReview={async()=>{
       const next=updateProfessionalCareerLife(state,discussClubProject)
       if(next!==state)await run(()=>cloud.commit(next,'progress'))
      }}
      onRelease={async()=>{
       const next=applyProfessionalVoluntaryRelease(state)
       if(next===state)return false
       const saved=await run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))
       if(saved)onTab('carreira')
       return saved
      }}
      onChoose={async index=>{
       const next=applyProfessionalContractRaise(state,index)
       if(next===state)return false
       const saved=await run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))
       if(saved)onTab('carreira')
       return saved
      }}/>
     <SponsorshipDesk career={career} event={decision?.event??null}
      bootBusy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration||career.pendingPostMatchPress)}
      onBootAutoRenew={enabled=>{
       const next=updateProfessionalCareerLife(state,c=>setBootAutoRenew(c,enabled))
       if(next!==state)void run(()=>cloud.commit(next,'progress'))
      }}/>
     {(career.pendingMarket||decision?.event?.id==='patrocinio'||decision?.event?.id==='patrocinio-chuteira')&&
      <button type="button" className="vc-pro-secondary" onClick={()=>onTab('carreira')}>Ver propostas pendentes <ArrowRight size={17} aria-hidden="true"/></button>}
    </div>}
    {(tab==='vida'||tab==='relacionamentos')&&<RelationshipsScreen career={career} season={season} headingId="vc-pro-active-life-screen"
     name={tab==='vida'?'Vida pessoal':'Relacionamentos'} onBack={()=>onTab('inicio')}
     onPendingChoice={decision?.category==='vida-pessoal'?()=>onTab('carreira'):undefined}
     relocationBusy={busy||cloud.status!=='ready'||!!(state.pendingMatch||state.pendingCelebration)}
     onRelocate={choice=>{const next=updateProfessionalCareerLife(state,c=>chooseFamilyRelocation(c,choice));if(next!==state)void run(()=>cloud.commit(attachProfessionalCommercial(next),'progress'))}}/>}
    {tab==='estatisticas'&&<StatisticsScreen career={career} season={season} headingId="vc-pro-active-life-screen" onBack={()=>onTab('inicio')}/>}
    {tab==='historico'&&<div className="vc-pro-broadcast-stack"><CareerTimeline career={career}/><NationalCampaignArchive career={career}/>
     <section className="vc-pro-panel"><h2>Histórico da carreira</h2>
      {career.history.length?<ol className="vc-pro-history">{career.history.slice(-35).reverse().map((x,i)=><li key={i}><span>{x.age} anos</span>
       <strong>{x.title}</strong><p>{x.outcome}</p></li>)}</ol>:<p>Seu diário começa na primeira decisão.</p>}
     </section>
    </div>}
    {tab==='conquistas'&&<section className="vc-pro-panel vc-pro-achievements">
     <h2>Conquistas</h2><p>{career.trophies} {career.trophies===1?'título coletivo':'títulos coletivos'} · {career.awards?.length??0} prêmios registrados</p>
     {actualTitles.length>0&&<><h3>Títulos do clube</h3><ol className="vc-pro-history">{[...actualTitles].reverse().map((x,i)=><li key={x.season+'-'+i}><span>Temporada {x.season} · {x.club}</span><strong>{x.title}</strong></li>)}</ol></>}
     {!!career.awards?.length&&<><h3>Prêmios individuais</h3><ol className="vc-pro-history">{[...career.awards].reverse().map((x,i)=><li key={x.season+'-'+i}><span>Temporada {x.season}</span><strong>{x.title}</strong></li>)}</ol></>}
     {!actualTitles.length&&!career.awards?.length&&<p>As conquistas aparecem aqui ao longo da sua carreira.</p>}
    </section>}
    {optionsOpen&&<ArenaOptions onClose={closeOptions} onExit={onBack} onChooseMode={onChooseMode}
     online actionsDisabled={busy} onAccountHistory={onAccountHistory}>
     {onGallery&&<button type="button" className="vc-broadcast-option" onClick={()=>onGallery()} disabled={busy}>Galeria dos Craques</button>}
     <button type="button" className="vc-broadcast-option" onClick={()=>void run(cloud.refresh)} disabled={busy}>Atualizar progresso</button>
     {cloud.user?.emailVerified&&<button type="button" className="vc-broadcast-option" onClick={()=>void run(cloud.signOut)} disabled={busy}>Sair da conta</button>}
     {cloud.status==='ready'&&<details className="vc-pro-data">
   <summary>Gerenciar este save</summary>
   {!confirmErase&&!!state.routinePreferences?.length&&<button type="button" className="vc-pro-secondary" disabled={busy}
    onClick={()=>void run(()=>cloud.commit(clearProfessionalRoutinePreferences(state),'progress'),'As orientações foram limpas. Nenhuma escolha ou progresso mudou.')}>
    Limpar orientações guardadas</button>}
   {!confirmErase?<button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>setConfirmErase(true)}>Apagar carreira Profissional</button>:
    <form onSubmit={e=>{e.preventDefault();const value=String(new FormData(e.currentTarget).get('confirm-password')??'');void run(async()=>{await cloud.deleteProfessional(value);closeOptions()},'Carreira Profissional apagada. Sua conta e seus outros saves continuam ativos.')}}>
     <p>Isso apaga a trajetória do Profissional da sua conta. Não apaga sua conta nem a carreira sem cadastro.</p>
     <label>Confirme com a senha da conta<input name="confirm-password" type="password" autoComplete="current-password" required maxLength={128}/></label>
     <div className="vc-pro-rows"><button type="submit" className="vc-pro-secondary" disabled={busy}>Apagar minha carreira</button><button type="button" className="vc-pro-secondary" onClick={()=>setConfirmErase(false)} disabled={busy}>Cancelar</button></div>
    </form>}
  </details>}
    </ArenaOptions>}
   </div>
   <aside className="vc-pro-status" aria-label="Resumo da carreira">
    <ArenaPlayerPortrait career={career} onClub={()=>onTab('calendario')}/>
    <CareerCondition career={career}/>
    {!career.completed&&<RapidMoneyCard career={career} onFinance={()=>onTab('financas')}/>}
    <dl className="vc-pro-stats">
     <div className="vc-pro-stat-ovr"><dt>Overall</dt><dd>{playerOverall(career)}</dd></div>
     <div className="vc-pro-stat-fame"><dt>Fama</dt><dd>{fameRating(career)}/10</dd></div>
     <MarketValueIndicator className="vc-pro-stat-market" value={career.marketValue} country={careerClub(career)?.country}/>
    </dl>
    {career.coachTrust!==undefined&&<div className="vc-pro-broadcast-trust">
     <div><span>Confiança do técnico</span><strong>{career.coachTrust}/100</strong></div>
     <progress max={100} value={career.coachTrust} aria-label="Confiança do técnico no elenco"/>
     <small>Meta do clube para titularidade: {trustTarget}/100</small>
    </div>}
    {(career.sponsor||career.bootContract)&&<dl className="vc-pro-partners" aria-label="Acordos comerciais">
     {career.bootContract&&<div className="vc-pro-gear"><Footprints size={27} aria-hidden="true"/><dt>{career.bootContract.untilYear>career.year?'Chuteiras':'Última marca de chuteiras'}</dt>
      <dd>{bootBrandLabel(career.bootContract.brand)}{career.bootContract.untilYear>career.year&&<small>até a T{career.bootContract.untilYear}</small>}</dd></div>}
     {career.sponsor&&<div><dt>Patrocínio geral</dt><dd>{career.sponsor}</dd></div>}
    </dl>}
    <div className="vc-pro-progress-meta">
     <p className="vc-pro-saved" role="status"><Cloud size={16} aria-hidden="true"/><span>{professionalStatus(career.completed,cloud.status,operation,!!feedback?.error)}</span></p>
     {!career.completed&&<>
      <p className="vc-pro-saved"><span>Progresso da temporada</span><strong>{progressPct}%</strong></p>
      <progress max={PROFESSIONAL_SEASON_TARGET} value={progress} aria-label="Progresso da temporada"/>
     </>}
    </div>
   </aside>
   <ArenaRightRail career={editorialCareer??career} onJournal={()=>onTab('midia')} onClub={()=>onTab('calendario')}
    stage={availableFixture?stage+' · '+availableFixture.club+' × '+availableFixture.opponent:stage}/>
  </div>}
  {!career&&feedback&&<p className="vc-pro-feedback" role={feedback.error?'alert':'status'}>{feedback.text}</p>}
  <footer className="vc-pro-foot"><ShieldCheck size={15} aria-hidden="true"/> Simulação independente • Seu jogo sem conta continua separado.</footer>
 </main></div>
}
