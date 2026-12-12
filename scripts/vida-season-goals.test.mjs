import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import {finishDecisionResult} from '../src/vida-de-craque/decision-result.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {enableRapidPacing} from '../src/vida-de-craque/rapid-pacing.ts'
import {rapidSeasonPersonal} from '../src/vida-de-craque/rapid-season.ts'
import {createProfessionalCareer,professionalDecision,updateProfessionalCareerLife,applyProfessionalChoice,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {seasonGoalOptions,selectSeasonGoal,settleSeasonGoal,seasonGoalPlanText,seasonGoalResultText} from '../src/vida-de-craque/season-goals.ts'

const avatar=(mode='rapido')=>E.createCareer('Rui','Goleiro',mode,25,'RUI','Direita',19,'criciuma')
const snapshot=x=>JSON.parse(JSON.stringify(x))
const injury={kind:'muscular',gamesRemaining:5,overallPenalty:3}
const summary={season:1,age:16,club:'Criciúma',matches:18,goals:0,assists:0,starts:15,clubMatches:30,minutes:1400,champion:false,salary:30_000}

test('escolha e recusa são opcionais e únicas na temporada, sem gastar tempo ou dinheiro',()=>{
 const before=avatar()
 assert.ok(E.validCareer(snapshot(before)))
 assert.deepEqual(seasonGoalOptions(before).map(x=>x.kind),['titularidade','minutos','economia'])
 assert.deepEqual(seasonGoalOptions({...before,recovery:injury}).map(x=>x.kind),['recuperacao','titularidade','minutos','economia'])
 assert.deepEqual(seasonGoalOptions(before,false),[])
 assert.equal(selectSeasonGoal(before,'recuperacao'),before)
 assert.equal(selectSeasonGoal({...before,pendingMarket:{}},'minutos').seasonGoals,undefined)
 const selected=selectSeasonGoal(before,'minutos')
 const {seasonGoals,...remainder}=selected
 assert.deepEqual(remainder,before)
 assert.deepEqual(seasonGoals,[{kind:'minutos',season:1,target:300}])
 assert.equal(selectSeasonGoal(selected,'titularidade'),selected)
 assert.ok(E.validCareer(snapshot(selected)))
 const skipped=selectSeasonGoal(before,'sem-meta')
 assert.deepEqual(skipped.seasonGoals,[{kind:'sem-meta',season:1}])
 assert.deepEqual(seasonGoalOptions(skipped),[])
 assert.ok(seasonGoalOptions({...skipped,year:1}).length)
 assert.equal(settleSeasonGoal(skipped),skipped)
 assert.equal(E.validCareer({...selected,seasonGoals:[...seasonGoals,...seasonGoals]}),false)
})

test('a meta de caixa cabe no salário aproximado; compara saldos reais, não bens ou patrimônio',()=>{
 const rookie={...avatar(),monthlySalary:2_500,money:6_000}
 assert.equal(seasonGoalOptions(rookie).find(x=>x.kind==='economia').target,5_000)
 const star={...rookie,monthlySalary:180_000,money:400_000}
 const c=selectSeasonGoal(star,'economia')
 const goal=c.seasonGoals[0]
 assert.equal(goal.target,500_000)
 assert.equal(goal.openingCash,400_000)
 assert.match(seasonGoalPlanText(goal).criterion,/500\.000/)
 const closed=settleSeasonGoal({...c,year:1,money:899_999,seasonHistory:[summary]})
 const result=closed.seasonGoals[0].result
 assert.equal(result.status,'nao-alcancada')
 assert.equal(result.measurement.actual,499_999)
 assert.match(seasonGoalResultText(goal,result),/899\.999/)
 assert.equal(settleSeasonGoal({...closed,money:2_000_000}).seasonGoals[0].result,result)
 assert.equal(settleSeasonGoal({...c,year:1,money:900_000,seasonHistory:[summary]}).seasonGoals[0].result.status,'alcancada')
})

test('titularidade usa partidas de fato; dados ausentes e volta sem jogar não viram sucessos ou fracassos falsos',()=>{
 const root=avatar()
 const titular=selectSeasonGoal(root,'titularidade')
 const check=(c,row,rest={})=>settleSeasonGoal({...c,year:1,seasonHistory:[row],...rest}).seasonGoals[0]
 assert.equal(check(titular,summary).result.status,'alcancada')
 const below=check(titular,{...summary,starts:14})
 assert.equal(below.result.status,'nao-alcancada')
 assert.match(seasonGoalResultText(below,below.result),/14 de 30/)
 assert.equal(check(titular,{...summary,starts:undefined}).result.status,'sem-dados')
 const comeback=selectSeasonGoal({...root,recovery:injury},'recuperacao')
 assert.equal(check(comeback,{...summary,matches:0},{recovery:undefined}).result.status,'nao-alcancada')
 assert.equal(check(comeback,summary).result.status,'nao-alcancada')
 assert.equal(check(comeback,summary,{recovery:undefined}).result.status,'alcancada')
 const missed=check(comeback,summary)
 assert.match(seasonGoalResultText(missed,missed.result),/5 jogos de recuperação/)
})

test('prévia não avalia e aposentadoria voluntária não transforma objetivo de temporada aberta em falha',()=>{
 const c=selectSeasonGoal({...avatar('lenda'),age:34},'minutos')
 const before=settleSeasonGoal({...c,year:1,pendingFixture:{},seasonHistory:[summary]})
 assert.equal(before.seasonGoals[0].result,undefined)
 const retired=E.retireCareer(c)
 assert.equal(retired.completed,true)
 assert.equal(retired.seasonGoals[0].result,undefined)
 assert.equal(seasonGoalOptions(retired).length,0)
})

test('metas reais do Rápido, Intermediário e Lenda fecham sem alterar decisões, saldo ou esportes',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const opening=enableRapidPacing(activateCareerLife(activateCareerChronology({...avatar(mode),firstSeasonGuide:1})))
  function close(c){
   for(let i=0;i<20&&c.year===0;i++){
    if(c.pendingNews)c=finishDecisionResult(c)
    else if(c.pendingRoleDecision)c=E.resolveRoleDecision(c,'disputar')
    else if(mode==='rapido'&&rapidSeasonPersonal(c))c=E.resolveRapidSeasonPersonal(c,0)
    else if(mode==='rapido'&&E.rapidSeasonOffice(c))c=E.resolveRapidSeasonOffice(c,0)
    else if(mode==='rapido'){
     const m=E.rapidSeasonMatch(c)
     assert.ok(m)
     c=E.resolveRapidSeasonMatch(c,m.kind==='play'?m.options[0].id:'automatico')
    }else c=E.decide(c,0)
   }
   assert.equal(c.year,1)
   return c
  }
  const before=selectSeasonGoal(opening,'economia')
  const finish=close(before)
  const {seasonGoals,...rest}=finish
  assert.deepEqual(rest,close(opening))
  assert.equal(seasonGoals[0].result.measurement.actual,finish.money-opening.money)
  assert.ok(E.validCareer(snapshot(finish)))
 }
})

test('parcelamento antigo do Rápido é descontado antes de registrar a economia',()=>{
 let c=E.resolveRoleDecision({...avatar(),rapidLuxuryDebt:6_000},'disputar')
 c=finishDecisionResult(c)
 c=selectSeasonGoal(c,'economia')
 if(rapidSeasonPersonal(c))c=finishDecisionResult(E.resolveRapidSeasonPersonal(c,0))
 for(let count=0;count<10&&E.rapidSeasonOffice(c);count++)c=finishDecisionResult(E.resolveRapidSeasonOffice(c,0))
 const match=E.rapidSeasonMatch(c)
 assert.ok(match)
 const next=E.resolveRapidSeasonMatch(c,match.kind==='play'?match.options[0].id:'automatico')
 assert.equal(next.year,1)
 assert.equal(next.seasonGoals[0].result.measurement.actual,next.money)
})

test('modo Profissional salva e avalia com o mesmo mecanismo sem gastar decisões ou blocos',()=>{
 const opening=createProfessionalCareer(avatar(),true,true)
 let s=updateProfessionalCareerLife(opening,c=>selectSeasonGoal(c,'minutos'))
 assert.equal(s.decisionCount,0)
 assert.equal(s.seasonProgress,0)
 assert.deepEqual(professionalDecision(s),professionalDecision(opening))
 assert.ok(validProfessionalSave(snapshot(s)))
 for(let i=0;i<110&&s.career.year===0;i++){
  const d=professionalDecision(s)
  assert.ok(d)
  const choice=d.choices.find(choice=>choice.id.endsWith(':disputar'))??d.choices[0]
  s=applyProfessionalChoice(s,choice.id,true)
 }
 assert.equal(s.career.year,1)
 assert.equal(s.seasonProgress,0)
 assert.equal(s.career.seasonGoals[0].result.measurement.actual,s.career.seasonHistory[0].minutes)
 assert.ok(validProfessionalSave(snapshot(s)))
})
