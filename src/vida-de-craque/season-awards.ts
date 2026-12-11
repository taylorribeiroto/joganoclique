import type { Club } from './clubs.ts'
import { careerClub, type BrazilDivisions } from './brazil-divisions.ts'
import type { SeasonSummary } from './engine.ts'
import { leagueRounds, type LeagueProduction } from './season-simulation.ts'

// Faixas de simulação para uma liga de 38 rodadas, não estatísticas de atletas reais.
// Uma campanha de menos rodadas tem totais menores, e o cenário varia a cada temporada.
const rates:Record<string,readonly [number,number,number,number]>={
 'Série B':[15,20,8,12], 'Brasileirão':[18,24,10,14],
 'Premier League':[21,29,12,17], 'La Liga':[20,28,11,16],
 'Bundesliga':[22,30,12,17], 'Serie A':[18,25,10,15], 'Ligue 1':[19,27,10,15],
 // Capacidade de 38 rodadas, convertida abaixo para o calendário de 34.
 // MLS: histórico oficial Golden Boot e líderes de assistências 2025/26.
 // Saudita: artilharias oficiais 2023/24 a 2025/26; assistência segue a faixa padrão.
 'MLS':[26,33,16,22], 'Saudi Pro League':[28,39,9,14],
}
const youthRates=[13,19,7,11] as const
const defaultRates=[17,24,9,14] as const

function hash(value:string){
 let h=2166136261
 for(const char of value)h=Math.imul(h^char.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/4294967296
}

export function simulatedLeagueLeaders(seed:number,season:number,league:string,age:number,base=age<19):LeagueProduction{
 const table=(base?youthRates:rates[league])??defaultRates
 const key=[seed,season,league,base?(age<=16?'Sub-17':'Sub-20'):'profissional'].join('|')
 const rounds=leagueRounds(league,age,base)
 const total=(min:number,max:number,metric:string)=>Math.round(rounds/38*(min+(max-min)*hash(key+'|'+metric)))
 return {goals:total(table[0],table[1],'goals'),assists:total(table[2],table[3],'assists')}
}

export function leagueProductionAwards(seed:number,summary:SeasonSummary,club?:Club,brazilDivisions?:BrazilDivisions):string[]{
 const base=summary.squadTrack?summary.squadTrack==='academy':summary.age<19
 const divisions=new Map<string,LeagueProduction>()
 const add=(league:string,production:LeagueProduction)=>{
  const previous=divisions.get(league)
  divisions.set(league,{goals:(previous?.goals??0)+production.goals,assists:(previous?.assists??0)+production.assists})
 }
 if(summary.clubSpells?.length){
  // A troca de clube não apaga números da mesma divisão, mas não soma ligas diferentes.
  for(const spell of summary.clubSpells){
   const club=careerClub({club:spell.club,brazilDivisions})
   if(club&&spell.leagueProduction)add(club.league,spell.leagueProduction)
  }
 }else if(summary.leagueProduction){
  add(club?.league??'Liga Nacional',summary.leagueProduction)
 }
 let scorer=false,creator=false
 for(const [league,production] of divisions){
  const leaders=simulatedLeagueLeaders(seed,summary.season,league,summary.age,base)
  // Em igualdade não atribuímos liderança isolada.
  scorer||=production.goals>leaders.goals
  creator||=production.assists>leaders.assists
 }
 return [...(scorer?[base?'Artilheiro da base':'Artilheiro da temporada']:[]),
  ...(creator?[base?'Líder de assistências da base':'Líder de assistências']:[])]
}
