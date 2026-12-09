import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, RefreshCw, Search, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import { COUNTRIES, leaguesForCountry, clubsForLeague, clubDifficulty, MIXED_BRAZIL_LEAGUE, type Club } from './clubs'
import { FEET, MODES, POSITIONS, AGENT_OPTIONS, shirtLabel, type Foot, type Mode, type AgentType } from './engine'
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
  mode:Mode;setMode:Dispatch<SetStateAction<Mode>>
  onStart:()=>void
}
const FLAGS:Record<string,string>={
  'Brasil':'🇧🇷','Argentina':'🇦🇷','Portugal':'🇵🇹','Espanha':'🇪🇸',
  'Inglaterra':'🏴','França':'🇫🇷','Itália':'🇮🇹',
  'Alemanha':'🇩🇪','Países Baixos':'🇳🇱',
}
const FIELD_POSITIONS=[
  {id:'Ponta esquerda',short:'PE',x:16,y:18},
  {id:'Centroavante',short:'CA',x:50,y:12},
  {id:'Segundo atacante',short:'SA',x:74,y:24},
  {id:'Ponta direita',short:'PD',x:87,y:18},
  {id:'Meia ofensivo',short:'MEI',x:50,y:35},
  {id:'Meia central',short:'MC',x:27,y:49},
  {id:'Volante',short:'VOL',x:50,y:62},
  {id:'Lateral esquerdo',short:'LE',x:12,y:76},
  {id:'Zagueiro',short:'ZAG',x:37,y:81},
  {id:'Lateral direito',short:'LD',x:85,y:76},
  {id:'Goleiro',short:'GOL',x:50,y:94},
] as const
function Jersey({name,number}:{name:string;number:number}){
 return <svg viewBox="0 0 320 370" role="img" aria-label={'Camisa de futebol número '+number+' com o nome '+name} className="vc-setup-shirt">
  <defs>
   <linearGradient id="vc-setup-white" x1="0" x2="1" y1="0" y2="1">
    <stop offset="0" stopColor="#ffffff"/><stop offset=".58" stopColor="#e8f4f1"/><stop offset="1" stopColor="#a5c0bd"/>
   </linearGradient>
   <filter id="vc-setup-shadow"><feDropShadow dx="0" dy="18" stdDeviation="13" floodOpacity=".55"/></filter>
  </defs>
  <g filter="url(#vc-setup-shadow)">
   <path d="M93 32 119 18 Q160 38 201 18 L227 32 282 72 312 154 255 180 220 129 226 347 Q162 366 94 347 L99 129 64 180 7 154 38 72Z" fill="url(#vc-setup-white)" stroke="#edf8f5" strokeWidth="2"/>
   <path d="M93 32 38 72 7 154 64 180 99 129Z M227 32 282 72 312 154 255 180 220 129Z" fill="#d6e5e3" opacity=".75"/>
   <path d="M119 18 Q160 67 201 18 L190 41 Q160 66 130 41Z" fill="#122b37"/>
   <path d="M94 345 Q162 364 226 345" stroke="#234657" strokeWidth="9" fill="none" opacity=".9"/>
   <path d="M48 74 23 149 M275 76 298 150" stroke="#3cbf9d" strokeWidth="6" opacity=".75"/>
   <path d="M100 126 94 335 M220 126 226 335" stroke="#8da9a6" strokeWidth="2" opacity=".22"/>
   <path d="M144 19 Q160 32 176 19" stroke="#8baca6" strokeWidth="4" fill="none"/>
  </g>
  <text x="160" y="153" fontSize="24" textAnchor="middle" fill="#112d32" fontFamily="Arial, sans-serif" fontWeight="900"
   textLength={Math.min(194,Math.max(75,name.length*14))} lengthAdjust="spacingAndGlyphs">{name.toLocaleUpperCase('pt-BR')}</text>
  <text x="160" y="280" fontSize="124" textAnchor="middle" fill="#112d32" fontFamily="Arial, sans-serif" fontWeight="900">{number}</text>
  <text x="160" y="315" fontSize="11" textAnchor="middle" fill="#23544f" fontWeight="900" letterSpacing="4">VIDA DE CRAQUE</text>
 </svg>
}
export default function CareerSetup(props:Props){
 const [step,setStep]=useState(0)
 const [search,setSearch]=useState('')
 const countries=useMemo(()=>COUNTRIES.filter(c=>c.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR'))),[search])
 const currentClubs=props.clubOptions
 const selectedClub=currentClubs.find(c=>c.id===props.starterClubId)
 const displayName=shirtLabel(props.name,props.shirtName)
 const validIdentity=props.name.trim().length>0 && props.position.length>0
 const stages=['Identidade','Seu clube','Seu empresário','Início']
 return <section className="vc-create" aria-label="Crie seu jogador">
  <div className="vc-create-heading">
    <div><p className="vc-create-kicker"><Sparkles size={15}/> SUA JORNADA COMEÇA AQUI</p>
     <h2>Crie sua própria lenda</h2>
     <p>Personalize o atleta, escolha onde começar e escreva sua história no futebol.</p></div>
    <div className="vc-create-current">ETAPA <strong>0{step+1}</strong> / 04</div>
  </div>
  <nav aria-label="Etapas da criação" className="vc-create-steps">
   {stages.map((stage,i)=><button key={stage} type="button" disabled={i>step} onClick={()=>setStep(i)}
    className={i===step?'is-active':i<step?'is-done':''} aria-current={i===step?'step':undefined}>
    <span className="vc-step-number">{i<step?<Check size={15}/>:i+1}</span><span>{stage}</span></button>)}
  </nav>
  {step===0&&<div className="vc-create-columns">
   <div className="vc-create-card vc-create-identity">
     <div className="vc-create-card-heading"><span>01</span><h3>Identidade</h3></div>
     <div className="vc-shirt-stage"><div className="vc-shirt-aura"/><Jersey name={displayName} number={props.shirtNumber}/><div className="vc-shirt-caption">SEU UNIFORME · VISUALIZAÇÃO AO VIVO</div></div>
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
     </div>
   </div>
   <div className="vc-create-card vc-create-nations">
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
   <div className="vc-create-card vc-create-position">
    <div className="vc-create-card-heading"><span>03</span><h3>Posição em campo</h3></div>
    <p className="vc-create-caption">Selecione onde você quer atuar.</p>
    <div className="vc-tactical-pitch" role="radiogroup" aria-label="Posição no campo">
     <div className="vc-pitch-line top"/><div className="vc-pitch-midline"/><div className="vc-pitch-center"/><div className="vc-pitch-box top"/><div className="vc-pitch-box bottom"/>
     {FIELD_POSITIONS.map(pos=><button key={pos.id} type="button" role="radio" aria-label={pos.id}
      aria-checked={props.position===pos.id} className={'vc-pitch-point '+(props.position===pos.id?'chosen':'')}
      style={{left:pos.x+'%',top:pos.y+'%'}} onClick={()=>props.setPosition(pos.id)}>{pos.short}</button>)}
    </div>
    <div className="vc-position-summary"><span>POSIÇÃO ESCOLHIDA</span><strong>{props.position}</strong></div>
   </div>
  </div>}
  {step===1&&<div className="vc-next-stage">
    <div className="vc-next-stage-intro"><span className="vc-create-kicker">A PRIMEIRA OPORTUNIDADE</span><h3>Escolha onde sua carreira começa</h3><p>O sorteio inicial mistura clubes das Séries A e B. Você também pode escolher outra liga ou país.</p></div>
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
    <div className="vc-clubs-heading"><div><h4>{currentClubs.length} clubes sorteados para começar</h4><p>{props.league===MIXED_BRAZIL_LEAGUE?'Dois clubes de cada divisão, em ordem aleatória.':'Escolha o clube onde você quer começar na base.'}</p></div>{clubsForLeague(props.country,props.league).length>currentClubs.length&&<button type="button" onClick={props.rotateClubs}><RefreshCw size={16}/> Sortear novamente</button>}</div>
    <div className="vc-club-grid" role="radiogroup" aria-label="Clube de base">
      {currentClubs.map(club=><button type="button" role="radio" aria-checked={props.starterClubId===club.id} className={props.starterClubId===club.id?'chosen':''} data-division={club.country==='Brasil'?(club.league==='Série B'?'B':'A'):undefined} key={club.id} onClick={()=>props.setStarterClubId(club.id)}>
        <span className="vc-club-monogram">{club.name.slice(0,2).toLocaleUpperCase('pt-BR')}</span>
        <strong>{club.name}</strong>
        <span className="vc-club-league">{club.country==='Brasil'&&club.league==='Brasileirão'?'Série A':club.league}</span>
        <small>{clubDifficulty(club).difficulty} · {clubDifficulty(club).description}</small>
        <span className="vc-club-salary">{club.salary.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}/mês</span>{props.starterClubId===club.id&&<Check className="vc-club-check" size={19}/>}
      </button>)}
    </div>
    <div className="vc-base-info"><ShieldCheck size={18}/><span>Você começará aos <strong>{props.startAge} anos</strong> como reserva no <strong>{selectedClub?.name||'clube escolhido'}</strong>. {selectedClub?clubDifficulty(selectedClub).description+'. ':''}Os times mais fortes exigem mais confiança do treinador para conquistar espaço.</span></div>
  </div>}
  {step===2&&<section className="vc-agent-stage" aria-label="Escolha quem vai representar seu jogador">
    <div className="vc-next-stage-intro"><span className="vc-create-kicker">AS PESSOAS POR TRÁS DO CRAQUE</span>
      <h3>Quem vai cuidar da sua carreira?</h3>
      <p>Seu representante interfere nas propostas, comissões, decisões familiares e notícias. Você pode trocar de empresário ao longo da carreira.</p>
    </div>
    <div className="vc-agent-grid" role="radiogroup" aria-label="Representante do atleta">
     {AGENT_OPTIONS.map((option,i)=><button type="button" key={option.id} role="radio" aria-checked={props.agent===option.id}
       className={'vc-agent-card '+(props.agent===option.id?'chosen':'')} onClick={()=>props.setAgent(option.id)}>
       <span className="vc-agent-card-top"><span className="vc-agent-avatar">{['👨','👩','💼','🤝'][i]}</span><span><strong>{option.name}</strong><small>{option.description}</small></span>{props.agent===option.id&&<Check size={18}/>}</span>
       <span className="vc-agent-effects"><em>✓ {option.benefit}</em><em>! {option.cost}</em></span>
     </button>)}
    </div>
    <p className="vc-create-help">Não existe escolha perfeita: proteção familiar pode custar oportunidades, enquanto contatos importantes cobram comissões maiores.</p>
   </section>}
  {step===3&&<div className="vc-last-stage">
    <div className="vc-last-shirt"><Jersey name={displayName} number={props.shirtNumber}/></div>
    <div className="vc-last-content"><span className="vc-create-kicker">PRONTO PARA COMEÇAR?</span>
      <h3>{props.name.trim()||'Seu craque'}</h3>
      <p>{FLAGS[props.nationality]||'🌍'} {props.nationality} · {props.position} · Perna {props.foot.toLocaleLowerCase('pt-BR')}</p>
      <p>Clube de base: <strong>{selectedClub?.name}</strong> · Camisa {props.shirtNumber}</p>
      <p>Você será reserva aos {props.startAge} anos. Seu clube inicial terá nível de dificuldade {selectedClub?clubDifficulty(selectedClub).difficulty.toLowerCase():'variável'}. Faça escolhas, dispute seu lugar e acompanhe as temporadas simuladas automaticamente.</p>
      <p>Representante: <strong>{AGENT_OPTIONS.find(x=>x.id===props.agent)?.name}</strong></p>
      <h4>Ritmo da carreira</h4><div className="vc-mode-choices" role="radiogroup" aria-label="Modo de carreira">
       {MODES.map(m=><button type="button" role="radio" aria-checked={props.mode===m.id} className={props.mode===m.id?'chosen':''} key={m.id} onClick={()=>props.setMode(m.id)}>
         <strong>{m.name}</strong><span>até {m.steps+6} escolhas</span></button>)}
      </div>
    </div>
  </div>}
  <footer className="vc-create-footer">
    <p><ShieldCheck size={17}/> Sem cadastro, sem custo. Suas partidas são simuladas e seu progresso fica salvo neste navegador.</p>
    <div className="vc-create-actions">
     {step>0&&<button type="button" className="vc-create-back" onClick={()=>setStep(v=>v-1)}><ArrowLeft size={18}/> Voltar</button>}
     {step<3?<button type="button" className="vc-create-next" disabled={step===0&&!validIdentity||step===1&&!selectedClub} onClick={()=>setStep(v=>v+1)}>
       Continuar <ArrowRight size={18}/></button>:
       <button type="button" className="vc-create-next" onClick={props.onStart}><Trophy size={18}/> Começar carreira <ChevronRight size={18}/></button>}
    </div>
  </footer>
 </section>
}
