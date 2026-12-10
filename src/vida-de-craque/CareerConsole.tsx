import { pressBrandForCountry } from './press-brands'
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronRight, Columns3, Gauge, Goal, Newspaper, Shield, Shirt, Trophy, UsersRound } from 'lucide-react'
import type { KeyboardEvent, RefObject } from 'react'
import { careerRoleThresholds, fameRating, playerOverall, prestigeRating, roleName, type Career } from './engine'
import { CraqueCrest } from './CareerHub'
import { clubById, clubByName } from './clubs'

const TABS=[
 {id:'central',label:'Central',icon:Columns3},
 {id:'atleta',label:'Atleta',icon:Shirt},
 {id:'clube',label:'Clube',icon:Shield},
 {id:'jornal',label:'Jornal',icon:Newspaper},
] as const
export type CareerTab=typeof TABS[number]['id']

function clubData(c:Career){return clubById(c.clubId??'')??clubByName(c.club)}
const info=(c:Career)=>[clubData(c)?.league,clubData(c)?.country].filter(Boolean).join(' · ')
export function CareerMasthead({career,onExit,onProfessional}:{career?:Career;onExit:()=>void;onProfessional?:()=>void}){
 return <header className="vc-console-mast">
  <div className="vc-console-brand">
   <span className="vc-console-mark"><Goal size={24} aria-hidden="true"/></span>
   <div><span className="vc-console-overline">MODO CARREIRA</span><p>VIDA DE <strong>CRAQUE</strong></p></div>
  </div>
  {career&&<div className="vc-console-mast-stat"><CalendarDays size={15} aria-hidden="true"/>
   <span>{career.completed?'Carreira encerrada':'Temporada '+(career.pendingMarket?.season??(career.year+1))}</span>
  </div>}
  {onProfessional&&<button type="button" className="vc-console-pro" onClick={onProfessional}><Trophy size={16} aria-hidden="true"/> Profissional</button>}
  <button type="button" id="vc-portal-back" className="vc-console-exit" onClick={onExit}><ArrowLeft size={16} aria-hidden="true"/><span>Voltar ao portal</span></button>
 </header>
}

export function CareerBanner({career,onClub}:{career:Career;onClub:()=>void}){
 return <div className="vc-console-tunnel">
  <div className="vc-console-tunnel-copy"><span>{career.completed?'TRAJETÓRIA DO ATLETA':'CENTRAL DA TEMPORADA'}</span>
   <strong>{career.name}</strong><small>{career.position} · {career.age} anos</small>
  </div>
  <dl className="vc-pc-player-ledger" aria-label="Indicadores da carreira">
   <div><dt>Geral</dt><dd>{playerOverall(career)}<small>/99</small></dd></div>
   <div><dt>Fama</dt><dd>{fameRating(career)}<small>/10</small></dd></div>
   <div><dt>Prestígio</dt><dd>{prestigeRating(career)}<small>/10</small></dd></div>
  </dl>
  <button type="button" className="vc-console-tunnel-club" onClick={onClub} aria-label={'Abrir ficha do clube: '+career.club}>
   <CraqueCrest name={career.club} size={36}/>
   <span><small>{career.completed?'ÚLTIMO CLUBE':'CLUBE ATUAL'}</small><strong>{career.club}</strong></span><ChevronRight size={15} aria-hidden="true"/>
  </button>
 </div>
}

export function CareerTabs({tab,select,listRef}:{tab:CareerTab;select:(next:CareerTab)=>void;listRef:RefObject<HTMLDivElement|null>}){
 const change=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
   const n=e.key==='ArrowRight'?(i+1)%TABS.length:e.key==='ArrowLeft'?(i+TABS.length-1)%TABS.length:e.key==='Home'?0:e.key==='End'?TABS.length-1:-1
   if(n<0)return
   e.preventDefault()
   select(TABS[n].id)
   listRef.current?.querySelector<HTMLButtonElement>('#vc-nav-'+TABS[n].id)?.focus()
 }
 return <div role="tablist" aria-label="Menu do modo carreira" className="vc-console-tabs" ref={listRef}>
  {TABS.map(({id,label,icon:Icon},i)=><button type="button" key={id} role="tab" id={'vc-nav-'+id}
   aria-selected={id===tab} aria-controls={'vc-screen-'+id} tabIndex={id===tab?0:-1}
   onClick={()=>select(id)} onKeyDown={e=>change(e,i)}>
   <Icon size={18} aria-hidden="true"/>{label}
  </button>)}
 </div>
}

export function ClubPass({career}:{career:Career}){
 return <header className="vc-clubpass" aria-label="Identidade do clube">
   <div className="vc-clubpass-insignia"><CraqueCrest name={career.club} size={58}/></div>
   <div className="vc-clubpass-name"><span>FICHA DO CLUBE</span><h2>{career.club}</h2><p>{info(career)||'Clube atual'}</p></div>
   <div className="vc-clubpass-ovr"><b>{playerOverall(career)}</b><span>OVR</span></div>
 </header>
}

function RoleGoal({career}:{career:Career}){
 const {starter}=careerRoleThresholds(career)
 const confidence=career.coachTrust??28
 return <div className="vc-console-goal">
  <div><strong>Confiança do técnico</strong><b>{confidence}/100</b></div>
  <progress max={100} value={confidence} aria-label="Confiança do técnico"/>
  <p>{career.completed?'Última confiança registrada.':career.squadRole==='titular'?'Você conquistou uma vaga no time titular.':
   confidence>=starter?'Você alcançou o nível de confiança para disputar a titularidade.':
   'Meta de confiança para a titularidade: '+starter+'/100.'}</p>
 </div>
}

export function ClubOverview({career}:{career:Career}){
 const last=career.seasonHistory?.at(-1)
 const report=career.seasonReports?.at(-1)
 return <section className="vc-desk" aria-label="Resumo e metas do clube">
  <ClubPass career={career}/>
  <div className="vc-desk-body">
   <h3><UsersRound size={18} aria-hidden="true"/> Espaço no elenco</h3>
   <p className="vc-desk-role">{roleName(career.squadRole)}{career.captainClub===career.club?' · Capitão':''}</p>
   <RoleGoal career={career}/>
   <h3><Trophy size={18} aria-hidden="true"/> Última temporada disputada</h3>
   {last?<><p className="vc-desk-last">{last.club} · Temporada {last.season}{report?.leagueStatus?' · '+report.leagueStatus:''}</p>
    <dl className="vc-desk-grid">
     <div><dt>Jogos</dt><dd>{last.matches}</dd></div><div><dt>Gols</dt><dd>{last.goals}</dd></div><div><dt>Assistências</dt><dd>{last.assists}</dd></div>
    </dl></>:<p className="vc-desk-last">Seus números aparecem aqui depois da primeira temporada.</p>}
  </div>
 </section>
}

export function ConsoleSidebar({career,open}:{career:Career;open:(tab:CareerTab)=>void}){
 const latest=career.newsArchive?.at(-1)
 return <aside className="vc-console-side" aria-label="Acesso rápido ao modo carreira">
  <ClubOverview career={career}/>
  {latest&&<button type="button" className="vc-console-lead" onClick={()=>open('jornal')}>
   <Newspaper size={19} aria-hidden="true"/>
   <span><small>{pressBrandForCountry(latest.press?.country??clubByName(latest.club??career.club)?.country).name}</small><strong>{latest.headline}</strong></span><ArrowUpRight size={18} aria-hidden="true"/>
  </button>}
  <button type="button" className="vc-console-shortcut" onClick={()=>open('atleta')}>
   <Gauge size={18} aria-hidden="true"/> Ver ficha do atleta <ChevronRight size={16} aria-hidden="true"/>
  </button>
 </aside>
}
