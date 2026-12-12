import { BriefcaseBusiness, CalendarDays, Flag, UsersRound } from 'lucide-react'
import type { ReactNode } from 'react'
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
 return <header className="vc-moment-hero" data-moment={kind} data-compact-opening={compactOpening||undefined}>
  <img src={import.meta.env.BASE_URL+'vida-de-craque-media/'+scenePhotos[kind]} alt="" decoding="async"/>
  <div className="vc-moment-hero-copy">
   <p className="vc-moment-label"><Icon size={15} aria-hidden="true"/>{sceneLabel[kind]}</p>
   <h2 id={headingId}>{title}</h2>
   {(club||season)&&<p className="vc-moment-season"><CalendarDays size={14} aria-hidden="true"/>{[season&&'Temporada '+season,club].filter(Boolean).join(' · ')}</p>}
   <p className="vc-moment-summary">{description}</p>
   {children}
  </div>
 </header>
}
