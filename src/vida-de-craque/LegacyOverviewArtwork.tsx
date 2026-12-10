import { useId, type ForwardedRef } from 'react'
import { LegacyCrest, LegacyNationalityFlag, type CardAssets } from './LegacyArtwork'
import { TrophyArt } from './LegacyOverview'
import { formatValue, type LegacySummary } from './legacy-data'

const width=960
const numbers=new Intl.NumberFormat('pt-BR')
const shortMoney=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',notation:'compact',maximumFractionDigits:1})
function wrap(label:string,limit:number){
 const lines:string[]=[]
 let line=''
 for(const word of label.split(/\s+/)){
  if(line&&(line+' '+word).length>limit){lines.push(line);line=''}
  line+=(line?' ':'')+word
 }
 if(line)lines.push(line)
 return lines
}
export default function LegacyOverviewArtwork({summary,assets,svgRef}:{summary:LegacySummary;assets:CardAssets;svgRef:ForwardedRef<SVGSVGElement>}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'')+'-overview'
 const clubs=summary.clubs
 const trophies=summary.trophies
 const clubRows=Math.max(1,Math.ceil(clubs.length/6))
 const trophyRows=Math.max(1,Math.ceil(trophies.length/5))
 const clubStart=390,trophyStart=clubStart+clubRows*133+60
 const footer=trophyStart+trophyRows*145+52,height=footer+110
 const peakLabel=summary.partialOverall?'OVR REG.':'PICO OVR'
 const money=formatValue.format(summary.bestValue)
 const tagData=[{x:360,w:218,label:'Pico de valor',text:money.length>16?shortMoney.format(summary.bestValue):money},
  {x:588,w:151,label:'Camisa',text:'#'+summary.shirtNumber},{x:749,w:151,label:'Posição',text:summary.abbreviation}]
 function lines(label:string,x:number,y:number,limit:number){
  return <text x={x} y={y} textAnchor="middle" fill="#dce9f3" fontSize={19} fontWeight={700}>
   {wrap(label,limit).map((value,i)=><tspan x={x} dy={i===0?0:22} key={i}>{value}</tspan>)}
  </text>
 }
 return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} fontFamily="system-ui, sans-serif">
  <defs>
   <linearGradient id={id+'-bg'} x2="1" y2="1"><stop stopColor="#193644"/><stop offset=".42" stopColor="#151e26"/><stop offset="1" stopColor="#101922"/></linearGradient>
   <linearGradient id={id+'-ovr'} x2="1" y2="1"><stop stopColor="#cef5ff"/><stop offset="1" stopColor="#7ebff5"/></linearGradient>
  </defs>
  <rect width={width} height={height} fill={`url(#${id}-bg)`}/>
  <rect x={5} y={5} width={width-10} height={height-10} rx={20} fill="none" stroke="#637d90" strokeWidth={3}/>
  <text x={480} y={56} textAnchor="middle" fill="#c5dded" fontSize={20} fontWeight={850} letterSpacing={2}>VIDA DE CRAQUE · FIM DE CARREIRA</text>
  <text x={480} y={114} textAnchor="middle" fill="#f5fbff" fontSize={summary.name.length>22?36:52} fontWeight={950}>{summary.name}</text>
  <text x={480} y={148} textAnchor="middle" fill="#c8dfec" fontSize={20} fontWeight={650}>{summary.legacy} · Fama {summary.fame}/10 · Prestígio {summary.prestige}/10</text>
  <rect x={60} y={183} width={151} height={158} rx={20} fill={`url(#${id}-ovr)`} stroke="#7ec5f9" strokeWidth={3}/>
  <text x={135} y={228} textAnchor="middle" fill="#123149" fontSize={20} fontWeight={950}>{peakLabel}</text>
  <text x={135} y={305} textAnchor="middle" fill="#102b45" fontSize={80} fontWeight={950}>{summary.knownOverall}</text>
  <rect x={221} y={183} width={129} height={69} rx={12} fill="#1f2d36" stroke="#6b879b"/>
  {summary.nationalityCode?<svg x={224} y={186} width={123} height={63} viewBox="0 0 150 92" preserveAspectRatio="none"><LegacyNationalityFlag code={summary.nationalityCode} label={summary.nationality}/></svg>:
   <text x={285} y={226} textAnchor="middle" fill="#e5edf9" fontSize={17}>{summary.nationality??'—'}</text>}
  {tagData.map(tag=><g key={tag.label}>
   <rect x={tag.x} y={183} width={tag.w} height={69} rx={12} fill="#1f2d36" stroke="#6b879b"/>
   <text x={tag.x+tag.w/2} y={207} textAnchor="middle" fill="#c5d8e5" fontSize={16} fontWeight={750}>{tag.label}</text>
   <text x={tag.x+tag.w/2} y={235} textAnchor="middle" fill="#f4f7fb" fontSize={tag.label==='Pico de valor'?24:29} fontWeight={950}>{tag.text}</text>
  </g>)}
  <rect x={221} y={263} width={679} height={78} rx={13} fill="#1f2d36" stroke="#6b879b"/>
  <path d="M447 272v60m226-60v60" stroke="#6b879b"/>
  {[['Jogos',summary.games],['Gols',summary.goals],['AST',summary.assists]].map(([label,value],i)=><g key={label}>
   <text x={334+i*226} y={291} textAnchor="middle" fill="#c5d8e5" fontSize={16} fontWeight={850}>{String(label).toUpperCase()}</text>
   <text x={334+i*226} y={325} textAnchor="middle" fill="#f6fbff" fontSize={32} fontWeight={950}>{numbers.format(Number(value))}</text>
  </g>)}
  <text x={480} y={clubStart} textAnchor="middle" fill="#d4e2ec" fontSize={24} fontWeight={900} letterSpacing={4}>TRAJETÓRIA</text>
  {clubs.map((club,i)=>{
   const row=Math.floor(i/6),inRow=Math.min(6,clubs.length-row*6)
   const x=480+((i%6)-(inRow-1)/2)*133,y=clubStart+24+row*133
   return <g key={i}><circle cx={x} cy={y+34} r={36} fill="#2b3d4a"/><LegacyCrest club={club} assets={assets} x={x-33} y={y+1} size={66}/>{lines(club,x,y+95,15)}</g>
  })}
  <text x={480} y={trophyStart} textAnchor="middle" fill="#e5c878" fontSize={24} fontWeight={900} letterSpacing={4}>TÍTULOS · {summary.totalTitles}</text>
  {trophies.length===0&&lines('Nenhum título conquistado.',480,trophyStart+59,60)}
  {trophies.map((trophy,i)=>{
   const row=Math.floor(i/5),inRow=Math.min(5,trophies.length-row*5)
   const x=480+((i%5)-(inRow-1)/2)*154,y=trophyStart+21+row*145
   return <g key={trophy.name}>
    <g transform={`translate(${x-40} ${y}) scale(1.25)`}><TrophyArt variant={i}/></g>
    {trophy.count>1&&<g><rect x={x+19} y={y+53} width={42} height={27} rx={13} fill="#10151b" stroke="#8394a0"/><text x={x+40} y={y+72} textAnchor="middle" fill="white" fontSize={17} fontWeight={850}>×{trophy.count}</text></g>}
    {lines(trophy.name,x,y+108,16)}
   </g>
  })}
  <path d={`M60 ${footer}h840`} stroke="#718797"/>
  <text x={60} y={footer+52} fill="#dceaf3" fontSize={19} fontWeight={700}>Jogue sua carreira em</text>
  <text x={900} y={footer+52} textAnchor="end" fill="#a6dcff" fontSize={21} fontWeight={900}>joganoclique.top/vida-de-craque/</text>
 </svg>
}
