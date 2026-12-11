import assert from 'node:assert/strict'
import test from 'node:test'
import { applyExpressChoice,createExpressCareer,expressDecision,expressOverall,EXPRESS_SAVE_KEY,validExpressCareer } from '../src/vida-de-craque/express-career.ts'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer,SAVE_KEY } from '../src/vida-de-craque/engine.ts'

const setup=(seed=15,position='Centroavante',clubId='flamengo')=>createExpressCareer({name:'Gabi',position,clubId,seed,nationality:'Brasil'})
const json=c=>JSON.parse(JSON.stringify(c))
const choose=(state,i=0)=>applyExpressChoice(state,expressDecision(state).choices[i].id)

test('Express começa aos 16, não interfere em saves de outros modos e aceita reload determinístico',()=>{
 const c=setup()
 assert.equal(c.age,16)
 assert.notEqual(EXPRESS_SAVE_KEY,SAVE_KEY)
 assert.ok(validExpressCareer(c))
 const standard=createCareer('Gabi','Centroavante','rapido',15)
 assert.equal(validExpressCareer(standard),false)
 const first=expressDecision(c)
 assert.equal(first.choices.length,3)
 const next=choose(c,1)
 assert.equal(next.age,19)
 assert.deepEqual(next.seasonHistory.map(x=>x.age),[16,17,18])
 assert.ok(next.seasonHistory.every(x=>x.calendar.continental===0))
 assert.deepEqual(json(applyExpressChoice(json(c),first.choices[1].id)),json(next))
 assert.equal(c.age,16)
 assert.throws(()=>applyExpressChoice(next,first.choices[1].id),/indisponível/)
 assert.ok(validExpressCareer(json(next)))
 assert.throws(()=>createExpressCareer({name:'Gabi',position:'Inválida',clubId:'flamengo'}))
})

test('contrato abre o próximo bloco como permanência ou transferência, sem duplicar os registros da base',()=>{
 const c=choose(setup(),1)
 const decision=expressDecision(c)
 assert.equal(decision.kind,'market')
 assert.equal(decision.choices.length,3)
 assert.equal(new Set(decision.choices.map(x=>x.clubId)).size,3)
 assert.equal(decision.choices[0].clubId,c.clubId)
 assert.ok(decision.choices.every(x=>clubById(x.clubId)?.league===x.league&&x.salary>0&&x.role))
 const stay=choose(c),change=choose(c,1)
 assert.equal(stay.club,c.club)
 assert.notEqual(change.club,c.club)
 assert.equal(change.age,22)
 assert.equal(change.monthlySalary,decision.choices[1].salary)
 assert.deepEqual(change.seasonHistory.slice(0,3),c.seasonHistory)
 assert.deepEqual(change.seasonHistory.slice(3).map(x=>x.club),Array(3).fill(change.club))
 assert.equal(change.money,c.money+36*change.monthlySalary)
 assert.deepEqual(change.clubPath,[c.club,change.club])
 assert.ok(validExpressCareer(json(change)))
})

test('7 blocos levam dos 16 aos 37, aposentadoria ou último bloco até 40; valida todos os dados somados',()=>{
 for(let seed=0;seed<32;seed++){
  let c=setup(seed,['Centroavante','Goleiro','Meia central','Zagueiro'][seed%4],['flamengo','criciuma','mirassol'][seed%3])
  for(const age of [19,22,25,28,31,34,37]){
   const p=c
   c=choose(c,(seed+c.step)%3)
   assert.equal(c.age,age)
   assert.equal(c.lastOutcome.fromAge,age-3)
   assert.equal(c.seasonHistory.length,age-16)
   assert.ok(c.seasonHistory.every(x=>x.calendar.league+x.calendar.cup+x.calendar.continental===x.clubMatches&&x.matches+x.gamesMissed<=x.clubMatches))
   assert.equal(c.matches,p.matches+c.lastOutcome.matches)
   assert.equal(c.goals,p.goals+c.lastOutcome.goals)
   assert.equal(c.assists,p.assists+c.lastOutcome.assists)
   assert.equal(c.money,p.money+c.lastOutcome.salary)
   assert.ok(validExpressCareer(json(c)),`seed ${seed}, age ${age}`)
  }
  const retired=choose(c,0)
  assert.equal(retired.age,37)
  assert.equal(retired.completed,true)
  assert.equal(retired.lastOutcome.fromAge,retired.lastOutcome.toAge)
  assert.equal(retired.lastOutcome.goals,0)
  assert.equal(retired.matches,c.matches)
  assert.deepEqual(retired.seasonHistory,c.seasonHistory)
  assert.equal(expressDecision(retired),undefined)
  assert.ok(validExpressCareer(json(retired)))
  const last=choose(c,1)
  assert.equal(last.age,40)
  assert.equal(last.completed,true)
  assert.equal(last.step,8)
  assert.equal(last.seasonHistory.length,24)
  assert.equal(expressDecision(last),undefined)
  assert.ok(validExpressCareer(json(last)))
 }
})

test('posição, escolhas e porte do clube influenciam partidas, números, risco e atributos',()=>{
 let striker=0,keeper=0,giant=0,small=0,hard=0,safe=0
 for(let seed=0;seed<96;seed++){
  const first=setup(seed)
  const a=choose(first,0),b=choose(first,1)
  assert.notDeepEqual(a.stats,b.stats)
  striker+=b.goals
  keeper+=choose(setup(seed,'Goleiro'),1).goals
  giant+=b.minutes
  small+=choose(setup(seed,'Centroavante','criciuma'),1).minutes
  hard+=a.injuries
  safe+=b.injuries
 }
 assert.ok(striker>keeper*10)
 assert.ok(small>giant)
 assert.ok(hard>safe)
 assert.ok(expressOverall(setup())>=50)
})

test('save truncado, números incompatíveis e clubes inválidos são rejeitados',()=>{
 const c=choose(setup(),1)
 assert.equal(validExpressCareer({...c,age:22}),false)
 assert.equal(validExpressCareer({...c,goals:c.goals+1}),false)
 assert.equal(validExpressCareer({...c,clubId:'não existe'}),false)
 assert.equal(validExpressCareer({...c,seasonHistory:c.seasonHistory.slice(1)}),false)
 assert.equal(validExpressCareer({...c,lastOutcome:{...c.lastOutcome,assists:-1}}),false)
 assert.equal(validExpressCareer({...c,seasonHistory:c.seasonHistory.map(s=>({...s,matches:900}))}),false)
})

test('a divisão histórica salva não muda quando o catálogo atualizado passa a indicar outra liga',()=>{
 const c=choose(setup(31,'Meia central','criciuma'),1)
 const historic={...c,league:'Brasileirão',seasonHistory:c.seasonHistory.map(row=>({...row,league:'Brasileirão'}))}
 assert.equal(clubById(c.clubId).league,'Série B')
 assert.ok(validExpressCareer(json(historic)))
 const stayed=choose(historic)
 assert.equal(stayed.league,'Brasileirão')
 assert.ok(stayed.seasonHistory.every(row=>row.league==='Brasileirão'))
 assert.ok(validExpressCareer(json(stayed)))
})
