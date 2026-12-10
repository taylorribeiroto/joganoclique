import { useState } from 'react'
import PlayerJersey from './PlayerJersey'

export const SIGNING_PORTRAIT='vida-de-craque-media/atleta-apresentacao.webp'

export default function SigningPortrait({name,number}:{name:string;number:number}){
 const [failed,setFailed]=useState(false)
 const kitLabel=name.toLocaleUpperCase('pt-BR')
 return <div className="vc-last-shirt">
  <div className={'vc-signing-jersey-fallback'+(failed?' is-fallback':'')}><PlayerJersey name={name} number={number}/></div>
  {!failed&&<div className="vc-signing-player" role="img" aria-label={'Camisa '+number+' de '+name}>
   <picture aria-hidden="true">
    <source media="(min-width:1024px)" srcSet={import.meta.env.BASE_URL+SIGNING_PORTRAIT}/>
    <img alt="" onError={()=>setFailed(true)}/>
   </picture>
   <svg className="vc-signing-lettering" viewBox="0 0 400 600" role="presentation" aria-hidden="true">
    <text className="vc-signing-player-name" x="197" y="249" textAnchor="middle"
     textLength={Math.min(165,kitLabel.length*16)} lengthAdjust="spacingAndGlyphs">{kitLabel}</text>
    <text className="vc-signing-player-number" x="198" y="382" textAnchor="middle"
     textLength={number>9?116:60} lengthAdjust="spacingAndGlyphs">{number}</text>
   </svg>
  </div>}
 </div>
}
