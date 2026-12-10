import LifestylePicker, { LifestyleSummary } from './LifestylePicker'
import { HOBBIES, PERSONALITIES, type Lifestyle } from './lifestyle'
import { useEffect, useMemo, useRef, useState, type Dispatch, type KeyboardEvent, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, RefreshCw, Search, ShieldCheck, Sparkles, Trophy, BriefcaseBusiness, Crown, Gamepad2, Goal, Rocket, Scale, UserRound, IdCard, Shield, Users, Activity, CirclePlay, Globe2, Target, Pencil, X, Zap } from 'lucide-react'
import { COUNTRIES, leaguesForCountry, clubsForLeague, clubDifficulty, BRAZIL_SEASON, MIXED_BRAZIL_LEAGUE, type Club } from './clubs'
import { FEET, MODES, POSITIONS, AGENT_OPTIONS, initialPlayerStats, playerOverall, shirtLabel, type Foot, type Mode, type AgentType } from './engine'
import { CraqueCrest } from './CareerHub'
import PlayerJersey from './PlayerJersey'
import CareerPhoto from './CareerPhoto'
import CountryFlag from './CountryFlag'
import SigningPortrait from './SigningPortrait'
import AthletePortrait from './AthletePortrait'
import { DEFAULT_ATHLETE_APPEARANCE, FACIAL_HAIR, HAIRCUTS, HAIR_COLORS, SKIN_TONES, type AthleteAppearance } from './athlete-appearance'
import './athlete-appearance.css'
import './career-setup.css'
import './career-signing-desktop.css'
import './career-identity-desktop.css'

export type SetupMode=Mode|'profissional'
type Props = {
  name:string;setName:Dispatch<SetStateAction<string>>
  shirtName:string;setShirtName:Dispatch<SetStateAction<string>>
  shirtNumber:number;setShirtNumber:Dispatch<SetStateAction<number>>
  foot:Foot;setFoot:Dispatch<SetStateAction<Foot>>
  position:string;setPosition:Dispatch<SetStateAction<string>>
  nationality:string;selectNationality:(value:string)=>void
  country:string;league:string;clubOptions:Club[];starterClubId:string
  startAge:16|17;setStartAge:Dispatch<SetStateAction<16|17>>
  selectCountry:(value:string)=>void;selectLeague:(value:string)=>void
  rotateClubs:()=>void;selectStarterClub:(id:string)=>void
  agent:AgentType;setAgent:Dispatch<SetStateAction<AgentType>>
  lifestyle:Lifestyle;setLifestyle:Dispatch<SetStateAction<Lifestyle>>
  mode:SetupMode;setMode:Dispatch<SetStateAction<SetupMode>>;professional?:boolean
  appearance?:AthleteAppearance;setAppearance?:Dispatch<SetStateAction<AthleteAppearance>>
  onStart:()=>void;onBackToCover:()=>void;onExit:()=>void
}
const FIELD_POSITIONS=[
  {id:'Ponta esquerda',short:'PE',x:19,y:20},
  {id:'Centroavante',short:'CA',x:50,y:11},
  {id:'Segundo atacante',short:'SA',x:72,y:35},
  {id:'Ponta direita',short:'PD',x:81,y:20},
  {id:'Meia ofensivo',short:'MEI',x:39,y:33},
  {id:'Meia central',short:'MC',x:49,y:48},
  {id:'Meia esquerda',short:'ME',x:16,y:48},
  {id:'Meia direita',short:'MD',x:84,y:48},
  {id:'Volante',short:'VOL',x:50,y:62},
  {id:'Lateral esquerdo',short:'LE',x:18,y:70},
  {id:'Zagueiro',short:'ZAG',x:50,y:77},
  {id:'Lateral direito',short:'LD',x:82,y:70},
  {id:'Goleiro',short:'GOL',x:50,y:92},
] as const
const STEP_ICONS={identity:IdCard,position:Target,club:Shield,agent:Users,lifestyle:Activity,start:CirclePlay}
const NATIONALITY_ORDER=['Brasil','Alemanha','Argentina','Países Baixos','Portugal','Espanha','França','Estados Unidos','Inglaterra','Itália','Japão']
const countryPriority=(name:string)=>NATIONALITY_ORDER.indexOf(name)<0?NATIONALITY_ORDER.length:NATIONALITY_ORDER.indexOf(name)
const searchKey=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim()
const MOBILE_QUERY='(max-width: 690px)'
const SIGNING_DESKTOP_QUERY='(min-width: 1024px)'
const MODE_ICON={rapido:Rocket,carreira:BriefcaseBusiness,lenda:Crown,profissional:Trophy}
const STAGES=[
  {id:'identity',label:'Identidade'},{id:'position',label:'Posição em campo'},
  {id:'club',label:'Seu clube'},{id:'agent',label:'Seu representante'},{id:'lifestyle',label:'Fora de campo'},{id:'start',label:'Início'},
] as const
type Step=typeof STAGES[number]['id']

export default function CareerSetup(props:Props){
 const [step,setStep]=useState<Step>('identity')
 const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia(MOBILE_QUERY).matches)
 const mobileHeading=useRef<HTMLHeadingElement>(null)
 const stageHeading=useRef<HTMLHeadingElement>(null)
 const kitDialog=useRef<HTMLDialogElement>(null)
 const modeGroup=useRef<HTMLDivElement>(null)
 const appearanceDialog=useRef<HTMLDialogElement>(null)
 const [localAppearance,setLocalAppearance]=useState<AthleteAppearance>(DEFAULT_ATHLETE_APPEARANCE)
 const appearance=props.appearance??localAppearance
 const setAppearance=props.setAppearance??setLocalAppearance
 const updateAppearance=<K extends keyof AthleteAppearance>(key:K,value:AthleteAppearance[K])=>
  setAppearance(previous=>({...previous,[key]:value}))
 useEffect(()=>{
  const query=window.matchMedia(MOBILE_QUERY)
  const update=()=>setMobile(query.matches)
  update()
  query.addEventListener('change',update)
  return ()=>query.removeEventListener('change',update)
 },[])
 const stages=mobile?STAGES:STAGES.filter(stage=>stage.id!=='position')
 const activeStep=!mobile&&step==='position'?'identity':step
 const stepIndex=stages.findIndex(stage=>stage.id===activeStep)
 const goToStep=(next:Step)=>{
  setStep(next)
  if(mobile)requestAnimationFrame(()=>{
   mobileHeading.current?.focus({preventScroll:true})
   mobileHeading.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
  else if(window.matchMedia(SIGNING_DESKTOP_QUERY).matches)requestAnimationFrame(()=>{
   stageHeading.current?.focus({preventScroll:true})
   if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'})
  })
 }
 const modes:readonly {id:SetupMode;name:string}[]=props.professional?[...MODES,{id:'profissional',name:'Profissional'}]:MODES
 const pickMode=(e:KeyboardEvent<HTMLButtonElement>,index:number)=>{
  const direction=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:e.key==='ArrowRight'||e.key==='ArrowDown'?1:0
  if(!direction)return
  e.preventDefault()
  const next=(index+direction+modes.length)%modes.length
  props.setMode(modes[next].id)
  modeGroup.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
 }
 const [search,setSearch]=useState('')
 const countries=useMemo(()=>COUNTRIES.filter(c=>searchKey(c+(c==='Países Baixos'?' Holanda':'')).includes(searchKey(search))).sort((a,b)=>countryPriority(a)-countryPriority(b)),[search])
 const currentClubs=props.clubOptions
 const selectedClub=currentClubs.find(c=>c.id===props.starterClubId)
 const displayName=shirtLabel(props.name,props.shirtName)
 const validIdentity=props.name.trim().length>0&&props.position.length>0
 const initialOverall=playerOverall({stats:initialPlayerStats(props.position,props.foot)})
 const position=FIELD_POSITIONS.find(item=>item.id===props.position)?.short??props.position
 const positionCard=<div className="vc-create-card vc-create-position">
   {!mobile&&<div className="vc-create-card-heading"><span><Target size={21} aria-hidden="true"/></span><h3>Posição em campo</h3></div>}
   <p className="vc-create-caption">Selecione onde você quer atuar.</p>
   <div className="vc-tactical-pitch" role="radiogroup" aria-label="Posição no campo">
    <div className="vc-pitch-midline"/><div className="vc-pitch-center"/><div className="vc-pitch-box top"/><div className="vc-pitch-box bottom"/>
    {FIELD_POSITIONS.map(pos=><button key={pos.id} type="button" role="radio" aria-label={pos.id}
     aria-checked={props.position===pos.id} className={'vc-pitch-point '+(props.position===pos.id?'chosen':'')}
     style={{left:pos.x+'%',top:pos.y+'%'}} onClick={()=>props.setPosition(pos.id)}>{pos.short}</button>)}
   </div>
   <label className="vc-position-list">Todas as posições
    <select value={props.position} onChange={e=>props.setPosition(e.target.value)}>
     {(['Defesa','Meio-campo','Ataque'] as const).map(group=><optgroup key={group} label={group}>
      {POSITIONS.filter(p=>p.group===group).map(p=><option key={p.name}>{p.name}</option>)}
     </optgroup>)}
    </select>
   </label>
   <div className="vc-position-summary"><Zap className="vc-identity-bolt" size={24} aria-hidden="true"/><span>Posição escolhida</span><strong>{props.position}</strong></div>
  </div>
 return <section className="vc-create" data-setup-step={activeStep} aria-label="Crie seu jogador">
  {mobile?<div className="vc-mobile-step-heading">
   <span>Criação do atleta · {stepIndex+1} de {stages.length}</span>
   <h2 ref={mobileHeading} tabIndex={-1}>{stages[stepIndex].label}</h2>
   <progress aria-label="Progresso da criação" value={stepIndex+1} max={stages.length}/>
  </div>:<>
  <div className="vc-create-heading">
    <div className="vc-signing-heading-copy">
     <span className="vc-signing-mark" aria-hidden="true"><Goal size={31}/><span>VC</span></span>
     <div><p className="vc-create-kicker"><Sparkles size={15}/> MODO CARREIRA</p>
      <h2 ref={stageHeading} tabIndex={-1}>Crie sua <span className="vc-signing-title-extra">própria </span><em>lenda</em></h2>
      <p>Personalize o atleta, escolha onde começar e escreva sua história no futebol.</p>
     </div>
    </div>
    <div className="vc-create-meta"><div className="vc-create-current" aria-live="polite" aria-label={'Etapa '+(stepIndex+1)+' de '+stages.length}>
     Etapa <strong>{String(stepIndex+1).padStart(2,'0')}</strong> / {String(stages.length).padStart(2,'0')}
     <span className="vc-signing-progress" aria-hidden="true">{stages.map((stage,i)=><i key={stage.id} className={i<=stepIndex?'is-filled':''}/>)}</span></div><button className="vc-identity-exit" type="button" onClick={props.onExit}><X size={17}/> Sair</button></div>
  </div>
  <nav aria-label="Etapas da criação" className="vc-create-steps">
   {stages.map((stage,i)=>{const Icon=STEP_ICONS[stage.id];return <button key={stage.id} type="button" disabled={i>stepIndex} onClick={()=>goToStep(stage.id)}
    className={i===stepIndex?'is-active':i<stepIndex?'is-done':''} aria-current={i===stepIndex?'step':undefined}>
    <span className="vc-step-number">{i<stepIndex?<Check size={15}/>:i+1}</span><Icon className="vc-identity-step-icon" size={21} aria-hidden="true"/><span>{stage.label}</span></button>})}
  </nav></>}
  {activeStep==='identity'&&<div className="vc-create-columns">
   <div className="vc-create-card vc-create-identity">
     {!mobile&&<div className="vc-create-card-heading"><span className="vc-identity-stripes" aria-hidden="true">01</span><h3>Identidade</h3></div>}
     <div className="vc-shirt-stage"><div className="vc-shirt-aura"/><PlayerJersey name={displayName} number={props.shirtNumber}/><DesktopKit name={displayName} number={props.shirtNumber}/><div className="vc-shirt-caption">SEU UNIFORME · VISUALIZAÇÃO AO VIVO</div></div>
     <button type="button" className="vc-kit-open" onClick={()=>kitDialog.current?.showModal()}><Pencil size={17}/> Personalizar camisa</button>
     <dialog className="vc-kit-dialog" ref={kitDialog} aria-labelledby="vc-kit-title">
      <form method="dialog"><button type="submit" aria-label="Fechar personalização"><X size={19}/></button></form>
      <h3 id="vc-kit-title">Personalizar camisa</h3>
      <PlayerJersey name={displayName} number={props.shirtNumber}/>
      <div className="vc-kit-edit"><label htmlFor="vc-kit-name">Nome da camisa</label>
       <input id="vc-kit-name" maxLength={18} value={props.shirtName} placeholder="Seu apelido" onChange={e=>props.setShirtName(e.target.value)}/>
       <label htmlFor="vc-kit-number">Número</label>
       <input id="vc-kit-number" type="number" min={1} max={99} value={props.shirtNumber} onChange={e=>props.setShirtNumber(Math.min(99,Math.max(1,Math.round(Number(e.target.value))||1)))}/>
      </div><form method="dialog"><button type="submit" className="vc-kit-save">Concluir</button></form>
     </dialog>
     <div className="vc-create-fields">
       <label htmlFor="vc-real-name">Nome do jogador</label>
       <input id="vc-real-name" maxLength={32} autoComplete="off" placeholder="Seu nome" value={props.name} onChange={e=>props.setName(e.target.value)}/>
       <div className="vc-fields-row">
        <div><label htmlFor="vc-shirt-name">Nome da camisa</label><input id="vc-shirt-name" maxLength={18} placeholder="Seu apelido" value={props.shirtName} onChange={e=>props.setShirtName(e.target.value)}/></div>
        <div><label htmlFor="vc-shirt-number">Número</label><input id="vc-shirt-number" type="number" min={1} max={99} value={props.shirtNumber} onChange={e=>props.setShirtNumber(Math.min(99,Math.max(1,Math.round(Number(e.target.value))||1)))}/></div>
       </div>
       <div className="vc-identity-selects">
        <label>Idade<select aria-label="Idade inicial na identidade" value={props.startAge} onChange={e=>props.setStartAge(e.target.value==='17'?17:16)}><option value={16}>16 anos</option><option value={17}>17 anos</option></select></label>
        <label>Perna dominante<select aria-label="Perna dominante na identidade" value={props.foot} onChange={e=>props.setFoot(e.target.value as Foot)}>{FEET.map(f=><option key={f}>{f}</option>)}</select></label>
       </div>
       <label id="vc-foot-label">Perna dominante</label>
       <div className="vc-foot-options" role="radiogroup" aria-labelledby="vc-foot-label">
        {FEET.map(f=><button type="button" role="radio" aria-checked={props.foot===f} className={props.foot===f?'chosen':''} key={f} onClick={()=>props.setFoot(f)}>{f}</button>)}
       </div>
       {mobile&&<div className="vc-mobile-nationality">
        <label htmlFor="vc-mobile-nation">Nacionalidade</label>
        <div className="vc-country-select"><CountryFlag country={props.nationality}/>
         <select id="vc-mobile-nation" value={props.nationality} onChange={e=>props.selectNationality(e.target.value)}>
          {COUNTRIES.map(country=><option key={country} value={country}>{country}</option>)}
         </select>
        </div>
       </div>}
     </div>
   </div>
   {!mobile&&<><div className="vc-create-card vc-create-nations">
    <div className="vc-create-card-heading"><span><Globe2 size={21} aria-hidden="true"/></span><h3>Nacionalidade</h3></div>
    <label htmlFor="vc-nation-search" className="vc-visually-hidden">Pesquisar país</label>
    <div className="vc-country-search"><Search size={18}/><input id="vc-nation-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar país..."/></div>
    <div className="vc-country-list" role="radiogroup" aria-label="Nacionalidade">
     {countries.map(c=><button type="button" key={c} role="radio" aria-checked={props.nationality===c}
      className={props.nationality===c?'chosen':''} onClick={()=>props.selectNationality(c)}>
      <CountryFlag country={c}/><span>{c}</span>{props.nationality===c&&<Check size={16}/>}</button>)}
     {countries.length===0&&<p className="vc-country-empty">Nenhum país encontrado.</p>}
    </div>
    <p className="vc-create-help">A liga inicial segue sua nacionalidade. Na etapa do clube, você pode mudar o país se quiser começar fora.</p>
   </div>
   {positionCard}</>}
  </div>}
  {activeStep==='position'&&positionCard}
  {activeStep==='club'&&<div className="vc-next-stage">
    <div className="vc-next-stage-intro vc-arena-club-intro"><span className="vc-create-kicker vc-arena-setup-kicker">OLHEIRO DA BASE</span>{!mobile&&<h3>Escolha onde sua carreira começa</h3>}<p>A liga inicial segue sua nacionalidade. Para começar fora, mude o país do clube.</p></div>
    {mobile&&<div className="vc-base-player" aria-label="Resumo do atleta">
     <div className="vc-base-overall"><span>Overall</span><strong>{initialOverall}</strong></div>
     <div className="vc-base-player-identity"><strong>{displayName}</strong>
      <span className="vc-country-inline"><CountryFlag country={props.nationality}/> #{props.shirtNumber} {position} · {props.startAge} anos</span>
     </div>
    </div>}
    <div className="vc-league-controls">
      <div><label htmlFor="vc-start-country">País do clube</label><select id="vc-start-country" value={props.country} onChange={e=>props.selectCountry(e.target.value)}>{COUNTRIES.map(c=><option key={c}>{c}</option>)}</select></div>
      <div><label htmlFor="vc-start-league">Liga</label><select id="vc-start-league" value={props.league} onChange={e=>props.selectLeague(e.target.value)}>{leaguesForCountry(props.country).map(l=><option key={l}>{l}</option>)}</select></div>
    </div>
    <div className="vc-age-choice">
      <div><strong>Com quantos anos começa?</strong><small>Sua carreira começa nas categorias de base.</small></div>
      <div role="radiogroup" aria-label="Idade inicial">
        {([16,17] as const).map(age=><button key={age} type="button" role="radio" aria-checked={props.startAge===age} className={props.startAge===age?'chosen':''} onClick={()=>props.setStartAge(age)}>{age} anos</button>)}
      </div>
    </div>
    <div className="vc-clubs-heading"><div><h4>{mobile?'Ofertas de base':currentClubs.length+' clubes sorteados para começar'}</h4><p>{props.league===MIXED_BRAZIL_LEAGUE?'Dois clubes por divisão, com elencos do Brasileirão de 2027.':props.country==='Brasil'?`Clubes confirmados para ${BRAZIL_SEASON}.`:'Compare a dificuldade para encontrar mais chances de ganhar minutos.'}</p></div>{clubsForLeague(props.country,props.league).length>currentClubs.length&&<button type="button" onClick={props.rotateClubs}><RefreshCw size={16}/> Sortear novamente</button>}</div>
    <div className="vc-club-grid" role="radiogroup" aria-label="Clube de base">
      {currentClubs.map(club=><button type="button" role="radio" aria-checked={props.starterClubId===club.id} className={props.starterClubId===club.id?'chosen':''} data-division={club.country==='Brasil'?(club.league==='Série B'?'B':'A'):undefined} key={club.id} onClick={()=>props.selectStarterClub(club.id)}>
        <CraqueCrest name={club.name} size={52}/>
        <strong>{club.name}</strong>
        <span className="vc-club-league"><CountryFlag country={club.country}/> {club.country==='Brasil'&&club.league==='Brasileirão'?'Série A':club.league}</span>
        <small>{clubDifficulty(club).difficulty} · {clubDifficulty(club).description}</small>
        {props.starterClubId===club.id&&<Check className="vc-club-check" size={19}/>}
      </button>)}
    </div>
    <div className="vc-base-info"><ShieldCheck size={18}/><span>Você começará aos <strong>{props.startAge} anos</strong> como reserva no <strong>{selectedClub?.name||'clube escolhido'}</strong>. {selectedClub?clubDifficulty(selectedClub).description+'. ':''}Os times mais fortes exigem mais confiança do treinador para conquistar espaço.</span></div>
  </div>}
  {activeStep==='agent'&&<section className="vc-agent-stage" aria-label="Escolha quem vai representar seu jogador">
    <div className="vc-next-stage-intro"><span className="vc-create-kicker">AS PESSOAS POR TRÁS DO CRAQUE</span>
      <h3>Quem vai cuidar da sua carreira?</h3>
      <p>Seu representante interfere nas propostas, comissões, decisões familiares e notícias. Você pode trocar de empresário ao longo da carreira.</p>
    </div>
    <div className="vc-agent-grid" role="radiogroup" aria-label="Representante do atleta">
     {AGENT_OPTIONS.map(option=><button type="button" key={option.id} role="radio" aria-checked={props.agent===option.id}
       className={'vc-agent-card '+(props.agent===option.id?'chosen':'')} onClick={()=>props.setAgent(option.id)}>
       <span className="vc-agent-card-top"><span className="vc-agent-avatar" data-agent={option.id} aria-hidden="true"/><span><strong>{option.name}</strong><small>{option.description}</small></span>{props.agent===option.id&&<Check size={18}/>}</span>
       <span className="vc-agent-effects"><em>✓ {option.benefit}</em><em>! {option.cost}</em></span>
     </button>)}
    </div>
   </section>}
  {activeStep==='lifestyle'&&<section className="vc-lifestyle-stage">
   {!mobile&&<h3>Quem é seu jogador fora de campo?</h3>}
   <p>Monte seu perfil. Personalidade e hobby abrem histórias diferentes, mas quem toma as decisões é você.</p>
   <LifestylePicker value={props.lifestyle} onChange={props.setLifestyle} namePrefix="criacao"/>
  </section>}
  {activeStep==='start'&&<div className="vc-last-stage">
    {props.mode==='lenda'&&!mobile?
     <div className="vc-last-shirt vc-lenda-signing-portrait"><AthletePortrait appearance={appearance} number={props.shirtNumber}/></div>:
     <SigningPortrait name={displayName} number={props.shirtNumber}/>}
    <div className="vc-last-content">
      <div className="vc-signing-header">
       <div><span className="vc-create-kicker">Ficha de estreia</span><h3>{props.name.trim()||'Seu craque'}</h3>
        <p className="vc-country-inline"><CountryFlag country={props.nationality}/> {props.nationality} · {props.position} · {props.startAge} anos</p></div>
       <div className="vc-start-overall"><span>Overall inicial</span><strong>{initialOverall}</strong></div>
      </div>
      {selectedClub&&<div className="vc-signing-club"><CraqueCrest name={selectedClub.name} size={43}/>
       <span><strong>{selectedClub.name}</strong><small>Clube de base · Começa como reserva</small></span></div>}
      <div className="vc-signing-compact-facts">
       <p>Representante <strong>{AGENT_OPTIONS.find(x=>x.id===props.agent)?.name}</strong></p>
       <LifestyleSummary value={props.lifestyle}/>
      </div>
      <dl className="vc-signing-facts">
       <div><dt><UserRound size={22} aria-hidden="true"/>Representante</dt><dd>{AGENT_OPTIONS.find(x=>x.id===props.agent)?.name}</dd></div>
       <div><dt><Scale size={22} aria-hidden="true"/>Personalidade</dt><dd>{PERSONALITIES.find(x=>x.id===props.lifestyle.personality)?.label}</dd></div>
       <div><dt><Gamepad2 size={22} aria-hidden="true"/>Hobby</dt><dd>{HOBBIES.find(x=>x.id===props.lifestyle.hobby)?.label}</dd></div>
      </dl>
      <h4>Ritmo da carreira</h4><div className={'vc-mode-choices'+(props.professional?' vc-mode-choices-pro':'')} role="radiogroup" ref={modeGroup} aria-label="Modo de carreira">
       {modes.map((m,i)=>{
        const Icon=MODE_ICON[m.id], selected=props.mode===m.id
        return <button type="button" role="radio" aria-checked={selected} tabIndex={selected?0:-1} className={selected?'chosen':''} key={m.id}
         onKeyDown={e=>pickMode(e,i)} onClick={()=>props.setMode(m.id)}>
         <span className="vc-mode-thumb"><CareerPhoto scene={m.id==='rapido'?'training-drill':m.id==='carreira'?'coach-talk':'trophy'}/></span>
         <span className="vc-signing-mode-select" aria-hidden="true">{selected&&<Check size={15}/>}</span>
         <span className="vc-signing-mode-copy"><Icon size={24} aria-hidden="true"/><span>
          <strong>{m.name}</strong><span>{m.id==='rapido'?'Histórias mais curtas':m.id==='carreira'?'Mais histórias sorteadas':m.id==='profissional'?'Conta e carreira longa':'O maior banco offline'}</span>
         </span></span>
        </button>
       })}
      </div>
      {props.mode==='lenda'&&<>
       <button type="button" className="vc-appearance-open" aria-haspopup="dialog" onClick={()=>appearanceDialog.current?.showModal()}>
        {mobile?<span aria-hidden="true"><AthletePortrait appearance={appearance} number={props.shirtNumber}/></span>:<Pencil size={18} aria-hidden="true"/>}
        <span><strong>Personalizar aparência</strong><small>Exclusivo do modo Lenda</small></span><ChevronRight size={18} aria-hidden="true"/>
       </button>
       <dialog className="vc-appearance-dialog" ref={appearanceDialog} aria-labelledby="vc-appearance-title">
        <div className="vc-appearance-dialog-header">
         <div><span>Modo Lenda</span><h2 id="vc-appearance-title">Visual do atleta</h2></div>
         <form method="dialog"><button type="submit" aria-label="Fechar visual"><X size={20} aria-hidden="true"/></button></form>
        </div>
        <div className="vc-appearance-edit">
         <AthletePortrait appearance={appearance} number={props.shirtNumber}/>
         <div className="vc-appearance-fields">
          <div><label htmlFor="vc-appearance-skin">Tom de pele</label><select id="vc-appearance-skin" value={appearance.skin} onChange={e=>updateAppearance('skin',e.target.value as AthleteAppearance['skin'])}>
           {SKIN_TONES.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </select></div>
          <div><label htmlFor="vc-appearance-haircut">Corte de cabelo</label><select id="vc-appearance-haircut" value={appearance.haircut} onChange={e=>updateAppearance('haircut',e.target.value as AthleteAppearance['haircut'])}>
           {HAIRCUTS.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </select></div>
          <div><label htmlFor="vc-appearance-hair-color">Cor do cabelo</label><select id="vc-appearance-hair-color" value={appearance.hairColor} onChange={e=>updateAppearance('hairColor',e.target.value as AthleteAppearance['hairColor'])}>
           {HAIR_COLORS.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </select></div>
          <div><label htmlFor="vc-appearance-facial-hair">Barba e bigode</label><select id="vc-appearance-facial-hair" value={appearance.facialHair} onChange={e=>updateAppearance('facialHair',e.target.value as AthleteAppearance['facialHair'])}>
           {FACIAL_HAIR.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
          </select></div>
         </div>
        </div>
        <p>O retrato aparece no perfil do atleta. O visual não muda seus atributos.</p>
        <div className="vc-appearance-actions">
         <button type="button" onClick={()=>setAppearance(DEFAULT_ATHLETE_APPEARANCE)}>Restaurar padrão</button>
         <form method="dialog"><button type="submit"><Check size={17} aria-hidden="true"/> Concluir</button></form>
        </div>
       </dialog>
      </>}
    </div>
  </div>}
  <footer className={'vc-create-footer'+(activeStep==='start'?' vc-signing-footer':'')}>
    <p><ShieldCheck size={17}/> {props.mode==='profissional'?'Requer uma conta verificada. Seu progresso fica salvo na nuvem, separado dos modos locais.':'Sem cadastro, sem custo. Suas partidas são simuladas e seu progresso fica salvo neste navegador.'}</p>
    <div className="vc-create-actions">
     {stepIndex===0&&<button type="button" className="vc-create-back vc-identity-back" onClick={props.onBackToCover}><ArrowLeft size={18}/> Voltar</button>}
     {stepIndex>0&&<button type="button" className="vc-create-back" onClick={()=>goToStep(stages[stepIndex-1].id)}><ArrowLeft size={18}/> Voltar</button>}
     {stepIndex<stages.length-1?<button type="button" className="vc-create-next" disabled={activeStep==='identity'&&!validIdentity||activeStep==='club'&&!selectedClub} onClick={()=>goToStep(stages[stepIndex+1].id)}>
       {activeStep==='position'?'Confirmar posição':<><span className="vc-create-next-short">Continuar</span><span className="vc-create-next-wide">Próxima etapa</span></>} <ArrowRight size={18}/></button>:
       <button type="button" className="vc-create-next" onClick={props.onStart}><Trophy size={18}/><span className="vc-signing-start-short">{props.mode==='profissional'?'Ir para o Profissional':'Começar carreira'}</span><span className="vc-signing-start-wide">{props.mode==='profissional'?'Ir para o Profissional':'Iniciar jornada'}</span><ChevronRight size={18}/></button>}
    </div>
  </footer>
 </section>
}

function DesktopKit({name,number}:{name:string;number:number}){
 const [failed,setFailed]=useState(false)
 const label=name.toLocaleUpperCase('pt-BR')
 return <div className="vc-kit-render" role="img" aria-label={'Camisa '+number+' de '+name}>
  {failed?<PlayerJersey name={name} number={number}/>:<>
   <picture aria-hidden="true">
    <source media="(min-width:1024px)" srcSet={import.meta.env.BASE_URL+'vida-de-craque-media/camisa-identidade.webp'}/>
    <img alt="" onError={()=>setFailed(true)}/>
   </picture>
   <svg viewBox="0 0 500 500" aria-hidden="true">
    <text className="vc-kit-name" x="250" y="194" textAnchor="middle" textLength={Math.min(211,label.length*17)} lengthAdjust="spacingAndGlyphs">{label}</text>
    <text className="vc-kit-number" x="250" y="359" textAnchor="middle" textLength={number>9?159:79} lengthAdjust="spacingAndGlyphs">{number}</text>
   </svg>
  </>}
 </div>
}
