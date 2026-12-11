import type {Career,SeasonSummary} from './engine.ts'
import type {SeasonReport} from './progression.ts'
import {careerClub} from './brazil-divisions.ts'
/** Calibração do universo fictício. Não importa tabelas de resultados reais. */
const bound=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export function seasonBalanceRoll(key:string){
 let h=2166136261
 for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return ((h^(h>>>16))>>>0)/2**32
}
export function calibratedGoalsPer90(raw:number,overall:number,quality:number,seed:number){
 if(raw<=.44)return raw
 // Os ganhos dos atributos se acumulam; o retorno marginal acima de .44
 // diminui. Ainda há uma cauda real, sem limite artificial de gols no ano.
 const form=overall>=89&&quality>=.83&&seasonBalanceRoll(seed+'|temporada-historica')<.026
 const base=.44+(raw-.44)*(form?.69:.45)
 return base
}
export function seniorTitleChance(teamTier:number,peerTiers:readonly number[],performance:number,played:number,total:number){
 const peers=peerTiers.length?peerTiers:[teamTier]
 const mean=peers.reduce((a,b)=>a+b,0)/peers.length
 const participation=bound(played/Math.max(1,total),0,1)
 const player=bound((performance-.57)*.14,-.035,.055)*participation
 const team=.055+(teamTier-mean)*.041+(teamTier-3)*.017
 return bound(team+player,.009,.245)
}
export function eliteSeasonAward(seed:number,season:number,league:string,rating:number,matches:number,calendar:number,minutes:number,keeper:boolean){
 const required=Math.round(calendar*(keeper?.56:.52))
 const reference=(keeper?7.58:7.83)+(seasonBalanceRoll(seed+'|'+season+'|'+league+'|premio-temporada')-.5)*.34
 return matches>=Math.max(14,required)&&minutes>=Math.max(1000,calendar*44)&&rating>=reference
}

/** Personal awards are adjusted after the report. Competition results and
 * existing league snapshots are not generated or changed here. */
export function applyEliteSeasonHonours(c:Career,summary:SeasonSummary,report:SeasonReport):SeasonReport{
 if(summary.performanceVersion!==1||summary.squadTrack!=='senior')return report
 const team=careerClub({clubId:summary.club===c.club?c.clubId:undefined,club:summary.club,brazilDivisions:c.brazilDivisions})
 const awarded=eliteSeasonAward(c.seed,summary.season,team?.league??'Liga Nacional',report.averageRating,summary.matches,
  summary.clubMatches??summary.matches,report.minutes,c.position==='Goleiro')
 const title='Destaque da temporada'
 const has=report.awards.includes(title)
 const base=awarded&&!has?[title,...report.awards]:!awarded&&has?report.awards.filter(x=>x!==title):report.awards
 const historic=summary.goals>=56&&summary.goals>=summary.matches*1.05
 if(!historic&&base===report.awards)return report
 const awards=historic?[...base,'Temporada goleadora histórica']:base
 const headline=historic&&report.leagueStatus!=='Rebaixado'&&!report.calledUp&&!report.competitions.some(cup=>cup.champion)?
  'Uma temporada goleadora histórica: '+summary.goals+' gols em '+summary.matches+' jogos.':report.headline
 return {...report,awards,headline}
}
