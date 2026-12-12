import type { Career, SeasonSummary } from './engine.ts'

const goalIds=['titularidade','minutos','recuperacao','economia'] as const
export type SeasonGoalId=typeof goalIds[number]
export type SeasonGoalChoice=SeasonGoalId|'sem-meta'
export type SeasonGoalPlan={kind:SeasonGoalId;target:number;openingCash?:number}
type GoalMeasurement={actual:number;clubMatches?:number;gamesOut?:number}
export type SeasonGoalResult={status:'alcancada'|'nao-alcancada';measurement:GoalMeasurement}|{status:'sem-dados'}
export type SeasonGoalRecord={season:number}&(
 {kind:'sem-meta'}|(SeasonGoalPlan&{result?:SeasonGoalResult})
)
type GoalContext=Pick<Career,'year'|'completed'|'pendingNews'|'pendingFixture'|'pendingMarket'|'pendingGoalMoment'|
 'pendingPostMatchPress'|'rivalSeason'|'seasonHistory'|'seasonGoals'|'squadRole'|'age'|'recovery'|'injurySeasons'|'monthlySalary'|'money'>

const MAX_GOAL_SEASON=25
const whole=(n:unknown,min:number,max:number):n is number=>
 typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max
const recoveryGames=(c:Pick<Career,'recovery'|'injurySeasons'>)=>
 c.recovery?.gamesRemaining??(c.injurySeasons??0)*4
const cashTargets=[10_000_000,5_000_000,2_500_000,1_000_000,500_000,250_000,100_000,50_000,25_000,10_000,5_000,2_000,1_000]
export const seasonGoalMoney=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})

/** The player can ignore this slot entirely. No calendar action depends on it. */
export function seasonGoalOptions(c:GoalContext,earlyWindow=true):SeasonGoalPlan[]{
 const season=c.year+1
 if(!earlyWindow||c.completed||c.age>=40||season>MAX_GOAL_SEASON||c.seasonGoals?.some(g=>g.season===season)||
  c.pendingFixture||c.pendingMarket||c.pendingNews||c.pendingGoalMoment||c.pendingPostMatchPress||
  c.rivalSeason?.season===season||c.seasonHistory?.some(row=>row.season===season))return []
 const options:SeasonGoalPlan[]=[]
 const injured=recoveryGames(c)>0
 if(injured)options.push({kind:'recuperacao',target:1})
 options.push({kind:'titularidade',target:50})
 // Tie the alternative to the athlete's current workload, not to random goals
 // that are inappropriate for the position (for example, for a goalkeeper).
 const priorMinutes=c.seasonHistory?.at(-1)?.minutes
 const minuteTarget=priorMinutes===undefined?c.squadRole==='titular'?1_500:c.squadRole==='disputa'?800:300:
  Math.max(300,Math.min(2_100,Math.round(priorMinutes*.85/100)*100))
 options.push({kind:'minutos',target:injured?Math.max(180,Math.round(minuteTarget*.55/10)*10):minuteTarget})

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
  case 'titularidade':return {title:'Firmar-se no time titular',criterion:`Começar como titular em pelo menos ${goal.target}% dos jogos do clube na temporada.`}
  case 'minutos':return {title:'Ganhar minutos em campo',criterion:`Somar ${goal.target.toLocaleString('pt-BR')} minutos na temporada, entrando do banco ou como titular.`}
  case 'recuperacao':return {title:'Voltar da lesão',criterion:'Voltar a jogar pelo menos uma partida e encerrar a temporada sem jogos restantes de recuperação.'}
  case 'economia':return {title:'Guardar dinheiro',criterion:`Fechar a temporada com pelo menos ${seasonGoalMoney(goal.target)} a mais em caixa. Patrimônio e investimentos não contam como saldo disponível.`}
 }
}

export function seasonGoalResultText(goal:SeasonGoalPlan,result:SeasonGoalResult){
 if(result.status==='sem-dados')return 'O registro desta temporada não tem dados suficientes para avaliar essa meta.'
 const {actual,clubMatches,gamesOut}=result.measurement
 switch(goal.kind){
  case 'titularidade':return `Você começou ${actual} de ${clubMatches} jogos do clube como titular. A meta era começar pelo menos ${goal.target}% deles.`
  case 'minutos':return `Você somou ${actual.toLocaleString('pt-BR')} minutos em campo. A meta era ${goal.target.toLocaleString('pt-BR')}.`
  case 'recuperacao':return actual===0?gamesOut?'Você não voltou a jogar e ainda tinha jogos de recuperação no fechamento.':
   'A recuperação terminou, mas você não entrou em campo na temporada.':gamesOut?
    `Você voltou a jogar (${actual} ${actual===1?'partida':'partidas'}), mas fechou a temporada com ${gamesOut} ${gamesOut===1?'jogo':'jogos'} de recuperação por cumprir.`:
    `Você voltou a jogar (${actual} ${actual===1?'partida':'partidas'}) e fechou a temporada sem afastamento médico.`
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
  if(g.kind==='sem-meta')return g.target===undefined&&g.openingCash===undefined&&g.result===undefined
  if(!goalIds.includes(g.kind!)||!whole(g.target,1,10_000_000))return false
  if(g.kind==='economia'?(!whole(g.openingCash,0,Number.MAX_SAFE_INTEGER)||!cashTargets.includes(g.target)):g.openingCash!==undefined)return false
  if(g.kind==='titularidade'&&g.target!==50||g.kind==='recuperacao'&&g.target!==1||g.kind==='minutos'&&g.target>2_100)return false
  if(g.result===undefined)return true
  if(g.season>year||!g.result||typeof g.result!=='object')return false
  if(g.result.status==='sem-dados')return true
  if(g.result.status!=='alcancada'&&g.result.status!=='nao-alcancada')return false
  const m=g.result.measurement
  if(!m||typeof m!=='object')return false
  if(g.kind==='economia')return whole(m.actual,-g.openingCash!,Number.MAX_SAFE_INTEGER-g.openingCash!)
  if(g.kind==='titularidade')return whole(m.clubMatches,1,200)&&whole(m.actual,0,m.clubMatches)
  if(g.kind==='recuperacao')return whole(m.gamesOut,0,200)&&whole(m.actual,0,200)
  return whole(m.actual,0,20_000)
 })
}
