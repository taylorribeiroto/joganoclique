import { useId, type ForwardedRef } from 'react'
import { clubByName } from './clubs'
import { BRAZIL_CREST_COLUMNS, BRAZIL_CREST_IDS, BRAZIL_CREST_ROWS, CREST_COLUMNS, CREST_IDS, CREST_ROWS } from './crest-atlas'
import { formatValue, type LegacySummary } from './legacy-data'

export type CardAssets={portrait?:string;crests?:string;brazil?:string}
export const cardMedia=(asset:string)=>`${import.meta.env.BASE_URL}vida-de-craque-media/${asset}`
const outer='M72 154 186 70 540 37 894 70 1008 154V1580L941 1692 540 1878 139 1692 72 1580Z'
const inner='M91 169 194 89 540 57 886 89 989 169V1575L927 1677 540 1858 153 1677 91 1575Z'
const jersey='M140 48 197 25Q244 66 291 25L349 48 448 104 484 206 376 240 348 185 357 397Q245 419 131 397L140 185 112 240 4 206 40 104Z'
const cup='M12 3h24v9a12 12 0 0 1-24 0Zm0 3H5v6a8 8 0 0 0 8 8m22-14h8v6a8 8 0 0 1-8 8M24 25v9m-9 5h18'
const compactMoney=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',notation:'compact',maximumFractionDigits:1})
const limit=(value:string,length:number)=>value.length>length?value.slice(0,length-1)+'…':value

function Crest({club,assets,x,y,size}:{club:string;assets:CardAssets;x:number;y:number;size:number}){
 const id=clubByName(club)?.id
 const b=BRAZIL_CREST_IDS.indexOf(id??'')
 const a=CREST_IDS.indexOf(id??'')
 const [index,columns,rows,src]=b>=0?[b,BRAZIL_CREST_COLUMNS,BRAZIL_CREST_ROWS,assets.brazil]:[a,CREST_COLUMNS,CREST_ROWS,assets.crests]
 if(index>=0&&src)return <svg x={x} y={y} width={size} height={size} viewBox={`${(index%columns)*100} ${Math.floor(index/columns)*100} 100 100`} overflow="hidden">
  <image href={src} x={0} y={0} width={columns*100} height={rows*100}/>
 </svg>
 return <g transform={`translate(${x} ${y}) scale(${size/100})`}>
  <path d="M50 6 89 19V55Q86 78 50 94 14 78 11 55V19Z" fill="#212e53" stroke="#d9af62" strokeWidth="4"/>
  <text x="50" y="61" textAnchor="middle" fill="#ffedb2" fontSize="31" fontWeight="900">{club.split(/\s+/).slice(0,2).map(n=>n.charAt(0)).join('').toUpperCase()}</text>
 </g>
}

export default function LegacyArtwork({data,assets,svgRef}:{data:LegacySummary;assets:CardAssets;svgRef:ForwardedRef<SVGSVGElement>}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const color=(name:string)=>`url(#${id}-${name})`
 const clips=(name:string)=>id+'-'+name
 const shortName=data.name.toLocaleUpperCase('pt-BR')
 const nameFont=Math.min(103,Math.max(48,Math.floor(1220/(shortName.length||1))))
 const money=formatValue.format(data.bestValue)
 const statValues=[[String(data.goals),'GOLS'],[String(data.assists),'ASSIST.'],[String(data.totalTitles),'TÍTULOS'],[String(data.fame)+'/10','FAMA'],[String(data.prestige)+'/10','PRESTÍGIO']]
 const featured=data.clubs.length>12?[...data.clubs.slice(0,5),null,...data.clubs.slice(-6)]:data.clubs
 const trophyLine=data.trophies.filter(entry=>entry.name!=='Sem competição registrada').slice(0,2).map(entry=>`${entry.count}× ${entry.name}`).join('   ·   ')
 return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" aria-hidden="true" className="vc-legacy-art" fontFamily="system-ui, sans-serif">
  <defs>
   <linearGradient id={clips('bg')} x2=".18" y2="1"><stop stopColor="#071027"/><stop offset=".55" stopColor="#251947"/><stop offset="1" stopColor="#080d20"/></linearGradient>
   <linearGradient id={clips('field')} x1="0" x2=".87" y2="1"><stop stopColor="#152243"/><stop offset=".44" stopColor="#292551"/><stop offset=".77" stopColor="#0d1430"/><stop offset="1" stopColor="#080d20"/></linearGradient>
   <linearGradient id={clips('gold')} x1="0" y1="0" x2=".70" y2="1"><stop stopColor="#ffc756"/><stop offset=".18" stopColor="#885022"/><stop offset=".31" stopColor="#fde8ad"/><stop offset=".51" stopColor="#ecba6c"/><stop offset=".67" stopColor="#fff1c6"/><stop offset=".83" stopColor="#8a5323"/><stop offset="1" stopColor="#ffb84d"/></linearGradient>
   <linearGradient id={clips('rating')} x2=".12" y2="1"><stop stopColor="#ffefba"/><stop offset=".53" stopColor="#ffcd6b"/><stop offset="1" stopColor="#be6d20"/></linearGradient>
   <linearGradient id={clips('fade')} x1="0" x2="0" y1="0" y2="1"><stop offset=".42" stopColor="#111334" stopOpacity="0"/><stop offset="1" stopColor="#0b112a"/></linearGradient>
   <linearGradient id={clips('fadeLeft')} x1="0" x2="1" y1="0" y2="0"><stop offset=".03" stopColor="#161d3e" stopOpacity=".99"/><stop offset=".65" stopColor="#171433" stopOpacity="0"/></linearGradient>
   <linearGradient id={clips('uniform')} x2=".8" y2="1"><stop stopColor="#5e5da6"/><stop offset=".38" stopColor="#252851"/><stop offset="1" stopColor="#101732"/></linearGradient>
   <radialGradient id={clips('halo')}><stop stopColor="#f2b75c" stopOpacity=".8"/><stop offset=".5" stopColor="#b36b4d" stopOpacity=".25"/><stop offset="1" stopColor="#a16231" stopOpacity="0"/></radialGradient>
   <radialGradient id={clips('purple')}><stop stopColor="#8d74fe" stopOpacity=".39"/><stop offset="1" stopColor="#433063" stopOpacity="0"/></radialGradient>
   <pattern id={clips('texture')} width="28" height="28" patternUnits="userSpaceOnUse"><path d="m2 13 11-11" stroke="#d3c7ff" strokeOpacity=".13" strokeWidth="2"/></pattern>
   <clipPath id={clips('frame')}><path d={inner}/></clipPath>
   <clipPath id={clips('jersey')}><path d={jersey}/></clipPath>
   <clipPath id={clips('portrait')}><path d="M275 179H983V790L878 968H275Z"/></clipPath>
  </defs>
  <path d="M0 0h1080v1920H0Z" fill={color('bg')}/>
  <ellipse cx="770" cy="617" rx="576" ry="717" fill={color('purple')}/>
  <path d={outer} fill={color('gold')} stroke="#ffe2a5" strokeWidth="2"/>
  <path d={inner} fill={color('field')}/>
  <g clipPath={color('frame')}>
   <path d="M88 167h904v1600H88Z" fill={color('texture')}/>
   <ellipse cx="701" cy="490" rx="365" ry="419" fill={color('halo')}/>
   <ellipse cx="722" cy="466" rx="333" ry="344" fill={color('purple')}/>
   <g stroke="#dca954" fill="none" strokeOpacity=".29">
    <circle cx="682" cy="494" r="266" strokeWidth="3"/><circle cx="682" cy="494" r="298" strokeWidth="3" strokeDasharray="8 14"/>
    <path d="M-41 854 364 109 541 103 167 856Zm740-103 212-260 134-381 48 347-326 474Z" strokeWidth="8"/>
    <path d="M102 280 524 84M115 291 510 107M601 887 1051 581m-487 378 487-324" strokeWidth="3"/>
   </g>
   {assets.portrait?<g clipPath={color('portrait')}>
    <image href={assets.portrait} x={275} y={177} width={710} height={815} preserveAspectRatio="xMidYMin slice"/>
    <path d="M275 177h710v815H275Z" fill={color('fadeLeft')}/>
    <path d="M275 177h710v815H275Z" fill={color('fade')}/>
   </g>:<g transform="translate(415 257) rotate(-8 244 218)">
    <path d={jersey} fill="#13162e" opacity=".7" transform="translate(17 34)"/>
    <path d={jersey} fill={color('uniform')} stroke={color('gold')} strokeWidth="8" strokeLinejoin="round"/>
    <g clipPath={color('jersey')} fill="none">
     <path d="M-10 322 439-3M28 370 489 17M76 401 509 77M107 434 539 128" stroke="#b1a3fc" strokeOpacity=".24" strokeWidth="23"/>
     <path d="M18 177 122 217m259 3 98-41M192 20q48 58 102 0" stroke={color('gold')} strokeWidth="14"/>
    </g>
    <text x="244" y="278" textAnchor="middle" fill={color('rating')} stroke="#151436" strokeWidth="2" fontSize="160" fontWeight="950" fontStyle="italic">{data.shirtNumber}</text>
    <text x="244" y="339" textAnchor="middle" fontSize="23" fontWeight="850" letterSpacing="5" fill="#ffdf9b">VIDA DE CRAQUE</text>
   </g>}
   <path d="M114 700 962 760V1104H114Z" fill={color('fade')}/>
   <path d="M109 918h861v668l-50 55-380 173-380-173-51-55Z" fill="#0b112b" fillOpacity=".91"/>
   <path d="M110 1050 970 997V852L713 909H325L110 853Z" fill="#111833" stroke={color('gold')} strokeWidth="4"/>
  </g>
  <path d={inner} stroke="#f8dfaa" strokeOpacity=".68" strokeWidth="4" fill="none"/>
  <path d="M100 155 190 82 309 69M980 155 890 82 771 69M98 1563v-99m884 99v-99" fill="none" stroke="#fff0c6" strokeWidth="6"/>
  <path d="m191 674 10 39 39 10-39 10-10 39-10-39-39-10 39-10Zm682-434 5 24 24 5-24 5-5 24-5-24-24-5 24-5Z" fill="#ffda91"/>
  <g textAnchor="middle">
   <path d="M336 113H744L722 167H358Z" fill="#251e39" stroke={color('gold')} strokeWidth="3"/>
   <text x="540" y="150" fontSize="22" letterSpacing="6" fontWeight="850" fill="#ffe2a3">VIDA DE CRAQUE</text>
   <text x="250" y="320" fontSize="27" letterSpacing="5" fontWeight="900" fill="#f6dfab">{data.partialOverall?'OVR REGISTRADO':'PICO DE OVR'}</text>
   <text x="242" y="504" fontSize="222" fontWeight="950" fontStyle="italic" fill="#090d24" dx="7" dy="8">{data.knownOverall}</text>
   <text x="242" y="504" fontSize="222" fontWeight="950" fontStyle="italic" fill={color('rating')} stroke="#111630" strokeWidth="1.5">{data.knownOverall}</text>
   <path d="M176 534H325L311 605H161Z" fill={color('gold')}/>
   <text x="245" y="585" fontSize={data.abbreviation.length>3?'37':'48'} fontWeight="950" fontStyle="italic" fill="#17162c">{data.abbreviation}</text>
   <g transform="translate(855 742)">
    <circle r="65" stroke={color('gold')} strokeWidth="6" fill="#13172d"/>
    <circle r="54" stroke="#9c763e" strokeWidth="2" fill="none" strokeDasharray="3 5"/>
    <text y="16" fill={color('rating')} fontSize="44" fontStyle="italic" fontWeight="950">{data.shirtNumber}</text>
   </g>
   <text x="540" y="858" fontSize="24" letterSpacing="6" fontWeight="850" fill="#eccb89">EDIÇÃO LEGADO</text>
   <text x="540" y="994" fontSize={nameFont} fontWeight="950" fontStyle="italic" fill="#fff4d7" textLength={shortName.length>24?750:undefined} lengthAdjust="spacingAndGlyphs">{shortName}</text>
   <text x="540" y="1094" fontSize={data.legacy.length>26?33:39} fontWeight="850" fill="#ffdf9b">{data.legacy}</text>
   {statValues.map(([value,title],i)=>{
    const x=181+i*180
    return <g key={title}>
     {i!==4&&<path d={`M${x+89} 1141v91`} stroke="#ad8b63" strokeOpacity=".6" strokeWidth="2"/>}
     <text x={x} y="1192" fontSize={value.length>4?44:50} fontWeight="950" fill={title==='TÍTULOS'?'#ffcf76':'#f5f0ff'}>{value}</text>
     <text x={x} y="1231" fontSize="19" fontWeight="800" letterSpacing="2" fill="#cfcae2">{title}</text>
    </g>
   })}
   <path d="M170 1265h740" stroke="#a38967" strokeOpacity=".52" strokeWidth="2"/>
   <g transform="translate(199 1285)" stroke="#facd75" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={cup}/></g>
   <text x="264" y="1312" textAnchor="start" fontSize="26" fontWeight="850" fill="#f7deb0">PICO DE MERCADO</text>
   <text x="893" y="1314" textAnchor="end" fontSize="34" fontWeight="950" fill="#fff3d5">{money.length>18?compactMoney.format(data.bestValue):money}</text>
   {trophyLine&&<text x="540" y="1363" fontSize="22" fontWeight="750" fill="#cfcae2">{limit(trophyLine,74)}</text>}
   <text x="540" y="1418" fontSize="24" letterSpacing="4" fontWeight="850" fill="#f9d389">ROTA DOS CLUBES</text>
   {featured.map((club,i)=>{
    const count=Math.min(6,featured.length-i+i%6)
    const x=540+((i%6)-(count-1)/2)*132
    const base=1450+Math.floor(i/6)*111
    return <g key={i}>
     <circle cx={x} cy={base+33} r="38" fill="#262549" stroke="#d6b073" strokeWidth="2"/>
     {club?<Crest club={club} assets={assets} x={x-31} y={base+2} size={62}/>:<text x={x} y={base+46} fontWeight="950" fontSize="35" fill="#ffe59f">…</text>}
     <text x={x} y={base+97} fontSize="17" textLength={(club?.length??0)>13?119:undefined} lengthAdjust="spacingAndGlyphs" fontWeight="750" fill="#fff5df">{club?limit(club,19):'mais clubes'}</text>
    </g>
   })}
   <path d="M224 1691H856L818 1749H262Z" fill={color('gold')}/>
   <text x="540" y="1730" fontSize="24" letterSpacing="2" fontWeight="950" fill="#15132c">{data.knownOverall===99?'IGUALA ESSE 99?':'BATE ESSE GERAL?'}</text>
   <text x="540" y="1788" fontSize="21" fontWeight="850" textLength="350" lengthAdjust="spacingAndGlyphs" fill="#fff0c2">joganoclique.top/vida-de-craque/?desafio={data.knownOverall}</text>
  </g>
 </svg>
}
