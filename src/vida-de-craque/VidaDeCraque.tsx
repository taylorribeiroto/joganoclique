import { useCareerTabVisible } from './use-career-tab-visible'
import { benchConversationEvent } from './bench-conversation'
import { rapidSeasonPersonal } from './rapid-season'
import RapidMatchMoment from './RapidMatchMoment'
import { DEFAULT_PRESS_LANGUAGE,type PressLanguage } from './press-language'
import type { RenownedAgentId } from './renowned-agents'
import ArenaRightRail from './ArenaRightRail'
import { ArenaFinances, ArenaFooterGuide, ArenaOptions, ArenaRail, ArenaSeason, ArenaTopNav, type ArenaDestination } from './ArenaNavigation'
import { DEFAULT_ATHLETE_APPEARANCE, type AthleteAppearance } from './athlete-appearance'
import NationalMomentHeading from './NationalMomentHeading'
import { isNationalMoment, nationalMomentEvent } from './national-moments'
import { debutMemoryEvent } from './debut-memory'
import { acknowledgeKeepingClubArrivals } from './club-arrival'
import { resolveDebutMemory,resolveNationalMoment } from './engine'
import { VETERAN_DEVELOPMENT_AGE, VETERAN_DEVELOPMENT_NOTE } from './veteran-development'
import TrainingProfile from './TrainingProfile'
import { AthleteLifestyle } from './LifestylePicker'
import { DEFAULT_LIFESTYLE, chooseLifestyle, type Lifestyle } from './lifestyle'
import EarlyForeignOfferCard from './EarlyForeignOfferCard'
import NaturalizationChoice from './NaturalizationChoice'
import { naturalizationOffer } from './national-teams'
import { withoutContractAmounts } from './career-copy'
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type SetStateAction } from 'react'
import { BookOpen, Heart, HeartPulse, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react'
import RivalOffer from './RivalOffer'
import { CareerFeature, CareerMasthead, CareerTabs, ClubOverview, ConsoleSidebar, type CareerTab } from './CareerConsole'
import { advanceAbsentRapidMatch, earlyForeignOfferFor, resolveEarlyForeignOffer, resolveRapidSeasonPersonal, rapidSeasonOffice, resolveRapidSeasonOffice, resolveBenchConversation, rapidSeasonMatch, resolveRapidSeasonMatch, resolveNaturalization, rivalWindowFor, resolveRivalWindow, activeRecovery, injuryLabel, fameRating, playerOverall, activateCareerVariety, activateStoryPack, activateDilemmas, createCareer, restoreRapidFormat, currentEvent, decide, finishAutomaticMatch, continueVeteran, veteranEvent, veteranStage, decideVeteran, retireCareer, canRetireCareer, MIN_RETIREMENT_AGE, MAX_RETIREMENT_AGE, resolveMarket, resolveRoleDecision, SAVE_KEY, totalSteps, validCareer, type Career, type Foot, type SelectableAgent, type Event, type Stat } from './engine'
import { CareerIdentity } from './StadiumScene'
import CareerSetup, {type SetupMode} from './CareerSetup'
import { professionalSaveEnabled } from './use-professional-save'
import GameCover, {gameSharePath} from './GameCover'
import { createExpressCareer, readExpressCareer, type ExpressCareerInput } from './express-career'
import { expressSaveSlot, readExpressSlot, readExpressTrio } from './express-invite'
import GoalCelebration from './GoalCelebration'
import { celebrationOptions, goalMomentStory, goalMomentTitle, queueOfflineGoalMoment, resolveOfflineGoalMoment } from './goal-moments'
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
import QuickDecision from './QuickDecision'
import { stampPressTransition } from './press-facts'
import ConsequenceNews from './ConsequenceNews'
import CurrentPlayerCard from './CurrentPlayerCard'
import { queuedImportantHeadline, resolvePostMatchPress, stampDecisionPresentation } from './press-pacing'
import LegacyCard from './LegacyCard'
import SponsorshipDesk from './SponsorshipDesk'
import WorldPressDesk from './WorldPressDesk'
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
const ExpressMode=lazy(()=>import('./ExpressMode'))
const isExpressLocation=()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('modo')==='express'
const ProfessionalCareer=lazy(()=>import('./ProfessionalCareer'))
function professionalRequested(){return typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('modo')==='profissional'}
const statNames: Record<Stat,string> = {talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Reputação',familia:'Família',disciplina:'Disciplina'}
const colors: Record<Stat,string>={talento:'#22e6a0',fisico:'#38bdf8',mental:'#c084fc',reputacao:'#fbbf24',familia:'#fb7185',disciplina:'#a3e635'}
function readSave(): Career|null { try {const raw=localStorage.getItem(SAVE_KEY); if(!raw)return null; const data:unknown=JSON.parse(raw);return validCareer(data)?finishAutomaticMatch(activateDilemmas(restoreRapidFormat(data))):null}catch{return null} }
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
export default function VidaDeCraque({goHome}:{goHome:()=>void}){
 const visible=useCareerTabVisible()
 const [career,commitCareer]=useState<Career|null>(readSave)
 const [proOpen,setProOpen]=useState(professionalRequested)
 const [expressOpen,setExpressOpen]=useState(false)
 const [expressEntry,setExpressEntry]=useState(()=>isExpressLocation()||!career&&!!readExpressCareer())
 const [choosingMode,setChoosingMode]=useState(false)
 const [expressDraft,setExpressDraft]=useState<ExpressCareerInput>()
 const [expressTrio,setExpressTrio]=useState(()=>isExpressLocation()?readExpressTrio(window.location.search):undefined)
 const expressSlot=expressSaveSlot(expressTrio)
 const [hasExpressSave,setHasExpressSave]=useState(()=>!!readExpressSlot(expressSaveSlot(isExpressLocation()?readExpressTrio(window.location.search):undefined)))
 const [expressChallenge,setExpressChallenge]=useState(()=>isExpressLocation()?readCareerChallenge(window.location.search):undefined)
 const clearExpressInvite=(url:URL)=>{
  for(const key of ['desafio','grupo','s'])url.searchParams.delete(key)
  setExpressChallenge(undefined);setExpressTrio(undefined)
 }
 const openExpress=(draft?:ExpressCareerInput)=>{
  const url=new URL(window.location.href)
  url.searchParams.set('modo','express')
  if(expressChallenge!==undefined)url.searchParams.set('desafio',String(expressChallenge))
  else url.searchParams.delete('desafio')
  if(expressTrio){url.searchParams.set('grupo','3');url.searchParams.set('s',expressTrio.seed.toString(36))}
  window.history.replaceState(window.history.state,'',url)
  setExpressDraft(draft);setExpressOpen(true);setProOpen(false);setArenaOptions(false)
 }
 const chooseMode=()=>{
  const url=new URL(window.location.href)
  url.searchParams.delete('modo');clearExpressInvite(url)
  window.history.replaceState(window.history.state,'',url)
  setHasExpressSave(!!readExpressCareer());setExpressEntry(false);setExpressDraft(undefined)
  setExpressOpen(false);setProOpen(false);setArenaOptions(false);setChoosingMode(true);setShowCover(false)
  enteredFromCover.current=true
 }
 const closeExpress=()=>{
  const url=new URL(window.location.href)
  url.searchParams.delete('modo');clearExpressInvite(url)
  window.history.replaceState(window.history.state,'',url)
  const saved=!!readExpressCareer();setHasExpressSave(saved);setExpressEntry(!career&&saved);setExpressDraft(undefined)
  setExpressOpen(false);setChoosingMode(false);setShowCover(true)
 }
 const [proDraft,setProDraft]=useState<Career>()
 const openProfessional=(draft?:Career)=>{
  setProDraft(draft);setProOpen(true)
  const url=new URL(window.location.href);if(isExpressLocation())clearExpressInvite(url);url.searchParams.set('modo','profissional')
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
  return previous&&result&&result!==previous?queuePostMatchPress(previous,queueOfflineGoalMoment(previous,
   activateCareerVariety(activateStoryPack(stampDecisionPresentation(previous,stampPressTransition(previous,result)))))):result
 })
 const [challenge]=useState(()=>typeof window==='undefined'||isExpressLocation()?undefined:readCareerChallenge(window.location.search))
 const [showCover,setShowCover]=useState(()=>isExpressLocation()||!career||challenge!==undefined)
 const setupAnchor=useRef<HTMLDivElement>(null)
 const enteredFromCover=useRef(false)
 const openGame=()=>{
  enteredFromCover.current=true
  if(expressEntry){
   if(hasExpressSave){openExpress();return}
   setMode('express');setChoosingMode(true)
  }else setChoosingMode(false)
  setShowCover(false)
 }
 const [name,setName]=useState('')
 const [position,setPosition]=useState('Centroavante')
 const [clubDraw,setClubDraw]=useState(()=>{const draw=newClubDraw('Brasil',starterLeagueForCountry('Brasil')??'');return expressTrio?{...draw,seed:expressTrio.seed}:draw})
 const [startAge,setStartAge]=useState<16|17>(16)
 const [nationality,setNationality]=useState('Brasil')
 const [shirtName,setShirtName]=useState('')
 const [shirtNumber,setShirtNumber]=useState(10)
 const [foot,setFoot]=useState<Foot>('Direita')
 const [mode,setMode]=useState<SetupMode>(()=>isExpressLocation()||!career&&challenge===undefined?'express':career?.mode??'rapido')
 const [pressLanguage,setPressLanguage]=useState<PressLanguage>(DEFAULT_PRESS_LANGUAGE)
 const [agent,setAgent]=useState<SelectableAgent>('familia')
 const [renownedAgentId,setRenownedAgentId]=useState<RenownedAgentId>()
 const [appearance,setAppearance]=useState<AthleteAppearance>(DEFAULT_ATHLETE_APPEARANCE)
 const [lifestyle,setLifestyle]=useState<Lifestyle>(DEFAULT_LIFESTYLE)
 const [confirmReset,setConfirmReset]=useState(false)
 const [historyOpen,setHistoryOpen]=useState(false)
 const [tab,setTab]=useState<CareerTab>('central')
 const [arenaNav,setArenaNav]=useState<ArenaDestination>('inicio')
 const [arenaOptions,setArenaOptions]=useState(false)
 const optionsOpener=useRef<HTMLElement|null>(null)
 const arenaJump=useRef<string|null>(null)
 const [arenaJumpRevision,setArenaJumpRevision]=useState(0)
 const [openedTabs,setOpenedTabs]=useState<ReadonlySet<CareerTab>>(()=>new Set(['central']))
 const selectTab=(next:CareerTab)=>{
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

 const goArena=(destination:ArenaDestination)=>{
  if(destination==='opcoes'){optionsOpener.current=document.activeElement as HTMLElement;setArenaOptions(true);return}
  const routes:Record<Exclude<ArenaDestination,'opcoes'>,[CareerTab,string]>={
   inicio:['central','vc-screen-central'],carreira:['central','vc-screen-central'],calendario:['clube','vc-arena-calendar'],
   desempenho:['atleta','vc-arena-performance'],financas:['atleta','vc-arena-finance'],
   relacionamentos:['atleta','vc-arena-life'],historico:['clube','vc-arena-history'],
   treino:['atleta','vc-arena-training'],contratos:['atleta','vc-arena-contracts'],vida:['atleta','vc-arena-life'],
   midia:['jornal','vc-screen-jornal'],estatisticas:['atleta','vc-arena-statistics'],conquistas:['clube','vc-arena-achievements'],
  }
  const [next,anchor]=routes[destination]
  selectTab(next);setArenaNav(destination)
  arenaJump.current=anchor;setArenaJumpRevision(v=>v+1)
 }
 useEffect(()=>{
  if(!arenaJump.current||!arenaJumpRevision)return
  const frame=requestAnimationFrame(()=>{
   const node=document.getElementById(arenaJump.current??'')
   if(node){node.focus({preventScroll:true});node.scrollIntoView({block:'nearest',behavior:'instant'})}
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
 useEffect(()=>{if(proOpen||expressOpen)return;try{if(career)localStorage.setItem(SAVE_KEY,JSON.stringify(career));else localStorage.removeItem(SAVE_KEY)}catch{/* private browsing or storage quota */}},[career,proOpen,expressOpen])
 const {country,league}=clubDraw
 const clubOptions=starterClubs(country,league,clubDraw.page,clubDraw.seed)
 const selectedClub=clubOptions.find(c=>c.id===clubDraw.clubId)||clubOptions[0]
 const drawForMode=(country:string,league:string)=>{const draw=newClubDraw(country,league);return expressTrio?{...draw,seed:expressTrio.seed}:draw}
 const selectCountry=(value:string)=>{
   const defaultLeague=starterLeagueForCountry(value)
   if(defaultLeague)setClubDraw(drawForMode(value,defaultLeague))
 }
 const selectNationality=(value:string)=>{
   if(value===nationality)return
   const defaultLeague=starterLeagueForCountry(value)
   if(!defaultLeague)return
   setNationality(value)
   setClubDraw(drawForMode(value,defaultLeague))
 }
 const selectLeague=(value:string)=>{
   if(leaguesForCountry(country).includes(value))setClubDraw(drawForMode(country,value))
 }
 const rotateClubs=()=>setClubDraw(draw=>({...draw,page:draw.page+1,clubId:''}))
 const selectStarterClub=(clubId:string)=>setClubDraw(draw=>({...draw,clubId}))
 const startAs=(modeChoice:SetupMode,quickSetup=false,clubOverride?:string)=>{
   if(modeChoice==='express'){
    if(readExpressSlot(expressSlot)){openExpress();return}
    const clubId=clubOverride??selectedClub?.id
    if(!clubId||clubOverride&&!clubOptions.some(c=>c.id===clubOverride))return
    const draft={name:name.trim(),position,nationality,clubId,seed:expressTrio?.seed??clubDraw.seed}
    try{createExpressCareer(draft)}catch{return}
    openExpress(draft);return
   }
   if(!selectedClub)return
   if(career&&choosingMode&&modeChoice!=='profissional'){
    if(career.mode===modeChoice){setChoosingMode(false);return}
    if(!window.confirm('Começar outra carreira local e substituir a atual? A Carreira Express não será afetada.'))return
   }
   setChoosingMode(false);setExpressEntry(false)
   if(isExpressLocation()){
    const url=new URL(window.location.href);url.searchParams.delete('modo');clearExpressInvite(url)
    window.history.replaceState(window.history.state,'',url)
   }
   const selectedAgent=quickSetup&&agent==='renomado'&&!renownedAgentId?'familia':agent
   if(selectedAgent==='renomado'&&!renownedAgentId)return
   if(modeChoice==='profissional'){
    if(professionalSaveEnabled)openProfessional({...createCareer(name,position,'lenda',undefined,shirtName,foot,shirtNumber,selectedClub.id,nationality,startAge,agent,lifestyle,renownedAgentId),pressLanguage})
    return
   }
   setShowCover(false);setTab('central');setOpenedTabs(new Set(['central']))
   const fresh=activateCareerVariety(activateStoryPack(createCareer(name,position,modeChoice,undefined,shirtName,foot,shirtNumber,selectedClub.id,nationality,startAge,selectedAgent,lifestyle,renownedAgentId)))
   setCareer({...fresh,pressLanguage,...(modeChoice==='lenda'?{appearance}:{})});setConfirmReset(false)
 }
 const start=()=>startAs(mode)
 const startRapid=()=>startAs('rapido',true)
 const reset=()=>{
   setAppearance(DEFAULT_ATHLETE_APPEARANCE);setLifestyle(DEFAULT_LIFESTYLE);setAgent('familia');setRenownedAgentId(undefined);setCareer(null);setConfirmReset(false);setHistoryOpen(false);setShowCover(true);setTab('central');setOpenedTabs(new Set(['central']))
   selectCountry(nationality)
 }
 const steps=career?totalSteps(career):0
 const earlyOffer=career?earlyForeignOfferFor(career):undefined
 const naturalization=career?naturalizationOffer(career):undefined
 const nationalMoment=career?nationalMomentEvent(career):undefined
 const debut=career?debutMemoryEvent(career):undefined
 const firstPersonal=career?rapidSeasonPersonal(career):undefined
 const rapidOffice=career&&!firstPersonal?rapidSeasonOffice(career):undefined
 const benchConversation=useMemo(()=>career&&!firstPersonal&&!rapidOffice?benchConversationEvent(career):undefined,[career,firstPersonal,rapidOffice])
 const rapidMatch=useMemo(()=>career&&!firstPersonal&&!rapidOffice&&!benchConversation?rapidSeasonMatch(career):undefined,[career,firstPersonal,rapidOffice,benchConversation])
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
 const stats=career?.stats
 const recovery=career?activeRecovery(career):undefined
 const stepAnchor=useRef<HTMLDivElement>(null)
 const conference=career?.pendingPostMatchPress?postMatchPressEvent(career.pendingPostMatchPress):undefined
 const autoRound=rapidMatch?.kind==='automatic'&&!earlyOffer&&!naturalization&&!debut&&!nationalMoment&&!rival&&!conference
 // An automatic round is part of the active Central, not a background job.
 // The previous state reference prevents duplicate advancement after reload/render.
 useEffect(()=>{
  if(!visible||document.visibilityState!=='visible'||!autoRound||!career||showCover||choosingMode||proOpen||expressOpen||tab!=='central'||arenaOptions||historyOpen||confirmReset)return
  setCareer(previous=>previous===career?advanceAbsentRapidMatch(career):previous)
 },[visible,autoRound,career,showCover,choosingMode,proOpen,expressOpen,tab,arenaOptions,historyOpen,confirmReset])
 const stage=career?.pendingGoalMoment?'Comemoração do gol':conference?'Coletiva pós-jogo':career?.pendingNews?'Resultado da escolha':career?.completed?(career.rapidSprint?'Rápido concluído':'Fim de carreira'):
   debut?'Memória da estreia':nationalMoment?'Seleção nacional':
   career?.pendingRoleDecision?'Definição de titularidade':career?.pendingFixture?'Partida simulada':
   career?.pendingMarket?'Janela de transferências':earlyOffer?'Primeira proposta do exterior':naturalization?'Naturalização':rival?'Janela intermediária':firstPersonal?.title??rapidOffice?.title??benchConversation?.title??rapidMatch?.title??event?.title??veteranChoice?.title??'Próxima etapa da carreira'
 const stepKey=career&&!showCover ? [career.seed,career.phase,career.year,stage,career.pendingNews?.id,rival?.revised?'revisada':''].join(':') : null
 const previousStep=useRef(stepKey)
 useEffect(()=>{
  const changed=previousStep.current!==stepKey
  previousStep.current=stepKey
  if(!changed||!stepKey||tab!=='central')return
  const phone=window.matchMedia('(max-width: 690px)').matches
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
 const peak=career?Math.max(career.peakOverall??0,playerOverall(career)):undefined
 if(expressOpen)return <Suspense fallback={<main className="vida-craque-shell" aria-label="Carreira Express">Abrindo Carreira Express…</main>}>
  <ExpressMode draft={expressDraft} saveKey={expressSlot} trio={!!expressTrio} onBack={closeExpress} onChooseMode={chooseMode} onProfessional={professionalSaveEnabled?()=>{setExpressOpen(false);openProfessional()}:undefined} challenge={expressChallenge}/>
 </Suspense>
 if(proOpen)return <Suspense fallback={<main className="vida-craque-shell" aria-label="Modo Profissional">Carregando carreira Profissional…</main>}>
  <ProfessionalCareer draft={proDraft} onBack={backToOffline} onChooseMode={chooseMode}/>
 </Suspense>
 const scene=career?.pendingNews?'news':firstPersonal?'pessoal':rapidMatch?'field':(career?.pendingMarket||rival||earlyOffer||event?.id==='patrocinio')?'deal':recovery?'health':event?.category??'field'
 return <div className="vc-console-scene vc-pro-arena"><main className={'vida-craque-shell vc-compact-shell vc-gameface vc-console vc-arena-unified'+(career&&!choosingMode?'':' vc-setup-shell')+(career&&!showCover&&!choosingMode?' vc-arena-broadcast-menu':'')+(showCover?' vc-title-shell':'')} data-game-scene={scene} aria-label="Vida de Craque">
   {!showCover&&<CareerMasthead career={choosingMode?undefined:career??undefined} onExit={goHome} onProfessional={professionalSaveEnabled&&career?()=>openProfessional():undefined} navigation={career&&!choosingMode?<><CareerTabs tab={tab} select={selectTab} listRef={tabList}/><ArenaTopNav active={arenaNav} go={goArena}/></>:undefined} actions={career&&!choosingMode?<ArenaSeason career={career} go={goArena}/>:undefined}/>}
   {showCover ? <GameCover challenge={expressEntry?expressChallenge:challenge} hasSave={expressEntry?hasExpressSave:!!career} onPlay={openGame} onExit={goHome} onChooseMode={career||hasExpressSave?chooseMode:undefined}/> :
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
     agent={agent} setAgent={setAgent} renownedAgentId={renownedAgentId} setRenownedAgentId={setRenownedAgentId}
     lifestyle={lifestyle} setLifestyle={setLifestyle} appearance={appearance} setAppearance={setAppearance}
     pressLanguage={pressLanguage} setPressLanguage={setPressLanguage}
     mode={mode} setMode={setMode} professional={professionalSaveEnabled} onStart={start} onStartRapid={startRapid} onStartExpress={id=>startAs('express',true,id)} hasExpressSave={!!readExpressSlot(expressSlot)} expressTrio={!!expressTrio} onBackToCover={()=>setShowCover(true)} onExit={goHome}
   /></div> : <>
      <div className="vc-arena-desk">
       <ArenaRail active={arenaNav} go={goArena}/>
       <ConsoleSidebar career={career} open={openPanel} broadcast/>
       <div className="vc-arena-main">
       <CareerFeature career={career}/>
      <section id="vc-screen-central" tabIndex={-1} role="tabpanel" aria-labelledby="vc-nav-central" hidden={tab!=='central'} className="vc-console-panel">
       <div className={'vc-compact-game-grid vc-career-focus'+(career.completed&&!career.pendingNews&&!conference?' vc-career-finished':'')+(career.pendingNews&&!career.pendingGoalMoment&&!conference?' vc-world-focus':'')}>
        <section className="vc-panel vc-main-panel vc-compact-main">
          <div className="vc-console-matchline"><span>{career.completed?'ARQUIVO DA CARREIRA':'EM CAMPO'}</span><span>{stage}</span><i aria-hidden="true"/></div>
          <div className="vc-career-step" ref={stepAnchor} tabIndex={-1} role="region" aria-label={stage}>
          {challenge!==undefined&&peak!==undefined&&<div className="vc-challenge-live">
           <strong>DESAFIO · {challenge} OVR</strong><span>{peak>challenge?'Desafio superado':peak===challenge?'Meta alcançada':`Seu recorde: ${peak}`}</span>
          </div>}
          {!career.pendingNews&&!career.completed&&<>
           {career.age>=VETERAN_DEVELOPMENT_AGE&&<p className="mb-3 px-2 py-1.5 rounded-sm border-l-2 border-current text-xs leading-snug text-slate-200" aria-label="Evolução após os 32">{VETERAN_DEVELOPMENT_NOTE}</p>}
           {recovery&&<div className="vc-status-strip vc-injury-strip" aria-label="Recuperação do atleta">
            <HeartPulse size={16} aria-hidden="true"/><div><strong>{injuryLabel(recovery.kind)}</strong><small>{recovery.gamesRemaining} {recovery.gamesRemaining===1?'jogo restante':'jogos restantes'} de afastamento</small></div>
           </div>}
          </>}
          {career.pendingGoalMoment ? <GoalCelebration key={career.pendingGoalMoment.kind+'-'+career.pendingGoalMoment.season}
            moment={career.pendingGoalMoment} title={goalMomentTitle(career.pendingGoalMoment)} context={goalMomentStory(career.pendingGoalMoment)}
            choices={celebrationOptions(career.pendingGoalMoment)} onConfirm={id=>setCareer(prev=>prev&&prev===career?resolveOfflineGoalMoment(prev,id):prev)}/>
           :conference ? <ArenaDecision career={career} event={conference} label="Imprensa esportiva"
            onSelect={index=>commitCareer(prev=>prev&&prev===career?resolvePostMatchPress(prev,index).career:prev)}/>
           :career.pendingNews ? <ConsequenceNews career={career} news={career.pendingNews} onOpenJournal={()=>openPanel('jornal')} onContinue={()=>commitCareer(prev=>prev&&prev===career?acknowledgeKeepingClubArrivals(prev,edition=>queuedImportantHeadline(prev,edition)):prev)}/>
           :career.completed ? <div className="vc-legado-end">{career.rapidSprint&&<header className="vc-rapid-finish"><h2>Rápido concluído</h2>
  <p>Você completou {career.year} temporadas. Compartilhe sua cartinha e desafie os amigos.</p></header>}
  <LegacyCard career={career}/>{!career.rapidSprint&&!career.postCareer&&<details className="vc-next-career">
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
          :debut ? <ArenaDecision career={career} event={debut} label="Memória da estreia" onSelect={i=>setCareer(prev=>prev&&prev===career?resolveDebutMemory(prev,i):prev)}/>
          :nationalMoment ? <ArenaDecision career={career} event={nationalMoment} label="Seleção nacional" onSelect={i=>setCareer(prev=>prev&&prev===career?resolveNationalMoment(prev,i):prev)}/>
          :career.pendingRoleDecision ? <RookieRolePicker career={career}
            onPick={choice=>setCareer(prev=>prev&&prev===career?resolveRoleDecision(prev,choice):prev)}/>
          :career.pendingFixture ? <p className="text-slate-300">Finalizando a simulação automática da temporada...</p>
          :career.pendingMarket ? <MarketBoard career={career} onAthlete={()=>openPanel('atleta')} onJournal={()=>openPanel('jornal')}
           mediaSource={pressBrandForCountry(career.newsArchive?.at(-1)?.press?.country??clubByName(career.newsArchive?.at(-1)?.club??career.club)?.country).name} onAccept={id=>setCareer(prev=>prev?resolveMarket(prev,id):prev)} onRetire={()=>setCareer(prev=>prev?retireCareer(prev):prev)}/>
          :earlyOffer ? <EarlyForeignOfferCard key={earlyOffer.offer.id} proposal={earlyOffer} onResolve={action=>setCareer(prev=>prev&&prev===career?resolveEarlyForeignOffer(prev,action):prev)}/>
          :naturalization ? <NaturalizationChoice key={naturalization.to} offer={naturalization} onChoose={action=>setCareer(prev=>prev&&prev===career?resolveNaturalization(prev,action):prev)}/>
          :rival ? <RivalOffer key={rival.season+'-'+rival.offer.id+'-'+Number(!!rival.revised)} window={rival}
            canCounter={!rival.revised} onResolve={chooseRival}/>
          :firstPersonal ? <>
            {firstPersonal.quick?<><p className="vc-arena-quick-context">Temporada {career.year+1} · Vida pessoal</p><QuickDecision key={firstPersonal.id+'-'+career.year} event={firstPersonal} onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonPersonal(prev,i):prev)}/></>:
             <ArenaDecision career={career} event={firstPersonal} label={'Temporada '+(career.year+1)+' · Vida pessoal'} onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonPersonal(prev,i):prev)}/>}
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
           </>
          :rapidOffice ? <ArenaDecision career={career} event={rapidOffice} label="Bastidores · Contratos" onSelect={i=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonOffice(prev,i):prev)}/>
          :benchConversation ? <ArenaDecision career={career} event={benchConversation} label="Vestiário · Papel no elenco"
           onSelect={i=>setCareer(prev=>prev&&prev===career?resolveBenchConversation(prev,i):prev)}/>
          :rapidMatch ? <><RapidMatchMoment match={rapidMatch} onChoose={id=>setCareer(prev=>prev&&prev===career?resolveRapidSeasonMatch(prev,id):prev)}/>
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
           </>
          :career.phase>=steps ? <section aria-label="Escolha da temporada veterana">

            {veteranChoice?<>{veteranChoice.quick?
             <><p className="vc-arena-quick-context">Carreira veterana · Escolha {veteranStage(career)}/2</p><QuickDecision key={career.seed+'-'+career.year+'-'+veteranChoice.id} event={veteranChoice} onSelect={chooseVeteran}/></>:
             <ArenaDecision career={career} event={veteranChoice} label={'Carreira veterana · Escolha '+veteranStage(career)+'/2'} onSelect={chooseVeteran}/>}
             <p className="vc-choice-footer">{veteranStage(career)===1?'A próxima escolha define a preparação.':'A preparação muda a temporada, que roda automaticamente.'} {career.age===MAX_RETIREMENT_AGE-1?'Esta é a última temporada: aos '+MAX_RETIREMENT_AGE+' a carreira termina.':
              career.age<MIN_RETIREMENT_AGE?'A aposentadoria fica disponível aos '+MIN_RETIREMENT_AGE+' anos.':''}</p>
            </>:<div className="vc-veteran-panel"><h2>Fim da trajetória</h2><p>Você atingiu o limite de idade. Seu legado já está pronto.</p>
             <div className="vc-veteran-actions"><button type="button" onClick={()=>setCareer(prev=>prev?continueVeteran(prev):prev)}>Ver meu legado</button></div>
            </div>}
            {veteranChoice&&canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev&&prev===career?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
          </section>
                    :event&&<>
            {event.quick?<><p className="vc-arena-quick-context">{careerStage(career.age)} · Decisão {career.phase+1}/{steps}</p><QuickDecision key={career.seed+'-'+career.phase} event={event} onSelect={i=>setCareer(prev=>prev&&prev===career?decide(prev,i):prev)}/></>:<ArenaDecision career={career} event={event} label={careerStage(career.age)+' · Decisão '+(career.phase+1)+'/'+steps} onSelect={i=>setCareer(prev=>prev&&prev===career?decide(prev,i):prev)}/>}
            <p className="vc-choice-footer">Imprevistos podem alterar o resultado. O jogo salva sozinho.</p>
            {canRetireCareer(career)&&<button type="button" className="vc-retire-option mt-3" onClick={()=>setCareer(prev=>prev?retireCareer(prev):prev)}>Encerrar carreira aos {career.age} anos</button>}
          </>}
          </div>
          {!career.pendingNews&&<div className="vc-career-toolbar mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button onClick={()=>setHistoryOpen(v=>!v)} className="min-h-11 text-sm text-slate-200 hover:text-white font-bold inline-flex items-center gap-2"><BookOpen size={17}/>{historyOpen?'Ocultar':'Ver'} diário de carreira</button>
            {!confirmReset?<button onClick={()=>setConfirmReset(true)} className="min-h-11 text-sm text-rose-300 hover:text-rose-200 font-bold inline-flex items-center gap-2"><RotateCcw size={17}/> Recomeçar</button>:<div className="flex items-center gap-2"><span className="text-sm">Apagar progresso?</span><button onClick={reset} className="rounded-lg bg-rose-600 px-3 py-2 min-h-11 font-bold">Sim, apagar</button><button onClick={()=>setConfirmReset(false)} className="rounded-lg border border-white/20 px-3 py-2 min-h-11">Cancelar</button></div>}
          </div>}
          {!career.pendingNews&&historyOpen&&<ol className="mt-5 space-y-3 max-h-[380px] overflow-auto" aria-label="Diário de decisões">{[...career.history].reverse().map((h,i)=><li key={i} className="border-l-2 border-emerald-400/50 pl-3 text-sm"><span className="text-slate-400">{h.age} anos · {h.title}</span><strong className="block">{h.choice}</strong><span className="text-emerald-200">{withoutContractAmounts(h.outcome)}</span></li>)}</ol>}
        </section>
       </div>
      </section>
      <section id="vc-screen-atleta" role="tabpanel" aria-labelledby="vc-nav-atleta" hidden={tab!=='atleta'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('atleta')&&<>
        <div className="vc-console-section-title"><span>PERFIL PROFISSIONAL</span><h2>Meu atleta</h2></div>
        <div className="vc-console-modules">
         <PlayerProfile career={career}/>
         <div id="vc-arena-performance" tabIndex={-1} className="vc-athlete-current-card"><CurrentPlayerCard career={career} variant="profile" showDelta/></div>
         <div id="vc-arena-training" tabIndex={-1}><TrainingProfile career={career}/></div>
         <div id="vc-arena-life" tabIndex={-1}><AthleteLifestyle career={career} onChoose={value=>setCareer(prev=>prev?chooseLifestyle(prev,value):prev)}/></div>
         <section className="vc-panel p-5"><h3 className="text-lg font-black mb-4">Atributos</h3><div className="grid grid-cols-2 gap-3">{stats&&(Object.keys(statNames) as Stat[]).map(s=><StatCard key={s} title={statNames[s]} value={stats[s]} color={colors[s]}/>)}</div></section>
         {career.lifeState&&<section className="vc-panel p-5" aria-label="Vida fora de campo do atleta">
          <h3 className="text-lg font-black mb-4">Vida fora de campo</h3>
          <div className="grid grid-cols-2 gap-3">
           <StatCard title="Amizades" value={career.lifeState.friends} color="#38bdf8"/>
           <StatCard title="Entrosamento" value={career.lifeState.lockerRoom} color="#22e6a0"/>
          </div>
          {career.lifeState.car&&<p className="text-sm mt-3">Seu carro: <strong>{career.lifeState.car==='esportivo'?'esportivo':'usado'}</strong></p>}
         </section>}
         <CareerIdentity career={career}/>
         <section id="vc-arena-statistics" tabIndex={-1} className="vc-panel p-5"><h3 className="text-lg font-black flex items-center gap-2 mb-3"><Trophy className="text-amber-300" size={20}/> Números da carreira</h3><div className="grid grid-cols-2 gap-y-4 text-sm"><div><span className="text-slate-400 block">Gols</span><strong className="text-2xl">{career.goals}</strong></div><div><span className="text-slate-400 block">Assistências</span><strong className="text-2xl">{career.assists}</strong></div><div><span className="text-slate-400 block">Lesões</span><strong className="text-2xl">{career.injuries}</strong></div><div><span className="text-slate-400 block">Fama</span><strong className="text-2xl">{fameRating(career)}/10</strong></div></div></section>
         <div id="vc-arena-finance" tabIndex={-1}><ArenaFinances career={career}/></div>
         <div id="vc-arena-contracts" tabIndex={-1} className="vc-panel vc-broadcast-finances"><h3>Contratos e patrocínios</h3>
          <p>Vínculo com {career.club}{career.contractUntilSeason?' até a temporada '+career.contractUntilSeason:''}.</p><SponsorshipDesk career={career} event={event}/>
         </div>
        </div>
       </>}
      </section>
      <section id="vc-screen-clube" role="tabpanel" aria-labelledby="vc-nav-clube" hidden={tab!=='clube'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('clube')&&<>
        <div className="vc-console-section-title"><span>VESTIÁRIO E TEMPORADAS</span><h2>Meu clube</h2></div>
        <div className="vc-console-modules">
         <ClubOverview career={career}/>
         <div id="vc-arena-history" tabIndex={-1}><CareerTimeline career={career}/></div>
         <div id="vc-arena-achievements" tabIndex={-1}><CareerDashboard key={arenaNav==='conquistas'?arenaJumpRevision:'temporadas'} career={career} preferredTab={arenaNav==='conquistas'?'trofeus':undefined}/></div>
         <div id="vc-arena-calendar" tabIndex={-1} className="vc-panel vc-broadcast-finances">
          <h3>Calendário da carreira</h3><p>Temporada {career.pendingMarket?.season??career.year+1} · {stage}</p>
          <MatchHistory matches={career.matchHistory||[]}/>
         </div>
        </div>
       </>}
      </section>
      <section id="vc-screen-jornal" role="tabpanel" aria-labelledby="vc-nav-jornal" hidden={tab!=='jornal'} tabIndex={0} className="vc-console-panel vc-console-detail">
       {openedTabs.has('jornal')&&<>
        <div className="sr-only"><h2>Central de notícias</h2></div>
        <WorldPressDesk career={career}/>
       </>}
      </section>
       </div>
       <ArenaRightRail career={career} stage={stage} onJournal={()=>goArena('midia')} onClub={()=>openPanel('clube')}/>
       {arenaOptions&&<ArenaOptions onClose={closeArenaOptions} onExit={goHome} onChooseMode={chooseMode} onProfessional={professionalSaveEnabled?()=>openProfessional():undefined}/>}
      </div>
    </>}
   <footer className="vc-console-foot">
    {career&&!showCover&&!choosingMode&&<ArenaFooterGuide onHelp={()=>goArena('opcoes')}/>}
    <span><Heart size={14} aria-hidden="true"/> Simulação independente. Clubes reais são apenas referências.</span>
   </footer>
 </main></div>
}
