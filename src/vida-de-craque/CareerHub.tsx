import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Clock3, Coins, Medal, Sparkles, Trophy } from 'lucide-react'
import { MAX_RETIREMENT_AGE, type Career, type Offer } from './engine'
import './career-hub.css'

const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n)
const initials=(name:string)=>name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()
const colors=['#47d9b1','#7ba8f7','#edbf77','#e9928d','#b8a1e8','#8fd7df'] as const
function tone(name:string){let n=0;for(const c of name)n=(n*31+c.charCodeAt(0))>>>0;return colors[n%colors.length]}

/** Escudo ilustrativo próprio: não utiliza marcas nem imagens oficiais. */
export function CraqueCrest({name,size=42}:{name:string;size?:number}){
 const accent=tone(name)
 return <svg width={size} height={size} viewBox="0 0 52 58" role="img" aria-label={'Escudo ilustrativo de '+name} className="vc-crest" style={{flexShrink:0}}>
  <path d="M26 2 48 9v20c0 13-10 21-22 27C14 50 4 42 4 29V9Z" fill="#142c37" stroke={accent} strokeWidth="2.7"/>
  <path d="M9 14h34M9 20h34" stroke={accent} opacity=".34" strokeWidth="2"/>
  <path d="M26 47c-10-5-17-12-17-20" fill="none" stroke={accent} opacity=".5" strokeWidth="1"/>
  <text x="26" y="34" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="17" fill="#f2fff9" fontWeight="800">{initials(name)}</text>
 </svg>
}
const opportunity=(level:number)=>level>=5?'Disputa alta':level>=3?'Disputa média':'Mais minutos'
export function MarketBoard({career,onAccept,onRetire}:{career:Career;onAccept:(id:string)=>void;onRetire?:()=>void}){
 const market=career.pendingMarket!
 const [chosen,setChosen]=useState<string|null>(null)
 useEffect(()=>setChosen(null),[market.season])
 const selected=market.offers.find(o=>o.id===chosen)
 const report=career.seasonReports?.at(-1)
 const overall=Math.round(career.stats.talento*.36+career.stats.fisico*.20+career.stats.mental*.18+career.stats.disciplina*.14+career.stats.reputacao*.12)
 const ordered=[...market.offers.filter(x=>!x.isStay),...market.offers.filter(x=>x.isStay)]
 const latest=career.valueHistory?.at(-1),previous=career.valueHistory?.at(-2)
 const movement=latest&&previous?latest.value-previous.value:0
 return <div className="vc-market" aria-label="Janela de transferências">
  <header className="vc-market-heading"><span className="vc-hub-kicker"><Sparkles size={14}/> TEMPORADA {market.season} CONCLUÍDA</span>
   <h2>Escolha seu próximo clube</h2></header>
  <div className="vc-market-summary" aria-label="Resumo da temporada">
   <span className="vc-market-overall"><small>GERAL</small><strong>{overall}</strong></span>
   <CraqueCrest name={career.club} size={46}/>
   <div className="vc-market-identity"><strong>{career.club}</strong><span>{career.age} anos · {career.position} · {career.squadRole==='titular'?'Titular':career.squadRole==='reserva'?'Reserva':'Disputando vaga'}</span></div>
  </div>
  <div className="vc-market-season" aria-label="Estatísticas da última temporada">
   <span><strong>{market.summary.matches}</strong> jogos</span><span><strong>{market.summary.goals}</strong> gols</span>
   <span><strong>{market.summary.assists}</strong> assistências</span><span><strong>{report?report.averageRating.toFixed(1):'—'}</strong> nota</span>
  </div>
  {report&&<p className="vc-market-news"><Trophy size={15}/>{report.headline}</p>}
  {report&&<div className="vc-season-status"><strong>Resultado na liga: {report.leagueStatus||'Permaneceu'}</strong><span>Temporada {report.season}</span></div>}
  <div className="vc-market-valuation"><span>Valor de mercado</span><strong>{money(career.marketValue||0)}</strong><small className={movement>=0?'vc-value-up':'vc-value-down'}>{previous?(movement>=0?'▲ Valorizou':'▼ Desvalorizou'):'Primeira avaliação'}</small></div>
  {career.agent&&<div className="vc-market-agency"><span>🤝 Representante: <strong>{career.agent==='pai'?'Meu pai':career.agent==='mae'?'Minha mãe':career.agent==='renomado'?'Empresário renomado':'Empresário independente'}</strong></span><small>Seu representante afeta contatos, contratos e comissões.</small></div>}
  <div className="vc-market-offers-head"><h3>Propostas de clubes</h3><span>{ordered.length} opções</span></div>
  <div className="vc-market-offers" role="group" aria-label="Propostas de clubes">
   {ordered.map((offer:Offer)=><div key={offer.id} className={'vc-market-offer-line '+(chosen===offer.id?'is-picked ':'')+(offer.isStay?'is-stay':'')}>
    <button type="button" aria-pressed={chosen===offer.id} onClick={()=>setChosen(offer.id)} className="vc-market-offer">
     <CraqueCrest name={offer.club} size={39}/>
     <span className="vc-market-offer-info"><strong>{offer.club}</strong><small>{offer.league} · {offer.country}</small></span>
     <span className="vc-market-opportunity">{offer.isStay?'Permanecer':offer.kind==='loan'?'Empréstimo':opportunity(offer.level)}</span>
    </button>
    <button type="button" className="vc-market-inline-sign" onClick={()=>onAccept(offer.id)} aria-label={(offer.isStay?'Permanecer em ':offer.kind==='loan'?'Aceitar empréstimo para ':'Assinar com ')+offer.club}>
     <Check size={14}/><span>{offer.isStay?'Ficar':offer.kind==='loan'?'Emprestar':'Assinar'}</span>
    </button>
   </div>)}
  </div>
  {selected?<section className="vc-market-picked" aria-live="polite">
   <div className="vc-market-picked-heading"><strong>Seu próximo passo: {selected.club}</strong><span>{selected.isStay?'Renovação':selected.kind==='loan'?'Empréstimo (1 temporada)':'Transferência'}</span></div>
   <p>{selected.isStay?'Você mantém a relação com o treinador.':selected.kind==='loan'?'Empréstimo temporário: você volta ao clube de origem após uma temporada.':'Mudança definitiva: você disputará espaço no novo elenco.'} {opportunity(selected.level)}.</p>
   <details className="vc-market-finances"><summary><Coins size={14}/> Ver valores do contrato</summary><p>Salário mensal: {money(selected.salary)} · Luvas: {money(selected.bonus)}</p></details>
   <p className="vc-market-side-hint">Para fechar o contrato, use <strong>{selected.isStay?'Ficar':'Assinar'}</strong> ao lado do clube.</p>
  </section>:<p className="vc-market-hint">Selecione um clube para comparar a oportunidade e confirmar.</p>}
  {onRetire&&career.age>=30&&<button type="button" className="vc-retire-option" onClick={onRetire}>Encerrar a carreira agora · {career.age} anos</button>}
  <p className="vc-market-disclaimer">Clubes reais como referência. Escudos ilustrativos próprios; nenhuma parceria oficial.</p>
 </div>
}
export function CareerTimeline({career}:{career:Career}){
 const base=career.startAge??15
 const end=career.veteranExtension?MAX_RETIREMENT_AGE:base+18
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
       {report?<><strong>{report.headline}</strong><p>{report.leagueStatus||'Permaneceu'} na liga · {report.minutes} minutos · {report.competitions.filter(x=>x.champion).length} títulos {report.calledUp?'· Convocado para a seleção':''}</p>{report.marketValue!==undefined&&<p>Valor de mercado: {money(report.marketValue)}</p>}</>:
        <p>{now?'As decisões de agora definem seu futuro.':'Continue sua carreira para preencher esta temporada.'}</p>}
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
