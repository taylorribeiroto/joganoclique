import { useId } from 'react'

const silhouette='M103 29 122 20 Q160 41 198 20 L217 29 278 64 302 123 251 145 226 108 Q232 176 235 244 Q160 255 85 244 Q88 176 94 108 L69 145 18 123 42 64Z'

export default function PlayerJersey({name,number}:{name:string;number:number}) {
 const id=useId()
 const label=name.toLocaleUpperCase('pt-BR')
 return <svg viewBox="0 0 320 270" role="img" aria-label={'Camisa '+number+' de '+name} className="vc-setup-shirt">
  <defs>
   <linearGradient id={id+'-fabric'} x2="1" y2="1">
    <stop stopColor="#faffff"/><stop offset=".56" stopColor="#e9f5f0"/><stop offset="1" stopColor="#b1c9c5"/>
   </linearGradient>
   <linearGradient id={id+'-trim'} x2="1" y2="1">
    <stop stopColor="#176f60"/><stop offset="1" stopColor="#0a343a"/>
   </linearGradient>
   <clipPath id={id+'-body'}><path d={silhouette}/></clipPath>
  </defs>
  <path d={silhouette} fill={'url(#'+id+'-fabric)'} stroke="#ddf3eb" strokeWidth="2" strokeLinejoin="round"/>
  <g clipPath={'url(#'+id+'-body)'}>
   <path d="M102 29 42 64 18 123 69 145 94 108ZM218 29 278 64 302 123 251 145 226 108Z" fill={'url(#'+id+'-trim)'}/>
   <path d="m20 121 50 21m230-21-50 21" stroke="#66deb2" strokeWidth="9"/>
   <path d="M122 20 Q160 50 198 20 L186 26 Q160 51 134 26Z" fill="#12383c"/>
   <path d="M91 146 88 232 M229 146 232 232" fill="none" stroke="#7aa9a1" strokeWidth="2" opacity=".62"/>
   <path d="M82 238 Q160 250 238 238" fill="none" stroke="#23585b" strokeWidth="6"/>
   <path d="M98 221H222" fill="none" stroke="#6bbca6" strokeWidth="1" opacity=".8"/>
  </g>
  <g textAnchor="middle" fill="#12353a" fontFamily="Arial, sans-serif" fontWeight="900">
   <text className="vc-jersey-name" x="160" y="102" fontSize="20" textLength={Math.min(112, label.length*13)} lengthAdjust="spacingAndGlyphs">{label}</text>
   <text className="vc-jersey-number" x="160" y="199" fontSize="84" textLength={String(number).length===1?50:101} lengthAdjust="spacingAndGlyphs">{number}</text>
  </g>
 </svg>
}
