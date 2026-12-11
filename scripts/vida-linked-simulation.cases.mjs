import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import {activateCareerEvolution,settleSeasonEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerLife,lifeEventFor,lifeMatchModifiers,lifeTrainingQuote,takeLifeTraining} from '../src/vida-de-craque/life-career.ts'
import {injuryForCalendar,INJURY_CARE_EVENT} from '../src/vida-de-craque/injury-care.ts'
import {medicalReturnEvent,recoveryDecision} from '../src/vida-de-craque/story-football.ts'
import {financeDecisionFor,takeLifeFinance,validLifeFinance} from '../src/vida-de-craque/life-finance.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
function athlete(seed=11){return {...activateCareerLife(activateCareerEvolution(activateCareerChronology(E.activateCareerVariety(E.activateStoryPack(E.createCareer('Alex Silva','Centroavante','rapido',seed,'','Direita',9,'criciuma','Brasil',16)))))),money:80000,monthlySalary:9000,pendingRoleDecision:false}}
function scene(c,id){return Array.from({length:360},(_,i)=>lifeEventFor(c,'teste-'+i)).find(x=>x?.id==='vida-ligada-'+id)}
test('balada aproxima Ícaro, reduz preparo e muda os sinais da partida',()=>{
 const c={...athlete(),year:3,age:19}
 const e=scene(c,'vida-festa-antes-jogo')
 assert.ok(e);assert.match(e.story,/Ícaro/)
 const next=E.applyCareerSideDecision(c,e,0,-103)
 assert.equal(next.age,19);assert.equal(next.phase,c.phase)
 assert.ok(next.life.people.friend.level>c.life.people.friend.level)
 assert.ok(next.life.metrics.condition<c.life.metrics.condition)
 assert.ok(next.coachTrust<c.coachTrust)
 assert.ok(lifeMatchModifiers(next).rating<lifeMatchModifiers(c).rating)
 assert.ok(lifeMatchModifiers(next).injury>lifeMatchModifiers(c).injury)
 assert.equal(E.playerOverall(next),E.playerOverall(c))
 assert.ok(!scene(next,'vida-festa-antes-jogo'))
 const repeated={...next,life:{...next.life,traits:['Baladeiro'],tags:{party:3,risk:2}}}
 assert.ok(scene(repeated,'vida-reuniao-diretoria'))
})
test('planejamento familiar exige decisão anterior e registra filho e vínculo',()=>{
 let c={...athlete(),year:6,age:22}
 c={...c,life:{...c.life,family:{...c.life.family,marital:'casado'},people:{...c.life.people,partner:{...c.life.people.partner,level:75}}}}
 assert.ok(!scene(c,'vida-chegada-filho'))
 const plan=scene(c,'vida-planejar-filho')
 assert.ok(plan)
 c=E.acknowledgeNews(E.applyCareerSideDecision(c,plan,0,-121))
 assert.ok(!scene(c,'vida-chegada-filho'))
 c={...c,year:c.year+1,age:c.age+1}
 const arrival=scene(c,'vida-chegada-filho')
 assert.ok(arrival)
 const next=E.applyCareerSideDecision(c,arrival,0,-122)
 assert.equal(next.life.family.children,1)
 assert.equal(next.life.family.marital,'casado')
})
test('treino opcional não avança o ano e registra o custo líquido uma vez',()=>{
 const c=athlete(),quote=lifeTrainingQuote(c,'extra')
 const next=takeLifeTraining(c,'extra')
 assert.equal(next.money,c.money-quote.cost)
 assert.equal(next.year,c.year)
 assert.equal(next.phase,c.phase)
 assert.ok(next.life.metrics.training>c.life.metrics.training)
 assert.ok(next.life.metrics.condition<c.life.metrics.condition)
 assert.equal(next.finance.movements.at(-1).amount,-quote.cost)
 assert.ok(validLifeFinance(next.finance))
})
test('ajudar a família sai do caixa, fica no orçamento e altera o vínculo',()=>{
 const c={...athlete(),age:21,year:5}
 const e=financeDecisionFor(c),i=e.choices.findIndex(x=>x.financeAction==='familia')
 const next=takeLifeFinance(c,i)
 assert.equal(next.money-c.money,e.choices[i].money)
 assert.equal(next.finance.familySupport,c.money-next.money)
 assert.ok(next.life.people.mother.level>c.life.people.mother.level)
 assert.equal(next.year,c.year)
 assert.equal(takeLifeFinance(next,i),next)
})
test('boletim grave abre tratamento uma vez e registra jogos de recuperação',()=>{
 const c=Array.from({length:260},(_,i)=>({...athlete(i),age:24,year:8,phase:8,rapidPersonalSeason:9}))
  .find(c=>injuryForCalendar(c)?.severity==='grave'&&E.rapidSeasonOffice(c)?.id===INJURY_CARE_EVENT&&E.rapidSeasonOffice(c).choices.some(choice=>choice.recoveryApproach==='cirurgia'))
 assert.ok(c)
 assert.deepEqual(medicalReturnEvent(c).choices.map(x=>x.recoveryApproach),['conservadora','cirurgia','segunda-opiniao'])
 const treated=E.resolveRapidSeasonOffice(c,1)
 assert.equal(treated.year,c.year)
 assert.equal(treated.injuries,c.injuries+1)
 assert.equal(treated.recovery.approach,'cirurgia')
 assert.ok(treated.money<c.money)
 assert.ok(treated.finance.movements.some(m=>m.amount===treated.money-c.money&&m.label.startsWith('Despesas médicas')))
 assert.match(treated.pendingNews.summary,/Cirurgia.*sem\./)
 const after=E.acknowledgeNews(treated)
 assert.equal(injuryForCalendar(after),undefined)
 const base={kind:'knee',severity:'grave',gamesRemaining:17,overallPenalty:9}
 const first=recoveryDecision(base,'conservadora',35,49,0).recovery.gamesRemaining
 const second=recoveryDecision(base,'cirurgia',35,49,.20).recovery.gamesRemaining
 const third=recoveryDecision(base,'conservadora',35,49,.99).recovery.gamesRemaining
 assert.ok(third<second&&second<first)
})
test('potencial muda com bons treinos e minutos sem saltar mais de um ponto',()=>{
 let c=athlete(),initial=c.evolution.potential
 for(let i=0;i<4;i++){
  const before={...c,evolution:{...c.evolution,training:98,condition:95,form:85},life:{...c.life,metrics:{...c.life.metrics,discipline:95}}}
  const summary={season:c.year+1,age:c.age,club:c.club,matches:38,minutes:3300,clubMatches:38,goals:30,assists:8,champion:false,salary:60000}
  c=settleSeasonEvolution(before,{...before,year:before.year+1,age:before.age+1},summary)
  assert.ok(c.evolution.potential>=before.evolution.potential&&c.evolution.potential<=before.evolution.potential+1)
 }
 assert.ok(c.evolution.potential>initial)
})

test('cirurgia de lesão moderada tem custo, mais jogos iniciais e menor chance de recaída',()=>{
 const c=Array.from({length:260},(_,i)=>({...athlete(i),age:27,year:11,phase:8,rapidPersonalSeason:12}))
  .find(c=>{const injury=injuryForCalendar(c);return injury?.severity==='moderada'&&injury.kind!=='concussion'&&E.rapidSeasonOffice(c)?.id===INJURY_CARE_EVENT})
 const event=medicalReturnEvent(c)
 const decision=event.choices.findIndex(x=>x.recoveryApproach==='cirurgia')
 assert.ok(decision>=0)
 assert.match(event.choices[decision].label,/Fazer cirurgia/)
 const diagnosed=E.resolveRapidSeasonOffice(c,decision)
 assert.equal(diagnosed.money,c.money+event.choices[decision].money)
 assert.equal(diagnosed.recovery.approach,'cirurgia')
 const base={kind:'ankle',severity:'moderada',gamesRemaining:8,overallPenalty:5}
 const rolls=Array.from({length:100},(_,i)=>i/100)
 const setbacks=a=>rolls.filter(r=>recoveryDecision(base,a,33,50,r).setback).length
 const initial=a=>recoveryDecision(base,a,33,50,.99).recovery.gamesRemaining
 assert.ok(setbacks('cirurgia')>0&&setbacks('cirurgia')<setbacks('conservadora'))
 assert.ok(initial('cirurgia')>initial('conservadora'))
 assert.equal(medicalReturnEvent({...c,recovery:{...base,kind:'concussion'}}).choices.some(x=>x.recoveryApproach==='cirurgia'),false)
})

test('potencial inicial acima de 94 é raro, persistente e não aumenta o overall de estreia',()=>{
 const initial=Array.from({length:1000},(_,seed)=>{
  const c=activateCareerEvolution(E.createCareer('Estreante','Centroavante','lenda',seed,'','Direita',19,'avai','Brasil',16))
  assert.equal(E.playerOverall(c),E.playerOverall(activateCareerEvolution({...c,evolution:undefined})))
  return c
 })
 const rare=initial.filter(c=>c.evolution.potential>=95)
 assert.ok(rare.length>10&&rare.length<50,rare.length)
 const p=rare[0].evolution
 assert.equal(activateCareerEvolution({...rare[0],seed:0}).evolution,p)
})
