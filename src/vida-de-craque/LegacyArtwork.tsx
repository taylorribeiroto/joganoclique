import { useId, type ForwardedRef, type ReactNode } from 'react'
import { clubByName } from './clubs'
import { crestTile, crestViewBox } from './club-crests'
import { BackShirtTexture } from './ProfessionalShirt'
import { professionalShirtKit } from './pro-shirt-kit'
import type { LegacySummary } from './legacy-data'

export type CardAssets={portrait?:string;crestAtlases?:Record<string,string|undefined>}
export const cardMedia=(asset:string)=>`${import.meta.env.BASE_URL}vida-de-craque-media/${asset}`
const shield='M85 336C252 281 338 152 439 162Q489 161 540 108 591 161 641 162C742 152 828 281 995 336V1546Q995 1630 864 1680L650 1764Q581 1793 540 1832 499 1793 430 1764L216 1680Q85 1630 85 1546Z'
const face='M112 355C256 306 348 179 441 189Q487 189 540 144 593 189 639 189C732 179 824 306 968 355V1546Q968 1610 854 1655L641 1740Q582 1764 540 1796 498 1764 439 1740L226 1655Q112 1610 112 1546Z'
const jersey='M140 48 197 25Q244 66 291 25L349 48 448 104 484 206 376 240 348 185 357 397Q245 419 131 397L140 185 112 240 4 206 40 104Z'

function Crest({club,assets,x,y,size}:{club:string;assets:CardAssets;x:number;y:number;size:number}){
 const tile=crestTile(clubByName(club)?.id)
 const src=tile&&assets.crestAtlases?.[tile.asset]
 if(tile&&src)return <svg x={x} y={y} width={size} height={size} viewBox={crestViewBox(tile)} overflow="hidden">
  <image href={src} x={0} y={0} width={tile.columns*100} height={tile.rows*100} preserveAspectRatio="none"/>
 </svg>
 return <g transform={`translate(${x} ${y}) scale(${size/100})`}>
  <path d="M50 6 89 19V55Q86 78 50 94 14 78 11 55V19Z" fill="#16245a" stroke="#e9c477" strokeWidth="4"/>
  <text x="50" y="61" textAnchor="middle" fill="#ffedb2" fontSize="31" fontWeight="900">{club.split(/\s+/).slice(0,2).map(n=>n.charAt(0)).join('').toUpperCase()}</text>
 </g>
}

export { Crest as LegacyCrest }

const flags:Record<string,ReactNode>={
 BR:<><rect width="150" height="92" fill="#008f48"/><path d="m75 11 61 35-61 35-61-35Z" fill="#ffda33"/><circle cx="75" cy="46" r="22" fill="#173886"/><path d="M55 40q17-6 40 10v5q-24-14-42-8Z" fill="#fff"/></>,
 AR:<><rect width="150" height="92" fill="#77b9ef"/><rect width="150" y="30" height="32" fill="#fff"/><circle cx="75" cy="46" r="7" fill="#efb33f" stroke="#ad6420" strokeWidth="1"/></>,
 PT:<><rect width="150" height="92" fill="#df2133"/><rect width="60" height="92" fill="#007642"/><circle cx="60" cy="46" r="16" fill="#efc434"/><path d="M52 35h16v13q0 7-8 12-8-5-8-12Z" fill="#fff" stroke="#b31827" strokeWidth="3"/></>,
 ES:<><rect width="150" height="92" fill="#bd1f30"/><rect y="23" width="150" height="46" fill="#fac63d"/><path d="M34 39h13v14q-5 8-13 0Z" fill="#b11b3b"/></>,
 EN:<><rect width="150" height="92" fill="#fff"/><path d="M0 46h150M75 0v92" stroke="#cf2037" strokeWidth="18"/></>,
 IT:<><rect width="150" height="92" fill="#fff"/><rect width="50" height="92" fill="#008c51"/><rect x="100" width="50" height="92" fill="#d52238"/></>,
 DE:<><rect width="150" height="92" fill="#15151a"/><rect y="31" width="150" height="31" fill="#ce1c2b"/><rect y="62" width="150" height="30" fill="#ffc955"/></>,
 FR:<><rect width="150" height="92" fill="#fff"/><rect width="50" height="92" fill="#153581"/><rect x="100" width="50" height="92" fill="#df223b"/></>,
 NL:<><rect width="150" height="92" fill="#fff"/><rect width="150" height="31" fill="#bd243b"/><rect y="61" width="150" height="31" fill="#23488d"/></>,
}
export function LegacyNationalityFlag({code,label}:{code?:string;label?:string}){
 if(!code||!flags[code])return <span aria-label={label||'Nacionalidade não registrada'}>{label||'—'}</span>
 return <svg viewBox="0 0 150 92" role="img" aria-label={'Bandeira: '+(label??code)} preserveAspectRatio="xMidYMid slice">{flags[code]}</svg>
}
function Flag({code}:{code?:string}){
 if(!code||!flags[code])return null
 return <g transform="translate(209 625)">
  <rect x="-5" y="-5" width="160" height="102" rx="7" fill="#09152e" stroke="#f3d487" strokeWidth="3"/>
  {flags[code]}
 </g>
}

function Crystal({pose,light=false}:{pose:string;light?:boolean}){
 return <g transform={pose}>
  <path d="M31 279 2 191 17 77 70 1 116 47 131 159 95 272Z" fill={light?'#174bea':'#142c9d'} stroke="#4676fb" strokeWidth="2"/>
  <path d="M17 77 70 1 59 123 2 191Z" fill={light?'#5597ff':'#335bef'}/>
  <path d="M70 1 116 47 95 99 59 123Z" fill="#8eb4ff"/>
  <path d="M116 47 131 159 95 99Z" fill="#4f6fee"/>
  <path d="M59 123 95 99 101 204 31 279Z" fill={light?'#2946d4':'#172f92'}/>
  <path d="M95 99 131 159 95 272 101 204Z" fill={light?'#2454ee':'#0d2a93'}/>
  <path d="M2 191 59 123 31 279Z" fill="#1739c6"/>
  <path d="M70 1 59 123 31 279m28-156 36-24 21-52" stroke="#c4e1ff" strokeWidth="2" strokeOpacity=".52" fill="none"/>
  <path d="M109 143l-13 55-6-66-3-15Z" fill="#30d6f2" opacity=".46"/>
  <path d="M18 147l34-40-33 58Z" fill="#d8ebff" opacity=".43"/>
 </g>
}

export default function LegacyArtwork({data,assets,svgRef}:{data:LegacySummary;assets:CardAssets;svgRef:ForwardedRef<SVGSVGElement>}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const token=(name:string)=>id+'-'+name
 const color=(name:string)=>`url(#${token(name)})`
 const name=data.name.toLocaleUpperCase('pt-BR')
 const shirtName=data.shirtName.toLocaleUpperCase('pt-BR')
 const kit=professionalShirtKit(data.finalClub)
 const nameSize=name.length>15?76:name.length>10?96:114
 const count=Number.isFinite(data.knownOverall)?data.knownOverall:0
 return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" aria-hidden="true" className="vc-legacy-art" fontFamily="system-ui, sans-serif">
  <defs>
   <linearGradient id={token('bg')} x2=".3" y2="1"><stop stopColor="#030414"/><stop offset=".64" stopColor="#111537"/><stop offset="1" stopColor="#071326"/></linearGradient>
   <linearGradient id={token('blue')} x2=".5" y2="1"><stop stopColor="#1538dc"/><stop offset=".39" stopColor="#1133b4"/><stop offset=".72" stopColor="#081b68"/><stop offset="1" stopColor="#070f43"/></linearGradient>
   <linearGradient id={token('metal')} x1=".05" y1=".05" x2=".91" y2=".94"><stop stopColor="#fff5aa"/><stop offset=".14" stopColor="#b87e2e"/><stop offset=".26" stopColor="#ffecad"/><stop offset=".39" stopColor="#9e621e"/><stop offset=".51" stopColor="#fff0a1"/><stop offset=".66" stopColor="#dbac49"/><stop offset=".77" stopColor="#fff5b5"/><stop offset=".91" stopColor="#945718"/><stop offset="1" stopColor="#ffe588"/></linearGradient>
   <linearGradient id={token('lit')} x2="0" y2="1"><stop stopColor="#fff2ae"/><stop offset=".53" stopColor="#f1ce66"/><stop offset=".8" stopColor="#fce9a1"/><stop offset="1" stopColor="#ce9e4c"/></linearGradient>
   <linearGradient id={token('back-fade')} x1="0" x2="0" y1="0" y2="1"><stop offset=".74" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient>
   <mask id={token('back-mask')} maskUnits="userSpaceOnUse" x="400" y="356" width="545" height="671"><rect x="400" y="356" width="545" height="671" fill={color('back-fade')}/></mask>
   <radialGradient id={token('glow')}><stop stopColor="#527cff" stopOpacity=".8"/><stop offset="1" stopColor="#2f3de8" stopOpacity="0"/></radialGradient>
   <radialGradient id={token('outside')}><stop stopColor="#194b9f" stopOpacity=".51"/><stop offset="1" stopColor="#090f30" stopOpacity="0"/></radialGradient>
   <pattern id={token('texture')} width="19" height="19" patternUnits="userSpaceOnUse"><path d="m-3 18 21-21m-1 26 5-5" stroke="#b7cfff" strokeOpacity=".18" strokeWidth="1.4"/></pattern>
   <clipPath id={token('shield')}><path d={face}/></clipPath>
   <clipPath id={token('portrait')}><path d="M353 280H975V1061L895 1186H353Z"/></clipPath>
   <clipPath id={token('jersey')}><path d={jersey}/></clipPath>
  </defs>
  <path d="M0 0h1080v1920H0Z" fill={color('bg')}/>
  <ellipse cx="542" cy="1520" rx="620" ry="504" fill={color('outside')}/>
  <ellipse cx="543" cy="567" rx="590" ry="516" fill={color('outside')}/>
  <path d="M63 309 162 298 331 181 86 486 63 464Zm954 0-99-11-169-117 245 305 23-22ZM61 1115l43 46v359l-43-37Zm958 0-43 46v359l43-37Z" fill={color('metal')} stroke="#f9d77f" strokeWidth="4"/>
  <path d={shield} transform="translate(0 17)" fill="#030915" stroke="#020818" strokeWidth="22"/>
  <path d={shield} fill={color('metal')} stroke="#fff0ad" strokeWidth="3"/>
  <path d={face} fill={color('blue')}/>
  <g clipPath={color('shield')}>
   <path d="M0 140h1080v1740H0Z" fill={color('texture')}/>
   <ellipse cx="675" cy="536" rx="528" ry="492" fill={color('glow')}/>
   <path d="M-50 1020 650 454 1100 199 1100 476 207 1203ZM50 1862 1080 930v228L474 1820Z" fill="#2143d5" opacity=".38"/>
   <path d="M-19 728 1092 278v87L-19 883ZM0 1780 1057 1120v20L26 1804Z" fill="#67a0ff" opacity=".19"/>
   <path d="M157 462Q550 200 949 358M157 478Q552 219 938 371m-760 570 761-512" stroke="#f4d580" strokeOpacity=".35" strokeWidth="3" fill="none"/>
   <Crystal pose="translate(758 289) rotate(-15) scale(1.37)" light/>
   <Crystal pose="translate(910 413) rotate(24) scale(.94)" light/>
   <Crystal pose="translate(638 414) rotate(-44) scale(1.13)" />
   <Crystal pose="translate(848 633) rotate(23) scale(.87)" />
   {assets.portrait?<g data-legacy-player="back" clipPath={color('portrait')} mask={color('back-mask')}>
    <svg x="401" y="357" width="542" height="669" viewBox="0 0 400 470" overflow="hidden">
     <BackShirtTexture id={token('kit')} kit={kit} href={assets.portrait}/>
     <g textAnchor="middle" fill="#f9fbff" stroke="#101828" paintOrder="stroke" strokeLinejoin="round" fontWeight="900">
      <text x="200" y="227" data-legacy-shirt-name="true" fontSize={Math.min(28,Math.floor(292/Math.max(1,shirtName.length)))} strokeWidth="3.6">{shirtName}</text>
      <text x="200" y="336" data-legacy-shirt-number="true" fontSize="110" strokeWidth="6">{data.shirtNumber}</text>
     </g>
    </svg>
   </g>:<g data-legacy-player="shirt" transform="translate(446 448) rotate(-8 244 218)">
    <path d={jersey} fill="#10184f" opacity=".72" transform="translate(17 34)"/>
    <path d={jersey} fill={kit.primary} stroke={color('metal')} strokeWidth="8" strokeLinejoin="round"/>
    <g clipPath={color('jersey')} fill="none">
     <path d="M-10 322 439-3M28 370 489 17M76 401 509 77M107 434 539 128" stroke={kit.secondary??'#92b4ff'} strokeOpacity=".39" strokeWidth="22"/>
     <path d="M18 177 122 217m259 3 98-41M192 20q48 58 102 0" stroke={color('metal')} strokeWidth="14"/>
    </g>
    <g textAnchor="middle" fill="#f9fbff" stroke="#101828" paintOrder="stroke" strokeLinejoin="round" fontWeight="900">
     <text x="244" y="159" data-legacy-shirt-name="true" fontSize={Math.min(34,Math.floor(390/Math.max(1,shirtName.length)))} strokeWidth="4">{shirtName}</text>
     <text x="244" y="308" data-legacy-shirt-number="true" fontSize="150" strokeWidth="7">{data.shirtNumber}</text>
    </g>
   </g>}
   <path d="M122 1128 972 1000v804H122Z" fill="#08194f" opacity=".76"/>
   <path d="M112 1210 973 1051v153l-861 85Z" fill="#12266f" opacity=".55"/>
   <path d="M-13 1735 1030 1222v143L160 1859Z" fill="#143eac" opacity=".38"/>
   <path d="M130 1080h837v726H130Z" fill={color('texture')} opacity=".66"/>
   <Crystal pose="translate(80 1458) rotate(-32) scale(.79)"/>
   <Crystal pose="translate(167 1631) rotate(-48) scale(.67)" light/>
   <Crystal pose="translate(985 1431) rotate(21) scale(.87)" light/>
   <Crystal pose="translate(933 1612) rotate(58) scale(.82)"/>
  </g>
  <path d={face} stroke="#060f42" strokeWidth="6" fill="none"/>
  <path d={face} stroke="#fff3b3" strokeWidth="3" fill="none"/>
  <path d="M92 465V335q89-19 183-99m713 229V335q-89-19-183-99M92 1420v138q12 57 97 101m799-239v138q-12 57-97 101" fill="none" stroke="#ffef9e" strokeWidth="5"/>
  <path d="M141 1189v261m798-261v261M308 1731l130 56m334-56-130 56" fill="none" stroke="#f6c366" strokeWidth="3"/>
  <Crystal pose="translate(949 254) rotate(24) scale(.73)" light/>
  <Crystal pose="translate(1000 404) rotate(23) scale(.48)"/>
  <Crystal pose="translate(73 1369) rotate(-26) scale(.49)" light/>
  <Crystal pose="translate(987 1490) rotate(40) scale(.49)" light/>
  <g fill="#fff2b1" opacity=".9">
   <path d="M162 599l5 16 16 5-16 5-5 16-5-16-16-5 16-5Z"/>
   <path d="M891 345l4 15 15 4-15 4-4 15-4-15-15-4 15-4Z"/>
   <path d="M931 1135l5 16 16 5-16 5-5 16-5-16-16-5 16-5Z"/>
   <path d="M775 1688l2 8 10 3-10 3-2 8-3-8-10-3 10-3Z"/>
  </g>

  <g textAnchor="middle">
   <path d="M491 228 540 215l49 13v43q0 30-49 57-49-27-49-57Z" fill="#0b205d" stroke={color('lit')} strokeWidth="4"/>
   <path d="m513 248 21 40 10-29 8 29 17-40" fill="none" stroke="#f5d678" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="M526 299h28" fill="none" stroke="#f5d678" strokeWidth="2"/>
   <text x="540" y="354" fontSize="17" letterSpacing="5" fontWeight="830" fill="#f6dc91">VIDA DE CRAQUE</text>

   <text x="284" y="390" fontSize="21" letterSpacing="3" fontWeight="800" fill="#f8df9b">{data.partialOverall?'OVR REGISTRADO':'PICO DE OVR'}</text>
   <text x="284" y="549" fontSize="199" fontWeight="870" fill="#080f41" dx="6" dy="8">{count}</text>
   <text x="284" y="549" fontSize="199" fontWeight="870" fill={color('lit')} stroke="#ffe699" strokeWidth="1">{count}</text>
   <text x="284" y="610" fontSize="49" letterSpacing="3" fontWeight="825" fill={color('lit')}>{data.abbreviation}</text>
   <Flag code={data.nationalityCode}/>
   <path d={data.nationalityCode?'M232 738h104':'M232 667h104'} stroke="#f1c879" strokeWidth="2" strokeOpacity=".76"/>
   <g transform={data.nationalityCode?undefined:'translate(0 -72)'}>
    <circle cx="284" cy="823" r="70" fill="#dce5ff" fillOpacity=".93" stroke={color('metal')} strokeWidth="4"/>
    <Crest club={data.finalClub} assets={assets} x={225} y={764} size={118}/>
   </g>

   <text x="540" y="1106" fontSize="21" letterSpacing="6" fontWeight="850" fill="#f7d981">EDIÇÃO LEGADO</text>
   <text x="540" y="1227" fontSize={nameSize} fontWeight="930" fill={color('lit')} stroke="#fff0ac" strokeWidth=".65" textLength={name.length>15?755:undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
   <path d="M220 1260h640M540 1293v317M349 1649h382" stroke="#d3a952" strokeWidth="3" strokeOpacity=".77"/>
   {data.cardStats.map((stat,i)=>{
    const x=i<3?205:583
    const y=1370+(i%3)*103
    return <g key={stat.abbr} textAnchor="start">
     <text x={x+105} y={y} textAnchor="end" fill={color('lit')} fontSize="76" fontWeight="880">{stat.value}</text>
     <text x={x+132} y={y} fill="#fce198" fontSize="61" fontWeight="780" letterSpacing="2">{stat.abbr}</text>
    </g>
   })}
   <text x="540" y="1635" fontSize="19" fontWeight="780" letterSpacing="1.2" fill="#f7d981">REP: REPUTAÇÃO ESPORTIVA | IMAGEM PÚBLICA · {data.publicImage===undefined?'NÃO REGISTRADA':data.publicImage+'/100'}</text>
   <text x="540" y="1697" fontSize="20" fontWeight="825" letterSpacing="3" fill="#f5d58d">{count===99?'IGUALA MEU OVR?':'SUPERA MEU OVR?'}</text>
   <text x="540" y="1732" fontSize="17" fontWeight="735" textLength="315" lengthAdjust="spacingAndGlyphs" fill="#d3defe">joganoclique.top/vida-de-craque/?desafio={count}</text>
  </g>
 </svg>
}
