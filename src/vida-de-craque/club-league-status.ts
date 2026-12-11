import type {Career} from './engine.ts'
import {brazilDivisionLabel,careerClub} from './brazil-divisions.ts'
import {leagueStandings,validLeagueSnapshot} from './league-standings.ts'

export type ClubLeagueInputs=Pick<Career,'club'|'clubId'|'brazilDivisions'|'seasonReports'|'year'|'completed'|'pendingFixture'>
export type ConfirmedSpotlight=Pick<NonNullable<Career['pendingFixture']>,'club'|'opponent'|'season'|'competition'|'finished'>
type LeagueBanner={tone:'good'|'warning'|'bad'|'neutral';label:string;detail:string}
const ordinal=(value:number)=>value+'º'

/** Show only the followed club and evidence recorded when its season closed. */
export function clubLeagueStatus(c:ClubLeagueInputs,confirmed?:ConfirmedSpotlight){
 const team=careerClub(c)
 const report=(c.seasonReports??[]).reduce<NonNullable<Career['seasonReports']>[number]|undefined>((latest,row)=>
  row.club===c.club&&row.season<=c.year&&(!latest||row.season>=latest.season)?row:latest,undefined)
 const snapshot=report?.leagueTable
 const saved=snapshot?.club===c.club&&snapshot.season===report?.season&&validLeagueSnapshot(snapshot)?snapshot:undefined
 const total=saved?.clubs.length
 const computed=saved?leagueStandings(saved):[]
 const savedPosition=report?.leaguePosition
 const position=Number.isInteger(savedPosition)&&savedPosition!>=1&&savedPosition!<=(total??36)?savedPosition:
  saved?(computed.findIndex(row=>row.club===c.club)+1||undefined):undefined
 const reportLeague=saved?.league??report?.competitions[0]?.name
 const league=team?.league??reportLeague
 const followingSeason=report?.season??0
 const continental=report?.competitions.slice(1).find(row=>/\bContinental\b/i.test(row.name))
 const zoneStart=total&&saved?.relegationPlaces?total-saved.relegationPlaces+1:undefined
 const divide=report?.divisionMove
 const outcome=report?.leagueStatus??saved?.outcome
 const seasonClosed=followingSeason>0

 let banner:LeagueBanner|undefined
 if(seasonClosed&&report){
  // The recorded move has priority over geometry and the name of the new league.
  if(divide?.to==='Série B'||outcome==='Rebaixado'){
   banner={tone:'bad',label:'Rebaixamento confirmado',detail:divide?'O clube caiu da '+brazilDivisionLabel(divide.from)+' para a '+brazilDivisionLabel(divide.to)+'.':
    'O clube terminou a temporada na zona de rebaixamento.'}
  }else if(divide?.from==='Série B'&&divide.to==='Brasileirão'){
   banner={tone:'good',label:'Acesso confirmado',detail:'O clube conquistou o acesso à Série A.'}
  }else if(outcome==='Campeão'||report.competitions[0]?.champion){
   banner={tone:'good',label:'Campeão da liga',detail:'O clube conquistou o título da liga nesta temporada.'}
  }else if(position&&zoneStart&&position<zoneStart&&zoneStart-position<=2){
   const distance=zoneStart-position
   banner={tone:'warning',label:'Terminou perto da zona',detail:'Ficou '+distance+' '+(distance===1?'posição':'posições')+' acima da zona de rebaixamento, que começava em '+ordinal(zoneStart)+'.'}
  }else if(position&&zoneStart&&position<zoneStart){
   banner={tone:'neutral',label:'Fora da zona no fechamento',detail:'A zona de rebaixamento começava em '+ordinal(zoneStart)+' na temporada registrada.'}
  }else if(reportLeague==='Série B'&&position&&[2,3].includes(position)){
   banner={tone:'warning',label:'Brigou pelo acesso',detail:'Terminou entre os três primeiros. No simulador, o título da Série B confirma o acesso.'}
  }else if(reportLeague==='Série B'){
   banner={tone:'neutral',label:'Disputa de acesso',detail:'No simulador, conquistar o título da Série B garante acesso à Série A.'}
  }
 }

 // Historical comparison is valid only inside the recorded relegation rules.
 // Do not use spotlight-only leaguePoints as a complete current standings.
 const ourPast=computed.find(x=>x.club===c.club),dangerPast=zoneStart?computed[zoneStart-1]:undefined
 const safePast=zoneStart?computed[zoneStart-2]:undefined
 const pastPosition=ourPast?computed.indexOf(ourPast)+1:undefined
 const compatiblePosition=pastPosition!==undefined&&pastPosition===position
 const margin=compatiblePosition&&ourPast&&dangerPast&&safePast&&zoneStart?{
  type:pastPosition!<zoneStart?'above' as const:'below' as const,
  points:pastPosition!<zoneStart?Math.max(0,ourPast.points-dangerPast.points):Math.max(0,safePast.points-ourPast.points),
  games:ourPast.played,
  cutPoints:safePast.points,
 }:undefined
 const fixture=c.pendingFixture??confirmed
 const nextFixture=!c.completed&&fixture&&fixture.club===c.club&&!fixture.finished&&fixture.season>=c.year&&fixture.season<=c.year+1?
  {opponent:fixture.opponent,season:fixture.season,kind:fixture.competition==='cup'?'cup' as const:'league' as const}:undefined
 return {club:c.club,league,reportLeague,season:seasonClosed?followingSeason:undefined,position,total,banner,continental,margin,nextFixture,
  inProgress:!c.completed}
}
