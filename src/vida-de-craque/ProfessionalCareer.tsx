import NationalMomentHeading from './NationalMomentHeading'
import { isNationalMoment } from './national-moments'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
 ArrowLeft,ArrowRight,Award,BedDouble,BriefcaseBusiness,CalendarDays,Check,ChevronDown,Cloud,Coins,Footprints,
 HeartPulse,Infinity as InfinityIcon,MapPin,Newspaper,ShieldCheck,Star,TrafficCone,Trophy,UsersRound,
} from 'lucide-react'
import { activateStoryPack, createCareer, fameRating, playerOverall, POSITIONS, type Career } from './engine'
import { COUNTRIES, clubById, starterClubs, starterLeagueForCountry } from './clubs'
import CareerPhoto from './CareerPhoto'
import BaseOffers from './BaseOffers'
import CareerMomentHero from './CareerMomentHero'
import { ArenaPlayerPortrait } from './CareerConsole'
import ProfessionalMatchBoard from './ProfessionalMatchBoard'
import GoalCelebration from './GoalCelebration'
import { DecisionConsequence } from './ConsequenceNews'
import ClubArrivalScreen from './ClubArrivalScreen'
import { activeClubArrival } from './club-arrival'
import { currentEditorialStory } from './press-pacing'
import WorldPressDesk from './WorldPressDesk'
import { lifeStateOf } from "./variety-life"
import QuickDecision from './QuickDecision'
import SponsorOffers from './SponsorOffers'
import SponsorshipDesk from './SponsorshipDesk'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, PROFESSIONAL_SEASON_TARGET, validProfessionalSave, type ProfessionalSave } from './professional-career'
import { useProfessionalSave } from './use-professional-save'
import type { ProfessionalChoice } from './professional-career'
import './professional-career.css'

const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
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
type ProTab='carreira'|'jornal'|'diario'|'conquistas'
const proTabs=[{key:'carreira',label:'Carreira',Icon:BriefcaseBusiness},
 {key:'jornal',label:'Jornal',Icon:Newspaper},{key:'diario',label:'Trajetória',Icon:Trophy},
 {key:'conquistas',label:'Conquistas',Icon:Award}] as const
const sceneIcon=[BedDouble,TrafficCone,UsersRound] as const
const travelArt=import.meta.env.BASE_URL+'vida-de-craque-media/profissional-viagem.webp'
const socialNumber=(n:number|undefined)=>n??50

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

export default function ProfessionalCareer({draft,onBack}:{draft?:Career;onBack:()=>void}){
 const cloud=useProfessionalSave<ProfessionalSave>(validProfessionalSave)
 const [login,setLogin]=useState<'login'|'register'|'reset'>('login')
 const [tab,setTab]=useState<ProTab>('carreira')
 const [operation,setOperation]=useState(false)
 const block=useRef(false)
 const [feedback,setFeedback]=useState<{error:boolean;text:string}|null>(null)
 const [dismissed,setDismissed]=useState<string>()
 const resultAnchor=useRef<HTMLDivElement>(null)
 const [selected,setSelected]=useState<string>()
 const [confirmErase,setConfirmErase]=useState(false)
 const [name,setName]=useState(draft?.name??'')
 const [nationality,setNationality]=useState(draft?.nationality??'Brasil')
 const [position,setPosition]=useState(draft?.position??'Centroavante')
 const [clubId,setClubId]=useState(draft?.clubId??'')
 const [startAge,setStartAge]=useState<16|17>(draft?.startAge??16)
 const initialClub=clubById(draft?.clubId??'')
 const [clubCountry,setClubCountry]=useState(initialClub?.country??nationality)
 const [clubLeague,setClubLeague]=useState(initialClub?.league??starterLeagueForCountry(nationality)??'')
 const [clubDraw,setClubDraw]=useState(0)
 const [seed]=useState(()=>Math.floor(Math.random()*0xffffffff))

 const record=cloud.record
 const state=record?.state
 const career=state?.career
 const social=career?.lifeState?lifeStateOf(career):undefined
 const decision=state?professionalDecision(state):null
 const busy=operation||cloud.status==='saving'
 const sessionUser=cloud.user?.uid

 useEffect(()=>{setSelected(undefined);setFeedback(null);setTab('carreira');setConfirmErase(false)},[sessionUser])
 useEffect(()=>{setSelected(undefined)},[decision?.id,record?.revision])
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
 const create=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  if(!name.trim()||!startingClub||cloud.status!=='ready')return
  const useDraft=draft&&name.trim()===draft.name&&position===draft.position&&nationality===draft.nationality&&startingClub.id===draft.clubId&&startAge===(draft.startAge??16)
  const source=useDraft?draft:activateStoryPack(createCareer(name.trim(),position,'lenda',seed,draft?.shirtName??name.trim(),draft?.dominantFoot??'Direita',draft?.shirtNumber??10,startingClub.id,nationality,startAge))
  void run(()=>cloud.commit(createProfessionalCareer(source,true),'setup'),'Carreira criada. Seu progresso fica separado do modo sem conta.')
 }
 const pick=(id:string)=>{
  if(!decision||!state||busy||cloud.status!=='ready')return Promise.resolve(false)
  return run(()=>cloud.commit(applyProfessionalChoice(state,id,true),'progress'))
 }
 const chooseAuth=(m:typeof login)=>{setLogin(m);setFeedback(null)}
 const onTab=(value:typeof tab)=>{setTab(value);setSelected(undefined)}
 const displayOutcome=state?.lastOutcome
 const clubArrival=career&&activeClubArrival(career,displayOutcome?.clubArrival)
 const resultKey=displayOutcome?sessionUser+':'+displayOutcome.atDecision:undefined
 const showingResult=!!displayOutcome&&dismissed!==resultKey
 const resultStory=useMemo(()=>showingResult&&career&&!state?.pendingMatch?currentEditorialStory(career):undefined,[showingResult,career,state?.pendingMatch])
 useEffect(()=>{
  if(!showingResult||tab!=='carreira')return
  const frame=requestAnimationFrame(()=>{
   const node=resultAnchor.current
   if(!node)return
   node.focus({preventScroll:true})
   if(window.matchMedia('(max-width: 700px)').matches)node.scrollIntoView({block:'start',behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[resultKey,showingResult,tab])
 const decisionTitle=decision?.title
 const focusMoment=decision?.id.endsWith(':estadio')?'rookie':decision?.id.endsWith(':primeiro-contrato')?'contract':decision?.id.endsWith(':memoria-da-estreia')?'debut':undefined
 const categoryName=decision?({treino:'Treino',elenco:'Elenco',saude:'Saúde','vida-pessoal':'Vida pessoal',imprensa:'Imprensa',clube:'Clube',mercado:'Mercado',carreira:'Carreira'} as Record<string,string>)[decision.category]??decision.category:null

 const season=career?Math.min(40,career.year+1):1
 const progress=state?Math.min(state.seasonProgress,PROFESSIONAL_SEASON_TARGET):0
 const blockOfSeason=Math.min(10,1+Math.floor(progress*10/PROFESSIONAL_SEASON_TARGET))
 const progressPct=Math.round(progress/PROFESSIONAL_SEASON_TARGET*100)
 const socialPoints=[{label:'Amizades',value:socialNumber(social?.friends),Icon:UsersRound},
  {label:'Vestiário',value:socialNumber(social?.lockerRoom),Icon:Footprints}]
 const actualTitles=career?.seasonReports?.flatMap(r=>(r.competitions??[]).filter(c=>c.champion).map(c=>({season:r.season,title:c.name,club:r.club})))??[]
 const travelHeading=!!decisionTitle&&/delegaç|viaj|ônibus|hotel|aeroporto|madrugada/i.test(decisionTitle)
 const decisionHeroArt=decision?.choices[0]?.photo??'training-drill'
 return <div className="vc-console-scene vc-pro-arena"><main className={'vida-craque-shell vc-console vc-pro'+(career?' vc-pro-has-career':'')} aria-label="Modo Profissional">
  <header className="vc-pro-mast">
   {career&&state?<>
    <button type="button" className="vc-pro-lockup" onClick={onBack} disabled={busy} aria-label="Voltar ao Vida de Craque">
     <strong className="vc-pro-vc-mark" aria-hidden="true">VC</strong><span><b>VIDA DE CRAQUE</b><small>MODO PROFISSIONAL</small></span>
    </button>
    <nav className="vc-pro-nav" aria-label="Seções do Profissional">
     {proTabs.map(({key,label,Icon})=><button key={key} type="button" onClick={()=>onTab(key)} aria-pressed={tab===key}><Icon size={21} aria-hidden="true"/> {label}</button>)}
    </nav>
    <div className="vc-pro-round" aria-label={`Temporada ${season}, bloco ${blockOfSeason} de 10`}>
     <CalendarDays size={25} aria-hidden="true"/><span><strong>Temporada {season}</strong><small>Bloco {blockOfSeason} / 10</small></span>
    </div>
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
   <div className="vc-pro-rows"><button type="button" className="vc-pro-primary" disabled={busy} onClick={()=>void run(cloud.refresh)}>Atualizar progresso</button></div>
  </section>}
  {cloud.enabled&&(cloud.status==='ready'||cloud.status==='saving')&&!career&&<section className="vc-pro-panel vc-pro-setup">
   <h2>Crie seu atleta</h2><p>Escolha a posição e o clube de base. Seu save dos outros modos não muda.</p>
   <form onSubmit={create} className="vc-pro-fields">
    <label>Nome do atleta<input value={name} onChange={e=>setName(e.target.value)} maxLength={32} required autoComplete="off"/></label>
    <label>Nacionalidade<select value={nationality} onChange={e=>{setNationality(e.target.value);selectClubCountry(e.target.value)}}>{COUNTRIES.map(country=><option key={country}>{country}</option>)}</select></label>
    <label>Posição<select value={position} onChange={e=>setPosition(e.target.value)}>{POSITIONS.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
    <div className="vc-pro-base-offers">
     <BaseOffers name={name.trim()||'Seu craque'} position={position} shirtNumber={draft?.shirtNumber??10} nationality={nationality}
      startAge={startAge} overall={playerOverall(createCareer(name.trim()||'Seu craque',position,'lenda',seed,'',draft?.dominantFoot??'Direita',10,startingClub?.id,nationality,startAge))}
      country={clubCountry} league={clubLeague} clubOptions={clubs} starterClubId={startingClub?.id??''}
      selectCountry={selectClubCountry} selectLeague={league=>{setClubLeague(league);setClubId('');setClubDraw(0)}}
      rotateClubs={()=>{setClubId('');setClubDraw(n=>n+1)}} selectStarterClub={setClubId} setStartAge={setStartAge}/>
    </div>
    <button type="submit" className="vc-pro-primary" disabled={busy||!startingClub||!name.trim()}>Começar carreira online <ArrowRight size={17}/></button>
   </form>
  </section>}
  {career&&state&&<div className="vc-pro-desk">
   <aside className="vc-pro-status" aria-label="Resumo da carreira">
    <ArenaPlayerPortrait career={career}/>
    <dl className="vc-pro-stats">
     <div className="vc-pro-stat-ovr"><dt>Overall</dt><dd>{playerOverall(career)}</dd></div>
     <div className="vc-pro-stat-fame"><dt>Fama <span className="vc-pro-fame-stars" aria-hidden="true">
      {[0,1,2,3,4].map(i=><Star size={10} key={i} fill={i<Math.floor(fameRating(career)/2)?'currentColor':'none'}/>)}</span></dt>
      <dd>{fameRating(career)}/10</dd></div>
     <div><dt>Temporada</dt><dd>{season}</dd></div>
     <div className="vc-pro-stat-cash"><Coins size={20} aria-hidden="true"/><dt>Caixa</dt><dd>{money.format(career.money)}</dd></div>
    </dl>
    {(career.sponsor||career.bootContract)&&<dl className="vc-pro-partners" aria-label="Acordos comerciais">
     {career.bootContract&&<div className="vc-pro-gear"><Footprints size={27} aria-hidden="true"/><dt>{career.bootContract.untilYear>career.year?'Chuteiras':'Última marca de chuteiras'}</dt>
      <dd>{career.bootContract.brand}{career.bootContract.untilYear>career.year&&<small>até a T{career.bootContract.untilYear}</small>}</dd></div>}
     {career.sponsor&&<div><dt>Patrocínio geral</dt><dd>{career.sponsor}</dd></div>}
    </dl>}
    {socialPoints.map(({label,value,Icon})=><div className="vc-pro-social" key={label}>
     <Icon size={17} aria-hidden="true"/><span>{label}</span><progress value={value} max={100} aria-label={label}/><strong>{value}/100</strong>
    </div>)}
    {social?.car&&<p className="vc-pro-car">Seu carro: <strong>{social.car==='esportivo'?'Esportivo':'Usado'}</strong></p>}
    <div className="vc-pro-progress-meta">
     <p className="vc-pro-saved"><Cloud size={16}/><span>{busy?'Salvando…':'Progresso na conta'}</span><strong>{progressPct}%</strong></p>
     <progress max={PROFESSIONAL_SEASON_TARGET} value={progress} aria-label="Bloco da temporada"/>
    </div>
   </aside>
   <div className="vc-pro-main">
    <header className="vc-pro-feature"><span>VIDA DE CRAQUE</span><h1>Modo Profissional</h1></header>
    {tab==='carreira'&&<div className="vc-pro-panel vc-pro-decision">
     <div className="vc-pro-meter" aria-label="Progresso da carreira" aria-live="polite"><span><CalendarDays size={20} aria-hidden="true"/> {state.decisionCount} decisões na carreira</span><b><InfinityIcon size={22} aria-hidden="true"/> Sem limite diário</b></div>
     {!showingResult&&displayOutcome&&<div className="vc-pro-last-choice" aria-label="Última escolha">
      <Check size={20} aria-hidden="true"/><span><strong>ÚLTIMA ESCOLHA</strong><small>{displayOutcome.title}</small></span>
      <span className="vc-pro-last-status">Decisão tomada <ArrowRight size={16} aria-hidden="true"/></span>
     </div>}
     {showingResult&&displayOutcome?<div ref={resultAnchor} tabIndex={-1} className="vc-pro-result-anchor">
       {displayOutcome.match?.status==='live'?<ProfessionalMatchBoard key={resultKey} match={displayOutcome.match} title={displayOutcome.title}
         detail={displayOutcome.summary} onContinue={()=>setDismissed(resultKey)}/>:
       <DecisionConsequence key={resultKey} career={career} title={displayOutcome.title} detail={displayOutcome.summary}
        choice={displayOutcome.choice} tone={displayOutcome.tone} impacts={state.pendingMatch?[]:career.decisionPresentation?.impacts??[]}
        teamTitles={state.pendingMatch?undefined:career.decisionPresentation?.teamTitles} trophyScope="professional"
        feature={displayOutcome.match||clubArrival?<>{displayOutcome.match&&<ProfessionalMatchBoard match={displayOutcome.match} title={displayOutcome.title} detail={displayOutcome.summary}/>}
         {clubArrival&&<ClubArrivalScreen career={career} arrival={clubArrival}/>}</>:undefined}
        story={resultStory} onContinue={()=>setDismissed(resultKey)} onOpenJournal={()=>onTab('jornal')}/>}
     </div>:null}
     {!showingResult&&(!decision?<><h2>Seu legado ficou registrado</h2><p>Confira as temporadas e as notícias que marcaram sua carreira.</p></>:
      decision.celebration?<GoalCelebration key={decision.id} moment={decision.celebration} title={decision.title}
       context={decision.context} choices={decision.choices} selected={selected} onSelect={setSelected}
       disabled={busy||cloud.status!=='ready'} onConfirm={id=>void pick(id)}/>:
      decision.match?<ProfessionalMatchBoard key={decision.id} match={decision.match} title={decision.title}
       detail={decision.context} choices={decision.choices} selected={selected} onSelect={setSelected}
       disabled={busy||cloud.status!=='ready'} onConfirm={()=>{if(selected)void pick(selected)}}/>:
      decision.event?.quick?<QuickDecision key={decision.id} disabled={busy||cloud.status!=='ready'} event={decision.event}
       onSelect={index=>pick(decision.choices[index].id)}/>:
      decision.event?<section aria-labelledby="vc-pro-decision-title"><span className="vc-pro-tag">{categoryName}</span>
       <h2 id="vc-pro-decision-title">{decisionTitle}</h2><p>{decision.context}</p>
       <fieldset className="vc-pro-sponsor" disabled={busy||cloud.status!=='ready'}>
        <SponsorOffers key={decision.id} event={decision.event} onSelect={index=>void pick(decision.choices[index].id)}/>
       </fieldset></section>:
      <section className={'vc-pro-decision-standard'+(focusMoment?' vc-moment-focus':'')} aria-labelledby="vc-pro-decision-title">
       {isNationalMoment(decision.id)?<NationalMomentHeading career={career} id={decision.id} title={decision.title} story={decision.context} headingId="vc-pro-decision-title"/>:focusMoment?<CareerMomentHero kind={focusMoment} headingId="vc-pro-decision-title" title={focusMoment==='rookie'?'Conquiste sua vaga':decision.title} description={decision.context} club={focusMoment==='debut'?career.debutMemory?.club:career.club} season={focusMoment==='debut'?career.debutMemory?.season:season}/>:<div className="vc-pro-decision-heading">
        <span className="vc-pro-heading-art" aria-hidden="true">{travelHeading?<img className="vc-pro-heading-photo" src={travelArt} alt=""/>:<CareerPhoto scene={decisionHeroArt}/>}</span>
        <span className="vc-pro-tag">{decision.category==='saude'&&<HeartPulse size={16} aria-hidden="true"/>}{categoryName}</span>
        <h2 id="vc-pro-decision-title">{decisionTitle}</h2>
        <p className="vc-pro-decision-meta"><MapPin size={16} aria-hidden="true"/> Temporada {season} · Bloco {blockOfSeason}/10 · {career.club}</p>
        <p>{decision.context.replace(/^Temporada \d+ · bloco \d+\/10 · [^.]+\.\s*/i,'')}</p>
       </div>}
       <div className="vc-pro-choices" aria-label="Escolhas da carreira">{decision.choices.map((c,i)=><button key={c.id} type="button"
        aria-pressed={selected===c.id} disabled={busy||cloud.status!=='ready'} onClick={()=>setSelected(c.id)}>
        <ProChoiceCopy choice={c} index={i}/>
       </button>)}</div>
       <div className="vc-pro-confirm"><button type="button" className="vc-pro-primary" disabled={!selected||busy||cloud.status!=='ready'} onClick={()=>{if(selected)pick(selected)}}>
        <Check size={21} aria-hidden="true"/> Confirmar decisão <ArrowRight size={20} aria-hidden="true"/>
       </button></div>
       {state.decisionCount===0&&<p className="vc-pro-press-note"><Newspaper size={16} aria-hidden="true"/> As manchetes aparecem aqui depois de acontecimentos importantes.</p>}
      </section>)}
    </div>}
    {tab==='jornal'&&<WorldPressDesk career={career}/>}
    {tab==='diario'&&<section className="vc-pro-panel"><h2>Marcos da carreira</h2>
     {(career.sponsor||career.bootContract)&&<details className="vc-pro-contracts"><summary>Meus contratos de imagem e chuteiras</summary>
       <SponsorshipDesk career={career} event={decision?.event??null}/></details>}
     {career.history.length?<ol className="vc-pro-history">{career.history.slice(-35).reverse().map((x,i)=><li key={i}><span>{x.age} anos</span><strong>{x.title}</strong><p>{x.outcome}</p></li>)}</ol>:<p>Seu diário começa na primeira decisão.</p>}
    </section>}
    {tab==='conquistas'&&<section className="vc-pro-panel vc-pro-achievements">
     <h2>Conquistas</h2><p>{career.trophies} {career.trophies===1?'título coletivo':'títulos coletivos'} · {career.awards?.length??0} prêmios registrados</p>
     {actualTitles.length>0&&<><h3>Títulos do clube</h3><ol className="vc-pro-history">{[...actualTitles].reverse().map((x,i)=><li key={x.season+'-'+i}><span>Temporada {x.season} · {x.club}</span><strong>{x.title}</strong></li>)}</ol></>}
     {!!career.awards?.length&&<><h3>Prêmios individuais</h3><ol className="vc-pro-history">{[...career.awards].reverse().map((x,i)=><li key={x.season+'-'+i}><span>Temporada {x.season}</span><strong>{x.title}</strong></li>)}</ol></>}
     {!actualTitles.length&&!career.awards?.length&&<p>As conquistas aparecem aqui ao longo da sua carreira.</p>}
    </section>}
   </div>
  </div>}
  {career&&cloud.user?.emailVerified&&<div className="vc-pro-session"><button type="button" className="vc-pro-secondary" onClick={()=>void run(cloud.signOut)} disabled={busy}>Sair da conta</button></div>}
  {career&&cloud.status==='ready'&&<details className="vc-pro-data">
   <summary>Gerenciar este save</summary>
   {!confirmErase?<button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>setConfirmErase(true)}>Apagar carreira Profissional</button>:
    <form onSubmit={e=>{e.preventDefault();const value=String(new FormData(e.currentTarget).get('confirm-password')??'');void run(async()=>{await cloud.deleteProfessional(value);setConfirmErase(false)},'Carreira Profissional apagada. Sua conta e seus outros saves continuam ativos.')}}>
     <p>Isso apaga a trajetória do Profissional da sua conta. Não apaga sua conta nem a carreira sem cadastro.</p>
     <label>Confirme com a senha da conta<input name="confirm-password" type="password" autoComplete="current-password" required maxLength={128}/></label>
     <div className="vc-pro-rows"><button type="submit" className="vc-pro-secondary" disabled={busy}>Apagar minha carreira</button><button type="button" className="vc-pro-secondary" onClick={()=>setConfirmErase(false)} disabled={busy}>Cancelar</button></div>
    </form>}
  </details>}
  {feedback&&<p className="vc-pro-feedback" role={feedback.error?'alert':'status'}>{feedback.text}</p>}
  <footer className="vc-pro-foot"><ShieldCheck size={15} aria-hidden="true"/> Simulação independente • Seu jogo sem conta continua separado.</footer>
 </main></div>
}
