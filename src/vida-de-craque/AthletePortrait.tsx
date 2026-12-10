import { useId } from 'react'
import { DEFAULT_ATHLETE_APPEARANCE, FACIAL_HAIR, HAIRCUTS, HAIR_COLORS, SKIN_TONES, validAthleteAppearance, type AthleteAppearance } from './athlete-appearance'

const FACE='M76 92Q76 52 121 51Q163 53 167 90L162 125Q160 151 139 167Q120 183 103 169Q81 153 80 127Z'

const HAIR_PATHS:Record<AthleteAppearance['haircut'],string>={
 raspado:'M75 98Q64 79 76 62Q88 42 121 42Q158 42 169 66Q175 82 167 98Q159 70 119 68Q85 68 75 98Z',
 degrade:'M75 112Q59 90 65 70Q65 47 88 39Q132 25 155 44Q183 51 175 100L164 118 159 84 149 68 130 70Q99 74 82 82Z',
 cacheado:'M75 111Q60 100 66 83Q54 71 65 59Q61 41 80 38Q88 21 104 29Q118 15 135 26Q154 18 161 37Q182 39 177 58Q193 71 177 86Q181 104 167 114L163 82Q154 88 145 75Q132 81 125 73Q110 88 92 79Q84 92 77 91Z',
 curto:'M73 107Q60 86 69 65Q72 34 100 35Q124 24 159 42L181 42Q176 55 169 60Q180 78 167 113L163 87Q160 73 152 69Q141 74 138 57Q121 78 84 84Z',
 trancas:'M72 112Q64 98 68 74Q69 46 90 38Q121 24 149 37Q176 45 176 91L166 112 162 78Q142 69 120 58Q99 66 80 89Z',
 longo:'M70 146Q55 123 62 92Q54 58 78 42Q96 27 120 34Q149 25 166 47Q192 70 178 109Q193 143 173 189L156 147 159 88Q137 68 115 57Q104 75 81 89L88 150 69 181Z',
}

export default function AthletePortrait({appearance,number,className}:{appearance:AthleteAppearance;number:number;className?:string}){
 // Local SVG definitions keep previews and the saved profile independent, even when both are mounted.
 const id=useId()
 const a=validAthleteAppearance(appearance)?appearance:DEFAULT_ATHLETE_APPEARANCE
 const skin=SKIN_TONES.find(x=>x.id===a.skin)??SKIN_TONES[2]
 const color=HAIR_COLORS.find(x=>x.id===a.hairColor)??HAIR_COLORS[0]
 const cut=HAIRCUTS.find(x=>x.id===a.haircut)??HAIRCUTS[1]
 const beard=FACIAL_HAIR.find(x=>x.id===a.facialHair)??FACIAL_HAIR[0]
 return <svg className={'vc-athlete-portrait'+(className?' '+className:'')} viewBox="0 0 240 248" role="img"
  aria-label={`Retrato do atleta: pele ${skin.label.toLowerCase()}, cabelo ${cut.label.toLowerCase()} (${color.label.toLowerCase()}), ${beard.label.toLowerCase()}`}
  data-skin={a.skin} data-haircut={a.haircut} data-hair-color={a.hairColor} data-facial-hair={a.facialHair}>
  <defs>
   <radialGradient id={id+'bg'} cx=".66" cy=".26" r=".84"><stop stopColor="#46528c"/><stop offset=".61" stopColor="#251d49"/><stop offset="1" stopColor="#0b1224"/></radialGradient>
   <radialGradient id={id+'skin'} cx=".28" cy=".25" r=".9"><stop stopColor={skin.light}/><stop offset=".53" stopColor={skin.base}/><stop offset="1" stopColor={skin.shadow}/></radialGradient>
   <radialGradient id={id+'skinLight'} cx=".42" cy=".36" r=".61"><stop stopColor={skin.light} stopOpacity=".71"/><stop offset="1" stopColor={skin.light} stopOpacity="0"/></radialGradient>
   <linearGradient id={id+'skinRim'} x1="0" x2="1" y1="0" y2=".55"><stop stopColor={skin.light}/><stop offset=".48" stopColor={skin.shadow} stopOpacity=".16"/><stop offset="1" stopColor="#b58be9" stopOpacity=".84"/></linearGradient>
   <radialGradient id={id+'hair'} cx=".34" cy=".11" r=".88"><stop stopColor={color.light}/><stop offset=".67" stopColor={color.base}/><stop offset="1" stopColor={color.base}/></radialGradient>
   <linearGradient id={id+'kit'} x1="0" y1="0" x2=".84" y2="1"><stop stopColor="#745eb0"/><stop offset=".52" stopColor="#3c286c"/><stop offset="1" stopColor="#1b1738"/></linearGradient>
   <linearGradient id={id+'fold'} x1=".36" y1="0" x2=".57" y2="1"><stop stopColor="#cebafa" stopOpacity=".29"/><stop offset="1" stopColor="#7d54ca" stopOpacity=".05"/></linearGradient>
   <pattern id={id+'mesh'} width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#f7ffed" opacity=".2"/></pattern>
   <clipPath id={id+'faceClip'}><path d={FACE}/></clipPath>
   <clipPath id={id+'hairClip'}><path d={HAIR_PATHS[a.haircut]}/></clipPath>
  </defs>
  <rect x="1" y="1" width="238" height="246" rx="10" fill={`url(#${id}bg)`} stroke="#666389"/>
  <path d="M11 179 144 9h14L24 196H11zm20 13L174 10h6L42 195zm100-69 98-110v37L141 162z" fill="#b5e873" opacity=".14"/>
  <path d="M16 45V18h26m157 0h25v27M17 190v40h28m154 0h25v-40" stroke="#d2bb6d" strokeWidth="2" fill="none" opacity=".64"/>
  <g transform="translate(0 1)">
   {(a.haircut==='longo'||a.haircut==='trancas')&&<path d="M69 74Q62 115 61 148Q58 162 65 196L103 187Q133 189 168 203Q190 170 175 133L176 76Z" fill={color.base} stroke={color.light} strokeWidth="2"/>}
   <path d="M50 205Q59 187 97 178L99 143H141L145 176Q183 183 191 205L200 247H39Z" fill={skin.shadow}/>
   <path d="M98 169Q119 195 143 169L149 181Q141 203 119 205Q97 202 91 181Z" fill={`url(#${id}skin)`}/>
   <path d="M44 204Q51 190 77 184L94 178Q111 211 119 209Q134 209 147 178L165 183Q190 188 199 203L222 247H17Z" fill={`url(#${id}kit)`} stroke="#9481c5" strokeWidth="1.7"/>
   <path d="M42 204 77 184l7 44-7 19H23zm155 0-32-21-9 61 60 3z" fill={`url(#${id}mesh)`}/>
   <path d="M24 238q24-31 63-50-23 27-29 59zm144-51q25 7 45 53h-25q-4-29-20-53z" fill={`url(#${id}fold)`}/>
   <path d="M53 208 78 192m-25 24 26-15m102 4-17-13m22 21-23-13M87 185Q119 230 154 182" stroke="#d4f078" strokeWidth="3.4" fill="none" opacity=".9"/>
   <path d="M171 222l8-4 8 4v7q0 7-8 12-8-5-8-12Z" fill="#251c42" stroke="#d4f078" strokeWidth="1.4"/>
   <path d="m176 228 3 3 4-5" stroke="#d4f078" strokeWidth="1.5" fill="none"/>
   <text x="113" y="244" fill="#f3ebc9" textAnchor="middle" fontSize="27" fontWeight="900" fontFamily="system-ui,sans-serif">{number}</text>
   <path d="M79 104Q65 96 68 115Q71 135 83 131M162 104Q174 96 172 114Q171 129 158 132" fill={skin.shadow} stroke={skin.base} strokeWidth="2.5"/>
   <path d={FACE} fill={`url(#${id}skin)`} stroke={`url(#${id}skinRim)`} strokeWidth="1.7"/>
   <g clipPath={`url(#${id}faceClip)`}>
    <ellipse cx="100" cy="126" rx="20" ry="15" fill={`url(#${id}skinLight)`} transform="rotate(22 100 126)" opacity=".72"/>
    <ellipse cx="138" cy="124" rx="19" ry="12" fill={`url(#${id}skinLight)`} transform="rotate(-22 138 124)" opacity=".32"/>
    <path d="M126 78Q153 86 161 103L158 134Q153 156 135 167Q144 141 137 121Z" fill={skin.shadow} opacity=".29"/>
    <path d="M84 117q5 26 25 40m46-23q-5 17-15 24" stroke={skin.light} strokeWidth="1.05" opacity=".36" fill="none"/>
   </g>
   <path d="M89 103Q98 97 109 102M131 102Q141 97 151 103" stroke={color.base} strokeWidth="3.5" fill="none" strokeLinecap="round"/>
   <path d="M91 109q8-5 18 1-8 7-18-1zm40 1q10-6 18-1-9 8-18 1z" fill="#fff3ea" stroke={skin.shadow} strokeWidth="1"/>
   <circle cx="101" cy="109" r="3.35" fill="#453126"/><circle cx="140" cy="109" r="3.35" fill="#453126"/>
   <circle cx="100" cy="108" r="1" fill="#fff9ee"/><circle cx="139" cy="108" r="1" fill="#fff9ee"/>
   <path d="M119 110q-1 10-5 17l9 3" fill="none" stroke={skin.shadow} strokeLinecap="round" strokeWidth="2"/>
   <path d="M120 114q0 6-2 10" fill="none" stroke={skin.light} strokeLinecap="round" strokeWidth="1.2" opacity=".68"/>
   {a.facialHair==='cheia'&&<path d="M82 127q9 19 23 12q15-8 28 0q11 6 27-14l-4 20q-13 23-36 28-26-8-34-29zm24 18q15 11 29 0-11-4-29 0z" fill={color.base} fillRule="evenodd"/>}
   {a.facialHair==='rala'&&<path d="M84 134q15 26 34 23 24 0 39-25-6 29-36 39-26-6-37-37Z" fill={color.base} opacity=".4"/>}
   {(a.facialHair==='bigode'||a.facialHair==='cheia')&&<path d="M105 142q3-9 13-8l3 2 3-2q10-1 13 8l-13-2-3 2-4-2Z" fill={color.base}/>}
   <path d="M109 146q12 4 23-1" fill="none" stroke={skin.shadow} strokeWidth="2" strokeLinecap="round"/>
   <path d={HAIR_PATHS[a.haircut]} fill={`url(#${id}hair)`} stroke={color.base} strokeWidth={a.haircut==='raspado'?1:2}/>
   <g clipPath={`url(#${id}hairClip)`} strokeLinecap="round" fill="none">
    <path d="M64 80Q84 38 122 39M100 49q34-14 61 1" stroke={color.light} strokeWidth="3" opacity=".31"/>
    <path d="M150 39q28 13 27 42m1 9-5 22" stroke="#c4a9f4" strokeWidth="2" opacity=".32"/>
   </g>
   {a.haircut==='trancas'&&<path d="M75 106q-10 24-4 66m10-97q-8 47-3 82m5-93q12-21 32-24m-11 26q7-16 19-23m20 7q18 23 25 104m-18-94q19 13 27 113" stroke={color.light} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="3 4"/>}
   {a.haircut==='longo'&&<path d="M67 148q-1-30 5-52m99-25q11 29 2 56m-7-1q13 36 4 51" stroke={color.light} strokeOpacity=".7" strokeWidth="2" fill="none"/>}
   {a.haircut==='cacheado'&&<path d="M78 57q-6-9 8-13m11 9q-4-13 10-13m12 10q4-14 15-9m11 11q3-8 14-4m-78 23q-5-10 9-11m64 3q10-3 13 6" stroke={color.light} strokeOpacity=".8" strokeWidth="2" fill="none" strokeLinecap="round"/>}
   {(a.haircut==='degrade'||a.haircut==='curto')&&<path d="M75 72q20-25 62-23m-53 27q18-15 41-15" stroke={color.light} strokeOpacity=".7" strokeWidth="2" fill="none" strokeLinecap="round"/>}
  </g>
 </svg>
}
