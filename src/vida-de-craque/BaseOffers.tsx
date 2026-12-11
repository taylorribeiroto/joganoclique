import { useRef, type KeyboardEvent } from 'react'
import { ArrowRight, Check, Flag, RefreshCw, ShieldCheck } from 'lucide-react'
import { BRAZIL_SEASON, COUNTRIES, MIXED_BRAZIL_LEAGUE, clubDifficulty, clubsForLeague, leaguesForCountry, type Club } from './clubs'
import { CraqueCrest } from './CareerHub'
import CareerPhoto from './CareerPhoto'
import CountryFlag from './CountryFlag'
import './base-offers.css'

type Props={
 name:string;position:string;shirtNumber:number;nationality:string;startAge:16|17;overall:number
 country:string;league:string;clubOptions:readonly Club[];starterClubId:string
 selectCountry:(value:string)=>void;selectLeague:(value:string)=>void;rotateClubs:()=>void
 selectStarterClub:(id:string)=>void;setStartAge:(age:16|17)=>void;fixedAge?:boolean
}
const difficultyLevel={Fácil:1,Intermediário:2,Difícil:3}
const leagueLabel=(club:Club)=>club.country==='Brasil'&&club.league==='Brasileirão'?'Série A':club.league
const fieldKeys=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End']

export default function BaseOffers({
 name,position,shirtNumber,nationality,startAge,overall,country,league,clubOptions,starterClubId,
 selectCountry,selectLeague,rotateClubs,selectStarterClub,setStartAge,fixedAge,
}:Props){
 const group=useRef<HTMLDivElement>(null)
 const selected=clubOptions.find(c=>c.id===starterClubId)
 const rotate=clubsForLeague(country,league).length>clubOptions.length
 const count=clubOptions.length
 const roundInfo=league===MIXED_BRAZIL_LEAGUE?'Sorteio misto: Série A e Série B.'
  :country==='Brasil'?`Clubes da temporada ${BRAZIL_SEASON}.`:'Compare a disputa por minutos em cada clube.'
 const chooseKey=(e:KeyboardEvent<HTMLButtonElement>,index:number)=>{
  if(!fieldKeys.includes(e.key))return
  e.preventDefault()
  const next=e.key==='Home'?0:e.key==='End'?count-1:
   (index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+count)%count
  selectStarterClub(clubOptions[next].id)
  group.current?.querySelectorAll<HTMLButtonElement>('[role=radio]')[next]?.focus()
 }
 return <section className="vc-base-desk" aria-labelledby="vc-base-title">
  <header className="vc-base-mast">
   <span className="vc-base-mast-art" aria-hidden="true"><CareerPhoto scene="coach-talk" loading="eager"/></span>
   <div><span className="vc-base-kicker"><Flag size={14} aria-hidden="true"/> Olheiro da base</span>
    <h3 id="vc-base-title">Propostas da base</h3>
    <p>Compare os clubes e escolha onde sua carreira começa.</p></div>
  </header>
  <aside className="vc-base-ficha" aria-label="Resumo do atleta">
   <div className="vc-base-ficha-card">
    <div className="vc-base-rating"><span>OVR inicial</span><strong>{overall}</strong></div>
    <div className="vc-base-ficha-name">
     <strong>{name}</strong><p>Escolhendo o clube de base</p>
     <span><CountryFlag country={nationality}/> {nationality} <b>#{shirtNumber}</b> {position}</span>
    </div>
   </div>
   <dl className="vc-base-ficha-record"><div><dt>Jogos</dt><dd>0</dd></div><div><dt>Gols</dt><dd>0</dd></div><div><dt>Assist.</dt><dd>0</dd></div></dl>
   <dl className="vc-base-ficha-info"><div><dt>Idade</dt><dd>{startAge} anos</dd></div><div><dt>Entrada</dt><dd>Categorias de base</dd></div></dl>
  </aside>
  <div className="vc-base-market">
   <div className="vc-base-filters">
    <div className="vc-base-field"><label htmlFor="vc-start-country">País do clube</label><select id="vc-start-country" value={country} onChange={e=>selectCountry(e.target.value)}>{COUNTRIES.map(c=><option key={c}>{c}</option>)}</select></div>
    <div className="vc-base-field"><label htmlFor="vc-start-league">Liga</label><select id="vc-start-league" value={league} onChange={e=>selectLeague(e.target.value)}>{leaguesForCountry(country).map(l=><option key={l}>{l}</option>)}</select></div>
    {!fixedAge&&<fieldset><legend>Idade inicial</legend><div className="vc-base-age">
     {([16,17] as const).map(age=><label key={age}><input type="radio" name="vc-base-age" checked={startAge===age} onChange={()=>setStartAge(age)}/><span>{age} anos</span></label>)}
    </div></fieldset>}
   </div>
   <p className="vc-base-filter-hint">A liga sugerida segue sua nacionalidade. Mude o país do clube para começar fora.</p>
   <div className="vc-base-pool">
    <div><strong>{count} {count===1?'clube disponível':'clubes disponíveis'}</strong><p>{roundInfo}</p></div>
    {rotate&&<button type="button" onClick={rotateClubs}><RefreshCw size={16} aria-hidden="true"/> Sortear novamente</button>}
   </div>
   {count>0?<div className="vc-base-offers" role="radiogroup" aria-label="Clube de base" ref={group} data-count={count}>
    {clubOptions.map((club,index)=>{
     const info=clubDifficulty(club)
     const level=difficultyLevel[info.difficulty as keyof typeof difficultyLevel]
     const chosen=club.id===starterClubId
     return <button key={club.id} type="button" role="radio" aria-checked={chosen} tabIndex={chosen||!selected&&index===0?0:-1}
      aria-labelledby={`vc-base-name-${index}`} aria-describedby={`vc-base-context-${index} vc-base-level-${index}`}
      data-level={level} onClick={()=>selectStarterClub(club.id)} onKeyDown={e=>chooseKey(e,index)}>
      <span className="vc-base-offer-crest"><CraqueCrest name={club.name} size={72}/></span>
      <span className="vc-base-offer-body">
       <strong id={`vc-base-name-${index}`}>{club.name}</strong>
       <span className="vc-base-offer-league"><CountryFlag country={club.country}/>{club.country} · {leagueLabel(club)}</span>
       <span className="vc-base-offer-context" id={`vc-base-context-${index}`}>{info.description}.</span>
       <span className="vc-base-offer-level" id={`vc-base-level-${index}`}>
        <span className="vc-base-level-bars" aria-hidden="true">{[1,2,3].map(n=><i key={n} data-filled={n<=level}/>)}</span>
        <span>{info.difficulty}</span>
       </span>
      </span>
      <span className="vc-base-offer-pick" aria-hidden="true">{chosen?<><Check size={16}/> Selecionado</>:<>Escolher clube <ArrowRight size={15}/></>}</span>
     </button>
    })}
   </div>:<p className="vc-base-empty">Não há clubes disponíveis nessa liga. Escolha outro campeonato para continuar.</p>}
   {selected&&<p className="vc-base-selection" role="status"><ShieldCheck size={17} aria-hidden="true"/>
    <span>Você começará como reserva na base do <strong>{selected.name}</strong>, aos {startAge} anos.</span></p>}
  </div>
 </section>
}
