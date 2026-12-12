import type { Career, SeasonSummary } from './engine.ts'
import { isDecisiveFixture } from './decisive-trait.ts'

const goalIds=['titularidade','minutos','recuperacao','economia','jogos-grandes'] as const
const sportingStages=['adaptacao','disputa','titular','veterano'] as const
type SportingStage=typeof sportingStages[number]
export type SeasonGoalId=typeof goalIds[number]
export type SeasonGoalChoice=SeasonGoalId|'sem-meta'
export type SeasonGoalPlan={kind:SeasonGoalId;target:number;openingCash?:number;stage?:SportingStage}
type GoalMeasurement={actual:number;clubMatches?:number;gamesOut?:number;keyMatches?:number}
export type SeasonGoalResult={status:'alcancada'|'nao-alcancada';measurement:GoalMeasurement}|{status:'sem-dados'}
export type SeasonGoalRecord={season:number}&(
 {kind:'sem-meta'}|(SeasonGoalPlan&{result?:SeasonGoalResult})
)
type GoalContext=Pick<Career,'year'|'completed'|'pendingNews'|'pendingFixture'|'pendingMarket'|'pendingGoalMoment'|
 'pendingPostMatchPress'|'rivalSeason'|'seasonHistory'|'seasonGoals'|'squadRole'|'age'|'recovery'|'injurySeasons'|'monthlySalary'|'money'|
 'club'|'position'|'pressMatches'>

type RecordedFixture=NonNullable<Career['pressMatches']>[number]
const recordedBigMatch=(m:RecordedFixture)=>m.competition==='cup'?
 m.finalWinner==='athlete-club'||m.finalWinner==='opponent':isDecisiveFixture(m)
const MAX_GOAL_SEASON=25
const whole=(n:unknown,min:number,max:number):n is number=>
 typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max
const recoveryGames=(c:Pick<Career,'recovery'|'injurySeasons'>)=>
 c.recovery?.gamesRemaining??(c.injurySeasons??0)*4
const startTargets:Record<SportingStage,readonly number[]>={adaptacao:[25,35,50],disputa:[30,40],titular:[60,70],veterano:[30,50]}
const cashTargets=[10_000_000,5_000_000,2_500_000,1_000_000,500_000,250_000,100_000,50_000,25_000,10_000,5_000,2_000,1_000]
export const seasonGoalMoney=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})

/** The player can ignore this slot entirely. No calendar action depends on it. */
export function seasonGoalOptions(c:GoalContext,earlyWindow=true):SeasonGoalPlan[]{
 const season=c.year+1
 if(!earlyWindow||c.completed||c.age>=40||season>MAX_GOAL_SEASON||c.seasonGoals?.some(g=>g.season===season)||
  c.pendingFixture||c.pendingMarket||c.pendingNews||c.pendingGoalMoment||c.pendingPostMatchPress||
  c.rivalSeason?.season===season||c.seasonHistory?.some(row=>row.season===season))return []
 const options:SeasonGoalPlan[]=[]
 const gamesOut=recoveryGames(c)
 const injured=gamesOut>0
 const prior=c.seasonHistory?.at(-1)
 const transferred=!!prior&&prior.club!==c.club
 const veteran=c.age>=33
 const established=!transferred&&c.squadRole==='titular'&&prior?.clubMatches!==undefined&&prior.clubMatches>=12&&
  prior.starts!==undefined&&prior.starts/prior.clubMatches>=.55
 const stage:SportingStage|undefined=transferred?'adaptacao':veteran?'veterano':established?'titular':c.year>0?'disputa':undefined
 const priorUsage=transferred?undefined:prior?.clubSpells?.find(s=>s.club===c.club)??prior
 const minutes=priorUsage?.minutes
 const previousGames=prior?.clubMatches
 const startShare=prior?.starts!==undefined&&previousGames&&previousGames>0?prior.starts/previousGames:0
 const percent=transferred?(c.squadRole==='titular'?50:c.squadRole==='disputa'?35:25):
  veteran?(established?50:30):established?(startShare>=.80?70:60):c.year>0?(c.squadRole==='reserva'?30:40):50
 // Do not carry a different club's workload into the new target. Adapt to
 // documented usage when available; never assume an unrecorded starter.
 const baseMinutes=c.squadRole==='titular'?1_500:c.squadRole==='disputa'?800:300
 const recommended=minutes===undefined?baseMinutes:stage==='titular'?minutes*.87:
  veteran?minutes*.70:Math.max(baseMinutes*.60,minutes*(c.squadRole==='reserva'?.75:.90))
 const adjusted=injured?recommended*Math.max(.35,.80-gamesOut*.025):recommended
 const limit=(previousGames&&previousGames>=10&&!transferred)?Math.min(8_000,previousGames*90):8_000
 const minuteTarget=Math.max(injured?180:300,Math.min(limit,Math.round(adjusted/(stage?30:10))*(stage?30:10)))
 const tagged=stage?{stage}:{}
 if(injured)options.push({kind:'recuperacao',target:1})
 options.push({kind:'titularidade',target:percent,...tagged},{kind:'minutos',target:minuteTarget,...tagged})
 // Only recommend it after a documented big game at this club. Availability
 // still depends on the upcoming calendar, so a season with none is not failed.
 if(!injured&&stage==='titular'&&c.position!=='Goleiro'&&c.pressMatches?.some(m=>
  m.season===c.year&&m.club===c.club&&m.participated===true&&recordedBigMatch(m)))
  options.push({kind:'jogos-grandes',target:1})

 // Target at most ~25% of gross annual club wages. The cash actually saved
 // still depends on appearance bonuses, other income and all costs.
 const budget=(c.monthlySalary??0)*3
 const savingTarget=cashTargets.find(amount=>amount<=budget)
 if(savingTarget&&whole(Math.round(c.money),0,Number.MAX_SAFE_INTEGER))
  options.push({kind:'economia',target:savingTarget,openingCash:Math.round(c.money)})
 return options
}

export function selectSeasonGoal(c:Career,choice:SeasonGoalChoice,earlyWindow=true):Career{
 const options=seasonGoalOptions(c,earlyWindow)
 if(!options.length)return c
 const season=c.year+1
 const option=options.find(goal=>goal.kind===choice)
 if(!option&&choice!=='sem-meta')return c
 const record:SeasonGoalRecord=option?{season,...option}:{season,kind:'sem-meta'}
 return {...c,seasonGoals:[...(c.seasonGoals??[]),record]}
}

function measure(goal:SeasonGoalPlan,summary:SeasonSummary,c:GoalContext):SeasonGoalResult{
 const missing={status:'sem-dados'} as const
 switch(goal.kind){
  case 'titularidade':{
   const {starts,clubMatches}=summary
   if(!whole(clubMatches,1,200)||!whole(starts,0,clubMatches))return missing
   return {status:starts*100>=goal.target*clubMatches?'alcancada':'nao-alcancada',measurement:{actual:starts,clubMatches}}
  }
  case 'minutos':{
   const {minutes}=summary
   if(!whole(minutes,0,20_000))return missing
   return {status:minutes>=goal.target?'alcancada':'nao-alcancada',measurement:{actual:minutes}}
  }
  case 'recuperacao':{
   const gamesOut=recoveryGames(c)
   return {status:summary.matches>=goal.target&&gamesOut===0?'alcancada':'nao-alcancada',measurement:{actual:summary.matches,gamesOut}}
  }
  case 'jogos-grandes':{
   const recorded=new Map<string,boolean>()
   for(const m of c.pressMatches??[]){
    if(m.season!==summary.season||m.participated!==true||!recordedBigMatch(m)||!whole(m.round,1,200)||
     !whole(m.playerGoals,0,100)||!whole(m.playerAssists,0,100))continue
    recorded.set(JSON.stringify([m.club,m.opponent,m.round,m.competition]),m.playerGoals+m.playerAssists>0)
   }
   if(!recorded.size)return missing
   const actual=[...recorded.values()].filter(Boolean).length
   return {status:actual>=goal.target?'alcancada':'nao-alcancada',measurement:{actual,keyMatches:recorded.size}}
  }
  case 'economia':{
   const closingCash=Math.round(c.money)
   if(!whole(closingCash,0,Number.MAX_SAFE_INTEGER)||goal.openingCash===undefined)return missing
   const actual=closingCash-goal.openingCash
   return {status:actual>=goal.target?'alcancada':'nao-alcancada',measurement:{actual}}
  }
 }
}

/** Run after the real closure, including sponsorships and payroll; never after a preview or a transfer signing. */
export function settleSeasonGoal<T extends Career>(c:T,afterLegacyDebit=false):T{
 if(c.pendingFixture||!c.seasonGoals?.length)return c
 const summary=c.seasonHistory?.at(-1)
 if(!summary||summary.season!==c.year)return c
 const goal=c.seasonGoals.find(g=>g.season===summary.season)
 if(!goal||goal.kind==='sem-meta'||goal.result&&!(afterLegacyDebit&&goal.kind==='economia'))return c
 const result=measure(goal,summary,c)
 return {...c,seasonGoals:c.seasonGoals.map(g=>g===goal?{...goal,result}:g)}
}

export function seasonGoalPlanText(goal:SeasonGoalPlan){
 switch(goal.kind){
  case 'titularidade':return {title:goal.stage==='adaptacao'?'Disputar uma vaga após a transferência':
   goal.stage==='titular'?'Manter-se entre os titulares':goal.stage==='veterano'?'Preservar um papel no time':
   goal.stage==='disputa'?'Ganhar espaço entre os titulares':'Firmar-se no time titular',criterion:`Começar como titular em pelo menos ${goal.target}% dos jogos do clube na temporada.`}
  case 'minutos':return {title:goal.stage==='adaptacao'?'Ganhar minutos após a transferência':
   goal.stage==='titular'?'Sustentar a minutagem em campo':goal.stage==='veterano'?'Manter um ritmo de veterano':'Ganhar minutos em campo',criterion:`Somar ${goal.target.toLocaleString('pt-BR')} minutos na temporada, entrando do banco ou como titular.`}
  case 'recuperacao':return {title:'Voltar da lesão',criterion:'Voltar a jogar pelo menos uma partida e encerrar a temporada sem jogos restantes de recuperação.'}
  case 'jogos-grandes':return {title:'Participar de gol em jogo grande',
   criterion:'Fazer um gol ou dar uma assistência em um clássico ou final de copa com sua presença registrada. Sem partida desse tipo disputada, a meta fica sem dados.'}
  case 'economia':return {title:'Guardar dinheiro',criterion:`Fechar a temporada com pelo menos ${seasonGoalMoney(goal.target)} a mais em caixa. Patrimônio e investimentos não contam como saldo disponível.`}
 }
}

export function seasonGoalResultText(goal:SeasonGoalPlan,result:SeasonGoalResult){
 if(result.status==='sem-dados')return goal.kind==='jogos-grandes'?
  'Não houve clássico ou final de copa com sua participação e estatísticas registradas nesta temporada.':
  'O registro desta temporada não tem dados suficientes para avaliar essa meta.'
 const {actual,clubMatches,gamesOut,keyMatches}=result.measurement
 switch(goal.kind){
  case 'titularidade':return `Você começou ${actual} de ${clubMatches} jogos do clube como titular. A meta era começar pelo menos ${goal.target}% deles.`
  case 'minutos':return `Você somou ${actual.toLocaleString('pt-BR')} minutos em campo. A meta era ${goal.target.toLocaleString('pt-BR')}.`
  case 'recuperacao':return actual===0?gamesOut?'Você não voltou a jogar e ainda tinha jogos de recuperação no fechamento.':
   'A recuperação terminou, mas você não entrou em campo na temporada.':gamesOut?
    `Você voltou a jogar (${actual} ${actual===1?'partida':'partidas'}), mas fechou a temporada com ${gamesOut} ${gamesOut===1?'jogo':'jogos'} de recuperação por cumprir.`:
    `Você voltou a jogar (${actual} ${actual===1?'partida':'partidas'}) e fechou a temporada sem afastamento médico.`
  case 'jogos-grandes':return `Você participou de gol em ${actual} de ${keyMatches} jogos grandes com presença registrada. A meta era participar de pelo menos um.`
  case 'economia':return `Caixa ao escolher a meta: ${seasonGoalMoney(goal.openingCash??0)}. No fechamento: ${seasonGoalMoney((goal.openingCash??0)+actual)}. Variação: ${actual>0?'+':''}${seasonGoalMoney(actual)}. Meta: +${seasonGoalMoney(goal.target)}.`
 }
}

export function validSeasonGoals(value:unknown,year:number):value is SeasonGoalRecord[]{
 if(!Array.isArray(value)||value.length>MAX_GOAL_SEASON)return false
 let prior=0
 return value.every((row:unknown)=>{
  if(!row||typeof row!=='object')return false
  const g=row as Partial<Omit<SeasonGoalPlan,'kind'>>&{kind?:SeasonGoalChoice;season?:number;result?:SeasonGoalResult}
  if(!whole(g.season,prior+1,Math.min(MAX_GOAL_SEASON,year+1)))return false
  prior=g.season
  if(g.kind==='sem-meta')return g.target===undefined&&g.openingCash===undefined&&g.result===undefined&&g.stage===undefined
  if(!goalIds.includes(g.kind!)||!whole(g.target,1,10_000_000))return false
  if(g.kind==='economia'?(!whole(g.openingCash,0,Number.MAX_SAFE_INTEGER)||!cashTargets.includes(g.target)):g.openingCash!==undefined)return false
  if(g.stage!==undefined&&(!sportingStages.includes(g.stage)||g.kind!=='titularidade'&&g.kind!=='minutos'))return false
  if(g.kind==='titularidade'&&!(g.stage?startTargets[g.stage].includes(g.target):g.target===50)||
   g.kind==='recuperacao'&&g.target!==1||g.kind==='minutos'&&g.target>(g.stage?8_000:2_100)||
   g.kind==='jogos-grandes'&&g.target!==1)return false
  if(g.result===undefined)return true
  if(g.season>year||!g.result||typeof g.result!=='object')return false
  if(g.result.status==='sem-dados')return true
  if(g.result.status!=='alcancada'&&g.result.status!=='nao-alcancada')return false
  const m=g.result.measurement
  if(!m||typeof m!=='object')return false
  if(g.kind==='economia')return whole(m.actual,-g.openingCash!,Number.MAX_SAFE_INTEGER-g.openingCash!)
  if(g.kind==='titularidade')return whole(m.clubMatches,1,200)&&whole(m.actual,0,m.clubMatches)
  if(g.kind==='recuperacao')return whole(m.gamesOut,0,200)&&whole(m.actual,0,200)
  if(g.kind==='jogos-grandes')return whole(m.keyMatches,1,200)&&whole(m.actual,0,m.keyMatches)&&
   (m.actual>=g.target)===(g.result.status==='alcancada')
  return whole(m.actual,0,20_000)
 })
}
