import { careerMarketValue, fameRating, playerOverall, prestigeRating, type Career } from './engine.ts'

export type TrophyGroup={name:string;count:number}
export const CAREER_URL='https://joganoclique.top/vida-de-craque/'
export const formatValue=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})

export function buildLegacy(career:Career){
 const counts=new Map<string,number>()
 const count=(name:string)=>counts.set(name,(counts.get(name)??0)+1)
 for(const report of career.seasonReports??[])for(const result of report.competitions){
  if(result.champion)count(result.name)
 }
 // Saves anteriores aos relatórios por competição ainda conservam a contagem.
 const named=Array.from(counts,([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'pt-BR'))
 const namedTotal=named.reduce((sum,trophy)=>sum+trophy.count,0)
 const totalTitles=Math.max(career.trophies,namedTotal)
 const trophies=totalTitles>namedTotal?[...named,{name:'Sem competição registrada',count:totalTitles-namedTotal}]:named
 const source=career.clubPath?.length
  ?career.clubPath
  :[...(career.seasonHistory??[])].sort((a,b)=>a.season-b.season).map(season=>season.club)
 const clubs=[...source,career.club].filter((club,i,all)=>!!club&&club!==all[i-1])
 const knownOverall=Math.max(playerOverall(career),career.previousOverall??0,career.peakOverall??0)
 const bestValue=Math.max(careerMarketValue(career),career.peakMarketValue??0,
  ...(career.valueHistory??[]).flatMap(point=>[point.value,point.previousValue??0]),
  ...(career.seasonReports??[]).map(report=>report.marketValue??0))
 const partialOverall=career.peakOverall===undefined||career.peakOverallPartial===true
 return {name:career.name,position:career.position,legacy:career.legacy||'Carreira encerrada',clubs,trophies,totalTitles,
  knownOverall,bestValue,partialOverall,fame:fameRating(career),prestige:prestigeRating(career),goals:career.goals,assists:career.assists,games:(career.seasonHistory??[]).reduce((sum,season)=>sum+season.matches,0)}
}
export type LegacySummary=ReturnType<typeof buildLegacy>

export function legacyShareText(summary:LegacySummary){
 const headlines=[`🏆 ${summary.name} • ${summary.legacy}`,`${summary.position} | Vida de Craque`]
 const numbers=[`Geral ${summary.partialOverall?'mais alto registrado':'máximo'}: ${summary.knownOverall}/99`,
  `Pico de mercado: ${formatValue.format(summary.bestValue)}`,
  `Fama: ${summary.fame}/10 • Prestígio: ${summary.prestige}/10`,
  `${summary.goals} gols • ${summary.assists} assistências • ${summary.totalTitles} títulos`]
 const titles=summary.trophies.length?`Troféus: ${summary.trophies.map(x=>`${x.count}× ${x.name}`).join(' · ')}`:''
 return [...headlines,'',...numbers,titles,'',`Clubes: ${summary.clubs.join(' → ')}`,'',CAREER_URL].join('\n')
}
