import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronDown, CircleDollarSign, Clock3, Crown, Medal, Shield, Sparkles, Trophy, TrendingUp } from 'lucide-react'
import type { Career, Offer } from './engine'
import { clubById, clubDifficulty } from './clubs'
import './career-hub.css'

const formatMoney=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(value)
const rank=(value:number)=>value<=2?'Formação':value<=4?'Competitivo':'Elite'
function ClubShield({name,level}:{name:string;level:number}){
 return <span className={'vc-hub-shield vc-hub-shield-'+(level>=5?'elite':level>=3?'mid':'basic')} aria-hidden="true">
  <Shield size={49} strokeWidth={1.25}/><b>{name.split(' ').filter(Boolean).slice(0,2).map(s=>s[0]).join('').toUpperCase()}</b>
 </span>
}
export function MarketBoard({career,onAccept}:{career:Career;onAccept:(id:string)=>void}){
 const market=career.pendingMarket!
 const [chosen,setChosen]=useState<string|null>(null)
 const selected=market.offers.find(o=>o.id===chosen)
 const season=career.seasonReports?.at(-1)
 const overall=Math.round((career.stats.talento*.36+career.stats.fisico*.20+career.stats.mental*.18+career.stats.disciplina*.14+career.stats.reputacao*.12))
 const ordered=[...market.offers.filter(o=>!o.isStay),...market.offers.filter(o=>o.isStay)]
 return <div className="vc-hub-board" aria-label="Mercado de transferências interativo">
  <div className="vc-hub-market-hero">
   <span className="vc-hub-kicker"><Sparkles size={14}/> TEMPORADA {market.season} CONCLUÍDA</span>
   <h2>Seu futuro está em jogo.</h2>
   <p>Você terminou mais uma temporada. Conheça suas propostas, compare oportunidades e decida o próximo capítulo.</p>
  </div>
  <div className="vc-hub-player-card">
   <span className="vc-hub-overall"><small>GERAL</small><strong>{overall}</strong></span>
   <div className="vc-hub-player-info">
    <span className="vc-hub-kicker">SEU CLUBE ATUAL</span>
    <strong>{career.club}</strong>
    <span>{career.age} anos · {career.position} · {career.squadRole==='titular'?'Titular':career.squadRole==='disputa'?'Brigando pela vaga':'Reserva'}</span>
   </div>
   <ClubShield name={career.club} level={career.level}/>
  </div>
  <div className="vc-hub-season-metrics" aria-label="Estatísticas da temporada">
   {[
    ['JOGOS',market.summary.matches],
    ['GOLS',market.summary.goals],
    ['ASSIST.',market.summary.assists],
    ['NOTA',season?season.averageRating.toFixed(1):'—'],
   ].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}
  </div>
  {season&&<div className="vc-hub-season-news"><Trophy size={18}/><span>{season.headline}</span></div>}
  <div className="vc-hub-offer-title"><div><span className="vc-hub-kicker">JANELA DE TRANSFERÊNCIAS</span><h3>Qual camisa você vai vestir?</h3><p>Selecione uma proposta e confira os detalhes antes de decidir.</p></div><span className="vc-hub-offer-count">5 OPÇÕES</span></div>
  <div className="vc-hub-offer-grid" role="group" aria-label="Escolha sua próxima equipe">
   {ordered.map((offer:Offer)=><button type="button" key={offer.id} aria-pressed={chosen===offer.id}
      className={'vc-hub-offer '+(chosen===offer.id?'selected ':'')+(offer.isStay?'stay':'')}
      onClick={()=>setChosen(offer.id)}>
     <span className="vc-hub-offer-top">{offer.isStay?'RENOVAR / FICAR':'ASSINAR CONTRATO'}{chosen===offer.id&&<Check size={17}/>}</span>
     <ClubShield name={offer.club} level={offer.level}/>
     <strong className="vc-hub-offer-name">{offer.club}</strong>
     <small className="vc-hub-offer-location">{offer.league} · {offer.country}</small>
     <span className="vc-hub-offer-tier">{rank(offer.level)} · Nível {offer.level}/6</span>
     <span className="vc-hub-offer-salary">{offer.level>=5?'Disputa intensa':offer.level>=3?'Disputa equilibrada':'Mais chances de jogar'}</span>
   </button>)}
  </div>
  <div className="vc-hub-comparison" aria-live="polite">
   {selected?<><div className="vc-hub-comparison-header"><span>PROPOSTA SELECIONADA</span><strong>{selected.club}</strong></div>
    <div className="vc-hub-comparison-grid">
     <div><small>Salário mensal</small><strong>{formatMoney(selected.salary)}</strong></div>
     <div><small>Luvas do contrato</small><strong>{formatMoney(selected.bonus)}</strong></div>
     <div><small>Chance de jogar</small><strong>{selected.level>=5?'Mais difícil':selected.level>=3?'Equilibrada':'Mais fácil'}</strong></div>
    </div>
    <p className="vc-hub-comparison-note">{selected.isStay?'Permanecer mantém sua trajetória no clube e facilita a continuidade com o treinador.':'Mudar para '+selected.club+' traz um novo ambiente: você precisará ganhar a confiança do treinador novamente.'} {clubDifficulty(clubById(selected.id)||{id:selected.id,name:selected.club,country:selected.country,league:selected.league,tier:selected.level,salary:selected.salary}).description}.</p>
    <button className="vc-hub-accept" type="button" onClick={()=>onAccept(selected.id)}><Check size={18}/> Confirmar: {selected.isStay?'permanecer no clube':'assinar com '+selected.club}<ArrowRight size={17}/></button>
   </>:<p><CircleDollarSign size={19}/> Toque em um dos cinco clubes para ver o salário, o nível de dificuldade e confirmar sua decisão.</p>}
  </div>
  <p className="vc-hub-disclaimer">Simulação fictícia e independente. Os nomes dos clubes são referências; escudos são artes próprias, sem parceria oficial.</p>
 </div>
}
export function CareerTimeline({career}:{career:Career}){
 const base=career.startAge??15
 const end=base+18
 const [allYears,setAllYears]=useState(false)
 const ages=Array.from({length:end-base+1},(_,i)=>base+i)
   .filter(age=>allYears||(age>=Math.max(base,career.age-3)&&age<=Math.min(end,career.age+5)))
 const [expanded,setExpanded]=useState<number|null>(career.age)
 useEffect(()=>{setExpanded(career.age)},[career.age])
 return <section className="vc-hub-timeline" aria-label="Linha do tempo da carreira">
   <div className="vc-hub-timeline-heading"><span className="vc-hub-kicker"><Clock3 size={14}/> LINHA DO TEMPO</span><h2>Sua história, ano a ano.</h2><p>Idades, clubes, evolução e decisões. Selecione um ano para abrir os detalhes.</p></div>
   <div className="vc-hub-timeline-labels" aria-hidden="true"><span>IDADE</span><span>CLUBE / TEMPORADA</span><span>NOTA</span></div>
   <div className="vc-hub-timeline-track">
   {ages.map((age,i)=>{
    const report=career.seasonReports?.find(r=>r.age===age)
    const events=career.history.filter(h=>h.age===age)
    const markers=career.milestones?.filter(m=>m.age===age).slice(0,2)||[]
    const isNow=age===career.age
    const done=age<career.age || !!report
    const open=expanded===age
    return <div className={'vc-hub-year '+(isNow?'current ':'')+(done?'done ':'')+(open?'open':'')} key={age}>
     <button type="button" className="vc-hub-year-button" onClick={()=>setExpanded(open?null:age)}
       aria-expanded={open} aria-controls={'vc-hub-year-'+i}>
       <span className="vc-hub-year-age">{age}</span>
       <span className="vc-hub-year-indicator">{markers.length?<Medal size={13}/>:done?<Check size={12}/>:i===0?<Sparkles size={12}/>:null}</span>
       <span className="vc-hub-year-main"><strong>{report?report.club:isNow?career.club:done?'Temporada disputada':'O futuro será escrito...'}</strong>
        <small>{report?report.stage+' · Nota '+report.averageRating.toFixed(1):isNow?'Escolhas em andamento':done?'Clique para rever':'Ainda não jogado'}</small></span>
       {report&&<span className="vc-hub-year-rating">{report.averageRating.toFixed(1)}</span>}
       <ChevronDown className="vc-hub-year-arrow" size={15}/>
     </button>
     {open&&<div id={'vc-hub-year-'+i} className="vc-hub-year-details">
       {report?<><div className="vc-hub-year-stats"><span>{report.minutes} min</span><span>{report.competitions.filter(x=>x.champion).length} títulos</span><span>{report.calledUp?'Convocado':'Sem convocação'}</span></div>
        <p>{report.headline}</p>
        {report.awards.length>0&&<p className="vc-hub-year-awards"><Crown size={13}/> {report.awards.join(' · ')}</p>}
       </>:<p>{isNow?'Seu próximo passo depende das escolhas de agora.':'Continue a carreira para desbloquear essa temporada.'}</p>}
       {markers.map((m,j)=><p className="vc-hub-year-milestone" key={j}><Trophy size={13}/>{m.title}: {m.detail}</p>)}
       {events.length>0&&<details><summary>Ver {events.length} decisões e acontecimentos</summary><ol>{events.slice(-7).map((h,j)=><li key={j}><b>{h.title}</b><br/>{h.choice}</li>)}</ol></details>}
     </div>}
    </div>
   })}
   </div>
   <button type="button" className="vc-hub-show-all" aria-expanded={allYears} onClick={()=>setAllYears(v=>!v)}>{allYears?'Mostrar anos próximos':'Ver a linha do tempo completa'} <ChevronDown size={15}/></button>
   <div className="vc-hub-timeline-footer"><TrendingUp size={16}/> <span>{career.seasonHistory?.length||0} temporadas concluídas · {career.trophies} títulos</span></div>
 </section>
}
