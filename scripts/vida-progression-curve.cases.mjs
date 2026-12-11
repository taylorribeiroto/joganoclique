import assert from 'node:assert/strict'
import test from 'node:test'
import { activateCareerEvolution, careerInjuryChance, settleSeasonEvolution, validCareerEvolution, weeksForGames } from '../src/vida-de-craque/career-evolution.ts'
import { acknowledgeNews, applyCareerSideDecision, createCareer, playerOverall, recoveryOverallLoss, resolveRoleDecision, validCareer } from '../src/vida-de-craque/engine.ts'

const actor=seed=>activateCareerEvolution(acknowledgeNews(resolveRoleDecision(createCareer('Luca','Centroavante','rapido',seed,'','Direita',9,'flamengo','Brasil',16),'disputar')))
const sport=(c,minutes=2250)=>({season:c.year+1,age:c.age,club:c.club,matches:minutes?31:0,clubMatches:40,minutes,goals:minutes?14:0,assists:minutes?5:0,gamesMissed:0,champion:false,salary:10000})
const close=(c,season=sport(c))=>settleSeasonEvolution(c,{...c,age:c.age+1,year:c.year+1},season)
test('curva anual acelera na base, estabiliza no auge e desgasta principalmente o físico depois dos 31',()=>{
 let c=actor(33)
 for(let age=16;age<40;age++){
  const base=playerOverall(c),physical=c.stats.fisico,next=close(c)
  const delta=playerOverall(next)-base
  assert.equal(next.age,age+1)
  assert.ok(playerOverall(next)<=c.evolution.potential)
  if(age<=23)assert.ok(delta>=Math.min(2,c.evolution.potential-base)&&delta<=5,
   JSON.stringify({age,base,delta,potential:c.evolution.potential}))
  else if(age<=30)assert.ok(delta>=0&&delta<=1,JSON.stringify({age,delta}))
  else {assert.ok(delta>=-3&&delta<=-Math.min(1,base-50),JSON.stringify({age,delta}));assert.ok(next.stats.fisico<=physical)}
  c=next
 }
 assert.ok(validCareerEvolution(c.evolution))
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
})
test('potencial é estável por save; minutos e treino mudam o crescimento',()=>{
 const c=actor(141),strong={...c,evolution:{...c.evolution,training:95,condition:95}},weak={...c,evolution:{...c.evolution,training:20,condition:50}}
 assert.equal(actor(141).evolution.potential,c.evolution.potential)
 assert.ok(new Set(Array.from({length:20},(_,i)=>actor(i).evolution.potential)).size>=8)
 assert.ok(playerOverall(close(strong))>playerOverall(close(weak,sport(weak,0))))
})
test('vida pessoal muda forma, condição, confiança e dinheiro, não atributos permanentes',()=>{
 const c=actor(75)
 const event={id:'festa-teste',title:'Festa de amigos',category:'pessoal',story:'Um convite para sair.',choices:[{label:'Ir',description:'Treino cedo no dia seguinte.',effects:{fisico:-8,talento:-3,mental:-4,disciplina:-4,reputacao:3},readiness:-5,money:-100,coachTrust:-2}]}
 const next=applyCareerSideDecision({...c,money:1000},event,0,-190)
 assert.equal(next.year,c.year)
 assert.equal(playerOverall(next),playerOverall(c))
 assert.equal(next.stats.fisico,c.stats.fisico)
 assert.ok(next.evolution.condition<c.evolution.condition&&next.evolution.form<c.evolution.form)
 assert.ok(next.coachTrust<c.coachTrust&&next.money<1000)
 const injured={...c,recovery:{kind:'muscular',gamesRemaining:4,overallPenalty:3}}
 assert.ok(recoveryOverallLoss(injured)>0)
 assert.ok(weeksForGames(12)>weeksForGames(4))
 assert.ok(careerInjuryChance(36,{...c.evolution,condition:38},.10,true)>careerInjuryChance(22,c.evolution,.10,true))
})
