import {clubLeagueStatus} from './club-league-status'
import { useId, useMemo, useRef, useState } from 'react'
import { Activity, ArrowUpRight, CalendarDays, ChevronRight, ClipboardList, HeartPulse, Radio, Target, Trophy, UsersRound, X } from 'lucide-react'
import { CoverageImage } from './EditorialFront'
import { activeRecovery, careerRoleThresholds, injuryLabel, roleName, type Career } from './engine'
import { pressDateLabel } from './press-facts'
import { collectCareerHeadlines } from './press-pacing'
import { careerHeadlineCopy } from './career-news-ui'
import { publishedEncounter } from './press-encounters'
import { pressCategoryLabel,pressIllustrationLabel } from './press-locales'
import './arena-right-rail.css'

type Props={career:Career;onJournal:()=>void;onClub:()=>void;stage?:string}

export default function ArenaRightRail({career,onJournal,onClub,stage}:Props){
 const stories=useMemo(()=>collectCareerHeadlines(career),[career])
 const headlines=stories.slice(0,5)
 const grouped=useMemo(()=>{
  const rows=new Map<number,typeof stories>()
  for(const story of stories){const list=rows.get(story.season)??[];list.push(story);rows.set(story.season,list)}
  return [...rows]
 },[stories])
 const archive=useRef<HTMLDialogElement>(null)
 const dialogId=useId()
 const archiveButton=useRef<HTMLButtonElement>(null)
 const close=()=>archive.current?.close()
 const [selected,setSelected]=useState<string>()
 const active=headlines.find(f=>f.id===selected)??headlines[0]
 const encounter=!!(active&&publishedEncounter(active))
 const copy=active?careerHeadlineCopy(career,active):undefined
 const fixture=career.pendingFixture
 const market=career.pendingMarket
 const recovery=activeRecovery(career)
 const season=fixture?.season??market?.season??Math.max(1,career.year+(career.completed?0:1))
 const stageLabel=career.completed?'Carreira encerrada':stage?.trim()||'Decisões da temporada'
 const trust=career.coachTrust
 const target=careerRoleThresholds(career).starter
 const role=career.squadRole?roleName(career.squadRole):undefined
 const league=clubLeagueStatus(career)
 const objective=career.completed?'Legado registrado':career.squadRole==='titular'?'Manter a titularidade':'Conquistar a titularidade'
 return <aside className="vc-arena-right" aria-label="Informações da carreira">
  <section className="vc-arena-rail-panel vc-arena-rail-news" aria-label="Notícias">
   <h3><Radio size={17} aria-hidden="true"/> Notícias</h3>
   {active&&copy?<article key={active.id} aria-live="polite" className="vc-arena-rail-article">
    <div className="vc-arena-rail-photo" aria-hidden="true">
     <CoverageImage art={active.art} kind={active.kind} visual={active.visual} encounter={encounter}/>
     <span data-urgent={active.urgent}>{active.urgent?'Destaque':active.category}</span>
    </div>
    {encounter&&<small className="vc-arena-photo-caption" lang={copy.locale.code} dir={copy.locale.dir}>{pressIllustrationLabel(career.pressLanguage==='pt-BR'?'br':copy.brand)}</small>}
    <h4 lang={copy.locale.code} dir={copy.locale.dir}>{copy.headline}</h4><p>{pressDateLabel(active)}</p>
   </article>:<p className="vc-arena-rail-empty">Nada publicado nesta carreira ainda.</p>}
   {headlines.length>1&&<div className="vc-arena-rail-pager" role="group" aria-label="Selecionar manchete">
    {headlines.map((f,i)=><button key={f.id} type="button" aria-label={`Manchete ${i+1}: ${careerHeadlineCopy(career,f).headline}`}
     aria-pressed={active?.id===f.id} onClick={()=>setSelected(f.id)}><span aria-hidden="true"/></button>)}
   </div>}
   {stories.length>0&&<button ref={archiveButton} className="vc-arena-rail-link" type="button" aria-haspopup="dialog" aria-controls={dialogId}
    onClick={()=>archive.current?.showModal()}>Ver todas <span>{stories.length}</span></button>}
   <button className="vc-arena-rail-link" type="button" onClick={onJournal}>Abrir jornal <ArrowUpRight size={15} aria-hidden="true"/></button>
   <dialog ref={archive} id={dialogId} className="vc-arena-news-archive" aria-labelledby={dialogId+'-title'}
    onClick={event=>{if(event.target===event.currentTarget)close()}} onClose={()=>archiveButton.current?.focus()}>
    <div className="vc-arena-news-archive-main">
     <header><div><p>IMPRENSA DA CARREIRA</p><h2 id={dialogId+'-title'}>Todas as manchetes</h2></div>
      <button type="button" aria-label="Fechar histórico de notícias" onClick={close} autoFocus><X size={21} aria-hidden="true"/></button></header>
     <div className="vc-arena-news-archive-list">
      {grouped.map(([season,items])=><section key={season}>
       <h3>{season>0?'Temporada '+season:'Temporada não registrada'} <small>{items.length}</small></h3>
       <ol>{items.map(fact=>{
        const copy=careerHeadlineCopy(career,fact),lang={lang:copy.locale.code,dir:copy.locale.dir}
        return <li key={fact.id}><details>
         <summary><span>{fact.club}{fact.club&&' · '}{pressCategoryLabel('br',fact.category)}</span>
          <strong {...lang}>{copy.headline}</strong></summary>
         <p {...lang}>{copy.deck}</p>
         {copy.body&&copy.body!==copy.deck&&<p {...lang}>{copy.body}</p>}
         {copy.source&&<details><summary>Ler texto em português</summary><p lang="pt-BR">{copy.source}</p></details>}
        </details></li>
       })}</ol>
      </section>)}
     </div>
     <footer><button className="vc-arena-rail-link" type="button" onClick={()=>{close();onJournal()}}>Abrir jornal <ArrowUpRight size={15} aria-hidden="true"/></button></footer>
    </div>
   </dialog>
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
   {!career.completed&&league.position!==undefined&&<p className="vc-arena-rail-empty">
    <strong>{league.position}º · {league.reportLeague??league.league??'Liga'}</strong>
    {league.banner&&<span> · {league.banner.label}</span>}
    <small> Último fechamento{league.season?' · T'+league.season:''}</small>
   </p>}
   {career.completed?<p className="vc-arena-rail-empty"><Trophy size={14} aria-hidden="true"/> {career.trophies} {career.trophies===1?'título conquistado':'títulos conquistados'}</p>:
    <button className="vc-arena-rail-link" type="button" onClick={onClub}>Ver seu clube <ChevronRight size={15} aria-hidden="true"/></button>}
  </section>
 </aside>
}
