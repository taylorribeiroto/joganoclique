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

const experienced=(changes={})=>{
 const root=avatar('lenda')
 return {...root,year:8,age:24,squadRole:'titular',position:'Centroavante',club:'Palmeiras',
  seasonHistory:[{...summary,season:8,club:'Palmeiras',starts:36,clubMatches:42,matches:40,minutes:3_210}],...changes}
}
const goalFor=(c,kind)=>seasonGoalOptions(c).find(g=>g.kind===kind)
const cup=(changes={})=>({season:8,club:'Palmeiras',competition:'cup',finalWinner:'athlete-club',round:40,opponent:'Flamengo',
 participated:true,scoreUs:2,scoreThem:1,points:0,playerGoals:0,playerAssists:0,...changes})

test('metas esportivas usam a fase, a titularidade real e a carga recente do clube',()=>{
 const c=experienced(),last=c.seasonHistory[0]
 const m=goalFor(c,'minutos')
 assert.equal(m.stage,'titular')
 assert.equal(m.target,2790)
 assert.equal(goalFor(c,'titularidade').target,70)
 assert.notEqual(goalFor({...c,seasonHistory:[{...last,minutes:2650}]},'minutos').target,m.target)
 const transferred={...c,club:'Grêmio',squadRole:'reserva'}
 const newcomer=goalFor(transferred,'minutos')
 assert.equal(newcomer.target,300)
 assert.match(seasonGoalPlanText(newcomer).title,/transferência/)
 assert.equal(goalFor(transferred,'titularidade').target,25)
 const reserve={...c,squadRole:'reserva',seasonHistory:[{...last,starts:7,minutes:680}]}
 assert.equal(goalFor(reserve,'minutos').target,510)
 assert.equal(goalFor(reserve,'titularidade').target,30)
 const veteran={...c,age:35}
 const veteranMinutes=goalFor(veteran,'minutos')
 assert.ok(veteranMinutes.target<m.target)
 assert.match(seasonGoalPlanText(veteranMinutes).title,/veterano/)
 const injured={...veteran,recovery:injury}
 assert.equal(seasonGoalOptions(injured)[0].kind,'recuperacao')
 assert.ok(goalFor(injured,'minutos').target<veteranMinutes.target)
 assert.ok(E.validCareer(snapshot(selectSeasonGoal(c,'minutos'))))
})

test('meta de jogo grande pede presença e autorias reais; ausência ou save sem prova não conta como fracasso',()=>{
 const c=experienced({pressMatches:[cup()]})
 assert.equal(goalFor({...c,position:'Goleiro'},'jogos-grandes'),undefined)
 assert.equal(goalFor({...c,pressMatches:[]},'jogos-grandes'),undefined)
 const opening=selectSeasonGoal(c,'jogos-grandes')
 const saved=snapshot(opening)
 assert.ok(E.validCareer(saved))
 const row={...c.seasonHistory[0],season:9}
 const closed=(...matches)=>settleSeasonGoal({...saved,year:9,seasonHistory:[...c.seasonHistory,row],pressMatches:matches})
 const g=closed(cup({season:9,participated:false,playerGoals:1}),
  cup({season:9,participated:undefined,playerGoals:1}),
  cup({season:9,finalWinner:undefined,playerGoals:1}),
  cup({season:9,competition:undefined,opponent:'Goiás',playerGoals:1})).seasonGoals[0]
 assert.equal(g.result.status,'sem-dados')
 assert.match(seasonGoalResultText(g,g.result),/Não houve clássico ou final/)
 const derby={season:9,club:'Palmeiras',opponent:'Corinthians',competition:undefined,round:25,playerAssists:1}
 const won=closed(cup({season:9}),cup(derby),cup(derby))
 assert.deepEqual(won.seasonGoals[0].result,{status:'alcancada',measurement:{actual:1,keyMatches:2}})
 assert.ok(E.validCareer(snapshot(won)))
 const missed=closed(cup({season:9})).seasonGoals[0]
 assert.deepEqual(missed.result,{status:'nao-alcancada',measurement:{actual:0,keyMatches:1}})
})

test('metas publicadas seguem com alvo e rótulo antigos quando o jogador muda de fase ou clube',()=>{
 const old=experienced({age:34,club:'Santos',seasonGoals:[{season:9,kind:'minutos',target:2100}]})
 assert.ok(E.validCareer(snapshot(old)))
 assert.equal(seasonGoalPlanText(old.seasonGoals[0]).title,'Ganhar minutos em campo')
 assert.equal(seasonGoalOptions(old).length,0)
 const closed=settleSeasonGoal({...old,year:9,seasonHistory:[...old.seasonHistory,{...summary,season:9,minutes:2099}]})
 assert.equal(closed.seasonGoals[0].result.status,'nao-alcancada')
 assert.equal(closed.seasonGoals[0].target,2100)
 assert.ok(E.validCareer(snapshot(closed)))
 assert.equal(E.validCareer({...old,seasonGoals:[{season:9,kind:'minutos',target:2500}]}),false)
 assert.equal(E.validCareer({...old,seasonGoals:[{season:9,kind:'minutos',target:2500,stage:'inventado'}]}),false)
 assert.equal(E.validCareer({...old,seasonGoals:[{season:9,kind:'titularidade',target:70,stage:'adaptacao'}]}),false)
})
