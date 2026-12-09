import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, currentEvent, decide, MODES, validCareer, outcome, FEET, POSITIONS, positionInfo, shirtLabel } from '../src/vida-de-craque/engine.ts'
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

test('posições detalhadas são únicas e possuem perfis de desempenho',()=>{
  assert.equal(new Set(POSITIONS.map(p=>p.name)).size,POSITIONS.length)
  assert.ok(POSITIONS.some(p=>p.name==='Volante'))
  assert.ok(POSITIONS.some(p=>p.name==='Ponta esquerda'))
  assert.ok(POSITIONS.some(p=>p.name==='Ponta direita'))
  assert.ok(POSITIONS.some(p=>p.name==='Centroavante'))
  assert.ok(POSITIONS.every(p=>p.goals>=0&&p.assists>=0))
  assert.equal(positionInfo('Atacante').name,'Centroavante')
  assert.equal(positionInfo('Meia').name,'Meia central')
})
test('camisa, numero e perna dominante persistem no save',()=>{
  for(const foot of FEET){
    const c=createCareer('Gabriel Silva','Ponta esquerda','rapido',77,'G. SILVA',foot,11)
    assert.equal(c.shirtName,'G. SILVA')
    assert.equal(c.dominantFoot,foot)
    assert.equal(c.shirtNumber,11)
    assert.equal(c.position,'Ponta esquerda')
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
    const later=decide(c,0)
    assert.equal(later.shirtName,'G. SILVA')
    assert.equal(later.dominantFoot,foot)
    assert.equal(later.shirtNumber,11)
  }
  assert.equal(shirtLabel('Gabriel','<M>'), 'M')
})
test('posição modifica produção de gols sem destruir compatibilidade',()=>{
  let goal=createCareer('G','Goleiro','rapido',999)
  let center=createCareer('A','Centroavante','rapido',999)
  for(let i=0;i<30;i++){goal=decide(goal,i%3);center=decide(center,i%3)}
  assert.ok(center.goals>goal.goals)
  const old=createCareer('Legado','Meia','rapido',3)
  delete old.shirtName
  delete old.dominantFoot
  delete old.shirtNumber
  assert.equal(validCareer(old),true)
  assert.doesNotThrow(()=>decide(old,0))
})
