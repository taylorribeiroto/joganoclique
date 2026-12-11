import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, currentEvent, decide, validCareer } from '../src/vida-de-craque/engine.ts'
import { LIFE_VARIETY_EVENTS, applyLifeState, lifeStateOf, lifeVarietyFor, validLifeState } from '../src/vida-de-craque/variety-life.ts'
const defaultAthlete=()=>createCareer('Atleta Sintético','Centroavante','rapido',412)
const custom=(args={})=>({...defaultAthlete(),age:24,year:8,phase:2,level:3,varietyVersion:1,pendingRoleDecision:false, ...args})
const byId=(list,key)=>list.find(e=>e.id.endsWith('-'+key))
const unique=(values)=>new Set(values).size===values.length

test('banco possui contextos autorais e cada alternativa grava sua própria consequência',()=>{
 const all=LIFE_VARIETY_EVENTS
 assert.ok(all.length>=240)
 assert.ok(all.filter(e=>e.quick).length>=24)
 assert.ok(unique(all.map(e=>e.id)))
 assert.ok(all.every(e=>/^[a-z0-9-]+$/.test(e.id)))
 assert.ok(unique(all.map(e=>e.story)))
 assert.ok(unique(all.map(e=>e.title)))
 assert.ok(unique(all.flatMap(e=>e.choices.map(x=>x.storyResult))))
 for(const e of all){
  assert.ok(e.choices.length>=2)
  assert.ok(unique(e.choices.map(c=>c.label)))
  for(const c of e.choices){
   assert.ok(c.headline&&c.headline.length<225)
   assert.ok(c.storyResult&&c.storyResult.startsWith(c.headline))
   assert.ok(Object.values(c.effects).some(x=>x>0))
   assert.ok(Object.values(c.effects).some(x=>x<0))
  }
 }
})
test('bebida é só para atleta adulto, com opção sem álcool e custo de preparação',()=>{
 for(const age of [16,17]){
  const allowed=lifeVarietyFor(custom({age,money:280000}))
  assert.equal(allowed.some(e=>e.id.startsWith('vida-var-festa-')),false)
  assert.equal(allowed.flatMap(e=>e.choices).some(x=>x.effects.fisico===-5&&x.readiness===-5),false)
 }
 const adult=lifeVarietyFor(custom({age:18}))
 const wedding=byId(adult,'casamento-brinde')
 assert.ok(wedding.choices.some(c=>c.label.includes('sem álcool')))
 const drinking=wedding.choices.find(c=>c.label.includes('Beber'))
 assert.ok(drinking.effects.fisico<0&&drinking.readiness<0&&drinking.effects.disciplina<0)
 assert.match(drinking.storyResult,/bebeu/)
 assert.doesNotMatch(wedding.choices[0].storyResult,/bebeu|bebida alcoólica/)
 assert.ok(byId(adult,'chave-limpa').quick)
 assert.ok(byId(adult,'despesa-coletiva'))
})
test('catálogo só mostra compras proporcionais ao salário e que cabem no caixa; carro comprado persiste',()=>{
 const carCase=extra=>custom({monthlySalary:25_700,...extra})
 assert.equal(byId(lifeVarietyFor(carCase({money:57999})),'carro-esportivo'),undefined)
 const basic=carCase({money:62000})
 const cheaper=byId(lifeVarietyFor(basic),'carro-esportivo')
 assert.deepEqual(cheaper.choices.map(c=>c.money??0),[-58000,0])
 assert.equal(applyLifeState(basic,cheaper,cheaper.choices[0]).car,'usado')
 const rich=carCase({money:180000})
 const car=byId(lifeVarietyFor(rich),'carro-esportivo')
 assert.equal(car.choices[0].money,-180000)
 assert.equal(applyLifeState(rich,car,car.choices[0]).car,'esportivo')
 assert.notEqual(byId(lifeVarietyFor({...rich,monthlySalary:11_000}),'carro-esportivo').choices[0].money,car.choices[0].money)
 const owner={...rich,lifeState:applyLifeState(rich,car,car.choices[0])}
 assert.ok(validCareer(JSON.parse(JSON.stringify(owner))))
 assert.equal(byId(lifeVarietyFor(owner),'carro-esportivo'),undefined)
 assert.ok(byId(lifeVarietyFor(owner),'carro-revisao'))
 for(const money of [0,100,1000,2500,20000,100000,180000]){
  assert.ok(lifeVarietyFor(custom({money})).every(e=>e.choices.length>=2&&e.choices.every(x=>!x.money||-x.money<=money)))
 }
})
test('laços de amigos e de vestiário são independentes e liberam cenários reais',()=>{
 const a=custom()
 assert.deepEqual(lifeStateOf(a),{friends:50,lockerRoom:50})
 const friend=byId(lifeVarietyFor(a),'radio-bairro')
 const squad=byId(lifeVarietyFor(a),'merenda-dividida')
 assert.deepEqual(applyLifeState(a,friend,friend.choices[0]),{friends:56,lockerRoom:50})
 assert.deepEqual(applyLifeState(a,squad,squad.choices[0]),{friends:50,lockerRoom:56})
 const high={...a,lifeState:{friends:72,lockerRoom:75}}
 const low={...a,lifeState:{friends:30,lockerRoom:32}}
 const highChoices=lifeVarietyFor(high), lowChoices=lifeVarietyFor(low)
 for(const key of ['percurso-antigo','amigo-cobertura']){
  assert.ok(byId(highChoices,key))
  assert.equal(byId(lowChoices,key),undefined)
 }
 for(const key of ['lembranca-fila','colega-evita']){
  assert.ok(byId(lowChoices,key))
  assert.equal(byId(highChoices,key),undefined)
 }
 assert.equal(validLifeState({friends:34,lockerRoom:103}),false)
 assert.equal(validLifeState({friends:50,lockerRoom:50,car:'debt'}),false)
})
test('o ponto de entrada real publica o carro comprado com débito integral e sem inventar manchete',()=>{
 let selected
 for(let seed=1;seed<=8000;seed++){
  const c=custom({seed,money:195000,monthlySalary:25_700})
  const event=currentEvent(c)
  if(event.id==='vida-var-dinheiro-carro-esportivo'){selected={c,event};break}
 }
 assert.ok(selected,'catálogo amplo deve incluir o carro entre milhares de sementes')
 const {c,event}=selected
 const index=event.choices.findIndex(x=>x.money===-180000)
 assert.ok(index>=0)
 const result=decide(c,index)
 assert.equal(result.money,15000)
 assert.equal(result.lifeState.car,'esportivo')
 assert.ok(validCareer(JSON.parse(JSON.stringify(result))))
 assert.equal(result.pendingNews.headline,event.choices[index].headline)
 assert.match(result.pendingNews.summary,/180\.000/)
})
