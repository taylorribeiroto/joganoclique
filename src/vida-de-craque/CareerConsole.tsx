import {veteranRoleLabel} from './veteran-role'
import { careerUiAge,careerUiSeason } from './career-chronology'
import { pressBrandForCountry } from './press-brands'
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronRight, Columns3, Coins, Gauge, Newspaper, Shield, Shirt, Trophy, UsersRound } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { careerRoleThresholds, fameRating, lineupOverview, MODES, playerOverall, prestigeRating, roleName, type Career } from './engine'
import { CraqueCrest } from './CareerHub'
import { clubByName } from './clubs'
import { brazilDivisionLabel, careerClub } from './brazil-divisions'
import CountryFlag from './CountryFlag'
import ProfessionalShirt from './ProfessionalShirt'
import { compactTransferMoney, transferMoney } from './transfer-currency'

const TABS=[
 {id:'central',label:'Central',icon:Columns3},
 {id:'atleta',label:'Atleta',icon:Shirt},
 {id:'clube',label:'Clube',icon:Shield},
 {id:'jornal',label:'Jornal',icon:Newspaper},
] as const
export type CareerTab=typeof TABS[number]['id']

const clubData=careerClub
const info=(c:Career)=>{const club=clubData(c);return club?[brazilDivisionLabel(club.league),club.country].join(' · '):''}
export function MarketValueIndicator({value,className}:{value?:number;className:string;country?:string}){
 return <div className={className}>
  <dt>Valor de mercado</dt>
  <dd className="vc-market-value-amount" title={value===undefined?undefined:transferMoney(value)}>
   {value===undefined?'—':compactTransferMoney(value)}
  </dd>
 </div>
}

export const careerModeLabel=(career:Career)=>MODES.find(mode=>mode.id===career.mode)?.name??'Modo carreira'

export function CareerMasthead({career,onExit,onProfessional,navigation,actions,modeLabel}:{career?:Career;modeLabel?:string;onExit:()=>void;onProfessional?:()=>void;navigation?:ReactNode;actions?:ReactNode}){
 return <header className="vc-console-mast">
  <div className="vc-console-brand">
   <strong className="vc-arena-logomark" aria-hidden="true">VC</strong>
   <div><p><strong>VIDA DE CRAQUE</strong></p><span className="vc-console-overline">{modeLabel?'MODO '+modeLabel:career?'MODO '+careerModeLabel(career):'MODO CARREIRA'}</span></div>
  </div>
  {navigation}
  <div className="vc-arena-mast-actions">
   {actions}
   {onProfessional&&<button type="button" className="vc-console-pro" onClick={onProfessional}><Trophy size={16} aria-hidden="true"/> Profissional</button>}
   <button type="button" id="vc-portal-back" className="vc-console-exit" onClick={onExit}><ArrowLeft size={16} aria-hidden="true"/><span>Voltar ao portal</span></button>
  </div>
 </header>
}

export function ArenaPlayerPortrait({career,onClub}:{career:Career;onClub?:()=>void}){
 const club=<><CraqueCrest name={career.club} size={92}/><b>{career.club}</b></>
 return <div className="vc-pro-player">
   <ProfessionalShirt career={career}/>
   {onClub?<button type="button" className="vc-pro-player-club" onClick={onClub} aria-label={'Abrir ficha do clube: '+career.club}>{club}</button>:<div className="vc-pro-player-club">{club}</div>}
   <div className="vc-pro-player-identity"><h2>{career.name}</h2><p>{veteranRoleLabel(career)??career.position} · {careerUiAge(career)} anos {career.nationality&&<CountryFlag country={career.nationality}/>}</p></div>
 </div>
}

export function CareerFeature({career,modeLabel}:{career:Career;modeLabel?:string}){
 return <header className="vc-pro-feature vc-arena-feature">
  <div><span>{career.completed?'TRAJETÓRIA DO ATLETA':'VIDA DE CRAQUE'}</span><h1>{career.completed?'Legado da carreira':'Modo '+(modeLabel??careerModeLabel(career))}</h1></div>
  <div className="vc-arena-round"><CalendarDays size={19} aria-hidden="true"/>{career.completed?(career.rapidSprint?'Campanha concluída':'Carreira encerrada'):'Temporada '+careerUiSeason(career)}</div>
 </header>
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

function LineupContext({career}:{career:Career}){
 const {candidateTarget,targetLabel,factors,nextStep}=lineupOverview(career)
 const confidence=career.coachTrust
 const display=(rows:typeof factors)=><ul>{rows.map(row=><li key={row.label}><strong>{row.label}:</strong> {row.text}</li>)}</ul>
 return <section className="vc-lineup-context" aria-label="O que pesa na escalação">
  <h4>O que pesa na escalação</h4>
  {confidence!==undefined?<p className="vc-lineup-trust"><strong>Confiança do técnico:</strong> {confidence}/100. {confidence<candidateTarget?
   'Meta para '+targetLabel+': '+candidateTarget+'/100.':'Meta de confiança atingida; a escalação ainda depende do jogo.'}</p>:
   <p className="vc-lineup-trust">Ainda não há confiança registrada nesta carreira.</p>}
  {display(factors.slice(0,2))}
  {factors.length>2&&<details><summary>Ver outros fatores</summary>{display(factors.slice(2))}</details>}
  <p className="vc-lineup-next"><strong>O que você pode fazer:</strong> {nextStep}</p>
 </section>
}

export function ClubOverview({career}:{career:Career}){
 const last=career.seasonHistory?.at(-1)
 const report=career.seasonReports?.at(-1)
 return <section id="vc-club-overview" tabIndex={-1} className="vc-desk" aria-label="Resumo e metas do clube">
  <ClubPass career={career}/>
  <div className="vc-desk-body">
   <h3><UsersRound size={18} aria-hidden="true"/> Espaço no elenco</h3>
   <p className="vc-desk-role">{career.pendingRoleDecision?'A definir':career.squadRole?roleName(career.squadRole):'Não registrado'}{career.captainClub===career.club?' · Capitão':''}</p>
   {career.completed?<RoleGoal career={career}/>:<LineupContext career={career}/>}
   {!career.completed&&career.loanParentClub&&<section aria-label="Empréstimo em vigor">
    <h3>Empréstimo em vigor</h3>
    <p>Seu vínculo é com o {career.loanParentClub}. Você joga pelo {career.club}{career.loanUntilSeason?' até o fim da temporada '+career.loanUntilSeason:''}.</p>
    <p>{career.loanBuyOption?'A opção de compra depende de atingir os critérios de minutos e confiança; você ainda decide se aceita a transferência.':'O acordo não tem opção de compra.'} Sem compra, o retorno ao clube de origem é automático.</p>
   </section>}
   <h3><Trophy size={18} aria-hidden="true"/> Última temporada disputada</h3>
   {last?<><p className="vc-desk-last">{last.club} · Temporada {last.season}{report?.leaguePosition?' · '+report.leaguePosition+'º lugar':''}{report?.leagueStatus?' · '+report.leagueStatus:''}</p>
    <dl className="vc-desk-grid">
     <div><dt>Jogos</dt><dd>{last.matches}</dd></div><div><dt>Gols</dt><dd>{last.goals}</dd></div><div><dt>Assistências</dt><dd>{last.assists}</dd></div>
    </dl></>:<p className="vc-desk-last">Seus números aparecem aqui depois da primeira temporada.</p>}
  </div>
 </section>
}

export function ConsoleSidebar({career,open,broadcast=false,overall}:{career:Career;open:(tab:CareerTab)=>void;broadcast?:boolean;overall?:number}){
 const latest=career.newsArchive?.at(-1)
 const country=clubData(career)?.country
 return <aside className="vc-console-side vc-arena-side" aria-label="Resumo da carreira">
  <div className="vc-pro-status vc-arena-player">
   <ArenaPlayerPortrait career={career} onClub={()=>open('clube')}/>
   <dl className="vc-pro-stats" aria-label="Indicadores da carreira">
    <div className="vc-pro-stat-ovr"><dt>Overall</dt><dd>{overall??playerOverall(career)}</dd></div>
    <div><dt>Fama</dt><dd>{fameRating(career)}/10</dd></div>
    {broadcast?<MarketValueIndicator className="vc-console-value" value={career.marketValue} country={country}/>:<>
     <div><dt>Prestígio</dt><dd>{prestigeRating(career)}/10</dd></div>
     <div className="vc-pro-stat-cash"><Coins size={18} aria-hidden="true"/><dt>Caixa</dt><dd>{transferMoney(career.money)}</dd></div>
    </>}
   </dl>
   {!career.completed&&<RoleGoal career={career}/>}
  </div>
  {latest&&!broadcast&&<button type="button" className="vc-console-lead" onClick={()=>open('jornal')}>
   <Newspaper size={19} aria-hidden="true"/>
   <span><small>{pressBrandForCountry(latest.press?.country??clubByName(latest.club??career.club)?.country).name}</small><strong>{latest.headline}</strong></span><ArrowUpRight size={18} aria-hidden="true"/>
  </button>}
  <button type="button" className="vc-console-shortcut" onClick={()=>open('atleta')}>
   <Gauge size={18} aria-hidden="true"/> Ver ficha do atleta <ChevronRight size={16} aria-hidden="true"/>
  </button>
 </aside>
}
