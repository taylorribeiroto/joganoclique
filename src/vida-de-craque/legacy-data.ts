import { careerMarketValue, fameRating, playerOverall, prestigeRating, type Career } from './engine.ts'

export type TrophyGroup={name:string;count:number}
export const CAREER_URL='https://joganoclique.top/vida-de-craque/'
const abbreviations:Record<string,string>={'Goleiro':'GOL','Zagueiro':'ZAG','Lateral direito':'LD','Lateral esquerdo':'LE','Ala direito':'ALD','Ala esquerdo':'ALE','Volante':'VOL','Meia central':'MC','Meia defensivo':'MCD','Meia ofensivo':'MEI','Meia esquerda':'ME','Meia direita':'MD','Meia':'MC','Ponta direita':'PD','Ponta esquerda':'PE','Segundo atacante':'SA','Falso 9':'F9','Centroavante':'CA','Atacante':'ATA','Defensor':'DEF','Líbero':'LIB'}
export const careerChallenge=(overall:number)=>CAREER_URL+'?desafio='+Math.max(50,Math.min(99,Math.round(overall)||50))
export type LegacyMoment={age?:number;title:string;detail?:string}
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
 const successes:LegacyMoment[]=[
  ...(career.seasonReports??[]).flatMap(report=>report.competitions.filter(result=>result.champion).map(result=>({age:report.age,title:result.name,detail:'Título pelo '+report.club}))),
  ...(career.milestones??[]).filter(entry=>entry.title!=='Campeão').map(entry=>({age:entry.age,title:entry.title,detail:entry.detail})),
 ]
 const labels:Record<string,string>={talento:'técnica',fisico:'físico',mental:'mental',disciplina:'disciplina',reputacao:'imagem pública',familia:'família'}
 const advantages:LegacyMoment[]=(career.newsArchive??[]).flatMap(news=>{
  if(news.injury||news.tone==='ruim')return []
  const improved=(news.impacts??[]).filter(impact=>impact.direction==='up').map(impact=>labels[impact.stat]).filter(Boolean)
  if(improved.length===0)return []
  return [{age:news.age,title:news.headline,detail:'Ganhou em '+improved.join(', ')}]
 })
 const setbacks:LegacyMoment[]=[
  ...(career.seasonReports??[]).filter(report=>report.leagueStatus==='Rebaixado').map(report=>({age:report.age,title:'Rebaixamento',detail:report.club})),
  ...(career.newsArchive??[]).filter(news=>news.injury||news.tone==='ruim').map(news=>({age:news.age,title:news.headline,detail:news.club})),
  ...(career.valueHistory??[]).filter(point=>point.previousValue!==undefined&&point.value<point.previousValue).map(point=>({age:point.age,title:'Queda no valor de mercado',detail:formatValue.format(point.previousValue!)+' → '+formatValue.format(point.value)})),
 ]
 const sorted=(list:LegacyMoment[])=>list.sort((a,b)=>(b.age??0)-(a.age??0))
 return {name:career.name,position:career.position,abbreviation:abbreviations[career.position]??'FUT',shirtNumber:career.shirtNumber??10, successes:sorted(successes),advantages:sorted(advantages),setbacks:sorted(setbacks),injuries:career.injuries,legacy:career.legacy||'Carreira encerrada',clubs,trophies,totalTitles,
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
 return [...headlines,'',...numbers,titles,'',`Clubes: ${summary.clubs.join(' → ')}`,'',`Você consegue ${summary.knownOverall===99?'igualar':'superar'} meu geral? ${careerChallenge(summary.knownOverall)}`].join('\n')
}
