import {calibratedGoalsPer90} from './elite-season-balance.ts'
import {RETURN_CAMEO_MINUTES,type ReturnLoadPlan,type ReturnLoadRecord} from './return-load.ts'
import { CAREER_BALANCE } from './career-balance.ts'
import { simulateScoringMatch, type CalendarScore } from './scoring-match.ts'
import type { SquadRole } from './engine.ts'

export type CompetitionLoad={league:number;cup:number;continental:number}
export type LeagueProduction={goals:number;assists:number}
export type ScoringAppearance={competition:keyof CompetitionLoad;round:number;goals:number;minutes:number;club?:string;match?:CalendarScore}
export type SeasonWorkload={
 squadTrack?:'academy'|'senior';scoringAppearances?:ScoringAppearance[];
 clubMatches:number;matches:number;starts:number;minutes:number;gamesMissed:number;suspensionGames?:number;goals:number;assists:number;returnLoad?:ReturnLoadRecord;performanceVersion?:1;
 calendar:CompetitionLoad;appearances:CompetitionLoad;
 leagueProduction?:LeagueProduction;
 clubSpells?:{club:string;matches:number;minutes:number;goals:number;assists:number;leagueProduction?:LeagueProduction}[];
}
type ModelInput={
 squadTrack?:'academy'|'senior';clubName?:string;developmentOverall?:number;opponents?:readonly string[];fixtureSeed?:number;
 age:number;role:SquadRole;quality:number;fitness:number;discipline:number;
 clubLeague?:string;clubTier:number;cupMatches?:number;trust:number;goalsPer90:number;assistsPer90:number;
 injuryGames?:number;suspensionGames?:number;dominantFoot?:string;returnLoad?:ReturnLoadPlan;
 selectionBoost?:number;startBoost?:number;minutesAdjustment?:number;
 segment?:'first'|'second';performanceVersion?:1;
}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const split=(league:number,cup:number,continental:number):CompetitionLoad=>({league,cup,continental})

// Temporada regular, antes de copas/continental. Referências do calendário 2026/27:
// SPL: spl.com.sa/en/news/spl-announces-2026-27-rsl-fixture-schedule (18 clubes).
// QSL: qsl.qa/en/20262027 (22 rodadas). UAE: uaeproleague.ae/en/standings (14 clubes).
// J1: jleague.co/en/standings/j1/ (20 clubes). K1: kleague.com/about/competition.do (33+5).
// MLS 2026: mlssoccer.com/about/competition-guidelines (34 jogos antes dos playoffs).
// AFA 2026: 16 jogos na fase de grupos do Apertura e 16 no Clausura, antes do mata-mata.
const FIRST_TEAM_LEAGUE_MATCHES: Readonly<Record<string,number>>={
 'Brasileirão':38,'Série B':38,'Premier League':38,'La Liga':38,'Serie A':38,'Liga Argentina':32,
 'Ligue 1':34,'Bundesliga':34,'Liga Portugal':34,'Eredivisie':34,
 'Saudi Pro League':34,'Qatar Stars League':22,'UAE Pro League':26,'J1 League':38,'K League 1':38,'MLS':34,
}


export function leagueRounds(league?:string,age=25,youth=age<19){
 return youth?(age===16?24:28):(FIRST_TEAM_LEAGUE_MATCHES[league??'']??34)
}

/** Simula calendário, escalação e minutos. Não copia resultados de jogadores reais. */
export function simulateSeason(input:ModelInput,rng:()=>number):SeasonWorkload{
 const {age,role,clubLeague,clubTier}=input
 const youth=input.squadTrack?input.squadTrack==='academy':age<19
 const quality=clamp(input.quality,.12,.99)
 const league=leagueRounds(clubLeague,age,youth)
 const oldCup=youth?2+Math.floor(rng()*4):1+Math.floor(rng()*(clubTier>=4?9:6))
 // Preserve the RNG draw order for other competitions. When available, the
 // domestic knockout sets the number of games rather than inventing rounds.
 const cup=input.cupMatches===undefined?oldCup:clamp(Math.trunc(input.cupMatches),0,12)
 // A elite com calendário internacional joga mais; não simulamos competições continentais da base.
 const continental=!youth&&clubTier>=4?6+Math.floor(rng()*8):0

 const appearances=split(0,0,0)
 const fitness=clamp(input.fitness,0,100)/100
 const discipline=clamp(input.discipline,0,100)/100
 const trust=clamp(input.trust,0,100)/100
 const rotation=age<=31?1:1-(age-31)*.031
 const condition=clamp(.86+fitness*.14,.86,1)
 const sporting=clamp((quality-.5)*.23+(trust-.5)*.12+(discipline-.6)*.05,-.16,.16)
 const model=CAREER_BALANCE.evolution.production
 const difference=Math.max(0,(input.developmentOverall??model.baselineOverall)-model.baselineOverall)
 const goalsFactor=input.developmentOverall===undefined?1:Math.min(model.maximumGoalFactor,model.baseGoalFactor+model.goalSlope*difference)
 const assistsFactor=input.developmentOverall===undefined?1:Math.min(model.maximumAssistFactor,model.baseAssistFactor+model.assistSlope*difference)
 const positionAttack=clamp(.37+quality*.95,.45,1.32)*(age<=18?.84:age>=35?.85:1)
 const footBonus=input.dominantFoot==='Ambidestro'?1.035:1
 const fullGoalRate=input.performanceVersion===1&&input.developmentOverall!==undefined?
  calibratedGoalsPer90(input.goalsPer90*positionAttack*footBonus*goalsFactor,input.developmentOverall,quality,input.fixtureSeed??0):undefined
 const competitions:(keyof CompetitionLoad)[]=[]
 // Copas intercaladas para que lesão e calendário não penalizem só uma competição.
 let breakIndex=0
 for(let i=0;i<league;i++){
  competitions.push('league')
  if(Math.floor((i+1)*cup/league)>Math.floor(i*cup/league))competitions.push('cup')
  if(Math.floor((i+1)*continental/league)>Math.floor(i*continental/league))competitions.push('continental')
  if(i+1===Math.floor(league/2))breakIndex=competitions.length
 }
 const startOfSegment=input.segment==='second'?breakIndex:0
 const endOfSegment=input.segment==='first'?breakIndex:competitions.length
 const clubMatches=endOfSegment-startOfSegment
 const suspensionGames=clamp(Math.trunc(input.suspensionGames??0),0,clubMatches)
 const initialMissed=clamp(Math.trunc(input.injuryGames??0),0,clubMatches-suspensionGames)
 const returnLoad:ReturnLoadRecord|undefined=input.returnLoad?{initialMissed,choice:input.returnLoad.choice}:undefined
 let relapseMissed=0
 const calendar=split(0,0,0)
 for(let i=startOfSegment;i<endOfSegment;i++)calendar[competitions[i]]++
 let matches=0,starts=0,minutes=0,goals=0,assists=0
 const leagueProduction={goals:0,assists:0}
 const rounds=split(0,0,0),scoringAppearances:ScoringAppearance[]=[]
 for(const [i,competition] of competitions.entries()){
  const round=++rounds[competition]
  const cupRotation=competition==='cup'&&role!=='titular'?.12:0
  const chance=clamp(((role==='titular'?.88:role==='disputa'?.65:.31)+sporting+cupRotation+(input.selectionBoost??0))*rotation*condition,.08,.99)
  // Cada jogo consome as mesmas cinco rolagens, inclusive se o atleta não entra.
  // Trocar um plano não reembaralha os minutos e resultados dos outros jogos.
  const lineup=rng(),firstTeam=rng(),playingTime=rng(),finishing=rng(),creation=rng()
  if(i<startOfSegment||i>=endOfSegment||i-startOfSegment<initialMissed+suspensionGames)continue
  if(returnLoad?.setback&&relapseMissed<returnLoad.setback.games){relapseMissed++;continue}
  if(lineup>=chance)continue
  const limited=returnLoad?.choice==='vinte'&&!returnLoad.cameo
  const start=!limited&&firstTeam<clamp((role==='titular'?.90:role==='disputa'?.55:.24)+(trust-.5)*.18+(competition==='cup'?.1:0)+(input.startBoost??0),(input.startBoost??0)<0?.04:.10,.98)
  const baseMinutes=start?70+playingTime*20-(age>=35?3:0):11+playingTime*24
  const planned=Math.round(clamp(baseMinutes+(input.minutesAdjustment??0)*(start?1:.65),1,90))
  const played=limited?Math.min(RETURN_CAMEO_MINUTES,planned):planned
  if(limited&&returnLoad){
   returnLoad.cameo={round:i-startOfSegment+1,minutes:played}
   if(input.returnLoad?.setback)returnLoad.setback={games:input.returnLoad.setback,served:0}
  }
  const share=played/90*positionAttack*footBonus
  const matchGoals=sampleCount(fullGoalRate===undefined?input.goalsPer90*share*goalsFactor:fullGoalRate*played/90,finishing)
  const matchAssists=sampleCount(input.assistsPer90*share*assistsFactor,creation)
  matches++;appearances[competition]++;minutes+=played
  if(start)starts++
  if(input.squadTrack&&matchGoals>0&&scoringAppearances.length<2){
   const match=input.fixtureSeed===undefined?undefined:simulateScoringMatch(input.opponents??[],input.fixtureSeed,i+1,competition,rounds.league,matchGoals,matchAssists,played,start)
   scoringAppearances.push({competition,round,goals:matchGoals,minutes:played,...(input.clubName?{club:input.clubName}:{}),...(match?{match}:{})})
  }
  goals+=matchGoals
  assists+=matchAssists
  if(competition==='league'){leagueProduction.goals+=matchGoals;leagueProduction.assists+=matchAssists}
 }
 if(returnLoad?.setback)returnLoad.setback.served=relapseMissed
 return {clubMatches,matches,starts,minutes,gamesMissed:initialMissed+relapseMissed,...(suspensionGames?{suspensionGames}:{}),goals,assists,calendar,appearances,leagueProduction,
  ...(returnLoad?{returnLoad}:{}),...(input.performanceVersion?{performanceVersion:input.performanceVersion}:{}),
  ...(input.squadTrack?{squadTrack:input.squadTrack,scoringAppearances}:{})}
}

// Eventos raros por 90 minutos: zero é comum; grandes artilheiros têm jogos com mais de um gol.
function sampleCount(rate:number,roll:number){
 const lambda=clamp(rate,0,1.5)
 let n=0,prob=Math.exp(-lambda),cumulative=prob
 while(roll>=cumulative&&n<4){n++;prob*=lambda/n;cumulative+=prob}
 return n
}
