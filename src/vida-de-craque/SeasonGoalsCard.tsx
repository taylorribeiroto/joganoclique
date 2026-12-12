import { CalendarCheck,ChevronDown,Target } from 'lucide-react'
import type { Career } from './engine'
import { seasonGoalMoney,seasonGoalOptions,seasonGoalPlanText,seasonGoalResultText,
 type SeasonGoalChoice,type SeasonGoalPlan,type SeasonGoalRecord,type SeasonGoalResult } from './season-goals'
import './season-goals.css'

type TrackedGoal=Extract<SeasonGoalRecord,SeasonGoalPlan>
const isTracked=(g:SeasonGoalRecord):g is TrackedGoal=>g.kind!=='sem-meta'
const resultLabel:Record<SeasonGoalResult['status'],string>={
 alcancada:'Meta alcançada','nao-alcancada':'Meta não alcançada','sem-dados':'Meta sem dados',
}
function ResultLine({goal,incomplete=false}:{goal:TrackedGoal;incomplete?:boolean}){
 const result=goal.result
 if(!result&&!incomplete)return null
 return <div className="vc-goal-result" data-result={result?.status??'incompleta'}>
  <CalendarCheck size={17} aria-hidden="true"/>
  <div><strong>{result?resultLabel[result.status]:'Meta não avaliada'} · Temporada {goal.season}</strong>
   <p>{seasonGoalPlanText(goal).title}. {result?seasonGoalResultText(goal,result):
    'A carreira terminou antes do fechamento da temporada.'}</p></div>
 </div>
}

export function LatestSeasonGoalResult({career}:{career:Career}){
 const goal=career.seasonGoals?.find(g=>g.season===career.year)
 return goal&&isTracked(goal)&&goal.result?
  <section className="vc-season-goals" aria-label="Meta da temporada concluída"><ResultLine goal={goal}/></section>:null
}

export default function SeasonGoalsCard({career,earlyWindow=true,disabled=false,onChoose}:{
 career:Career;earlyWindow?:boolean;disabled?:boolean;onChoose:(choice:SeasonGoalChoice)=>void
}){
 const season=career.year+1
 const choice=career.seasonGoals?.find(g=>g.season===season)
 const active=choice&&isTracked(choice)?choice:undefined
 const options=seasonGoalOptions(career,earlyWindow)
 const results=(career.seasonGoals??[]).filter(isTracked).filter(g=>g.result).reverse()
 const closed=results[0]?.season===career.year?results[0]:undefined
 const archived=closed?results.slice(1):results
 if(!options.length&&!active&&!closed&&!archived.length)return null
 return <section className="vc-season-goals" aria-label="Metas da temporada">
  {closed&&<ResultLine goal={closed}/>}
  {active&&(career.completed?<ResultLine goal={active} incomplete/>:
   <details className="vc-goals-drawer" key={season+'-active'}>
    <summary><Target size={17} aria-hidden="true"/><span><strong>Meta em andamento</strong> · {seasonGoalPlanText(active).title}</span><ChevronDown size={16} aria-hidden="true"/></summary>
    <div className="vc-goals-body"><p>{seasonGoalPlanText(active).criterion}</p>
     {active.kind==='economia'&&active.openingCash!==undefined&&<p>Caixa ao escolher: {seasonGoalMoney(active.openingCash)}. Agora: {seasonGoalMoney(Math.round(career.money))}.</p>}
     <p>O resultado sai no fechamento da temporada {season}.</p></div>
   </details>)}
  {!!options.length&&<details className="vc-goals-drawer" key={season+'-new'}>
   <summary><Target size={17} aria-hidden="true"/><span><strong>Meta da temporada</strong> · Opcional</span><ChevronDown size={16} aria-hidden="true"/></summary>
   <div className="vc-goals-body"><p>Escolha uma meta para a temporada {season} ou jogue sem ela. A escolha não altera atributos nem bônus.</p>
    <div className="vc-goal-options">
     {options.map(option=>{
      const copy=seasonGoalPlanText(option)
      return <button key={option.kind} type="button" disabled={disabled} onClick={()=>onChoose(option.kind)}>
       <strong>{copy.title}</strong><small>{copy.criterion}</small>
      </button>
     })}
    </div>
    <button type="button" className="vc-goal-skip" disabled={disabled} onClick={()=>onChoose('sem-meta')}>Seguir sem meta</button>
   </div>
  </details>}
  {!!archived.length&&<details className="vc-goals-drawer vc-goals-history">
   <summary>Metas anteriores <ChevronDown size={16} aria-hidden="true"/></summary>
   <div className="vc-goals-body">{archived.map(goal=><ResultLine key={goal.season} goal={goal}/>)}</div>
  </details>}
 </section>
}
