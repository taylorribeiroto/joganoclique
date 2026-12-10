import LifestylePicker, { LifestyleSummary } from './LifestylePicker'
import type { Lifestyle } from './lifestyle'
import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, RefreshCw, Search, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import { COUNTRIES, leaguesForCountry, clubsForLeague, clubDifficulty, BRAZIL_SEASON, MIXED_BRAZIL_LEAGUE, type Club } from './clubs'
import { FEET, MODES, POSITIONS, AGENT_OPTIONS, initialPlayerStats, playerOverall, shirtLabel, type Foot, type Mode, type AgentType } from './engine'
import { CraqueCrest } from './CareerHub'
import PlayerJersey from './PlayerJersey'
import CareerPhoto from './CareerPhoto'
import './career-setup.css'

type Props = {
  name:string;setName:Dispatch<SetStateAction<string>>
  shirtName:string;setShirtName:Dispatch<SetStateAction<string>>
  shirtNumber:number;setShirtNumber:Dispatch<SetStateAction<number>>
  foot:Foot;setFoot:Dispatch<SetStateAction<Foot>>
  position:string;setPosition:Dispatch<SetStateAction<string>>
  nationality:string;setNationality:Dispatch<SetStateAction<string>>
  country:string;league:string;clubOptions:Club[];starterClubId:string
  startAge:16|17;setStartAge:Dispatch<SetStateAction<16|17>>
  selectCountry:(value:string)=>void;selectLeague:(value:string)=>void
  rotateClubs:()=>void;setStarterClubId:Dispatch<SetStateAction<string>>
  agent:AgentType;setAgent:Dispatch<SetStateAction<AgentType>>
  lifestyle:Lifestyle;setLifestyle:Dispatch<SetStateAction<Lifestyle>>
  mode:Mode;setMode:Dispatch<SetStateAction<Mode>>
  onStart:()=>void
}
const FLAGS:Record<string,string>={
  'Brasil':'🇧🇷','Argentina':'🇦🇷','Portugal':'🇵🇹','Espanha':'🇪🇸',
  'Inglaterra':'🏴','França':'🇫🇷','Itália':'🇮🇹',
  'Alemanha':'🇩🇪','Países Baixos':'🇳🇱',
  'Arábia Saudita':'🇸🇦','Catar':'🇶🇦','Emirados Árabes Unidos':'🇦🇪',
  'Japão':'🇯🇵','Coreia do Sul':'🇰🇷','Estados Unidos':'🇺🇸','Canadá':'🇨🇦',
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
const MOBILE_QUERY='(max-width: 690px)'
const STAGES=[
  {id:'identity',label:'Identidade'},{id:'position',label:'Posição em campo'},
  {id:'club',label:'Seu clube'},{id:'agent',label:'Seu representante'},{id:'lifestyle',label:'Fora de campo'},{id:'start',label:'Início'},
] as const
type Step=typeof STAGES[number]['id']

export default function CareerSetup(props:Props){
 const [step,setStep]=useState<Step>('identity')
 const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia(MOBILE_QUERY).matches)
 const mobileHeading=useRef<HTMLHeadingElement>(null)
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
 }
 const [search,setSearch]=useState('')
 const countries=useMemo(()=>COUNTRIES.filter(c=>c.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR'))),[search])
 const currentClubs=props.clubOptions
 const selectedClub=currentClubs.find(c=>c.id===props.starterClubId)
 const displayName=shirtLabel(props.name,props.shirtName)
 const validIdentity=props.name.trim().length>0&&props.position.length>0
 const initialOverall=playerOverall({stats:initialPlayerStats(props.position,props.foot)})
 const position=FIELD_POSITIONS.find(item=>item.id===props.position)?.short??props.position
 const positionCard=<div className="vc-create-card vc-create-position">
   {!mobile&&<div className="vc-create-card-heading"><span>03</span><h3>Posição em campo</h3></div>}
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
   <div className="vc-position-summary"><span>Posição escolhida</span><strong>{props.position}</strong></div>
  </div>
 return <section className="vc-create" aria-label="Crie seu jogador">
  {mobile?<div className="vc-mobile-step-heading">
   <span>Criação do atleta · {stepIndex+1} de {stages.length}</span>
   <h2 ref={mobileHeading} tabIndex={-1}>{stages[stepIndex].label}</h2>
   <progress aria-label="Progresso da criação" value={stepIndex+1} max={stages.length}/>
  </div>:<>
  <div className="vc-create-heading">
    <div><p className="vc-create-kicker"><Sparkles size={15}/> SUA JORNADA COMEÇA AQUI</p>
     <h2>Crie sua própria lenda</h2>
     <p>Personalize o atleta, escolha onde começar e escreva sua história no futebol.</p></div>
    <div className="vc-create-current">ETAPA <strong>0{stepIndex+1}</strong> / {String(stages.length).padStart(2,'0')}</div>
  </div>
  <nav aria-label="Etapas da criação" className="vc-create-steps">
   {stages.map((stage,i)=><button key={stage.id} type="button" disabled={i>stepIndex} onClick={()=>goToStep(stage.id)}
    className={i===stepIndex?'is-active':i<stepIndex?'is-done':''} aria-current={i===stepIndex?'step':undefined}>
    <span className="vc-step-number">{i<stepIndex?<Check size={15}/>:i+1}</span><span>{stage.label}</span></button>)}
  </nav></>}
  {activeStep==='identity'&&<div className="vc-create-columns">
   <div className="vc-create-card vc-create-identity">
     {!mobile&&<div className="vc-create-card-heading"><span>01</span><h3>Identidade</h3></div>}
     <div className="vc-shirt-stage"><div className="vc-shirt-aura"/><PlayerJersey name={displayName} number={props.shirtNumber}/><div className="vc-shirt-caption">SEU UNIFORME · VISUALIZAÇÃO AO VIVO</div></div>
     <div className="vc-create-fields">
       <label htmlFor="vc-real-name">Nome do jogador</label>
       <input id="vc-real-name" maxLength={32} autoComplete="off" placeholder="Seu nome" value={props.name} onChange={e=>props.setName(e.target.value)}/>
       <div className="vc-fields-row">
        <div><label htmlFor="vc-shirt-name">Nome da camisa</label><input id="vc-shirt-name" maxLength={18} placeholder="Seu apelido" value={props.shirtName} onChange={e=>props.setShirtName(e.target.value)}/></div>
        <div><label htmlFor="vc-shirt-number">Número</label><input id="vc-shirt-number" type="number" min={1} max={99} value={props.shirtNumber} onChange={e=>props.setShirtNumber(Math.min(99,Math.max(1,Math.round(Number(e.target.value))||1)))}/></div>
       </div>
       <label id="vc-foot-label">Perna dominante</label>
       <div className="vc-foot-options" role="radiogroup" aria-labelledby="vc-foot-label">
        {FEET.map(f=><button type="button" role="radio" aria-checked={props.foot===f} className={props.foot===f?'chosen':''} key={f} onClick={()=>props.setFoot(f)}>{f}</button>)}
       </div>
       {mobile&&<div className="vc-mobile-nationality">
        <label htmlFor="vc-mobile-nation">Nacionalidade</label>
        <select id="vc-mobile-nation" value={props.nationality} onChange={e=>props.setNationality(e.target.value)}>
         {COUNTRIES.map(country=><option key={country} value={country}>{FLAGS[country]} {country}</option>)}
        </select>
       </div>}
     </div>
   </div>
   {!mobile&&<><div className="vc-create-card vc-create-nations">
    <div className="vc-create-card-heading"><span>02</span><h3>Nacionalidade</h3></div>
    <label htmlFor="vc-nation-search" className="vc-visually-hidden">Pesquisar país</label>
    <div className="vc-country-search"><Search size={18}/><input id="vc-nation-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Pesquisar país..."/></div>
    <div className="vc-country-list" role="radiogroup" aria-label="Nacionalidade">
     {countries.map(c=><button type="button" key={c} role="radio" aria-checked={props.nationality===c}
      className={props.nationality===c?'chosen':''} onClick={()=>props.setNationality(c)}>
      <span className="vc-country-flag" aria-hidden="true">{FLAGS[c]||'🌍'}</span><span>{c}</span>{props.nationality===c&&<Check size={16}/>}</button>)}
     {countries.length===0&&<p className="vc-country-empty">Nenhum país encontrado.</p>}
    </div>
    <p className="vc-create-help">A nacionalidade define sua identidade. Você poderá escolher a liga de outro país na próxima etapa.</p>
   </div>
   {positionCard}</>}
  </div>}
  {activeStep==='position'&&positionCard}
  {activeStep==='club'&&<div className="vc-next-stage">
    <div className="vc-next-stage-intro">{!mobile&&<h3>Escolha onde sua carreira começa</h3>}<p>Seu sorteio mistura clubes com mais espaço para estrear e elencos mais concorridos, sempre na liga escolhida.</p></div>
    {mobile&&<div className="vc-base-player" aria-label="Resumo do atleta">
     <div className="vc-base-overall"><span>Overall</span><strong>{initialOverall}</strong></div>
     <div className="vc-base-player-identity"><strong>{displayName}</strong>
      <span>{FLAGS[props.nationality]} · #{props.shirtNumber} {position} · {props.startAge} anos</span>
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
      {currentClubs.map(club=><button type="button" role="radio" aria-checked={props.starterClubId===club.id} className={props.starterClubId===club.id?'chosen':''} data-division={club.country==='Brasil'?(club.league==='Série B'?'B':'A'):undefined} key={club.id} onClick={()=>props.setStarterClubId(club.id)}>
        <CraqueCrest name={club.name} size={52}/>
        <strong>{club.name}</strong>
        <span className="vc-club-league">{club.country==='Brasil'&&club.league==='Brasileirão'?'Série A':club.league}</span>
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
    <div className="vc-last-shirt"><PlayerJersey name={displayName} number={props.shirtNumber}/></div>
    <div className="vc-last-content">
      <div className="vc-signing-header">
       <div><span className="vc-create-kicker">Ficha de estreia</span><h3>{props.name.trim()||'Seu craque'}</h3>
        <p>{FLAGS[props.nationality]||'🌍'} {props.nationality} · {props.position} · {props.startAge} anos</p></div>
       <div className="vc-start-overall"><span>Overall inicial</span><strong>{initialOverall}</strong></div>
      </div>
      {selectedClub&&<div className="vc-signing-club"><CraqueCrest name={selectedClub.name} size={43}/>
       <span><strong>{selectedClub.name}</strong><small>Clube de base · Começa como reserva</small></span></div>}
      <p>Representante <strong>{AGENT_OPTIONS.find(x=>x.id===props.agent)?.name}</strong></p>
      <LifestyleSummary value={props.lifestyle}/>
      <h4>Ritmo da carreira</h4><div className="vc-mode-choices" role="radiogroup" aria-label="Modo de carreira">
       {MODES.map(m=><button type="button" role="radio" aria-checked={props.mode===m.id} className={props.mode===m.id?'chosen':''} key={m.id} onClick={()=>props.setMode(m.id)}>
         <span className="vc-mode-thumb"><CareerPhoto scene={m.id==='rapido'?'training-drill':m.id==='carreira'?'career':'trophy'}/></span>
         <strong>{m.name}</strong><span>até {m.steps+6} escolhas</span></button>)}
      </div>
    </div>
  </div>}
  <footer className="vc-create-footer">
    <p><ShieldCheck size={17}/> Sem cadastro, sem custo. Suas partidas são simuladas e seu progresso fica salvo neste navegador.</p>
    <div className="vc-create-actions">
     {stepIndex>0&&<button type="button" className="vc-create-back" onClick={()=>goToStep(stages[stepIndex-1].id)}><ArrowLeft size={18}/> Voltar</button>}
     {stepIndex<stages.length-1?<button type="button" className="vc-create-next" disabled={activeStep==='identity'&&!validIdentity||activeStep==='club'&&!selectedClub} onClick={()=>goToStep(stages[stepIndex+1].id)}>
       {activeStep==='position'?'Confirmar posição':'Continuar'} <ArrowRight size={18}/></button>:
       <button type="button" className="vc-create-next" onClick={props.onStart}><Trophy size={18}/> Começar carreira <ChevronRight size={18}/></button>}
    </div>
  </footer>
 </section>
}
