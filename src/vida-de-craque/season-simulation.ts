import type { SquadRole } from './engine.ts'

export type CompetitionLoad={league:number;cup:number;continental:number}
export type SeasonWorkload={
 clubMatches:number;matches:number;starts:number;minutes:number;gamesMissed:number;goals:number;assists:number;
 calendar:CompetitionLoad;appearances:CompetitionLoad;
}
type ModelInput={
 age:number;role:SquadRole;quality:number;fitness:number;discipline:number;
 clubLeague?:string;clubTier:number;trust:number;goalsPer90:number;assistsPer90:number;
 injuryGames?:number;dominantFoot?:string;
}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const split=(league:number,cup:number,continental:number):CompetitionLoad=>({league,cup,continental})

/** Simula calendário, escalação e minutos. Não copia resultados de jogadores reais. */
export function simulateSeason(input:ModelInput,rng:()=>number):SeasonWorkload{
 const {age,role,clubLeague,clubTier}=input
 const youth=age<19
 const quality=clamp(input.quality,.12,.99)
 const league=youth?(age===16?24:28):['Brasileirão','Série B','Premier League','La Liga','Serie A'].includes(clubLeague??'')?38:
    clubLeague==='Liga Argentina'?30:34
 const cup=youth?2+Math.floor(rng()*4):1+Math.floor(rng()*(clubTier>=4?9:6))
 // A elite com calendário internacional joga mais; não simulamos competições continentais da base.
 const continental=!youth&&clubTier>=4?6+Math.floor(rng()*8):0
 const calendar=split(league,cup,continental)
 const clubMatches=league+cup+continental
 const gamesMissed=clamp(Math.trunc(input.injuryGames??0),0,clubMatches)
 const appearances=split(0,0,0)
 const fitness=clamp(input.fitness,0,100)/100
 const discipline=clamp(input.discipline,0,100)/100
 const trust=clamp(input.trust,0,100)/100
 const rotation=age<=31?1:1-(age-31)*.031
 const condition=clamp(.86+fitness*.14,.86,1)
 const sporting=clamp((quality-.5)*.23+(trust-.5)*.12+(discipline-.6)*.05,-.16,.16)
 const positionAttack=clamp(.37+quality*.95,.45,1.32)*(age<=18?.84:age>=35?.85:1)
 const footBonus=input.dominantFoot==='Ambidestro'?1.035:1
 const competitions:(keyof CompetitionLoad)[]=[]
 // Copas intercaladas para que lesão e calendário não penalizem só uma competição.
 for(let i=0;i<league;i++){
  competitions.push('league')
  if(Math.floor((i+1)*cup/league)>Math.floor(i*cup/league))competitions.push('cup')
  if(Math.floor((i+1)*continental/league)>Math.floor(i*continental/league))competitions.push('continental')
 }
 let matches=0,starts=0,minutes=0,goals=0,assists=0
 for(const [i,competition] of competitions.entries()){
  const cupRotation=competition==='cup'&&role!=='titular'?.12:0
  const chance=clamp(((role==='titular'?.88:role==='disputa'?.65:.31)+sporting+cupRotation)*rotation*condition,.08,.99)
  if(rng()>=chance)continue
  const start=rng()<clamp((role==='titular'?.90:role==='disputa'?.55:.24)+(trust-.5)*.18+(competition==='cup'?.1:0),.10,.98)
  const played=start?Math.round(clamp(70+rng()*20-(age>=35?3:0),1,90)):Math.round(11+rng()*24)
  const share=played/90*positionAttack*footBonus
  const matchGoals=sampleCount(input.goalsPer90*share,rng)
  const matchAssists=sampleCount(input.assistsPer90*share,rng)
  // Mantém o mesmo sorteio para o resto do calendário. Lesão apenas retira jogos e produção.
  if(i<gamesMissed)continue
  matches++;appearances[competition]++;minutes+=played
  if(start)starts++
  goals+=matchGoals
  assists+=matchAssists
 }
 return {clubMatches,matches,starts,minutes,gamesMissed,goals,assists,calendar,appearances}
}

// Eventos raros por 90 minutos: zero é comum; grandes artilheiros têm jogos com mais de um gol.
function sampleCount(rate:number,rng:()=>number){
 const target=Math.exp(-clamp(rate,0,1.5))
 let n=0,value=rng()
 while(value>target&&n<4){n++;value*=rng()}
 return n
}
