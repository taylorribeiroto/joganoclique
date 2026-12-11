import { careerShirtNumber } from './field-career.ts'
import { transferMoney } from './transfer-currency'
import { useId, type CSSProperties } from 'react'
import { ArrowRight, BadgeCheck, FileCheck2, MapPin, Shirt } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import { brazilDivisionLabel, careerClub } from './brazil-divisions'
import { professionalShirtKit } from './pro-shirt-kit'
import { playerOverall, type Career } from './engine'
import type { ClubArrival } from './club-arrival'
import './club-arrival.css'

const fmt=new Intl.NumberFormat('pt-BR')
// Mantém a cor de identidade quando o uniforme ilustrativo usa um tom alternativo.
const presentationPalette:Record<string,string>={
 'ita-udinese':'#212229', // Listras bianconere tradicionais.
 'ita-lecce':'#f5bf28', // Identidade giallorossa.
 'uae-al-ain':'#583d9a', // Roxo do clube.
 'jpn-cerezo-osaka':'#b33367', // Rosa do uniforme principal.
}
const status={
 transfer:'Transferência confirmada',
 loan:'Empréstimo confirmado',
 return:'Retorno de empréstimo',
}
function luminance(hex:string){
 const rgb=hex.match(/[\da-f]{2}/gi)?.map(pair=>{
  const v=parseInt(pair,16)/255
  return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 })
 return rgb?rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722:0
}
export default function ClubArrivalScreen({career,arrival}:{career:Career;arrival:ClubArrival}){
 const title=useId(),profile=useId(),contract=useId()
 const club=careerClub({clubId:career.clubId,club:arrival.club,brazilDivisions:career.brazilDivisions})
 const lead=presentationPalette[club?.id??'']??professionalShirtKit(arrival.club).primary
 const darkOnLight=luminance(lead)>.179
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
 return <section className="vc-arrival" data-arrival-kind={arrival.kind} aria-labelledby={title}>
  <div className="vc-arrival-hero" data-surface={darkOnLight?'light':'dark'} style={{'--arrival-club':lead} as CSSProperties}>
   <div className="vc-arrival-pitch" aria-hidden="true"><i/></div>
   <div className="vc-arrival-hero-top">
    <div className="vc-arrival-crest"><CraqueCrest name={arrival.club} size={58}/></div>
    <span className="vc-arrival-flag"><BadgeCheck size={15} aria-hidden="true"/>{status[arrival.kind]}</span>
   </div>
   <p className="vc-arrival-edition">VIDA DE CRAQUE <span> / </span> ANÚNCIO OFICIAL</p>
   <h2 id={title}><strong>{arrival.club}</strong> <span>te dá as boas-vindas</span></h2>
   {location&&<p className="vc-arrival-location"><MapPin size={16} aria-hidden="true"/>{location}</p>}
   <p className="vc-arrival-route"><span>{arrival.from}</span><ArrowRight size={16} aria-hidden="true"/><strong>{arrival.club}</strong></p>
  </div>
  <div className="vc-arrival-facts">
   <section aria-labelledby={profile}>
    <h3 id={profile}><Shirt size={18} aria-hidden="true"/> {career.name}</h3>
    <p>{career.position}{career.shirtNumber? ' · Camisa '+careerShirtNumber(career):''}</p>
    <dl className="vc-arrival-stats">{stats.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
   </section>
   {terms.length>0&&<section className="vc-arrival-contract" aria-labelledby={contract}>
    <h3 id={contract}><FileCheck2 size={18} aria-hidden="true"/> {arrival.kind==='return'?'Contrato no retorno':'Contrato confirmado'}</h3>
    <dl>{terms.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
   </section>}
  </div>
 </section>
}
