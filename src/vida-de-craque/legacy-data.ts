import {recordedPublicImage,SPORTING_REPUTATION_LABEL} from './reputation-metrics.ts'
import {goalkeeperRecord,recordedCareerParticipation} from './goalkeeper-record.ts'
import { careerShirtNumber } from './field-career.ts'
import { restoreHeadline } from './headline-archive.ts'
import { careerMarketValue, fameRating, playerOverall, prestigeRating, shirtLabel, type Career, type NewsOutcome, type Stat } from './engine.ts'
import { compactTransferMoney,transferMoney } from './transfer-currency.ts'

export type TrophyGroup={name:string;count:number}
const statData:Record<Stat,{abbr:string;label:string}>={talento:{abbr:'TEC',label:'Técnica'},fisico:{abbr:'FÍS',label:'Físico'},mental:{abbr:'MEN',label:'Mental'},reputacao:{abbr:'REP',label:SPORTING_REPUTATION_LABEL},familia:{abbr:'FAM',label:'Família'},disciplina:{abbr:'DIS',label:'Disciplina'}}
const nationalityCodes:Record<string,string>={Brasil:'BR',Argentina:'AR',Portugal:'PT',Espanha:'ES',Inglaterra:'EN',Itália:'IT',Alemanha:'DE',França:'FR','Países Baixos':'NL'}
export const CAREER_URL='https://joganoclique.top/vida-de-craque/'
const abbreviations:Record<string,string>={'Goleiro':'GOL','Zagueiro':'ZAG','Lateral direito':'LD','Lateral esquerdo':'LE','Ala direito':'ALD','Ala esquerdo':'ALE','Volante':'VOL','Meia central':'MC','Meia defensivo':'MCD','Meia ofensivo':'MEI','Meia esquerda':'ME','Meia direita':'MD','Meia':'MC','Ponta direita':'PD','Ponta esquerda':'PE','Segundo atacante':'SA','Falso 9':'F9','Centroavante':'CA','Atacante':'ATA','Defensor':'DEF','Líbero':'LIB'}
export const careerChallenge=(overall:number)=>CAREER_URL+'?desafio='+Math.max(50,Math.min(99,Math.round(overall)||50))
export type LegacyMoment={age?:number;title:string;detail?:string}
export type CareerDecision={id:string;label:string;title:string;club?:string;result:string;gains:string[];costs:string[]}
type CareerChapter={age:number;seasons:NonNullable<Career['seasonHistory']>;decisions:CareerDecision[]}
const limitText=(s:string)=>s.replace(/R\$\s*[\d.]+(?:,\d+)?/g,'valor negociado')
function careerChronology(career:Career):CareerChapter[]{
 const chapters=new Map<number,CareerChapter>()
 function at(age:number){
  if(!chapters.has(age))chapters.set(age,{age,seasons:[],decisions:[]})
  return chapters.get(age)!
 }
 for(const season of career.seasonHistory??[])at(season.age).seasons.push(season)
 // The compact press archive is read-only here: it has choices, but no exact impacts.
 const detailed=career.newsArchive??[]
 const sourceKey=(news:Pick<NewsOutcome,'id'|'choice'>)=>'news-'+news.id+'|'+news.choice
 const sourceIds=new Set(detailed.map(sourceKey))
 const seen=new Set<string>()
 const representedMarket=new Set<string>()
 const represented=new Map<string,{title:string;result:string}[]>()
 const comparable=(s:string)=>s.normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR')
 function add(news:Pick<NewsOutcome,'id'|'age'|'eventId'|'choice'|'headline'|'summary'|'club'|'injury'|'impacts'>,id:string){
  if(!news.choice.trim()||seen.has(id))return
  seen.add(id)
  const key=news.age+'|'+comparable(news.choice)
  const entry={title:comparable(news.headline),result:comparable(news.summary)}
  represented.set(key,[...(represented.get(key)??[]),entry])
  if(news.eventId==='transferencia'&&news.club){
   const marketChoice=news.choice.startsWith('Ficar em ')?'Permanecer em '+news.club:
    news.choice.startsWith('Ir por empréstimo ao ')?'Empréstimo para '+news.club:news.choice
   representedMarket.add(news.age+'|'+comparable(marketChoice))
  }
  const labels=(direction:'up'|'down')=>(news.impacts??[]).filter(x=>x.direction===direction).map(x=>statData[x.stat]?.label).filter(Boolean)
  const costs=labels('down')
  if(news.injury)costs.push('Afastamento por lesão')
  at(news.age).decisions.push({id:news.id,label:news.choice,title:news.headline,club:news.club,
   result:limitText(news.summary),gains:labels('up'),costs})
 }
 for(const news of detailed)add(news,sourceKey(news))
 for(const [i,row] of (career.headlineArchive??[]).entries()){
  if(sourceIds.has(row[0]))continue
  const news=restoreHeadline(row,i).news
  if(news?.eventId)add(news,row[0])
 }
 for(const [i,log] of career.history.entries()){
  if(!log.choice||/^Rodada |^(Destaques da temporada|Fim de temporada)$/.test(log.title))continue
  const key=log.age+'|'+comparable(log.choice),title=comparable(log.title),result=comparable(log.outcome)
  if(/^Mercado de transferências/.test(log.title)&&representedMarket.has(key))continue
  // Older logs don't have source IDs. A matching button label alone is not a match.
  if(represented.get(key)?.some(n=>n.title===title||n.title===title+': '+comparable(log.choice)||
   result.length>=32&&(n.result===result||n.result.startsWith(result+' ')||n.result.includes('. '+result))))continue
  const fingerprint=JSON.stringify([key,title,result])
  if(seen.has(fingerprint))continue
  seen.add(fingerprint)
  at(log.age).decisions.push({id:'legacy-'+i,label:log.choice,title:log.title,result:limitText(log.outcome),gains:[],costs:[]})
 }
 return [...chapters.values()].sort((a,b)=>a.age-b.age).map(chapter=>({...chapter,seasons:chapter.seasons.sort((a,b)=>a.season-b.season)}))
}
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
 const labels:Record<string,string>={talento:'técnica',fisico:'físico',mental:'mental',disciplina:'disciplina',reputacao:SPORTING_REPUTATION_LABEL.toLocaleLowerCase('pt-BR'),familia:'família'}
 const advantages:LegacyMoment[]=(career.newsArchive??[]).flatMap(news=>{
  if(news.injury||news.tone==='ruim')return []
  const improved=(news.impacts??[]).filter(impact=>impact.direction==='up').map(impact=>labels[impact.stat]).filter(Boolean)
  if(improved.length===0)return []
  return [{age:news.age,title:news.headline,detail:'Ganhou em '+improved.join(', ')}]
 })
 const setbacks:LegacyMoment[]=[
  ...(career.seasonReports??[]).filter(report=>report.leagueStatus==='Rebaixado').map(report=>({age:report.age,title:'Rebaixamento',detail:report.club})),
  ...(career.newsArchive??[]).filter(news=>news.injury||news.tone==='ruim').map(news=>({age:news.age,title:news.headline,detail:news.club})),
  ...(career.valueHistory??[]).filter(point=>point.previousValue!==undefined&&point.value<point.previousValue).map(point=>({age:point.age,title:'Queda no valor de mercado',detail:compactTransferMoney(point.previousValue!)+' → '+compactTransferMoney(point.value)})),
 ]
 const sorted=(list:LegacyMoment[])=>list.sort((a,b)=>(b.age??0)-(a.age??0))
 const cardStats=(Object.keys(statData) as Stat[]).map(stat=>({...statData[stat],value:career.stats[stat]}))
 return {olderSeasons:(career.seasonHistory??[]).filter(s=>s.clubMatches===undefined).length,seasonCount:career.seasonHistory?.length??0,name:career.name,position:career.position,finalClub:career.club,nationality:career.nationality,nationalityCode:nationalityCodes[career.nationality??''],cardStats,sportingReputation:career.stats.reputacao,publicImage:recordedPublicImage(career),chronology:careerChronology(career),abbreviation:abbreviations[career.position]??'FUT',shirtNumber:careerShirtNumber(career),shirtName:shirtLabel(career.name,career.shirtName), successes:sorted(successes),advantages:sorted(advantages),setbacks:sorted(setbacks),injuries:career.injuries,legacy:career.legacy||'Carreira encerrada',clubs,trophies,totalTitles,
  knownOverall,bestValue,peakValueText:compactTransferMoney(bestValue),peakValueDetail:transferMoney(bestValue),partialOverall,fame:fameRating(career),prestige:prestigeRating(career),goals:career.goals,assists:career.assists,...recordedCareerParticipation(career),goalkeeping:goalkeeperRecord(career)}
}
export type LegacySummary=ReturnType<typeof buildLegacy>

export const legacyPrimaryNumbers=(summary:LegacySummary)=>summary.position==='Goleiro'?
 [{label:'Jogos',value:summary.games},{label:'Minutos',value:summary.minutes},{label:'Títulos',value:summary.totalTitles}]:
 [{label:'Jogos',value:summary.games},{label:'Gols',value:summary.goals},{label:'AST',value:summary.assists}]
const keeperShare=(summary:LegacySummary)=>[
 summary.games+' jogos',
 ...(summary.minutes!==undefined?[summary.minutes.toLocaleString('pt-BR')+' minutos']:[]),
 ...(summary.goals>0?[summary.goals+' gols']:[]),
 ...(summary.assists>0?[summary.assists+' assistências']:[]),
 summary.totalTitles+' títulos',
].join(' • ')

export function legacyShareText(summary:LegacySummary,rapid=false){
 if(rapid)return [
  `⚽ Fechei o modo Rápido do Vida de Craque em ${summary.seasonCount} temporadas!`,
  `${summary.name}: ${summary.knownOverall}/99 de Overall • ${summary.position==='Goleiro'?keeperShare(summary):summary.goals+' '+(summary.goals===1?'gol':'gols')+' • '+summary.totalTitles+' '+(summary.totalTitles===1?'título':'títulos')}`,
  `Você consegue ${summary.knownOverall===99?'igualar':'bater'} meu recorde? Jogue aqui:`,
  careerChallenge(summary.knownOverall),
 ].join('\n')

 const headlines=[`🏆 ${summary.name} • ${summary.legacy}`,`${summary.position} | Vida de Craque`]
 const numbers=[`Geral ${summary.partialOverall?'mais alto registrado':'máximo'}: ${summary.knownOverall}/99`,
  `Pico de mercado: ${summary.peakValueText}`,
  `Fama: ${summary.fame}/10 • Prestígio: ${summary.prestige}/10`,
  summary.position==='Goleiro'?keeperShare(summary):`${summary.goals} gols • ${summary.assists} assistências • ${summary.totalTitles} títulos`]
 const titles=summary.trophies.length?`Troféus: ${summary.trophies.map(x=>`${x.count}× ${x.name}`).join(' · ')}`:''
 return [...headlines,'',...numbers,titles,'',`Clubes: ${summary.clubs.join(' → ')}`,'',`Você consegue ${summary.knownOverall===99?'igualar':'superar'} meu geral? Jogue aqui:\n${careerChallenge(summary.knownOverall)}`].join('\n')
}
