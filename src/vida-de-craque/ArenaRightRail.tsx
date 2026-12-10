import { useMemo, useState } from 'react'
import { Activity, ArrowUpRight, CalendarDays, ChevronRight, ClipboardList, HeartPulse, Radio, Target, Trophy, UsersRound } from 'lucide-react'
import { CoverageImage } from './EditorialFront'
import { activeRecovery, careerRoleThresholds, injuryLabel, roleName, type Career } from './engine'
import { pressDateLabel } from './press-facts'
import { collectEditorialFacts } from './press-pacing'
import './arena-right-rail.css'

type Props={career:Career;onJournal:()=>void;onClub:()=>void;stage?:string}

export default function ArenaRightRail({career,onJournal,onClub,stage}:Props){
 const headlines=useMemo(()=>collectEditorialFacts(career).slice(0,4),[career])
 const [selected,setSelected]=useState<string>()
 const active=headlines.find(f=>f.id===selected)??headlines[0]
 const fixture=career.pendingFixture
 const market=career.pendingMarket
 const recovery=activeRecovery(career)
 const season=fixture?.season??market?.season??Math.max(1,career.year+(career.completed?0:1))
 const stageLabel=career.completed?'Carreira encerrada':stage?.trim()||'Decisões da temporada'
 const trust=career.coachTrust
 const target=careerRoleThresholds(career).starter
 const role=career.squadRole?roleName(career.squadRole):undefined
 const objective=career.completed?'Legado registrado':career.squadRole==='titular'?'Manter a titularidade':'Conquistar a titularidade'
 return <aside className="vc-arena-right" aria-label="Informações da carreira">
  <section className="vc-arena-rail-panel vc-arena-rail-news" aria-label="Notícias">
   <h3><Radio size={17} aria-hidden="true"/> Notícias</h3>
   {active?<article key={active.id} aria-live="polite" className="vc-arena-rail-article">
    <div className="vc-arena-rail-photo" aria-hidden="true">
     <CoverageImage art={active.art} kind={active.kind} visual={active.visual}/>
     <span data-urgent={active.urgent}>{active.urgent?'Destaque':active.category}</span>
    </div>
    <h4>{active.headline}</h4><p>{pressDateLabel(active)}</p>
   </article>:<p className="vc-arena-rail-empty">Nada publicado nesta carreira ainda.</p>}
   {headlines.length>1&&<div className="vc-arena-rail-pager" role="group" aria-label="Selecionar manchete">
    {headlines.map((f,i)=><button key={f.id} type="button" aria-label={`Manchete ${i+1}: ${f.headline}`}
     aria-pressed={active?.id===f.id} onClick={()=>setSelected(f.id)}><span aria-hidden="true"/></button>)}
   </div>}
   <button className="vc-arena-rail-link" type="button" onClick={onJournal}>Abrir jornal <ArrowUpRight size={15} aria-hidden="true"/></button>
  </section>
  <section className="vc-arena-rail-panel" aria-label="Agenda da carreira">
   <h3><CalendarDays size={18} aria-hidden="true"/> Agenda da carreira</h3>
   <ul className="vc-arena-rail-agenda">
    <li><CalendarDays size={15} aria-hidden="true"/><div><b>Temporada {season}</b><span>{stageLabel}</span></div></li>
    {fixture&&!fixture.finished&&<li><Activity size={15} aria-hidden="true"/><div><b>Rodada {fixture.round}</b>
     <span>{fixture.club} × {fixture.opponent}</span></div></li>}
    {market&&<li><ClipboardList size={15} aria-hidden="true"/><div><b>Janela de transferências</b>
     <span>{market.offers.length===1?'1 opção no mercado':`${market.offers.length} opções no mercado`}</span></div></li>}
    {recovery&&!career.completed&&<li><HeartPulse size={15} aria-hidden="true"/><div><b>{injuryLabel(recovery.kind)}</b>
     <span>{recovery.gamesRemaining===1?'1 jogo previsto de recuperação':`${recovery.gamesRemaining} jogos previstos de recuperação`}</span></div></li>}
    {!fixture&&!market&&!recovery&&!career.completed&&<li><UsersRound size={15} aria-hidden="true"/><div><b>{career.club}</b>
     <span>{career.pendingRoleDecision?'Definição de espaço no elenco':role??'Clube atual'}</span></div></li>}
   </ul>
  </section>
  <section className="vc-arena-rail-panel" aria-label="Objetivo da temporada">
   <h3><Target size={18} aria-hidden="true"/> Objetivo da temporada</h3>
   <p className="vc-arena-rail-objective">{objective}</p>
   {!career.completed&&trust!==undefined&&<div className="vc-arena-rail-trust">
    <div><span>Confiança do técnico</span><strong>{trust}/100</strong></div>
    <progress aria-label="Confiança do técnico" value={trust} max={100}/>
    <small>Meta do clube: {target}/100</small>
   </div>}
   {career.completed?<p className="vc-arena-rail-empty"><Trophy size={14} aria-hidden="true"/> {career.trophies} {career.trophies===1?'título conquistado':'títulos conquistados'}</p>:
    <button className="vc-arena-rail-link" type="button" onClick={onClub}>Ver seu clube <ChevronRight size={15} aria-hidden="true"/></button>}
  </section>
 </aside>
}
