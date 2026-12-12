import {SPORTING_REPUTATION_LABEL} from './reputation-metrics'
import {veteranRoleLabel} from './veteran-role'
import GoalkeeperPerformance from './GoalkeeperPerformance'
import {goalkeeperRecord,recordedCareerParticipation} from './goalkeeper-record'
import TraitProgress from './TraitProgress'
import {familyStatus,familyHome} from './life-career'
import {CareerTraitList} from './CareerTraitNotice'
import { careerShirtNumber } from './field-career.ts'
import { fameRating, prestigeRating } from './engine'
import { useState } from 'react'
import { ArrowDown, ChartNoAxesColumnIncreasing, ShieldCheck, Trophy } from 'lucide-react'
import { roleName, type Career, type Stat } from './engine'
import { careerStage } from './progression'
import { CraqueCrest } from './CareerHub'
import PlayerJersey from './PlayerJersey'
import AthletePortrait from './AthletePortrait'
import { validAthleteAppearance } from './athlete-appearance'
import './athlete-appearance.css'
import PlayerRatings from './PlayerRatings'
import './player-profile.css'

const tabs=['Perfil','Atributos','Conquistas'] as const
const attributeNames:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:SPORTING_REPUTATION_LABEL,familia:'Família',disciplina:'Disciplina'}

export default function PlayerProfile({career}:{career:Career}){
 const [tab,setTab]=useState<typeof tabs[number]>('Perfil')
 const isKeeper=career.position==='Goleiro'
 const participation=isKeeper?recordedCareerParticipation(career):undefined
 const totals=isKeeper?[
  {label:'Jogos registrados',value:participation?.games},
  {label:'Minutos registrados',value:participation?.minutes},
  {label:'Títulos',value:career.trophies},{label:'Convocações',value:career.nationalCaps??0},
  ...(career.goals>0?[{label:'Gols',value:career.goals}]:[]),
  ...(career.assists>0?[{label:'Assistências',value:career.assists}]:[]),
 ]:[{label:'Gols',value:career.goals},{label:'Assistências',value:career.assists},{label:'Títulos',value:career.trophies},{label:'Convocações',value:career.nationalCaps??0}]
 const appearance=career.mode==='lenda'&&validAthleteAppearance(career.appearance)?career.appearance:undefined
 return <header className="vc-profile" aria-label="Perfil do atleta">
  <div className="vc-profile-stadium" onPointerMove={event=>{
   if(event.pointerType!=='mouse')return
   const bounds=event.currentTarget.getBoundingClientRect()
   const positionX=(event.clientX-bounds.left)/bounds.width
   const positionY=(event.clientY-bounds.top)/bounds.height
   event.currentTarget.style.setProperty('--vc-stadium-pan-x',35+30*positionX+'%')
   event.currentTarget.style.setProperty('--vc-stadium-pan-y',42+16*positionY+'%')
  }} onPointerLeave={event=>{
   event.currentTarget.style.removeProperty('--vc-stadium-pan-x')
   event.currentTarget.style.removeProperty('--vc-stadium-pan-y')
  }}>
   <div className="vc-profile-identity">
    <div className="vc-profile-stage">{career.completed?'Carreira encerrada':careerStage(career.age)} · {career.age} anos</div>
    <h1>{career.name}</h1>
    <div className="vc-profile-club"><CraqueCrest name={career.club} size={43}/>
     <div><strong>{career.club}</strong><span>{veteranRoleLabel(career)??career.position} · {roleName(career.squadRole)}</span></div>
    </div>
   </div>
   {appearance?<figure className="vc-profile-portrait">
    <AthletePortrait appearance={appearance} number={careerShirtNumber(career)}/>
    <figcaption>#{careerShirtNumber(career)}{career.shirtName?' · '+career.shirtName:''}</figcaption>
   </figure>:<div className="vc-profile-jersey"><PlayerJersey name={career.shirtName||career.name} number={careerShirtNumber(career)}/></div>}
  </div>
  <nav className="vc-profile-nav" aria-label="Seções do perfil">
   {tabs.map((panel,i)=>{
    const Icon=[ShieldCheck,ChartNoAxesColumnIncreasing,Trophy][i]
    return <button type="button" key={panel} aria-pressed={tab===panel} onClick={()=>setTab(panel)}><Icon size={15}/>{panel}</button>
   })}
   <a href="#jornal-do-craque">Jornal <ArrowDown size={13}/></a>
  </nav>
  {tab==='Perfil'&&<div className="vc-profile-content">
   <PlayerRatings career={career}/>
   <CareerTraitList career={career}/>
   <TraitProgress career={career}/>
   <div className="vc-profile-life"><span>Fama <strong>{fameRating(career)}/10</strong></span><span>Prestígio <strong>{prestigeRating(career)}/10</strong></span>
    <span>Família <strong>{familyStatus(career)}</strong></span>
    <span>Moradia <strong>{familyHome(career)}</strong></span>
    {career.nextMatchReadiness!==undefined&&career.nextMatchReadiness!==0&&<span>Preparação para o próximo jogo <strong>{career.nextMatchReadiness>0?'+':''}{career.nextMatchReadiness}</strong></span>}
   </div>
  </div>}
  {tab==='Atributos'&&<div className="vc-profile-content vc-profile-attributes">
   {(Object.keys(attributeNames) as Stat[]).map(stat=><div key={stat}>
    <span>{attributeNames[stat]} <strong>{career.stats[stat]}</strong></span>
    <meter aria-label={attributeNames[stat]} min={0} max={100} value={career.stats[stat]}/>
   </div>)}
  </div>}
  {tab==='Conquistas'&&<div className="vc-profile-content vc-profile-record">
   {totals.map(({label,value})=><div key={label}><strong>{value?.toLocaleString('pt-BR')??'—'}</strong><span>{label}</span></div>)}
   {isKeeper&&<GoalkeeperPerformance record={goalkeeperRecord(career)}/>}
  </div>}
 </header>
}
