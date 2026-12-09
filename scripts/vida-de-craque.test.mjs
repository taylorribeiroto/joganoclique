import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, currentEvent, decide, MODES, validCareer, outcome } from '../src/vida-de-craque/engine.ts'
test('três modos possuem durações crescentes',()=>{
 assert.deepEqual(MODES.map(m=>m.steps),[30,60,90])
})
test('toda modalidade chega à aposentadoria com escolhas válidas',()=>{
 for(const mode of MODES){
  let c=createCareer('Jogador Teste','Meia',mode.id,123456)
  let turns=0
  while(!c.completed){
   const ev=currentEvent(c)
   assert.ok(ev.choices.length>=3)
   c=decide(c,turns%ev.choices.length)
   turns++
   assert.ok(turns<=mode.steps)
   assert.ok(Object.values(c.stats).every(n=>n>=0&&n<=100))
   assert.ok(c.money>=0)
  }
  assert.equal(turns,mode.steps)
  assert.equal(c.age,33)
  assert.equal(c.history.length,turns)
  assert.ok(c.legacy)
  assert.equal(c.legacy,outcome(c))
  assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 }
})
test('mesma semente e decisões garantem carreira reproduzível',()=>{
 let a=createCareer('Ana','Atacante','rapido',42)
 let b=createCareer('Ana','Atacante','rapido',42)
 for(let i=0;i<30;i++){
   assert.equal(currentEvent(a).id,currentEvent(b).id)
   a=decide(a,i%3)
   b=decide(b,i%3)
 }
 assert.deepEqual(a,b)
})
test('escolhas alteram o futuro e decisões inválidas não avançam',()=>{
 const base=createCareer('Bia','Goleiro','rapido',555)
 assert.throws(()=>decide(base,100),/inválida/)
 const a=decide(base,0),b=decide(base,1)
 assert.notDeepEqual(a.stats,b.stats)
 assert.equal(base.phase,0)
 assert.equal(a.phase,1)
})
test('salvamentos malformados são rejeitados',()=>{
 assert.equal(validCareer(null),false)
 assert.equal(validCareer({version:1}),false)
 const c=createCareer('C','Defensor','rapido',1)
 assert.equal(validCareer({...c,stats:{...c.stats,talento:999}}),false)
 assert.equal(validCareer({...c,phase:999}),false)
})
