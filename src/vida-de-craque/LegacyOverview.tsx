import {PUBLIC_IMAGE_LABEL,SPORTING_REPUTATION_LABEL} from './reputation-metrics'
import { useId } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import { LegacyNationalityFlag } from './LegacyArtwork'
import GoalkeeperPerformance from './GoalkeeperPerformance'
import { CAREER_URL, legacyPrimaryNumbers, type LegacySummary } from './legacy-data'
import './legacy-overview.css'

const number=new Intl.NumberFormat('pt-BR')
const prizes=[
 {top:'#fff1b5',mid:'#dcb349',dark:'#855017',shape:'M17 10h30l-2 14c-1 9-5 15-13 17-8-2-12-8-13-17Z',base:'M29 40h6v10l9 5v5H20v-5l9-5Z',handles:true},
 {top:'#f4fbff',mid:'#acbfd0',dark:'#636f87',shape:'M20 7h24l-4 9 5 9c2 9-5 15-13 17-8-2-15-8-13-17l5-9Z',base:'M28 41h8v10l8 5v5H20v-5l8-5Z',handles:false},
 {top:'#fff7d4',mid:'#ecd38a',dark:'#8d5a23',shape:'M32 5a13 13 0 1 1 0 26 13 13 0 0 1 0-26Z',base:'M15 18h4l5 14 8 8 8-8 5-14h4l-4 17-8 11v5l8 5v5H19v-5l8-5v-5l-8-11Z',handles:false},
 {top:'#edf7fb',mid:'#ccd9df',dark:'#586675',shape:'M15 8h34l-6 14-9 18h-4l-9-18Z',base:'M29 38h6v13l10 5v5H19v-5l10-5Z',handles:false},
] as const
export function TrophyArt({variant}:{variant:number}){
 const id=useId()
 const {top,mid,dark,shape,base,handles}=prizes[variant%prizes.length]
 return <svg viewBox="0 0 64 66" width="64" height="66" aria-hidden="true" className="vc-summary-trophy-art">
  <defs><linearGradient id={id} x1="0%" x2="100%" y1="10%" y2="30%"><stop stopColor={dark}/><stop offset=".34" stopColor={mid}/><stop offset=".49" stopColor={top}/><stop offset=".73" stopColor={mid}/><stop offset="1" stopColor={dark}/></linearGradient></defs>
  {handles&&<path d="M18 15H8v7c0 11 8 15 14 14m24-21h10v7c0 11-8 15-14 14" fill="none" stroke={mid} strokeWidth="3"/>}
  <path d={base} fill={`url(#${id})`} stroke={dark} strokeWidth=".6"/>
  <path d={shape} fill={`url(#${id})`} stroke={mid} strokeWidth=".6"/>
  <path d="M19 61h26" stroke="#070912" strokeOpacity=".9" strokeWidth="2" strokeLinecap="round"/>
 </svg>
}
export default function LegacyOverview({summary}:{summary:LegacySummary}){
 return <section aria-label="Resumo visual da carreira" className="vc-final-overview">
  <header>
   <span className="vc-summary-kicker">VIDA DE CRAQUE · FIM DE CARREIRA</span><h2>{summary.name}</h2>
   <p className="vc-summary-legacy-name">{summary.legacy}</p>
   <p className="vc-summary-meta"><span className="vc-final-ratio">Fama {summary.fame}/10</span><span className="vc-final-ratio">Prestígio {summary.prestige}/10</span></p>
   <p className="vc-summary-meta"><span>{SPORTING_REPUTATION_LABEL}: <strong>{summary.sportingReputation}/100</strong></span><span>{PUBLIC_IMAGE_LABEL}: <strong>{summary.publicImage===undefined?'não registrada':summary.publicImage+'/100'}</strong></span></p>
  </header>
  <div className="vc-summary-hud">
   <div className="vc-summary-ovr" aria-label={`${summary.partialOverall?'Maior OVR registrado':'Pico de OVR'}: ${summary.knownOverall}`}>
    <span>{summary.partialOverall?'OVR REG.':'PICO OVR'}</span><strong>{summary.knownOverall}</strong>
   </div>
   <div className="vc-summary-tags">
    <div className="vc-summary-flag" title={summary.nationality??'Nacionalidade não registrada'}><LegacyNationalityFlag code={summary.nationalityCode} label={summary.nationality}/></div>
    <div className="vc-summary-market" title={summary.peakValueDetail}><span>Pico de valor</span><strong>{summary.peakValueText}</strong></div>
    <div aria-label={`Camisa ${summary.shirtNumber}`}><strong>#{summary.shirtNumber}</strong></div>
    <div title={summary.position} aria-label={'Posição: '+summary.position}><strong>{summary.abbreviation}</strong></div>
   </div>
   <dl className="vc-summary-match">
    {legacyPrimaryNumbers(summary).map(({label,value})=><div key={label}>
     <dt>{label==='AST'?<abbr title="Assistências">AST</abbr>:label}</dt><dd>{value===undefined?'—':number.format(value)}</dd>
    </div>)}
   </dl>
  </div>
  {summary.position==='Goleiro'&&<>
   <GoalkeeperPerformance record={summary.goalkeeping}/>
   {(summary.goals>0||summary.assists>0)&&<p className="vc-summary-secondary">{number.format(summary.goals)} gols · {number.format(summary.assists)} assistências</p>}
  </>}
  <section className="vc-summary-section" aria-label="Rota completa dos clubes">
   <h3>Trajetória</h3>
   <ol className="vc-summary-clubs">{summary.clubs.map((club,i)=><li key={i} title={club}>
    <CraqueCrest name={club} size={33}/><span>{club}</span>
   </li>)}</ol>
  </section>
  <section className="vc-summary-section" aria-label="Galeria de títulos">
   <h3>Títulos <small>{summary.totalTitles}</small></h3>
   {summary.trophies.length?<ul className="vc-summary-trophy-list">{summary.trophies.map((trophy,i)=><li key={trophy.name}>
    <div className="vc-summary-prize"><TrophyArt variant={i}/>{trophy.count>1&&<b aria-label={`${trophy.count} títulos`}>×{trophy.count}</b>}</div>
    <span>{trophy.name}</span>
   </li>)}</ul>:<p className="vc-summary-empty">Nenhum título conquistado.</p>}
  </section>
  <footer><span>Jogue sua carreira em</span><a href={CAREER_URL} aria-label="Vida de Craque no Joga no Clique">joganoclique.top <ArrowUpRight size={13} aria-hidden="true"/></a></footer>
 </section>
}
