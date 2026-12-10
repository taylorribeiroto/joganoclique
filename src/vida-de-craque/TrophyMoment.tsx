import { useEffect, useId, useRef } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import type { TeamTitle } from './trophy-moment'
import './trophy-moment.css'

const shapes:Record<TeamTitle['kind'],{body:string;reflection:string;hips:string;leftHandle:string;rightHandle:string}> = {
 league:{
  body:'M91 44q69-20 138 0l-5 29-16 18-9 57-25 25-3 38h-22l-3-38-25-25-9-57-16-18z',
  reflection:'m104 50 21 42 12 53 19 28 4 31 4-34 16-28 12-48 25-44q-56 11-113 0',
  hips:'M106 50q54 12 108 0l-12 18q-43 8-84 0z',
  leftHandle:'M106 72c-23-6-43 1-43 26 0 30 31 45 61 47l-4-15c-18-1-39-14-40-31-1-15 10-15 29-12z',
  rightHandle:'M214 72c23-6 43 1 43 26 0 30-31 45-61 47l4-15c18-1 39-14 40-31 1-15-10-15-29-12z'
 },
 cup:{
  body:'M85 52q75-15 150 0c-2 56-16 85-43 103-10 7-21 24-23 45h-18c-2-21-13-38-23-45-27-18-41-47-43-103z',
  reflection:'m95 59 15 17c1 37 12 58 36 77 6 5 12 17 14 31 3-11 6-20 15-31 25-23 34-47 37-81l14-12q-65 10-131-1z',
  hips:'M92 55q68 13 136 0l-3 13q-65 13-130 0z',
  leftHandle:'M86 64C43 55 42 91 54 114c8 17 28 26 57 31l-9-16c-27-6-33-14-39-29-4-11 0-24 25-20z',
  rightHandle:'M234 64c43-9 44 27 32 50-8 17-28 26-57 31l9-16c27-6 33-14 39-29 4-11 0-24-25-20z'
 },
 continental:{
  body:'m101 72 14-30 45-20 45 20 14 30-21 61-31 40 6 25h-26l6-25-31-40z',
  reflection:'m116 48 44-20 44 20 2 28-22 54-24 34-24-34-22-54z',
  hips:'m115 42 45-20 45 20-45 11z',
  leftHandle:'M119 73C53 54 60 119 138 154l-13-23C84 111 76 82 116 91z',
  rightHandle:'M201 73c66-19 59 46-19 81l13-23c41-20 49-49 9-40z',
 },
}

/** Original, decorative vector; the competition's text is always taken from its confirmed report. */
export function TrophyArtwork({kind}:{kind:TeamTitle['kind']}){
 const id=useId(),s=shapes[kind]
 return <svg className="vc-trophy-art" viewBox="0 0 320 272" role="presentation" aria-hidden="true">
  <defs>
   <linearGradient id={id+'gold'} x1="0" x2="1" y1=".45" y2=".55">
    <stop stopColor="#492709"/><stop offset=".13" stopColor="#c58a26"/><stop offset=".23" stopColor="#ffeb9f"/>
    <stop offset=".32" stopColor="#d39d40"/><stop offset=".54" stopColor="#704016"/>
    <stop offset=".69" stopColor="#f8ca63"/><stop offset=".86" stopColor="#fff2ba"/><stop offset="1" stopColor="#ab661d"/>
   </linearGradient>
   <linearGradient id={id+'gleam'} x1="0" x2=".88" y1="0" y2="1">
    <stop stopColor="#fff7ce"/><stop offset=".33" stopColor="#edbf52"/><stop offset=".62" stopColor="#a86525"/><stop offset=".98" stopColor="#fbdf89"/>
   </linearGradient>
   <linearGradient id={id+'dark'} x1="0" x2=".96" y1="0" y2="1">
    <stop stopColor="#4d290d"/><stop offset=".35" stopColor="#6f4619"/><stop offset=".7" stopColor="#201c1c"/><stop offset="1" stopColor="#895720"/>
   </linearGradient>
   <radialGradient id={id+'glow'}>
    <stop stopColor="#fff09e" stopOpacity=".43"/><stop offset="1" stopColor="#df9a30" stopOpacity="0"/>
   </radialGradient>
   <pattern id={id+'dots'} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".55" fill="#fff1bc" opacity=".42"/></pattern>
  </defs>
  <ellipse cx="160" cy="245" rx="130" ry="25" fill={`url(#${id}glow)`}/>
  <g fill={`url(#${id}gold)`} stroke="#e6bd6a" strokeOpacity=".8" strokeWidth="1.4">
   <path d={s.leftHandle}/><path d={s.rightHandle}/><path d={s.body}/>
   <path d="M143 191h34l11 21 27 6 13 27q-68 15-136 0l13-27 27-6z"/>
  </g>
  <path d={s.reflection} fill={`url(#${id}gleam)`} opacity=".75"/>
  <path d={s.hips} fill={`url(#${id}gleam)`} stroke="#fff0ab" strokeWidth="1"/>
  <path d={s.reflection} fill={`url(#${id}dots)`} opacity=".45"/>
  <path d="M109 227q51-11 102 0l5 12q-56 9-112 0z" fill={`url(#${id}dark)`} stroke="#f0c468" strokeWidth="1"/>
  <path d="M133 234h54m-41 4h28" stroke="#f0cf84" strokeWidth="1.1" opacity=".75"/>
  <path d="M113 64q2 46 19 70m65-64q-6 39-25 64" stroke="#fff1a9" strokeWidth="1.5" opacity=".52" fill="none"/>
  <path d="M160 87l22 12-4 29-18 14-18-14-4-29z" fill={`url(#${id}dark)`} stroke="#f3cf77" strokeWidth="2"/>
  <path d="M149 104l5 14 6-11 6 11 5-14m-15 23h8" stroke="#ffdb77" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  <path d="M231 41v27m-13-13h26M90 184v19m-10-9h20M254 154v14m-7-7h14" stroke="#fff4c3" strokeWidth="1.8" strokeLinecap="round" opacity=".7"/>
  <circle cx="232" cy="55" r="4" fill="#fff9d5"/><circle cx="89" cy="193" r="2" fill="#fff9d5"/>
 </svg>
}

export default function TrophyMoment({titles,onContinue}:{titles:readonly TeamTitle[];onContinue:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null)
 const headingId=useId()
 const title=titles[0]
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))
  return ()=>cancelAnimationFrame(frame)
 },[])
 if(!title)return null
 return <section className="vc-trophy-moment" aria-labelledby={headingId}>
  <span className="vc-trophy-overline"><Sparkles size={16} aria-hidden="true"/> SALA DE TROFÉUS · TEMPORADA {title.season}</span>
  <div className="vc-trophy-podium" aria-hidden="true"><TrophyArtwork kind={title.kind}/></div>
  <span className="vc-trophy-kicker">{titles.length>1?'Temporada de títulos':'Título conquistado'}</span>
  <h2 id={headingId} ref={heading} tabIndex={-1}>{title.competition}</h2>
  <span className="vc-trophy-team"><span aria-hidden="true"><CraqueCrest name={title.club} size={28}/></span>{title.club} é campeão</span>
  {titles.length>1&&<ul className="vc-trophy-more" aria-label="Outras competições conquistadas">
   {titles.slice(1).map(item=><li key={item.competition}><Sparkles size={13} aria-hidden="true"/>{item.competition}</li>)}
  </ul>}
  <p>{titles.length===1?'Um novo troféu entrou para a galeria.':'Os novos troféus entraram para a galeria.'}</p>
  <button type="button" onClick={onContinue}>Continuar <ArrowRight size={18} aria-hidden="true"/></button>
 </section>
}
