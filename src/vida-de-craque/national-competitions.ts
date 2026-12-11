import type { Career, SeasonSummary } from './engine.ts'
import { COMPETITION_BALANCE } from './competition-balance.ts'

type Region='europe'|'south'|'asia'|'north'
type MatchStage='Fase de grupos'|'Fase de 32'|'Oitavas de final'|'Quartas de final'|'Semifinal'|'Final'
export type InternationalMatch={opponent:string;stage:MatchStage;we:number;they:number;played:boolean;scored:boolean;penalties?:'win'|'loss'}
export type NationalCampaign={
 country:string;tournament:string;result:string;champion:boolean;matches:InternationalMatch[];
}
const CONFIG=COMPETITION_BALANCE.selection
const pools:Record<Region,readonly string[]>={
 europe:['Alemanha','Espanha','França','Inglaterra','Itália','Países Baixos','Portugal','Bélgica','Croácia','Suíça','Dinamarca','Áustria','Polônia','Noruega','Suécia','Ucrânia'],
 south:['Brasil','Argentina','Uruguai','Colômbia','Chile','Equador','Peru','Paraguai','Bolívia','Venezuela'],
 asia:['Arábia Saudita','Catar','Coreia do Sul','Emirados Árabes Unidos','Japão','Austrália','Irã','Iraque','Uzbequistão','Jordânia','China','Omã'],
 north:['Estados Unidos','Canadá','México','Costa Rica','Panamá','Jamaica','Honduras','El Salvador','Guatemala','Haiti','Trinidad e Tobago','Curaçao'],
}
const more=['Marrocos','Senegal','Nigéria','Egito','Costa do Marfim','Camarões','Argélia','Tunísia','Nova Zelândia']
const labels:Record<Region,string>={europe:'Eurocopa',south:'Copa América',asia:'Copa da Ásia',north:'Copa Ouro'}
const thresholds=CONFIG.minima as Readonly<Record<string,number>>
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))
const hash=(s:string)=>[...s].reduce((h,x)=>Math.imul(h^x.charCodeAt(0),16777619)>>>0,2166136261)
function mixed(seed:number){
 let state=seed||1
 return ()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
}
const strength=(country:string)=>thresholds[country]??CONFIG.fallbackOverall

/** Prioritizes the national pool, on-field evidence and sustained form rather than age alone. */
export function eligibleForSeniorCall(c:Pick<Career,'position'|'fame'>,summary:SeasonSummary,nation:string,overall:number,rating:number,roll:number){
 const minimum=strength(nation)
 const minutes=summary.minutes??summary.matches*55
 if(summary.age<CONFIG.minAge||summary.matches<CONFIG.minMatches||minutes<CONFIG.minMinutes||
  overall<minimum||rating<CONFIG.minRating)return false
 const forward=/atacante|Ponta|Centroavante|Meia ofensivo/i.test(c.position)
 const attackingContribution=(summary.goals+summary.assists*.70)/Math.max(1,minutes/90)
 const production=forward?clamp(attackingContribution*.68-.17,-.17,.20):clamp(attackingContribution*.43,0,.11)
 const visibleFame=clamp(c.fame/CONFIG.fameWindow,0,1)
 const availability=clamp((minutes-CONFIG.minMinutes)/2200,0,1)
 const score=.10+(overall-minimum)*.035+(rating-CONFIG.minRating)*.13+.13*visibleFame+.12*availability+production
 return roll<clamp(score,0,CONFIG.upperProbability)
}
function tournamentForSeason(country:string,season:number){
 if(season%CONFIG.worldCycle===CONFIG.worldPhase)return {name:'Copa do Mundo',pool:[...Object.values(pools).flat(),...more],world:true}
 for(const [region,pool] of Object.entries(pools) as [Region,readonly string[]][]){
  if(pool.includes(country)&&season%CONFIG.continentalCycle[region]===CONFIG.continentalPhase[region])
   return {name:labels[region],pool,world:false}
 }
}
function goals(roll:number,advantage:number){
 const x=clamp(roll+advantage,0,.999)
 return x<.21?0:x<.56?1:x<.82?2:x<.94?3:x<.987?4:5
}
export function simulateNationalCampaign(c:Pick<Career,'seed'|'position'|'squadRole'>,summary:SeasonSummary,country:string,overall:number):NationalCampaign|undefined{
 const tournament=tournamentForSeason(country,summary.season)
 if(!tournament)return
 const roll=mixed(hash([c.seed,summary.season,country,tournament.name].join('|')))
 const pool=tournament.pool.filter(team=>team!==country).map(team=>({team,order:roll()}))
  .sort((a,b)=>a.order-b.order).map(x=>x.team)
 if(pool.length<8)return
 const group=[country,...pool.slice(0,3)]
 const matches:InternationalMatch[]=[]
 const scoredTeams=new Map(group.map(team=>[team,{points:0,goals:0,conceded:0}]))
 const totals=(team:string,we:number,they:number)=>{
  const row=scoredTeams.get(team)!
  row.points+=we>they?3:we===they?1:0;row.goals+=we;row.conceded+=they
 }
 const getScore=(team:string,other:string)=>{
  const edge=(strength(team)-strength(other)+Number(team===country)*clamp((overall-strength(country))*.24,-2,5))/74
  return [goals(roll(),edge),goals(roll(),-edge)] as const
 }
 const appearanceChance=clamp(.52+(overall-strength(country))*.022+(c.squadRole==='titular'?.13:0),.35,.96)
 const forward=/atacante|Ponta|Centroavante|Meia ofensivo/i.test(c.position)
 function playerMatch(opponent:string,stage:MatchStage,we:number,they:number):InternationalMatch{
  const played=roll()<appearanceChance
  const attempt=roll()
  const scored=we>0&&played&&c.position!=='Goleiro'&&attempt<clamp((forward?.21:.08)+we*.035,0,.58)
  return {opponent,stage,we,they,played,scored}
 }
 for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
  const [team,opponent]=[group[i],group[j]], [we,they]=getScore(team,opponent)
  totals(team,we,they);totals(opponent,they,we)
  if(i===0)matches.push(playerMatch(opponent,'Fase de grupos',we,they))
 }
 const groupRank=[...scoredTeams].sort(([a,x],[b,y])=>y.points-x.points||y.goals-y.conceded-(x.goals-x.conceded)||y.goals-x.goals||a.localeCompare(b,'pt-BR'))
 if(!groupRank.slice(0,2).some(([team])=>team===country))return {country,tournament:tournament.name,result:'Eliminado na fase de grupos',champion:false,matches}
 const stages:MatchStage[]=tournament.world?['Fase de 32','Oitavas de final','Quartas de final','Semifinal','Final']:
  tournament.name==='Copa América'?['Quartas de final','Semifinal','Final']:['Oitavas de final','Quartas de final','Semifinal','Final']
 for(const [i,stage] of stages.entries()){
  const opponent=pool[i+3], [we,they]=getScore(country,opponent)
  const match=playerMatch(opponent,stage,we,they)
  if(we===they)match.penalties=roll()<.5?'win':'loss'
  matches.push(match)
  if(we<they||match.penalties==='loss')return {country,tournament:tournament.name,
   result:'Eliminado · '+stage.toLocaleLowerCase('pt-BR')+(match.penalties==='loss'?' (pênaltis)':''),champion:false,matches}
 }
 return {country,tournament:tournament.name,result:'Campeão',champion:true,matches}
}

export function validNationalCampaign(value:unknown):value is NationalCampaign{
 if(!value||typeof value!=='object')return false
 const c=value as NationalCampaign
 const text=(x:unknown,max:number):x is string=>typeof x==='string'&&x.length>0&&x.length<=max
 const goal=(x:unknown):x is number=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=6
 return text(c.country,65)&&text(c.tournament,65)&&text(c.result,96)&&typeof c.champion==='boolean'&&
  Array.isArray(c.matches)&&c.matches.length>=3&&c.matches.length<=8&&c.matches.every(m=>!!m&&text(m.opponent,65)&&m.opponent!==c.country&&
   ['Fase de grupos','Fase de 32','Oitavas de final','Quartas de final','Semifinal','Final'].includes(m.stage)&&goal(m.we)&&goal(m.they)&&
   typeof m.played==='boolean'&&typeof m.scored==='boolean'&&(!m.scored||m.played&&m.we>0)&&
   (m.penalties===undefined||m.we===m.they&&(m.penalties==='win'||m.penalties==='loss')))
}
