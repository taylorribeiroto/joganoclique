import { BriefcaseBusiness, CalendarDays, Flag, UsersRound } from 'lucide-react'
import type { CSSProperties,ReactNode } from 'react'
import { CraqueCrest } from './CareerHub'
import { clubArrivalArt } from './club-arrival-presentation'
import './career-moments.css'

const scenePhotos={
 rookie:'imprensa-estreia.webp',
 contract:'opcoes/primeiro-contrato-familia.webp',
 debut:'imprensa-estreia.webp',
} as const
const sceneLabel={
 rookie:'PRIMEIRA ESCOLHA · VESTIÁRIO',
 contract:'PRIMEIRO CONTRATO PROFISSIONAL',
 debut:'MEMÓRIA DA ESTREIA',
} as const
const sceneIcon={rookie:UsersRound,contract:BriefcaseBusiness,debut:Flag} as const
export type CareerMomentKind=keyof typeof scenePhotos

export default function CareerMomentHero({kind,title,description,club,season,headingId,children,compactOpening}:{
 kind:CareerMomentKind;title:string;description:string;club?:string;season?:number;headingId?:string;children?:ReactNode;compactOpening?:boolean
}){
 const Icon=sceneIcon[kind]
 const opening=kind==='rookie'&&compactOpening===true
 const signal=club&&(opening||kind==='debut')?clubArrivalArt(club).clubColor:undefined
 const style=signal?{'--moment-club':signal} as CSSProperties:undefined
 return <header className="vc-moment-hero" data-moment={kind} data-compact-opening={opening||undefined} style={style}>
  {!opening&&<img src={import.meta.env.BASE_URL+'vida-de-craque-media/'+scenePhotos[kind]} alt="" decoding="async"/>}
  {kind==='debut'&&club&&<span className="vc-moment-emblem" aria-hidden="true"><CraqueCrest name={club} size={120}/></span>}
  <div className="vc-moment-hero-copy">
   {opening?<div className="vc-opening-identity" aria-label="Clube e etapa da carreira">
    {club&&<span className="vc-opening-emblem" aria-hidden="true"><CraqueCrest name={club} size={30}/></span>}
    <div><strong>{club||'Seu clube'}</strong><span>Temporada {season??1} · Vaga a definir</span></div>
    <small>1 de 3<small> Primeira temporada</small></small>
   </div>:<p className="vc-moment-label"><Icon size={15} aria-hidden="true"/>{sceneLabel[kind]}</p>}
   <h2 id={headingId}>{title}</h2>
   {!opening&&(club||season)&&<p className="vc-moment-season"><CalendarDays size={14} aria-hidden="true"/>{[season&&'Temporada '+season,club].filter(Boolean).join(' · ')}</p>}
   <p className="vc-moment-summary">{description}</p>
   {children}
  </div>
 </header>
}
