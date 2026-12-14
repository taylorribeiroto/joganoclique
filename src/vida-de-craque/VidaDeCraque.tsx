import {galleryCareerId} from './career-gallery'
import CareerDuelResult from './CareerDuelResult'
import {careerDuelHref,generateCareerDuelSeed,readCareerDuel} from './career-duel'
import {startCareerDuel} from './career-duel-game'
import CareerResumeCard from './CareerResumeCard'
import {resumeCareerKey,shouldShowCareerResume} from './career-resume'
import {formerTeammateMatch} from './former-teammate'
import {discussClubProject} from './club-project'
import {resolvePublicCase} from './public-reputation'
import {chooseFamilyRelocation} from './family-relocation'
import {FAMILY_RELOCATION_FOCUS,familyRelocationShortcut,receiptOpportunity,type CareerOpportunity} from './career-opportunities'
import SocialNetworkPanel from './SocialNetworkPanel'
import {publishSocialPost} from './social-network'
import CareerPillars from './CareerPillars'
import FameHub from './FameHub'
import {offPitchMediaEvent} from './off-pitch-media'
import FinanceManagement from './FinanceManagement'
import {takeWealthOrder} from './life-wealth'
import {takePersonalTeamAction} from './personal-team'
import {activateSeasonFinance,seasonFinanceReview,resolveSeasonFinanceReview,SEASON_FINANCE_REVIEW} from './season-finance-review'
import FinanceReviewCard from './FinanceReviewCard'
import CommercialWindowCard from './CommercialWindowCard'
import {commercialWindowCard,type CommercialSection} from './commercial-window-card'
import RapidMoneyCard from './RapidMoneyCard'
import { enableRapidFinance,rapidFinanceEvent } from './rapid-finance-flow'
import SponsorshipPanel from './SponsorshipPanel'
import { canUseCommercialDesk,careerCommercialCampaign,enableCareerCommercial,hideCareerCommercialWelcome,takeCareerCommercialAction,takeCareerCommercialCampaign } from './career-commercial'
import { DEFAULT_STARTING_SHIRT } from './field-career'
import {rapidShowcaseParty} from './rapid-season'
import CareerStoryLegacy from './CareerStoryLegacy'
import CareerTraitNotice from './CareerTraitNotice'
import SeasonGoalsCard from './SeasonGoalsCard'
import { selectSeasonGoal } from './season-goals'
import { pendingCelebrityPartyEvent } from './celebrity-world'
import { finishDecisionResult } from './decision-result'
import {activateCelebrityWorld} from './celebrity-world'
import CareerFinishActions from './CareerFinishActions'
import { localCareerSaveKeys,readDuelSaveRevision,readLocalCareerSaves,sameDuelSaveRevision,withDuelSaveLock,writeDuelSaveIfCurrent,writeLocalCareerSave,type DuelSaveRevision } from './local-career-save'
import CareerLifeLegacy from './CareerLifeLegacy'
import {takeCareerInvestment,takeLifeFinance} from './life-finance'
import {activateCareerLife} from './life-career'
import { CareerCondition } from './OverallProgress'
import { NationalCampaignArchive } from './SeasonPositionSummary'
import ClubLeagueStatus from './ClubLeagueStatus'
import { activateCareerEvolution,weeksForGames } from './career-evolution'
import { activateCareerChronology,careerUiSeason,seasonSquadTrack } from './career-chronology'
import type { ContractPriority } from './contract-negotiation'
import { accountsEnabled } from '../use-player-account'
import { useCareerTabVisible } from './use-career-tab-visible'
import { benchConversationEvent } from './bench-conversation'
import { rapidOptionalPersonal,rapidSeasonPersonal } from './rapid-season'
import { enableRapidPacing,inlineRapidPersonalResult,rapidPersonalReceipt,rapidRoutineExamReceipt } from './rapid-pacing'
import RapidOptionalAgenda from './RapidOptionalAgenda'
import { RAPID_IMAGE_OPPORTUNITY,rapidSeasonImageOpportunity,takeRapidSeasonImageOpportunity } from './rapid-season-opportunity'
import RapidMatchMoment from './RapidMatchMoment'
import { DEFAULT_PRESS_LANGUAGE,type PressLanguage } from './press-language'
import type { RenownedAgentId } from './renowned-agents'
import ArenaRightRail from './ArenaRightRail'
import { ArenaFooterGuide, ArenaOptions, ArenaRail, ArenaSeason, type ArenaDestination } from './ArenaNavigation'
import { DEFAULT_ATHLETE_APPEARANCE, type AthleteAppearance } from './athlete-appearance'
import NationalMomentHeading from './NationalMomentHeading'
import { isNationalMoment, nationalMomentEvent } from './national-moments'
import { debutMemoryEvent } from './debut-memory'
import { resolveDebutMemory,resolveNationalMoment } from './engine'
import { VETERAN_DEVELOPMENT_AGE, VETERAN_DEVELOPMENT_NOTE } from './veteran-development'
import { FinanceScreen, RelationshipsScreen, StatisticsScreen, TrainingScreen } from './CareerLifeScreens'
import { takeLifeTraining } from './life-career'
import { DEFAULT_LIFESTYLE, chooseLifestyle, type Lifestyle } from './lifestyle'
import EarlyForeignOfferCard from './EarlyForeignOfferCard'
import NaturalizationChoice from './NaturalizationChoice'
import { naturalizationOffer } from './national-teams'
import { withoutContractAmounts } from './career-copy'
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type SetStateAction } from 'react'
import { ArrowDown, BookOpen, GalleryHorizontalEnd, Handshake, Heart, HeartPulse, RotateCcw, Sparkles, Zap } from 'lucide-react'
import RivalOffer from './RivalOffer'
import { CareerFeature, CareerMasthead, CareerTabs, ClubOverview, ConsoleSidebar, type CareerTab } from './CareerConsole'
import { applyCareerSideDecision, advanceAbsentRapidMatch, compactRapidRoutineExam, rapidOptionalOffices, earlyForeignOfferFor, resolveEarlyForeignOffer, resolveRapidSeasonPersonal, rapidSeasonOffice, resolveRapidSeasonOffice, resolveBenchConversation, rapidSeasonMatch, resolveRapidSeasonMatch, resolveNaturalization, rivalWindowFor, resolveRivalWindow, activeRecovery, injuryLabel, playerOverall, activateCareerVariety, activateStoryPack, activateDilemmas, createCareer, restoreRapidFormat, currentEvent, decide, finishAutomaticMatch, continueVeteran, veteranEvent, veteranStage, decideVeteran, retireCareer, canRetireCareer, MIN_RETIREMENT_AGE, MAX_RETIREMENT_AGE, resolveMarket, resolveRoleDecision, totalSteps, type Career, type Foot, type SelectableAgent, type Event, type Stat } from './engine'
import { CareerIdentity } from './StadiumScene'
import CareerSetup, {type SetupMode} from './CareerSetup'
import { professionalSaveEnabled } from './use-professional-save'
import GameCover, {gameSharePath} from './GameCover'
import GoalCelebration from './GoalCelebration'
import { celebrationOptions, dismissOfflineGoalCelebration, goalMomentStory, goalMomentTitle, queueOfflineGoalMoment, resolveOfflineGoalMoment } from './goal-moments'
import { postMatchPressEvent, queuePostMatchPress } from './post-match-press'
import {readCareerChallenge} from './challenge'
import CareerDashboard from './CareerDashboard'
import { CareerTimeline } from './CareerHub'
import MarketBoard from './MarketBoard'
import { pressBrandForCountry } from './press-brands'
import DecisionCards from './DecisionCards'
import CareerPhoto from './CareerPhoto'
import CareerMomentHero from './CareerMomentHero'
import { choicePhoto } from './career-visuals'
import RookieRolePicker from './RookieRolePicker'
import FirstSeasonBand from './FirstSeasonBand'
import {isGuidedFirstSeason} from './career-first-season'
import QuickDecision from './QuickDecision'
import { stampPressTransition } from './press-facts'
import ConsequenceNews from './ConsequenceNews'
import CurrentPlayerCard from './CurrentPlayerCard'
import { resolvePostMatchPress, stampDecisionPresentation } from './press-pacing'
import LegacyCard from './LegacyCard'
import SponsorshipDesk from './SponsorshipDesk'
import { setBootAutoRenew } from './boot-sponsorship'
import ContractDesk from './ContractDesk'
import {resolveContractRaise,resolveVoluntaryRelease} from './engine'
import CareerMediaDesk,{PublicLifeLegacy} from './CelebrityPortal'
import PlayerProfile from './PlayerProfile'
import { careerStage } from './progression'
import { POST_CAREERS, choosePostCareer } from './progression'
import { MatchHistory } from './MatchPanel'
import { clubByName, leaguesForCountry, starterClubs, starterLeagueForCountry } from './clubs'
import './premium.css'
import './gameface.css'
import './career-console.css'
import './career-desktop.css'
import './career-broadcast.css'
import './career-title-screen.css'
import './professional-career.css'
import './career-arena-unified.css'
import './arena-navigation.css'
import './career-next-action.css'
const retiredExpressLink=()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('modo')==='express'
const CareerGallery=lazy(()=>import('./CareerGallery'))
const CareerHistoryPanel=lazy(()=>import('./CareerHistoryPanel'))
const ProfessionalCareer=lazy(()=>import('./ProfessionalCareer'))
function professionalRequested(){return typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('modo')==='profissional'}
const statNames: Record<Stat,string> = {talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Reputação',familia:'Família',disciplina:'Disciplina'}
const colors: Record<Stat,string>={talento:'#22e6a0',fisico:'#38bdf8',mental:'#c084fc',reputacao:'#fbbf24',familia:'#fb7185',disciplina:'#a3e635'}
function readSave(duelSeed?:number){
 try {
  const duelRevision=duelSeed===undefined?undefined:readDuelSaveRevision(window.localStorage,duelSeed)
  const saved=readLocalCareerSaves(window.localStorage,duelSeed,duelRevision)
  const hydrate=(career:Career)=>activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(career))))
  return {active:saved.active?activateSeasonFinance(enableRapidFinance(enableCareerCommercial(hydrate(finishAutomaticMatch(activateDilemmas(restoreRapidFormat(saved.active))))))):null,
   legacy:saved.legacy?hydrate(saved.legacy):null,savedAtMs:saved.savedAtMs,duelRevision}
 } catch {return {active:null,legacy:null,savedAtMs:undefined,duelRevision:undefined}}
}
function StatCard({title,value,color}:{title:string;value:number;color:string}){return <div className="vc-stat rounded-xl bg-white/[.035] border border-white/10 p-3"><div className="flex items-center justify-between text-xs font-bold text-slate-200"><span>{title}</span><span>{value}</span></div><div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{width:value+'%',backgroundColor:color}}/></div></div>}
const newClubDraw=(country:string,league:string)=>({
 country,league,page:0,seed:Math.floor(Math.random()*4294967295),clubId:'',
})
function ArenaDecision({event,label,onSelect,career}:{event:Event;label:string;onSelect:(i:number)=>void;career:Career}){
 const moment=event.id==='primeiro-contrato'?'contract':event.id==='memoria-da-estreia'?'debut':undefined
 if(moment)return <div className="vc-moment-focus"><CareerMomentHero kind={moment} title={event.title} description={event.story} club={moment==='debut'?career.debutMemory?.club:career.club} season={moment==='debut'?career.debutMemory?.season:career.year+1}/><DecisionCards event={event} onSelect={onSelect}/></div>
 if(isNationalMoment(event.id))return <><NationalMomentHeading career={career} id={event.id} title={event.title} story={event.story}/><DecisionCards event={event} onSelect={onSelect}/></>
 const photo=event.choices[0]?choicePhoto(event,event.choices[0],0):'training-drill'
 return <>
  <div className="vc-pro-decision-heading vc-arena-decision-heading">
   <span className="vc-pro-heading-art" aria-hidden="true"><CareerPhoto scene={photo}/></span>
   <span className="vc-pro-tag"><Zap size={14} aria-hidden="true"/> {label}</span>
   <h2 className="vc-story-heading">{event.title}</h2>
   <p className="vc-story-narrative">{event.story}</p>
  </div>
  <DecisionCards event={event} onSelect={onSelect}/>
 </>
}
export default function VidaDeCraque({goHome,playFromEntry=false}:{goHome:()=>void;playFromEntry?:boolean}){
 const visible=useCareerTabVisible()
 const [duelSeed]=useState(()=>typeof window==='undefined'?undefined:readCareerDuel(window.location.search))
 const inDuel=duelSeed!==undefined
 const [gallery,setGallery]=useState<{initialId?:string}|null>(null)
 const onGallery=(initialId?:string)=>setGallery({initialId})
 const careerPath=import.meta.env.BASE_URL+'vida-de-craque/'
 const openDuel=()=>window.location.assign(careerDuelHref(generateCareerDuelSeed(),careerPath))
 const [initialSave]=useState(()=>readSave(duelSeed))
 const [career,commitCareer]=useState<Career|null>(initialSave.active)
 const [dismissedResume,setDismissedResume]=useState(false)
 const lastSavedCareer=useRef(initialSave.active)
 const [recentLegacy,setRecentLegacy]=useState<Career|null>(initialSave.legacy)
 const duelRevision=useRef<DuelSaveRevision|undefined>(initialSave.duelRevision)
 const duelSaved=useRef({career:initialSave.active,legacy:initialSave.legacy})
 const duelGeneration=useRef(0)
 const [duelSaveIssue,setDuelSaveIssue]=useState<'conflict'|'unavailable'|null>(null)
 const [proOpen,setProOpen]=useState(()=>!inDuel&&professionalRequested())
 const [accountHistory,setAccountHistory]=useState(()=>!inDuel&&typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('aba')==='historico')
 const onAccountHistory=()=>{
  const url=new URL(window.location.href)
  url.searchParams.set('aba','historico')
  window.history.replaceState(window.history.state,'',url)
  setAccountHistory(true)
 }
 const closeAccountHistory=()=>{
  const url=new URL(window.location.href)
  url.searchParams.delete('aba')
  window.history.replaceState(window.history.state,'',url)
  setAccountHistory(false)
 }
 const [choosingMode,setChoosingMode]=useState(false)
 const [oldInvite]=useState(retiredExpressLink)
 useEffect(()=>{
  if(!oldInvite)return
  const url=new URL(window.location.href)
  for(const key of ['modo','desafio','grupo','s'])url.searchParams.delete(key)
  window.history.replaceState(window.history.state,'',url)
 },[oldInvite])
 const chooseMode=()=>{
  if(inDuel){window.location.assign(careerPath);return}
  const url=new URL(window.location.href)
  url.searchParams.delete('modo')
  window.history.replaceState(window.history.state,'',url)
  setProOpen(false);setArenaOptions(false);setChoosingMode(true);setShowCover(false)
  enteredFromCover.current=true
  clearSetup()
 }
 const [proDraft,setProDraft]=useState<Career>()
 const openProfessional=(draft?:Career)=>{
  if(inDuel)return
  setProDraft(draft);setProOpen(true)
  const url=new URL(window.location.href);url.searchParams.set('modo','profissional')
  window.history.replaceState(window.history.state,'',url)
 }
 const backToOffline=()=>{
  const url=new URL(window.location.href);url.searchParams.delete('modo')
  window.history.replaceState(window.history.state,'',url)
  setProOpen(false)
  setProDraft(undefined)
 }
 const setCareer=(update:SetStateAction<Career|null>)=>commitCareer(previous=>{
  const result=typeof update==='function'?update(previous):update
  if(!previous||!result||result===previous)return result
  const next=queuePostMatchPress(previous,queueOfflineGoalMoment(previous,
   activateCareerVariety(activateStoryPack(stampDecisionPresentation(previous,stampPressTransition(previous,result))))))
  return inlineRapidPersonalResult(previous,next)
 })
 const [challenge]=useState(()=>typeof window==='undefined'||oldInvite||inDuel?undefined:readCareerChallenge(window.location.search))
 const [showCover,setShowCover]=useState(()=>(!playFromEntry||inDuel)&&(oldInvite||!career||challenge!==undefined))
 const returnToCover=()=>{
  if(career?.completed){setRecentLegacy(career);commitCareer(null)}
  if(proOpen)backToOffline()
  setArenaOptions(false);setChoosingMode(false);setShowCover(true);setTab('central');setArenaNav('inicio')
  requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}))
 }
 const openLegacy=()=>{
  if(!recentLegacy||career)return
  commitCareer(recentLegacy);setChoosingMode(false);setShowCover(false);setTab('central');setArenaNav('inicio')
 }
 const setupAnchor=useRef<HTMLDivElement>(null)
 const enteredFromCover=useRef(playFromEntry)
 const openGame=()=>{
  enteredFromCover.current=true
  if(duelSeed!==undefined&&!career){
   if(recentLegacy){openLegacy();return}
   commitCareer(startCareerDuel(duelSeed));setTab('central');setArenaNav('inicio');setHistoryOpen(false)
  }
  if(career?.completed&&!inDuel){chooseMode();return}
  setChoosingMode(false)
  setShowCover(false)
 }
 const [name,setName]=useState('')
 const [position,setPosition]=useState('Centroavante')
 const [clubDraw,setClubDraw]=useState(()=>newClubDraw('Brasil',starterLeagueForCountry('Brasil')??''))
 const [startAge,setStartAge]=useState<16|17>(16)
 const [nationality,setNationality]=useState('Brasil')
 const [shirtName,setShirtName]=useState('')
 const [shirtNumber,setShirtNumber]=useState(DEFAULT_STARTING_SHIRT)
 const [foot,setFoot]=useState<Foot>('Direita')
 const [mode,setMode]=useState<SetupMode>(()=>career?.mode??'rapido')
 const [pressLanguage,setPressLanguage]=useState<PressLanguage>(DEFAULT_PRESS_LANGUAGE)
 const [negotiationPriority,setNegotiationPriority]=useState<ContractPriority>()
 const [agent,setAgent]=useState<SelectableAgent>('familia')
 const [renownedAgentId,setRenownedAgentId]=useState<RenownedAgentId>()
 const [appearance,setAppearance]=useState<AthleteAppearance>(DEFAULT_ATHLETE_APPEARANCE)
 const [lifestyle,setLifestyle]=useState<Lifestyle>(DEFAULT_LIFESTYLE)
 const [historyOpen,setHistoryOpen]=useState(false)
 const [tab,setTab]=useState<CareerTab>('central')
 const [arenaNav,setArenaNav]=useState<ArenaDestination>('inicio')
 const [sponsorInitialTab,setSponsorInitialTab]=useState<'overview'|'offers'>('overview')
 const [arenaOptions,setArenaOptions]=useState(false)
 const optionsOpener=useRef<HTMLElement|null>(null)
 const arenaJump=useRef<string|null>(null)
 const mobileSections=useRef<HTMLDetailsElement>(null)
 const [arenaJumpRevision,setArenaJumpRevision]=useState(0)
 const [openedTabs,setOpenedTabs]=useState<ReadonlySet<CareerTab>>(()=>new Set(['central']))
 const selectTab=(next:CareerTab)=>{
  setSponsorInitialTab('overview')
  setTab(next)
  setArenaNav(next==='central'?'inicio':next==='atleta'?'desempenho':next==='clube'?'calendario':'midia')
  setOpenedTabs(previous=>previous.has(next)?previous:new Set([...previous,next]))
 }

 const tabList=useRef<HTMLDivElement>(null)
 const openPanel=(next:CareerTab)=>{
  selectTab(next)
  const tabs=tabList.current
  if(tabs?.getClientRects().length){
   tabs.querySelector<HTMLButtonElement>('#vc-nav-'+next)?.focus({preventScroll:true})
   tabs.scrollIntoView({block:'nearest',behavior:'instant'})
  }else{
   arenaJump.current='vc-screen-'+next
   setArenaJumpRevision(v=>v+1)
  }
 }

 const goArena=(destination:ArenaDestination, nextDecision=false,focusId?:string)=>{
  const menu=mobileSections.current
  const active=document.activeElement as HTMLElement|null
  if(menu?.open)menu.open=false
  if(destination==='opcoes'){optionsOpener.current=active&&menu?.contains(active)?menu.querySelector('summary'):active;setArenaOptions(true);return}
  const routes:Record<Exclude<ArenaDestination,'opcoes'>,[CareerTab,string]>={
   inicio:['central','vc-screen-central'],carreira:['central','vc-screen-central'],calendario:['clube','vc-arena-calendar'],
   desempenho:['atleta','vc-arena-performance'],financas:['atleta','vc-arena-finance'],
   relacionamentos:['atleta','vc-arena-life'],historico:['clube','vc-arena-history'],
   treino:['atleta','vc-arena-training'],contratos:['atleta','vc-arena-contracts'],patrocinios:['atleta','vc-arena-sponsors'],vida:['atleta','vc-arena-life'],
   fama:['atleta','vc-arena-fame'],midia:['jornal','vc-screen-jornal'],estatisticas:['atleta','vc-arena-statistics'],conquistas:['clube','vc-arena-achievements'],
  }
  const [next,anchor]=routes[destination]
  selectTab(next);setArenaNav(destination)
  arenaJump.current=focusId??(nextDecision&&next==='central'?'vc-next-decision':anchor);setArenaJumpRevision(v=>v+1)
 }
 useEffect(()=>{
  if(!arenaJump.current||!arenaJumpRevision)return
  const frame=requestAnimationFrame(()=>{
   const node=document.getElementById(arenaJump.current??'')
   if(node){node.focus({preventScroll:true});node.scrollIntoView({block:node.id==='vc-next-decision'?'start':'nearest',behavior:'instant'})}
   arenaJump.current=null
  })
  return ()=>cancelAnimationFrame(frame)
 },[arenaJumpRevision])
 const closeArenaOptions=()=>{
  setArenaOptions(false)
  requestAnimationFrame(()=>optionsOpener.current?.isConnected&&optionsOpener.current.focus())
 }

 useEffect(()=>{
   const title='Vida de Craque — Simulador de Carreira de Futebol Grátis | Joga no Clique'
   const description='Viva a carreira de um jogador de futebol: decisões, contratos, títulos e legado. Jogue grátis sem cadastro.'
   document.title=title
   for(const [selector,attribute,value] of [
     ['meta[name="description"]','content',description],
     ['meta[name="robots"]','content','index,follow'],
     ['meta[property="og:title"]','content',title],
     ['meta[property="og:description"]','content',description],
     ['meta[property="og:image"]','content',new URL(gameSharePath,import.meta.env.VITE_SITE_URL||'https://joganoclique.top/').href],
     ['meta[name="twitter:image"]','content',new URL(gameSharePath,import.meta.env.VITE_SITE_URL||'https://joganoclique.top/').href],
   ]){
     let el=document.head.querySelector(selector)
     if(!el){el=document.createElement('meta');document.head.appendChild(el)}
     el.setAttribute(attribute,value)
   }
   let canonical=document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement|null
   if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}
   canonical.href=new URL('vida-de-craque/',import.meta.env.VITE_SITE_URL || 'https://joganoclique.top/').href
 },[])
 useEffect(()=>{
  if(career?.completed)setRecentLegacy(career)
 },[career])
 useEffect(()=>{
  if(proOpen||duelSeed!==undefined)return
  try {writeLocalCareerSave(window.localStorage,career,recentLegacy,lastSavedCareer.current!==career);lastSavedCareer.current=career}
  catch {/* private browsing or storage quota */}
 },[career,recentLegacy,proOpen,duelSeed])
 useEffect(()=>{
  if(duelSeed===undefined)return
  const keys=localCareerSaveKeys(duelSeed)
  function observe(e:StorageEvent){
   if(e.key!==null&&e.key!==keys.active&&e.key!==keys.legacy)return
   const expected=duelRevision.current
   try {
    if(e.storageArea===window.localStorage&&expected&&!sameDuelSaveRevision(expected,readDuelSaveRevision(window.localStorage,duelSeed!)))setDuelSaveIssue('conflict')
   }catch {/* The next write reports unavailable storage. */}
  }
  window.addEventListener('storage',observe)
  return ()=>window.removeEventListener('storage',observe)
 },[duelSeed])
 useEffect(()=>{
  if(duelSeed===undefined||duelSaveIssue)return
  if(duelSaved.current.career===career&&duelSaved.current.legacy===recentLegacy)return
  const generation=duelGeneration.current
  let current=true
  const unavailable=()=>{if(current&&generation===duelGeneration.current)setDuelSaveIssue('unavailable')}
  function write(){
   if(generation!==duelGeneration.current)return
   const expected=duelRevision.current
   if(!expected){unavailable();return}
   const next=writeDuelSaveIfCurrent(window.localStorage,duelSeed!,expected,career,recentLegacy,duelSaved.current.career!==career)
   if(!next){if(current)setDuelSaveIssue('conflict');return}
   duelRevision.current=next
   duelSaved.current={career,legacy:recentLegacy}
  }
  try{
   const locks:LockManager|undefined='locks' in window.navigator?window.navigator.locks:undefined
   const pending=withDuelSaveLock(duelSeed,locks,locks?undefined:window.indexedDB,write)
   if(pending)void pending.catch(unavailable)
  }catch{unavailable()}
  return ()=>{current=false}
 },[career,recentLegacy,duelSeed,duelSaveIssue])
 const reopenDuel=()=>{
  const latest=readSave(duelSeed)
  if(!latest.duelRevision)return
  duelGeneration.current++
  duelRevision.current=latest.duelRevision
  const next=latest.active??latest.legacy
  // A reload is a read, not an invitation to overwrite another tab.
  duelSaved.current={career:next,legacy:latest.legacy}
  commitCareer(next);setRecentLegacy(latest.legacy);setArenaOptions(false)
  setTab('central');setArenaNav('inicio');setHistoryOpen(false);setShowCover(!next)
  setDuelSaveIssue(null)
 }
 const {country,league}=clubDraw
 const clubOptions=starterClubs(country,league,clubDraw.page,clubDraw.seed)
 const selectedClub=clubOptions.find(c=>c.id===clubDraw.clubId)||clubOptions[0]
 const selectCountry=(value:string)=>{
   const defaultLeague=starterLeagueForCountry(value)
   if(defaultLeague)setClubDraw(newClubDraw(value,defaultLeague))
 }
 const selectNationality=(value:string)=>{
   if(value===nationality)return
   const defaultLeague=starterLeagueForCountry(value)
   if(!defaultLeague)return
   setNationality(value)
   setClubDraw(newClubDraw(value,defaultLeague))
 }
 const selectLeague=(value:string)=>{
   if(leaguesForCountry(country).includes(value))setClubDraw(newClubDraw(country,value))
 }
 const rotateClubs=()=>setClubDraw(draw=>({...draw,page:draw.page+1,clubId:''}))
 const selectStarterClub=(clubId:string)=>setClubDraw(draw=>({...draw,clubId}))
 const startAs=(modeChoice:SetupMode,quickSetup=false)=>{
   if(inDuel||!selectedClub)return
   if(modeChoice!=='profissional'&&career&&!career.completed&&!window.confirm('Iniciar uma nova carreira vai substituir seu progresso atual neste navegador. Quer continuar?'))return
   const selectedAgent=quickSetup&&agent==='renomado'&&!renownedAgentId?'familia':agent
   if(selectedAgent==='renomado'&&!renownedAgentId)return
   if(modeChoice==='profissional'){
    if(professionalSaveEnabled)openProfessional({...createCareer(name,position,'lenda',undefined,shirtName,foot,shirtNumber,selectedClub.id,nationality,startAge,selectedAgent,lifestyle,renownedAgentId),pressLanguage,negotiationPriority})
    return
   }
   setChoosingMode(false);setShowCover(false);setTab('central');setArenaNav('inicio');setOpenedTabs(new Set(['central']))
   const fresh=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(createCareer(name,position,modeChoice,undefined,shirtName,foot,shirtNumber,selectedClub.id,nationality,startAge,selectedAgent,lifestyle,renownedAgentId)))))))
   // New careers do not pass through wrappers for decisions on the old career.
   commitCareer(enableRapidPacing(activateSeasonFinance(enableRapidFinance(enableCareerCommercial({...fresh,firstSeasonGuide:1,pressLanguage,negotiationPriority,...(modeChoice==='lenda'?{appearance}:{})})))));setHistoryOpen(false)
 }
 const start=()=>startAs(mode)
 const startRapid=()=>startAs('rapido',true)
 const clearSetup=()=>{
   setName('');setShirtName('');setPosition('Centroavante');setShirtNumber(DEFAULT_STARTING_SHIRT);setFoot('Direita')
   setStartAge(16);setNationality('Brasil');selectCountry('Brasil');setMode(career?.mode??'rapido')
   setAppearance(DEFAULT_ATHLETE_APPEARANCE);setLifestyle(DEFAULT_LIFESTYLE);setAgent('familia')
   setNegotiationPriority(undefined);setRenownedAgentId(undefined);setPressLanguage(DEFAULT_PRESS_LANGUAGE)
 }
 const steps=career?totalSteps(career):0
 const earlyOffer=career?earlyForeignOfferFor(career):undefined
 const naturalization=career?naturalizationOffer(career):undefined
 const nationalMoment=career?nationalMomentEvent(career):undefined
 const debut=career?debutMemoryEvent(career):undefined
 const firstPersonal=career?rapidSeasonPersonal(career):undefined
 const rapidOffice=career&&!firstPersonal?rapidSeasonOffice(career):undefined
 const benchConversation=useMemo(()=>career&&!firstPersonal&&!rapidOffice?benchConversationEvent(career):undefined,[career,firstPersonal,rapidOffice])
 const campaign=career?careerCommercialCampaign(career):undefined
 const rapidMatch=useMemo(()=>career&&!firstPersonal&&!rapidOffice&&!benchConversation?rapidSeasonMatch(career):undefined,[career,firstPersonal,rapidOffice,benchConversation])
 const oldTeammate=career&&rapidMatch?formerTeammateMatch(career,rapidMatch.fixture):undefined
 const event=career&&!earlyOffer&&!naturalization&&!career.completed&&!career.pendingNews&&!career.pendingMarket&&!career.pendingFixture&&!career.pendingRoleDecision&&career.phase<totalSteps(career)?currentEvent(career):null
 const rival=career?rivalWindowFor(career):undefined
 const veteranChoice=career&&career.phase>=steps?veteranEvent(career):undefined
 const chooseVeteran=(i:number)=>setCareer(prev=>prev&&prev===career?decideVeteran(prev,i):prev)
 const chooseRival=(action:Parameters<typeof resolveRivalWindow>[1])=>setCareer(prev=>{
  if(!prev||prev!==career)return prev
  const next=resolveRivalWindow(prev,action)
  if(action!=='counter'||next.pendingNews||next===prev)return next
  // Increasing a bid does not change the club until the player signs.
  return {...next,pendingNews:{id:prev.seed+'-rival-counter-'+prev.year,eventId:'rival-contraproposta',
   age:prev.age,club:prev.club,headline:'Proposta revisada',choice:'Pedir condições melhores',
   summary:'O rival melhorou a oferta. Seu contrato atual segue igual até você decidir se aceita a proposta revisada.',
   future:'Você pode aceitar ou recusar os novos valores.',injury:false,tone:'mista',impacts:[]}}
 })
 const moneyReview=career&&career.mode!=='rapido'?seasonFinanceReview(career):undefined
 const extraPitch=career&&career.financeReviewVersion===1&&!moneyReview?offPitchMediaEvent(career,'intermediario'):undefined
 const stats=career?.stats
 const recovery=career?activeRecovery(career):undefined
 const stepAnchor=useRef<HTMLDivElement>(null)
 const conference=!career?.completed&&career?.pendingPostMatchPress?postMatchPressEvent(career.pendingPostMatchPress):undefined
 const partyReply=career&&!career.pendingNews&&!career.pendingMarket&&!career.pendingRoleDecision&&!career.pendingFixture&&!career.pendingGoalMoment&&!conference?
  pendingCelebrityPartyEvent(career):undefined
 const showcase=career&&!conference&&!rapidOffice&&!earlyOffer&&!rival?rapidShowcaseParty(career):undefined
 const party=partyReply??(career?.rapidPacingVersion!==1?showcase:undefined)
 const elective=career&&rapidMatch&&!party&&!debut&&!nationalMoment&&!earlyOffer&&!naturalization&&!rival&&!conference?
  [rapidOptionalPersonal(career),...rapidOptionalOffices(career),showcase].filter((item):item is Event=>!!item):[]
 const dueFinance=career?rapidFinanceEvent(career):undefined
 const imageOpportunity=career&&!dueFinance&&!party&&!debut&&!nationalMoment&&!earlyOffer&&!naturalization&&!rival&&!conference?
  rapidSeasonImageOpportunity(career):undefined
 // Put the opportunity beside an existing seasonal decision. Do not interrupt a
 // round that would already be automatic (injury, suspension or no minutes).
 const fallbackImage=rapidMatch?.kind==='play'||rapidMatch?.kind==='automatic'&&elective.length?imageOpportunity:undefined
 const earlyImage=!rapidMatch&&imageOpportunity&&(firstPersonal||rapidOffice||benchConversation)?imageOpportunity:undefined
 const seasonAgenda=fallbackImage?[...elective,fallbackImage]:elective
 const rapidPost=career?.mode==='rapido'&&!career.pendingNews?career.publicLife?.socialNetwork?.posts.find(post=>post.season===career.year+1):undefined
 const [agendaOpen,setAgendaOpen]=useState<string>()
 const activeAgendaId=career&&seasonAgenda.length?career.seed+':'+career.year+':'+seasonAgenda.map(e=>e.id).join(','):undefined
 const agendaOpenNow=!!activeAgendaId&&agendaOpen===activeAgendaId
 const agenda=career&&!!seasonAgenda.length&&<RapidOptionalAgenda key={activeAgendaId} events={seasonAgenda} onToggle={open=>setAgendaOpen(open?activeAgendaId:undefined)}
  onSelect={(event,i)=>setCareer(prev=>{
   if(prev!==career)return prev
   if(event.id===RAPID_IMAGE_OPPORTUNITY)return takeRapidSeasonImageOpportunity(prev,i)
   if(event===showcase)return applyCareerSideDecision(prev,event,i,-13000-prev.year*100-(prev.publicLife?.partyStats?.attended??0))
   if(event.id===rapidOptionalPersonal(prev)?.id)return resolveRapidSeasonPersonal(prev,i)
   return resolveRapidSeasonOffice(prev,i,event.id)
  })}/>
 const automaticExam=useMemo(()=>career?compactRapidRoutineExam(career):undefined,[career])
 const goalReceipt=career?.pendingNews?.goalCelebration
 const readyForRound=!goalReceipt&&!party&&!earlyOffer&&!naturalization&&!debut&&!nationalMoment&&!rival&&!conference
 const openingFixture=!!career&&isGuidedFirstSeason(career)&&!!rapidMatch
 const autoRound=readyForRound&&rapidMatch?.kind==='automatic'&&!elective.length&&!openingFixture
 // Only administrative events or rounds without participation advance themselves.
 // The last state reference prevents applying them again on reload or render.
 useEffect(()=>{
  if(!visible||document.visibilityState!=='visible'||!readyForRound||!career||showCover||choosingMode||proOpen||accountHistory||tab!=='central'||arenaOptions||historyOpen||gallery)return
  if(automaticExam&&automaticExam!==career)setCareer(previous=>previous===career?automaticExam:previous)
  else if(autoRound)setCareer(previous=>previous===career?advanceAbsentRapidMatch(career):previous)
 },[visible,readyForRound,autoRound,automaticExam,career,showCover,choosingMode,proOpen,accountHistory,tab,arenaOptions,historyOpen,gallery])
 const stage=career?.completed?(career.rapidSprint?'Rápido concluído':'Fim de carreira'):career?.pendingGoalMoment?'Comemoração do gol':goalReceipt?'Resultado da comemoração':conference?'Coletiva pós-jogo':career?.pendingNews?'Resultado da escolha':
   party?'Fora de campo · Festa':debut?'Memória da estreia':nationalMoment?'Seleção nacional':
   career?.pendingRoleDecision?'Definição de titularidade':career?.pendingFixture?'Partida simulada':
   career?.pendingMarket?'Janela de transferências':earlyOffer?'Primeira proposta do exterior':naturalization?'Naturalização':rival?'Janela intermediária':firstPersonal?.title??rapidOffice?.title??benchConversation?.title??rapidMatch?.title??moneyReview?.title??extraPitch?.title??event?.title??veteranChoice?.title??'Próxima etapa da carreira'
 const stepKey=career&&!showCover ? [career.seed,career.phase,career.year,stage,career.pendingNews?.id,rival?.revised?'revisada':''].join(':') : null
 const previousStep=useRef(stepKey)
 useEffect(()=>{
  const changed=previousStep.current!==stepKey
  previousStep.current=stepKey
  if(!changed||!stepKey||tab!=='central')return
  const phone=window.matchMedia('(max-width: 720px)').matches
  const desktop=window.matchMedia('(min-width: 1024px)').matches
  if(!phone&&!desktop)return
  const frame=window.requestAnimationFrame(()=>{
   const anchor=stepAnchor.current
   if(!anchor)return
   anchor.focus({preventScroll:true})
   if(phone)anchor.scrollIntoView({block:'start',behavior:'instant'})
   else if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'})
  })
  return ()=>window.cancelAnimationFrame(frame)
 },[stepKey,tab])
 useEffect(()=>{
  if(showCover||career&&!choosingMode||!enteredFromCover.current)return
  const frame=window.requestAnimationFrame(()=>{
   setupAnchor.current?.focus({preventScroll:true})
   if(window.matchMedia('(min-width: 1024px)').matches)window.scrollTo({top:0,behavior:'instant'})
   else setupAnchor.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>window.cancelAnimationFrame(frame)
 },[showCover,career,choosingMode])
 const personalReceipt=career&&rapidPersonalReceipt(career)
 const commercialNotice=career&&tab==='central'?commercialWindowCard(career,campaign,!canUseCommercialDesk(career)):null
 const openSponsors=(section:CommercialSection)=>{goArena('patrocinios');setSponsorInitialTab(section)}
 const openFamilyPlan=()=>goArena('relacionamentos',false,FAMILY_RELOCATION_FOCUS)
 const openReceiptOpportunity=(kind:CareerOpportunity['kind'])=>{
  if(kind==='sponsors'){openSponsors('offers');return}
  commitCareer(prev=>prev&&prev===career?finishDecisionResult(prev):prev)
  goArena('carreira',true)
 }
 const concreteOffer=career?.pendingNews?receiptOpportunity(career,!!career.pendingMarket&&!finishDecisionResult(career).pendingNews):undefined
 const commercialShortcut=commercialNotice?.status==='offers'
  ? {section:'offers' as const,label:commercialNotice.available+' '+(commercialNotice.available===1?'proposta de patrocínio':'propostas de patrocínio')}
  : commercialNotice?.status==='campaign'?{section:'overview' as const,label:'Compromisso com patrocinador'}:null
 const routineExam=career&&rapidRoutineExamReceipt(career)
 const peak=career?Math.max(career.peakOverall??0,playerOverall(career)):undefined
 const galleryOverlay=gallery&&<Suspense fallback={<p role="status" className="vc-gallery-fallback">Abrindo galeria…</p>}>
  <CareerGallery legacy={career?.completed?career:recentLegacy} initialId={gallery.initialId} onClose={()=>setGallery(null)}/>
 </Suspense>
 if(duelSaveIssue)return <div className="vc-console-scene vc-pro-arena"><main className="vida-craque-shell vc-compact-shell vc-gameface vc-console vc-arena-unified" aria-label="Duelo entre Amigos">
  <section className="vc-return-card mx-auto mt-10 w-[min(92%,36rem)]" aria-labelledby="vc-duel-save-notice">
   <div className="vc-return-head"><span><RotateCcw size={16} aria-hidden="true"/> DUELO ENTRE AMIGOS</span></div>
   <h1 id="vc-duel-save-notice" role="alert">{duelSaveIssue==='conflict'?'Há um progresso mais recente deste duelo':'Não foi possível salvar o duelo'}</h1>
   <p>{duelSaveIssue==='conflict'?'O progresso salvo deste convite mudou. Esta aba não substituiu o que já estava gravado.':'O navegador não confirmou a gravação. Tente novamente antes de fechar esta aba.'}</p>
   <button type="button" autoFocus className="vc-life-action is-primary mt-3"
    onClick={duelSaveIssue==='conflict'?reopenDuel:()=>{
     if(!duelRevision.current){
      const latest=readSave(duelSeed)
      if(!latest.duelRevision)return
      if(latest.active||latest.legacy){setDuelSaveIssue('conflict');return}
      duelRevision.current=latest.duelRevision
     }
     setDuelSaveIssue(null)
    }}>{duelSaveIssue==='conflict'?'Continuar do progresso mais recente':'Tentar salvar novamente'}</button>
   <button type="button" className="vc-life-action mt-2" onClick={goHome}>Voltar ao portal</button>
  </section>
 </main></div>
 if(accountHistory)return <Suspense fallback={<main className="vida-craque-shell" role="status">Abrindo meu histórico…</main>}>
  <CareerHistoryPanel career={career?.completed?career:recentLegacy} onBack={closeAccountHistory}/>
 </Suspense>
 if(proOpen)return <><Suspense fallback={<main className="vida-craque-shell" aria-label="Modo Profissional">Carregando carreira Profissional…</main>}>
  <ProfessionalCareer draft={proDraft} onBack={backToOffline} onBackToCover={returnToCover} onChooseMode={chooseMode} onAccountHistory={accountsEnabled?onAccountHistory:undefined} onGallery={onGallery}/>
 </Suspense>{galleryOverlay}</>
 const scene=career?.pendingNews?'news':firstPersonal?'pessoal':rapidMatch?'field':(career?.pendingMarket||rival||earlyOffer||event?.id==='patrocinio')?'deal':recovery?'health':event?.category??'field'
 return <div className="vc-console-scene vc-pro-arena"><main className={'vida-craque-shell vc-compact-shell vc-gameface vc-console vc-arena-unified'+(career&&!choosingMode?'':' vc-setup-shell')+(career&&!showCover&&!choosingMode?' vc-arena-broadcast-menu':'')+(showCover?' vc-title-shell':'')} data-game-scene={scene} aria-label="Vida de Craque">
   {!showCover&&<CareerMasthead career={choosingMode?undefined:career??undefined} onExit={goHome} onProfessional={!inDuel&&professionalSaveEnabled&&career?()=>openProfessional():undefined} navigation={career&&!choosingMode?<><div hidden className="vc-career-legacy-tabs"><CareerTabs tab={tab} select={selectTab} listRef={tabList}/></div><CareerPillars active={arenaNav} go={goArena} onClub={()=>goArena('calendario',false,'vc-club-overview')}/></>:undefined} actions={career&&!choosingMode?<ArenaSeason career={career} season={careerUiSeason(career)} go={goArena}/>:undefined}/>}
   {showCover ? <GameCover challenge={challenge} duelSeed={duelSeed} onDuel={!inDuel?openDuel:undefined} hasSave={!!career&&!career.completed} onPlay={openGame} onExit={goHome} onChooseMode={!inDuel&&career&&!career.completed?chooseMode:undefined} onGallery={!inDuel?()=>onGallery():undefined} onLastLegacy={!career&&recentLegacy?openLegacy:undefined} onAccountHistory={!inDuel&&accountsEnabled?onAccountHistory:undefined}/> :
    !career||choosingMode ? <div className="vc-setup-anchor" ref={setupAnchor} tabIndex={-1}>
     {challenge!==undefined&&<div className="vc-challenge-live"><strong>DESAFIO · {challenge} OVR</strong><span>Crie o jogador para começar</span></div>}
     <CareerSetup
     name={name} setName={setName}
     shirtName={shirtName} setShirtName={setShirtName}
     shirtNumber={shirtNumber} setShirtNumber={setShirtNumber}
     foot={foot} setFoot={setFoot}
     position={position} setPosition={setPosition}
     nationality={nationality} selectNationality={selectNationality}
     country={country} league={league} clubOptions={clubOptions} starterClubId={selectedClub?.id||''}
     startAge={startAge} setStartAge={setStartAge}
     selectCountry={selectCountry} selectLeague={selectLeague} rotateClubs={rotateClubs}
     selectStarterClub={selectStarterClub}
     agent={agent} setAgent={setAgent} negotiationPriority={negotiationPriority} setNegotiationPriority={setNegotiationPriority} renownedAgentId={renownedAgentId} setRenownedAgentId={setRenownedAgentId}
     lifestyle={lifestyle} setLifestyle={setLifestyle} appearance={appearance} setAppearance={setAppearance}
     pressLanguage={pressLanguage} setPressLanguage={setPressLanguage}
     mode={mode} setMode={setMode} professional={professionalSaveEnabled} onStart={start} onStartRapid={startRapid} onBackToCover={returnToCover} onExit={goHome}
   /></div> : <>
      <div className="vc-arena-desk">
       <div className="vc-arena-mobile-actions">
        <button type="button" className="vc-next-decision-link" onClick={()=>goArena('carreira',true)}>
         <span><strong>{career.completed?'Ver legado':career.pendingNews&&!career.pendingGoalMoment&&!conference?'Ver consequência':'Próxima decisão'}</strong><small>{stage}</small></span><ArrowDown size={18} aria-hidden="true"/>
        </button>
        {commercialShortcut&&<button type="button" className="vc-next-offers-link" onClick={()=>openSponsors(commercialShortcut.section)}>
         <Handshake size={16} aria-hidden="true"/>{commercialShortcut.label}
        </button>}
        <details ref={mobileSections} className="vc-arena-mobile-sections">
         <summary>Mais seções da carreira</summary>
         <ArenaRail active={arenaNav} go={goArena} showFame/>
        </details>
       </div>
       <div className="vc-arena-full-rail"><ArenaRail active={arenaNav} go={goArena} showFame/></div>
       <div className="vc-arena-main">
       <CareerFeature career={career}/>
       {arenaNav==='inicio'&&!dismissedResume&&initialSave.active&&resumeCareerKey(initialSave.active)===resumeCareerKey(career)&&
        shouldShowCareerResume(career,initialSave.savedAtMs)&&<CareerResumeCard career={career}
         match={rapidMatch?.fixture} decision={conference?.title??party?.title??event?.title??veteranChoice?.title}
         showRival={!!rival} onDismiss={()=>setDismissedResume(true)}
         onContinue={()=>{setDismissedResume(true);goArena('carreira',true)}}/>}
       <CareerTraitNotice career={career}/>
      <section id="vc-screen-central" tabIndex={-1} role="tabpanel" aria-labelledby="vc-nav-central" hidden={tab!=='central'} className="vc-console-panel">
       <div className={'vc-compact-game-grid vc-career-focus'+(career.completed?' vc-career-finished':'')+(!career.completed&&career.pendingNews&&!career.pendingGoalMoment&&!goalReceipt&&!conference?' vc-world-focus':'')}>
        <section className="vc-panel vc-main-panel vc-compact-main">
          <div className="vc-console-matchline"><span>{career.completed?'ARQUIVO DA CARREIRA':career.pendingNews?.clubArrival||career.pendingMarket?'MERCADO':firstPersonal||rapidOffice?'BASTIDORES':'CARREIRA'}</span><span>{stage}</span><i aria-hidden="true"/></div>
          {commercialShortcut&&<button type="button" className="vc-next-offers-link vc-desktop-offers-link" onClick={()=>openSponsors(commercialShortcut.section)}>
           <Handshake size={16} aria-hidden="true"/>{commercialShortcut.label}
          </button>}
          <div id="vc-next-decision" className="vc-career-step" ref={stepAnchor} tabIndex={-1} role="region" aria-label={stage}>
          <SeasonGoalsCard career={career} onChoose={choice=>commitCareer(prev=>prev===career?selectSeasonGoal(prev,choice):prev)}/>
          <FirstSeasonBand career={career} match={!!rapidMatch} result={!!career.pendingNews&&
           (career.pendingNews.eventId==='rapido-jogo-decisivo'||career.decisionPresentation?.seasonClosed===true&&career.decisionPresentation.resultId===career.pendingNews.id)}/>
          {challenge!==undefined&&peak!==undefined&&<div className="vc-challenge-live">
           <strong>DESAFIO · {challenge} OVR</strong><span>{peak>challenge?'Desafio superado':peak===challenge?'Meta alcançada':`Seu recorde: ${peak}`}</span>
          </div>}
          {!career.pendingNews&&familyRelocationShortcut(career)&&<button type="button" className="vc-life-action vc-family-plan-shortcut" onClick={openFamilyPlan}>Planejar a mudança da família</button>}
          {!career.completed&&!career.pendingNews&&recovery&&<div className="vc-status-strip vc-injury-strip" aria-label="Recuperação do atleta">
            <HeartPulse size={16} aria-hidden="true"/><div><strong>{injuryLabel(recovery.kind,recovery.severity)}</strong><small>{recovery.gamesRemaining} {recovery.gamesRemaining===1?'jogo restante':'jogos restantes'} de afastamento · cerca de {weeksForGames(recovery.gamesRemaining)} sem.</small></div>
           </div>}
          {routineExam&&<details className="vc-play-details" key={routineExam.id}><summary>{routineExam.headline}</summary><p>{routineExam.summary}</p></details>}
          {personalReceipt&&<details className="vc-play-details" key={personalReceipt.id}>
           <summary>Resultado: {personalReceipt.headline}</summary>
           <p>{personalReceipt.summary}</p>
           {career.rapidPacingVersion===1&&<button type="button" className="min-h-10 text-sm font-bold text-slate-200" onClick={()=>openPanel('jornal')}>Abrir jornal da carreira</button>}
           <p>Overall: {career.previousOverall??playerOverall(career)} → {playerOverall(career)}</p>
           {!!career.decisionPresentation?.impacts.length&&<ul className="vc-play-details-list">
            {career.decisionPresentation.impacts.map(impact=><li key={impact.key}><strong>{impact.label}</strong><p>{impact.before.toLocaleString('pt-BR')} → {impact.after.toLocaleString('pt-BR')}</p></li>)}
           </ul>}
          </details>}
          {rapidPost&&<details className="vc-play-details" key={rapidPost.id}>
           <summary>Imagem pública · Publicação registrada</summary>
           <p>{rapidPost.text}</p><p>Seguidores: {rapidPost.effects.followers>0?'+':''}{rapidPost.effects.followers.toLocaleString('pt-BR')}.
            Imagem: {rapidPost.effects.image>0?'+':''}{rapidPost.effects.image} pontos.</p>
          </details>}
          {earlyImage&&<RapidOptionalAgenda key={career.year+':imagem-antecipada'} events={[earlyImage]}
           onToggle={()=>{}} onSelect={(_,i)=>setCareer(prev=>prev===career?takeRapidSeasonImageOpportunity(prev,i):prev)}/>}
          {!career.completed&&career.pendingGoalMoment ? <GoalCelebration key={career.pendingGoalMoment.kind+'-'+career.pendingGoalMoment.season}
            moment={career.pendingGoalMoment} title={goalMomentTitle(career.pendingGoalMoment)} context={goalMomentStory(career.pendingGoalMoment)}
            choices={celebrationOptions(career.pendingGoalMoment)} onConfirm={id=>setCareer(prev=>prev&&prev===career?resolveOfflineGoalMoment(prev,id):prev)}/>
           :!career.completed&&goalReceipt ? <GoalCelebration moment={goalReceipt.moment} title={goalMomentTitle(goalReceipt.moment)}
            context={goalMomentStory(goalReceipt.moment,false)} choices={[]} receipt={{
             choice:celebrationOptions(goalReceipt.moment).find(option=>option.id===goalReceipt.choice)?.label??'Comemoração registrada',
             summary:goalReceipt.summary,
             onContinue:()=>setCareer(prev=>prev===career?dismissOfflineGoalCelebration(prev):prev),
            }}/>
           :conference ? <ArenaDecision career={career} event={conference} label="Imprensa esportiva"
            onSelect={index=>commitCareer(prev=>prev&&prev===career?resolvePostMatchPress(prev,index).career:prev)}/>
           :!career.completed&&career.pendingNews ? <ConsequenceNews career={career} news={career.pendingNews} onOpenFamily={openFamilyPlan} opportunity={concreteOffer} onOpenOpportunity={openReceiptOpportunity} onOpenJournal={career.pendingNews.eventId===SEASON_FINANCE_REVIEW?undefined:()=>openPanel('jornal')} onContinue={()=>commitCareer(prev=>prev&&prev===career?finishDecisionResult(prev):prev)}/>
           :career.completed ? <div className="vc-legado-end">{career.rapidSprint&&<header className="vc-rapid-finish"><h2>Rápido concluído</h2>
  <p>Você completou {career.year} temporadas. Compartilhe sua cartinha e desafie os amigos.</p></header>}
  <CareerFinishActions onNew={chooseMode} onHome={returnToCover}/>
  {duelSeed!==undefined&&<CareerDuelResult career={career} seed={duelSeed}/>}
  {!inDuel&&<button className="vc-pro-secondary mb-3" type="button" onClick={openDuel}>Desafiar amigos com o mesmo ponto de partida</button>}
  {!inDuel&&<button className="vc-pro-secondary mb-3" type="button" onClick={()=>onGallery(galleryCareerId(career,career.mode))}><GalleryHorizontalEnd size={18} aria-hidden="true"/> Galeria dos Craques</button>}
  {!inDuel&&accountsEnabled&&<button className="vc-pro-primary mb-3" type="button" onClick={onAccountHistory}>Guardar carreira no meu histórico</button>}
  <LegacyCard career={career}/><CareerStoryLegacy career={career}/><PublicLifeLegacy career={career}/><CareerLifeLegacy career={career} onChoose={id=>setCareer(prev=>prev?choosePostCareer(prev,id):prev)}/>{!career.life&&!career.rapidSprint&&!career.postCareer&&<details className="vc-next-career">
  <summary>E depois da aposentadoria?</summary>
  <p className="text-slate-300 text-sm mb-4">Sua história continua. Escolha o próximo capítulo para registrar seu legado.</p>
  <div className="grid sm:grid-cols-2 gap-3">
    {POST_CAREERS.map(x=><button type="button" key={x.id} onClick={()=>setCareer(prev=>prev?choosePostCareer(prev,x.id):prev)}
      className="vc-role-option rounded-xl border border-white/15 bg-[#091a27] p-3 text-left hover:border-emerald-400/50">
      <span className="vc-choice-thumb"><CareerPhoto scene={x.id==='tecnico'?'coach-talk':x.id==='base'?'training-drill':x.id==='comentarista'?'press-room':'home'}/></span>
      <span><strong className="text-sm block">{x.title}</strong><span className="text-xs text-slate-400 block mt-1">{x.description}</span></span>
    </button>)}
  </div>
</details>}
{career.postCareer&&<p className="text-emerald-300 mt-5 font-bold">Seu novo caminho: {career.postCareer}</p>}
</div>
          :party ? <ArenaDecision career={career} event={party} label="Fora de campo · Festa" onSelect={i=>setCareer(prev=>prev&&prev===career?applyCareerSideDecision(prev,party,i,(partyReply?-10000:-13000)-prev.year*100-(prev.publicLife?.partyStats?.attended??0)):prev)}/>
          :debut ? <ArenaDecision career={career} event={debut} label="Memória da estreia" onSelect={i=>setCareer(prev=>prev&&prev===career?resolveDebutMemory(prev,i):prev)}/>
          :nationalMoment ? <ArenaDecision career={career} event={nationalMoment} label="Seleção nacional" onSelect={i=>setCareer(prev=>prev&&prev===career?resolveNationalMoment(prev,i):prev)}/>
          :career.pendingRoleDecision ? <RookieRolePicker career={career}
            onPick={choice=>setCareer(prev=>prev&&prev===career?resolveRoleDecision(prev,choice):prev)}/>
          :career.pendingFixture ? <p className="text-slate-300">Finalizando a simulação automática da temporada...</p>
          :career.pendingMarket ? <MarketBoard career={career} onAthlete={()=>openPanel('atleta')} onJournal={()=>openPanel('jornal')}
           mediaSource={pressBrandForCountry(career.newsArchive?.at(-1)?.press?.country??clubByName(career.newsArchive?.at(-1)?.club??career.club)?.country).name} onAccept={(id,request)=>setCareer(prev=>prev&&prev.pendingMarket===career.pendingMarket?resolveMarket(prev,id,request):prev)} onRetire={()=>setCareer(prev=>prev?retireCareer(prev):prev)}/>
          :earlyOffer ? <EarlyForeignOfferCard key={earlyOffer.offer.id} proposal={earlyOffer} career={career} onResolve={action=>setCareer(prev=>prev&&prev===career?resolveEarlyForeignOffer(prev,action):prev)}/>
          :naturalization ? <NaturalizationChoice key={naturalization.to} offer={naturalization} onChoose={action=>setCareer(prev=>prev&&prev===career?resolveNaturalization(prev,action):prev)}/>
          :rival ? <RivalOffer key={rival.season+'-'+rival.offer.id+'-'+Number(!!rival.revised)} window={rival} career={career}
            canCounter={!rival.revised} onResolve={chooseRival}/>
          :firstPersonal ? <>
            {firstPersonal.quick?<><p className="vc-arena-quick-context">Temporada {career.year+1} · Vida pessoal</p><QuickDecision disabled={!!gallery} key={firstPersonal.id+'-'+career.year} event={firstPersonal} onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonPersonal(prev,i):prev)}/></>:
             <ArenaDecision career={career} event={firstPersonal} label={'Temporada '+(career.year+1)+' · Vida pessoal'} onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonPersonal(prev,i):prev)}/>}
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
           </>
          :rapidOffice&&automaticExam===career ? <ArenaDecision career={career} event={rapidOffice} label={rapidOffice.visual==='health'?'Departamento médico':rapidFinanceEvent(career)?.id===rapidOffice.id?'Vida financeira':'Bastidores · Contratos'} onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonOffice(prev,i):prev)}/>
          :rapidOffice ? <p role="status" className="vc-story-narrative">Registrando o laudo negativo de rotina…</p>
          :benchConversation ? <ArenaDecision career={career} event={benchConversation} label="Vestiário · Papel no elenco"
           onSelect={i=>setCareer(prev=>prev&&prev===career?resolveBenchConversation(prev,i):prev)}/>
          :rapidMatch ? <>
            {!openingFixture&&agenda}
            {oldTeammate&&<p className="vc-choice-footer">{oldTeammate.text}</p>}
            <RapidMatchMoment match={rapidMatch} paused={agendaOpenNow||!!gallery} onSimulate={openingFixture?()=>setCareer(prev=>prev===career?resolveRapidSeasonMatch(prev,'automatico'):prev):
               elective.length?()=>setCareer(prev=>prev===career?advanceAbsentRapidMatch(prev):prev):undefined}
             onBenchPlan={career.rapidPacingVersion===1?plan=>setCareer(prev=>prev===career?resolveRapidSeasonMatch(prev,'automatico',plan):prev):undefined}
             onChoose={id=>setCareer(prev=>prev===career?resolveRapidSeasonMatch(prev,id):prev)}/>
            {openingFixture&&agenda}
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
           </>
          :moneyReview ? <FinanceReviewCard key={career.year} career={career} event={moneyReview}
           onSelect={i=>setCareer(prev=>prev===career?resolveSeasonFinanceReview(prev,i):prev)}/>
          :extraPitch ? <ArenaDecision career={career} event={extraPitch} label="Vida fora de campo · Imagem pública"
           onSelect={i=>setCareer(prev=>prev===career?applyCareerSideDecision(prev,extraPitch,i,-21000-prev.year):prev)}/>
          :career.phase>=steps ? <section aria-label="Escolha da temporada veterana">

            {veteranChoice?<>{veteranChoice.quick?
             <><p className="vc-arena-quick-context">Carreira veterana · Escolha {veteranStage(career)}/2</p><QuickDecision disabled={!!gallery} key={career.seed+'-'+career.year+'-'+veteranChoice.id} event={veteranChoice} onSelect={chooseVeteran}/></>:
             <ArenaDecision career={career} event={veteranChoice} label={'Carreira veterana · Escolha '+veteranStage(career)+'/2'} onSelect={chooseVeteran}/>}
             <p className="vc-choice-footer">{veteranStage(career)===1?'A próxima escolha define a preparação.':'A preparação muda a temporada, que roda automaticamente.'} {career.age===MAX_RETIREMENT_AGE-1?'Esta é a última temporada: aos '+MAX_RETIREMENT_AGE+' a carreira termina.':
              career.age<MIN_RETIREMENT_AGE?'A aposentadoria fica disponível aos '+MIN_RETIREMENT_AGE+' anos.':''}</p>
            </>:<div className="vc-veteran-panel"><h2>Fim da trajetória</h2><p>Você atingiu o limite de idade. Seu legado já está pronto.</p>
             <div className="vc-veteran-actions"><button type="button" onClick={()=>setCareer(prev=>prev?continueVeteran(prev):prev)}>Ver meu legado</button></div>
            </div>}
            {veteranChoice&&canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
          </section>
                    :event&&<>
            {event.quick?<><p className="vc-arena-quick-context">{careerStage(career.age,seasonSquadTrack(career))} · Decisão {career.phase+1}/{steps}</p><QuickDecision disabled={!!gallery} key={career.seed+'-'+career.phase} event={event} onSelect={i=>setCareer(prev=>prev&&prev===career?decide(prev,i):prev)}/></>:<ArenaDecision career={career} event={event} label={careerStage(career.age,seasonSquadTrack(career))+' · Decisão '+(career.phase+1)+'/'+steps} onSelect={i=>setCareer(prev=>prev&&prev===career?decide(prev,i):prev)}/>}
            <p className="vc-choice-footer">Imprevistos podem alterar o resultado. O jogo salva sozinho.</p>
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
          </>}
          </div>
          {!career.completed&&<aside className="vc-central-snapshot" aria-label="Resumo da temporada">
           <CommercialWindowCard career={career} campaign={campaign} paused={!canUseCommercialDesk(career)}
            onDismiss={()=>commitCareer(prev=>prev===career?hideCareerCommercialWelcome(prev):prev)}
            onOpen={openSponsors}/>
          {!career.pendingNews&&<>
           <CareerCondition career={career}/>
           {career.age>=(career.evolution?31:VETERAN_DEVELOPMENT_AGE)&&<p className="mb-3 px-2 py-1.5 rounded-sm border-l-2 border-current text-xs leading-snug text-slate-200" aria-label="Evolução após os 32">{career.evolution?'Após os 31, a capacidade física cai gradualmente. Forma, moral e recuperação continuam mudando a atuação.':VETERAN_DEVELOPMENT_NOTE}</p>}
          </>}
          <RapidMoneyCard career={career} onFinance={()=>goArena('financas')}/>
          {career.mode==='rapido'&&<div className="vc-rapid-club-compact"><ClubLeagueStatus career={career} confirmed={rapidMatch?.fixture} compact/></div>}
          </aside>}
          {!career.pendingNews&&<div className="vc-career-toolbar mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button onClick={()=>setHistoryOpen(v=>!v)} className="min-h-11 text-sm text-slate-200 hover:text-white font-bold inline-flex items-center gap-2"><BookOpen size={17}/>{historyOpen?'Ocultar':'Ver'} diário de carreira</button>
            {!career.completed&&<button type="button" onClick={chooseMode} className="min-h-11 text-sm text-slate-200 hover:text-white font-bold inline-flex items-center gap-2"><RotateCcw size={17} aria-hidden="true"/> Nova carreira</button>}
          </div>}
          {!career.pendingNews&&historyOpen&&<ol className="mt-5 space-y-3 max-h-[380px] overflow-auto" aria-label="Diário de decisões">{[...career.history].reverse().map((h,i)=><li key={i} className="border-l-2 border-emerald-400/50 pl-3 text-sm"><span className="text-slate-400">{h.age} anos · {h.title}</span><strong className="block">{h.choice}</strong><span className="text-emerald-200">{withoutContractAmounts(h.outcome)}</span></li>)}</ol>}
        </section>
       </div>
      </section>
      <section id="vc-screen-atleta" role="tabpanel" aria-labelledby="vc-nav-atleta" hidden={tab!=='atleta'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('atleta')&&<>
        {arenaNav==='treino'&&<TrainingScreen career={career} season={careerUiSeason(career)} headingId="vc-arena-training" onBack={()=>goArena('inicio')}
         onPendingChoice={event?.visual==='training'?()=>goArena('carreira'):undefined}
         onTraining={action=>{
          if(takeLifeTraining(career,action)===career)return false
          commitCareer(prev=>prev?takeLifeTraining(prev,action):prev)
          return true
         }}/>}
        {arenaNav==='financas'&&<FinanceScreen career={career} season={careerUiSeason(career)} headingId="vc-arena-finance" onBack={()=>goArena('inicio')}
         financeBusy={!!(career.pendingMarket||career.pendingNews||career.pendingFixture||career.pendingRoleDecision)}
         onFinance={index=>commitCareer(prev=>prev?takeLifeFinance(prev,index):prev)}
         onInvest={order=>commitCareer(prev=>prev?takeCareerInvestment(prev,order):prev)}
         management={<FinanceManagement career={career} busy={!!(career.pendingMarket||career.pendingNews||career.pendingFixture||career.pendingRoleDecision||career.pendingGoalMoment||career.pendingPostMatchPress)}
          onWealth={order=>commitCareer(prev=>prev===career?takeWealthOrder(prev,order):prev)}
          onTeam={action=>{
           if(takePersonalTeamAction(career,action)===career)return false
           commitCareer(prev=>prev===career?takePersonalTeamAction(prev,action):prev)
           return true
          }}/>}
         onSponsors={()=>goArena('patrocinios')}
         onPendingChoice={career.pendingMarket||moneyReview||event?.id==='vida-financas-planejamento'?()=>goArena('carreira'):undefined}
         details={<><button type="button" className="vc-life-action" onClick={()=>goArena('contratos')}>Abrir contratos e negociação salarial</button>
          <SponsorshipDesk career={career} event={event}/></>}/>}
        {(arenaNav==='relacionamentos'||arenaNav==='vida')&&<RelationshipsScreen career={career} season={careerUiSeason(career)}
         name={arenaNav==='vida'?'Vida pessoal':'Relacionamentos'} headingId="vc-arena-life" onBack={()=>goArena('inicio')}
         onPendingChoice={event?.category==='pessoal'?()=>goArena('carreira'):undefined}
         relocationBusy={!!(career.pendingFixture||career.pendingGoalMoment||career.pendingPostMatchPress||career.pendingMarket)}
         onRelocate={choice=>commitCareer(prev=>prev===career?chooseFamilyRelocation(prev,choice):prev)}
         onChooseLifestyle={value=>setCareer(prev=>prev?chooseLifestyle(prev,value):prev)}/>}
        {arenaNav==='fama'&&<FameHub career={career} headingId="vc-arena-fame" onBack={()=>goArena('carreira')} onMedia={()=>goArena('midia')}>
         <SocialNetworkPanel career={career} onManageCase={strategy=>{
          const next=resolvePublicCase(career,strategy)
          if(next===career)return false
          commitCareer(prev=>prev===career?next:prev)
          return true
         }} onPost={kind=>{
          const next=publishSocialPost(career,kind)
          if(next===career)return false
          commitCareer(prev=>prev===career?next:prev)
          return true
         }}/>
        </FameHub>}
        {arenaNav==='estatisticas'&&<StatisticsScreen career={career} season={careerUiSeason(career)} headingId="vc-arena-statistics" onBack={()=>goArena('inicio')}/>}
        {arenaNav==='patrocinios'&&<div id="vc-arena-sponsors" tabIndex={-1}>
         <SponsorshipPanel career={career} initialTab={sponsorInitialTab} onBack={()=>goArena('inicio')} campaign={campaign}
          onCampaign={index=>{
           if(!campaign)return false
           const next=takeCareerCommercialCampaign(career,campaign.id,index)
           if(next===career)return false
           setCareer(prev=>prev===career?next:prev)
           return true
          }}
          busy={!canUseCommercialDesk(career)} onResumeDecision={()=>goArena('carreira',true)}
          onAction={action=>{
           const next=takeCareerCommercialAction(career,action)
           if(next===career)return false
           setCareer(prev=>prev===career?next:prev)
           return true
          }}/>
        </div>}
        {arenaNav==='contratos'&&<div id="vc-arena-contracts" tabIndex={-1} className="vc-panel vc-broadcast-finances"><h3>Contratos e patrocínios</h3>
          <button type="button" className="vc-life-action" onClick={()=>goArena('patrocinios')}>Abrir Patrocínios pessoais</button>
          <p>{career.pendingMarket?.voluntaryRelease||career.pendingMarket?.dismissal||career.pendingMarket?.conductDismissal?'Sem clube · Último contrato: '+career.club+'.':
           'Vínculo com '+career.club+(career.contractUntilSeason?' até a temporada '+career.contractUntilSeason:'')+'.'}</p>
          <ContractDesk career={career} onProjectReview={()=>setCareer(prev=>prev===career?discussClubProject(prev):prev)} onChoose={index=>setCareer(prev=>prev&&prev===career?resolveContractRaise(prev,index):prev)}
           onRelease={()=>{
            const next=resolveVoluntaryRelease(career)
            if(next===career)return false
            setCareer(prev=>prev===career?next:prev)
            goArena('carreira')
            return true
           }} onResult={()=>goArena('carreira')}/>
          <SponsorshipDesk career={career} event={event}
           bootBusy={!!(career.pendingFixture||career.pendingGoalMoment||career.pendingPostMatchPress)}
           onBootAutoRenew={enabled=>setCareer(prev=>prev===career?setBootAutoRenew(prev,enabled):prev)}/>
         </div>}
        {arenaNav==='desempenho'&&<>
         <div className="vc-console-section-title"><span>PERFIL PROFISSIONAL</span><h2>Meu atleta</h2></div>
         <nav className="vc-life-shortcuts" aria-label="Painéis do atleta">
          <button type="button" className="vc-life-action" onClick={()=>goArena('treino')}>Treino</button>
          <button type="button" className="vc-life-action" onClick={()=>goArena('contratos')}>Contratos</button>
          <button type="button" className="vc-life-action" onClick={()=>goArena('financas')}>Finanças</button>
          <button type="button" className="vc-life-action" onClick={()=>goArena('relacionamentos')}>Relacionamentos</button>
          <button type="button" className="vc-life-action" onClick={()=>goArena('estatisticas')}>Estatísticas</button>
         </nav>
         <div className="vc-console-modules">
          <PlayerProfile career={career}/>
          <div id="vc-arena-performance" tabIndex={-1} className="vc-athlete-current-card"><CurrentPlayerCard career={career} variant="profile" showDelta/></div>
          <section className="vc-panel p-5"><h3 className="text-lg font-black mb-4">Atributos</h3><div className="grid grid-cols-2 gap-3">{stats&&(Object.keys(statNames) as Stat[]).map(s=><StatCard key={s} title={statNames[s]} value={stats[s]} color={colors[s]}/>)}</div></section>
          <CareerIdentity career={career}/>
         </div>
        </>}
       </>}
      </section>
      <section id="vc-screen-clube" role="tabpanel" aria-labelledby="vc-nav-clube" hidden={tab!=='clube'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('clube')&&<>
        <div className="vc-console-section-title"><span>VESTIÁRIO E TEMPORADAS</span><h2>Meu clube</h2></div>
        <div className="vc-console-modules">
         <ClubOverview career={career}/>
         <div id="vc-arena-history" tabIndex={-1}><CareerTimeline career={career}/><NationalCampaignArchive career={career}/></div>
         <div id="vc-arena-achievements" tabIndex={-1}><CareerDashboard key={arenaNav==='conquistas'?arenaJumpRevision:'temporadas'} career={career} preferredTab={arenaNav==='conquistas'?'trofeus':undefined}/></div>
         <div id="vc-arena-calendar" tabIndex={-1} className="vc-panel vc-broadcast-finances">
          <h3>Calendário da carreira</h3><p>Temporada {career.pendingMarket?.season??career.year+1} · {stage}</p>
          <MatchHistory matches={career.matchHistory||[]}/>
          <ClubLeagueStatus career={career} confirmed={rapidMatch?.fixture}/>
         </div>
        </div>
       </>}
      </section>
      <section id="vc-screen-jornal" role="tabpanel" aria-labelledby="vc-nav-jornal" hidden={tab!=='jornal'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('jornal')&&<>
        <div className="sr-only"><h2>Central de notícias</h2></div>
        <CareerMediaDesk career={career}/>
       </>}
      </section>
       </div>
       <ConsoleSidebar career={career} open={openPanel} broadcast/>
       <ArenaRightRail career={career} stage={stage} onJournal={()=>goArena('midia')} onClub={()=>goArena('calendario')}/>
       {arenaOptions&&<ArenaOptions onClose={closeArenaOptions} onExit={goHome} onChooseMode={!inDuel?chooseMode:undefined} onAccountHistory={!inDuel&&accountsEnabled?onAccountHistory:undefined} onProfessional={!inDuel&&professionalSaveEnabled?()=>openProfessional():undefined}>
        {!inDuel&&<button type="button" className="vc-broadcast-option" onClick={()=>onGallery()}><GalleryHorizontalEnd size={20} aria-hidden="true"/> Galeria dos Craques</button>}
        {inDuel?<button type="button" className="vc-broadcast-option" onClick={()=>window.location.assign(careerPath)}>Voltar à carreira normal</button>:
         <button type="button" className="vc-broadcast-option" onClick={openDuel}>Desafiar amigos</button>}
       </ArenaOptions>}
      </div>
    </>}
   <footer className="vc-console-foot">
    {career&&!showCover&&!choosingMode&&<ArenaFooterGuide onHelp={()=>goArena('opcoes')}/>}
    <span><Heart size={14} aria-hidden="true"/> Simulação independente. Clubes reais são apenas referências.</span>
   </footer>
  {galleryOverlay}
 </main></div>
}
