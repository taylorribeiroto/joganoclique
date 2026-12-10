import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronDown, ChevronRight, Clock3, Medal, Trophy } from 'lucide-react'
import { MAX_RETIREMENT_AGE, MIN_RETIREMENT_AGE, canRetireCareer, careerMarketValue, offerDuration, playerOverall, roleName, type Career, type Offer } from './engine'
import './career-hub.css'
import { clubByName } from './clubs'
import { BRAZIL_CREST_COLUMNS, BRAZIL_CREST_IDS, BRAZIL_CREST_ROWS, CREST_COLUMNS, CREST_IDS, CREST_ROWS } from './crest-atlas'

const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n)
const initials=(name:string)=>name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()
const colors=['#47d9b1','#7ba8f7','#edbf77','#e9928d','#b8a1e8','#8fd7df'] as const
function tone(name:string){let n=0;for(const c of name)n=(n*31+c.charCodeAt(0))>>>0;return colors[n%colors.length]}

const crestById=new Map(CREST_IDS.map((id,index)=>[id,index]))
const brazilCrestById=new Map(BRAZIL_CREST_IDS.map((id,index)=>[id,index]))
export function CraqueCrest({name,size=42}:{name:string;size?:number}){
 const id=clubByName(name)?.id
 const brazilTile=id===undefined?undefined:brazilCrestById.get(id)
 const tile=brazilTile??(id===undefined?undefined:crestById.get(id))
 const columns=brazilTile===undefined?CREST_COLUMNS:BRAZIL_CREST_COLUMNS
 const rows=brazilTile===undefined?CREST_ROWS:BRAZIL_CREST_ROWS
 if(tile!==undefined)return <span role="img" aria-label={'Escudo de '+name}
  className="vc-crest vc-club-crest" style={{
   width:size,height:size,flexShrink:0,
   backgroundImage:brazilTile===undefined?undefined:`url(${import.meta.env.BASE_URL}vida-de-craque-media/escudos-brasil-2027.webp)`,
   backgroundSize:(columns*100)+'% '+(rows*100)+'%',
   backgroundPosition:(tile%columns)*100/(columns-1)+'% '+Math.floor(tile/columns)*100/(rows-1)+'%',
   filter:id==='maringa'?'drop-shadow(0 0 1px #d7e4e8)':undefined,
  }}/>
 const accent=tone(name)
 return <svg width={size} height={size} viewBox="0 0 52 58" role="img" aria-label={'Escudo ilustrativo de '+name} className="vc-crest" style={{flexShrink:0}}>
  <path d="M26 2 48 9v20c0 13-10 21-22 27C14 50 4 42 4 29V9Z" fill="#142c37" stroke={accent} strokeWidth="2.7"/>
  <path d="M9 14h34M9 20h34" stroke={accent} opacity=".34" strokeWidth="2"/>
  <path d="M26 47c-10-5-17-12-17-20" fill="none" stroke={accent} opacity=".5" strokeWidth="1"/>
  <text x="26" y="34" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="17" fill="#f2fff9" fontWeight="800">{initials(name)}</text>
 </svg>
}
const offerType=(offer:Offer)=>offer.isStay?'Renovação':offer.kind==='loan'?'Empréstimo':'Transferência'
export function MarketBoard({career,onAccept,onRetire}:{career:Career;onAccept:(id:string)=>void;onRetire?:()=>void}){
 const market=career.pendingMarket!
 const [chosen,setChosen]=useState<string|null>(null)
 useEffect(()=>setChosen(null),[market.season])
 const report=career.seasonReports?.at(-1)
 const currentSalary=career.monthlySalary??0
 const ordered=[...market.offers.filter(x=>!x.isStay),...market.offers.filter(x=>x.isStay)]
 return <div className="vc-market" aria-label="Janela de transferências">
  <header className="vc-market-heading">
   <span className="vc-hub-kicker"><Clock3 size={14}/> Fim da temporada {market.season}</span>
   <h2>Janela de transferências</h2>
  </header>
  <div className="vc-market-summary" aria-label="Clube atual">
   <span className="vc-market-overall"><small>Overall</small><strong>{playerOverall(career)}</strong></span>
   <CraqueCrest name={career.club} size={45}/>
   <div className="vc-market-identity"><strong>{career.club}</strong><span>{career.age} anos · {career.position} · {roleName(career.squadRole)}</span>
    {career.contractUntilSeason!==undefined&&<span>{career.contractUntilSeason>market.season?'Contrato até a temporada '+career.contractUntilSeason:'Contrato encerrado'}</span>}
   </div>
  </div>
  <div className="vc-market-finances">
   <p className="vc-market-value">Valor de mercado <strong>{money(careerMarketValue(career))}</strong></p>
   {currentSalary>0&&<p className="vc-market-value">Salário atual <strong>{money(currentSalary)}/mês</strong></p>}
  </div>
  <div className="vc-market-season" aria-label="Estatísticas da última temporada">
   <span><strong>{market.summary.matches}</strong> jogos</span><span><strong>{market.summary.goals}</strong> gols</span>
   <span><strong>{market.summary.assists}</strong> assistências</span><span><strong>{report?report.averageRating.toFixed(1):'—'}</strong> nota</span>
  </div>
  {report&&<p className="vc-market-news"><Trophy size={15}/>{report.headline}</p>}
  <div className="vc-market-offers-head"><h3>Propostas de clubes</h3><span>{ordered.length} opções</span></div>
  <p className="vc-market-sim-note">Valores simulados em reais. Abra uma proposta para comparar salário, luvas e duração.</p>
  <div className="vc-market-offers" role="group" aria-label="Propostas de clubes">
   {ordered.map(offer=><div key={offer.id} className={'vc-market-offer-line '+(chosen===offer.id?'is-picked ':'')+(offer.isStay?'is-stay':'')}>
    <button type="button" aria-expanded={chosen===offer.id} onClick={()=>setChosen(chosen===offer.id?null:offer.id)} className="vc-market-offer">
     <CraqueCrest name={offer.club} size={39}/>
     <span className="vc-market-offer-info"><strong>{offer.club}</strong><small>{offer.league} · {offer.country}</small><span className="vc-market-offer-pay">{money(offer.salary)}/mês</span></span>
     <span className="vc-market-opportunity">{offerType(offer)}</span>
     <ChevronRight size={15} aria-hidden="true"/>
    </button>
    {chosen===offer.id&&<section className="vc-market-picked" aria-label={'Termos de '+offer.club}>
     {!offer.isStay&&<div className="vc-market-route" aria-label={career.club+' para '+offer.club}>
      <CraqueCrest name={career.club} size={28}/><span>{career.club}</span><ArrowRight size={16}/><CraqueCrest name={offer.club} size={28}/><span>{offer.club}</span>
     </div>}
     <p>{offer.interest??(offer.isStay?'Você mantém o vínculo com o clube.':offer.kind==='loan'?'Você retorna ao clube de origem depois de uma temporada.':'Você passa a defender o novo clube.')}</p>
     <dl className="vc-market-terms">
      <div><dt>Salário mensal</dt><dd>{money(offer.salary)}{currentSalary>0&&offer.salary!==currentSalary&&<small className={offer.salary>currentSalary?'is-higher':'is-lower'}> {offer.salary>currentSalary?'+':'−'}{money(Math.abs(offer.salary-currentSalary))} vs. atual</small>}</dd></div>
      <div><dt>Luvas na assinatura</dt><dd>{offer.bonus>0?money(offer.bonus):'Sem luvas'}</dd></div>
      <div><dt>Duração</dt><dd>{offerDuration(offer)===1?'1 temporada':offerDuration(offer)+' temporadas'}</dd></div>
      <div><dt>Papel previsto</dt><dd>{offer.projectedRole??(offer.isStay?roleName(career.squadRole):'Disputa por vaga')}</dd></div>
      {offer.kind==='loan'&&<div><dt>Fim do empréstimo</dt><dd>Retorno ao {career.club}</dd></div>}
     </dl>
     <button type="button" className="vc-market-confirm" onClick={()=>onAccept(offer.id)}>
      <Check size={16}/>{offer.isStay?'Confirmar renovação':offer.kind==='loan'?'Confirmar empréstimo':'Assinar com '+offer.club}
     </button>
    </section>}
   </div>)}
  </div>
  {onRetire&&canRetireCareer(career)&&<button type="button" className="vc-retire-option" onClick={onRetire}>Encerrar a carreira agora · {career.age} anos</button>}
 </div>
}
export function CareerTimeline({career}:{career:Career}){
 const base=career.startAge??15
 const end=career.veteranExtension!==false?MAX_RETIREMENT_AGE:Math.max(MIN_RETIREMENT_AGE,base+18)
 const [allYears,setAllYears]=useState(false)
 const [expanded,setExpanded]=useState<number|null>(null)
 useEffect(()=>setExpanded(null),[career.age])
 const ages=Array.from({length:end-base+1},(_,i)=>base+i).filter(age=>allYears||(age>=Math.max(base,career.age-3)&&age<=Math.min(end,career.age+4)))
 return <section className="vc-timeline" aria-label="Linha do tempo da carreira">
  <header className="vc-timeline-head"><div><span className="vc-hub-kicker"><Clock3 size={14}/> CARREIRA</span><h2>Linha do tempo</h2></div><span className="vc-timeline-progress">{career.seasonHistory?.length||0} temporadas</span></header>
  <div className="vc-timeline-labels"><span>IDADE</span><span>CLUBE</span><span>NOTA</span></div>
  <ol className="vc-timeline-years">
   {ages.map(age=>{
    const report=career.seasonReports?.find(r=>r.age===age)
    const season=report&&career.seasonHistory?.find(summary=>summary.season===report.season)
    const gamesMissed=season?.gamesMissed
    const events=career.history.filter(h=>h.age===age)
    const milestones=career.milestones?.filter(m=>m.age===age)||[]
    const now=age===career.age
    const past=age<career.age||!!report
    const open=expanded===age
    const club=report?.club||((now)?career.club:null)
    return <li key={age} className={'vc-timeline-year '+(now?'is-current ':'')+(past?'is-past':'')}>
      <button type="button" aria-expanded={open} onClick={()=>setExpanded(open?null:age)} className="vc-timeline-row">
       <span className="vc-timeline-age">{age}</span>
       <span className="vc-timeline-club">
        {club?<CraqueCrest name={club} size={29}/>:<span className="vc-timeline-empty-crest">·</span>}
        <span className="vc-timeline-club-name"><strong>{club||'A definir'}</strong><small>{report?.stage||(now?'Temporada atual':past?'Histórico':'Futuro')}</small></span>
       </span>
       <span className="vc-timeline-note">{report?report.averageRating.toFixed(1):now?'—':'·'}</span>
       <ChevronDown size={14} className={'vc-timeline-toggle '+(open?'is-open':'')}/>
      </button>
      {open&&<div className="vc-timeline-detail">
       {report?<><strong>{report.headline}</strong><p>{report.leagueStatus||'Permaneceu'} na liga · {report.minutes} minutos · {report.competitions.filter(x=>x.champion).length} títulos {report.calledUp?'· Convocado para a seleção':''}</p>{(gamesMissed??0)>0&&<p>Jogos perdidos por lesão: {gamesMissed}</p>}{report.marketValue!==undefined&&<p>Valor de mercado: {money(report.marketValue)}</p>}</>:
        <p>{now?'As decisões de agora definem seu futuro.':'Continue sua carreira para preencher esta temporada.'}</p>}
       {season?.clubSpells&&<ul aria-label="Clubes por turno">{season.clubSpells.map((spell,index)=><li key={spell.club}>
        <strong>{index+1}º turno: {spell.club}</strong><p>{spell.matches} jogos · {spell.minutes} minutos · {spell.goals} gols · {spell.assists} assistências</p>
       </li>)}</ul>}
       {milestones.map((m,i)=><p key={i} className="vc-timeline-milestone"><Medal size={13}/>{m.title}: {m.detail}</p>)}
       {events.length>0&&<details><summary>{events.length} decisões registradas</summary><ul>{events.slice(-5).map((e,i)=><li key={i}><strong>{e.title}:</strong> {e.choice}</li>)}</ul></details>}
      </div>}
     </li>
   })}
  </ol>
  <button type="button" className="vc-timeline-more" onClick={()=>setAllYears(v=>!v)} aria-expanded={allYears}>{allYears?'Mostrar anos próximos':'Mostrar todos os anos'}<ChevronDown size={15}/></button>
  <p className="vc-timeline-foot"><Trophy size={14}/>{career.trophies} títulos na carreira</p>
 </section>
}
