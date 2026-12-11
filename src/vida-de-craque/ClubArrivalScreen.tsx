import { useId, type CSSProperties } from 'react'
import { ArrowRight, BadgeCheck, FileCheck2, MapPin, Shirt } from 'lucide-react'
import { careerShirtNumber } from './field-career.ts'
import { transferMoney } from './transfer-currency'
import { CraqueCrest } from './CareerHub'
import { brazilDivisionLabel, careerClub } from './brazil-divisions'
import { playerOverall, shirtLabel, type Career } from './engine'
import { BackShirtTexture, backShirtAsset } from './ProfessionalShirt'
import { clubArrivalArt, clubArrivalPresentation } from './club-arrival-presentation'
import { activeClubArrival, type ClubArrival } from './club-arrival'
import './club-arrival.css'

const fmt=new Intl.NumberFormat('pt-BR')
const stadium=import.meta.env.BASE_URL+'vida-de-craque-media/estadio-carreira.webp'
const player=import.meta.env.BASE_URL+'vida-de-craque-media/'+backShirtAsset

export default function ClubArrivalScreen({career,arrival}:{career:Career;arrival:ClubArrival}){
 const title=useId(),profile=useId(),contract=useId(),portrait=useId()
 if(!activeClubArrival(career,arrival))return null
 const club=careerClub({club:arrival.club,brazilDivisions:career.brazilDivisions})
 const {kit,clubColor,detailColor}=clubArrivalArt(arrival.club)
 const copy=clubArrivalPresentation[arrival.kind]
 const shirt=careerShirtNumber(career)
 const printedName=shirtLabel(career.name.split(/\s+/).at(-1)||career.name,career.shirtName).toLocaleUpperCase('pt-BR')
 const location=club?[brazilDivisionLabel(club.league),club.country].join(' · '):''
 const seasons=(career.seasonHistory??[]).filter(season=>Number.isInteger(season.matches)&&season.matches>=0)
 const appearanceTotal=seasons.length?seasons.reduce((total,season)=>total+season.matches,0):undefined
 const stats=[
  {label:'Idade',value:fmt.format(career.age)},
  {label:'Overall',value:fmt.format(playerOverall(career))},
  ...(appearanceTotal===undefined?[]:[{label:'Jogos registrados',value:fmt.format(appearanceTotal)}]),
  {label:'Gols na carreira',value:fmt.format(career.goals)},
 ]
 const terms=[
  ...(arrival.term?[{label:arrival.kind==='loan'?'Duração do empréstimo':'Duração do contrato',value:arrival.term+(arrival.term===1?' temporada':' temporadas')}]:[]),
  ...(arrival.untilSeason?[{label:'Vínculo atual',value:'Até a temporada '+arrival.untilSeason}]:[]),
  ...(arrival.salary===undefined?[]:[{label:'Salário mensal',value:transferMoney(arrival.salary,club?.country)}]),
  ...(arrival.bonus?[{label:'Luvas brutas',value:transferMoney(arrival.bonus,club?.country)}]:[]),
 ]
 return <section className="vc-arrival" data-arrival-kind={arrival.kind} data-arrival-club={club?.id} aria-labelledby={title}
  style={{'--arrival-club':clubColor,'--arrival-detail':detailColor,'--arrival-stadium':'url("' + stadium + '")'} as CSSProperties}>
  <div className="vc-arrival-hero">
   <div className="vc-arrival-pitch" aria-hidden="true"/>
   <div className="vc-arrival-hero-top">
    <div className="vc-arrival-club">
     <div className="vc-arrival-crest"><CraqueCrest name={arrival.club} size={68}/></div>
     <div>
      <p className="vc-arrival-edition">Vida de Craque <span>/</span> Anúncio oficial</p>
      <strong>{arrival.club}</strong>
      {location&&<p className="vc-arrival-location"><MapPin size={13} aria-hidden="true"/>{location}</p>}
     </div>
    </div>
    <span className="vc-arrival-flag"><BadgeCheck size={15} aria-hidden="true"/>{copy.status}</span>
   </div>
   <div className="vc-arrival-stage">
    <div className="vc-arrival-copy">
     <p className="vc-arrival-eyebrow">{copy.headline}</p>
     <h2 id={title}>{career.name}</h2>
     <p className="vc-arrival-confirmation"><strong>{arrival.club}</strong> {copy.message}</p>
     <p className="vc-arrival-route"><span>{arrival.from}</span><ArrowRight size={14} aria-hidden="true"/><strong>{arrival.club}</strong></p>
    </div>
    <figure className="vc-arrival-player" role="img" aria-label={`${career.name} de costas, camisa ${shirt} nas cores de ${arrival.club}`}>
     <div className="vc-arrival-watermark" aria-hidden="true"><CraqueCrest name={arrival.club} size={204}/></div>
     <svg viewBox="0 0 400 470" aria-hidden="true" focusable="false">
      <BackShirtTexture id={portrait} kit={kit} href={player}/>
      <text x="200" y="226" style={{fontSize:Math.min(28,Math.floor(340/Math.max(1,printedName.length)))}}>{printedName}</text>
      <text x="200" y="338" className="vc-arrival-shirt-number">{shirt}</text>
     </svg>
    </figure>
   </div>
  </div>
  <div className="vc-arrival-facts">
   <section aria-labelledby={profile}>
    <h3 id={profile}><Shirt size={18} aria-hidden="true"/> Perfil do atleta</h3>
    <p>{career.position} · Camisa {shirt}</p>
    <dl className="vc-arrival-stats">{stats.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
   </section>
   {terms.length>0&&<section className="vc-arrival-contract" aria-labelledby={contract}>
    <h3 id={contract}><FileCheck2 size={18} aria-hidden="true"/> {copy.contract}</h3>
    <dl>{terms.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
   </section>}
  </div>
 </section>
}
