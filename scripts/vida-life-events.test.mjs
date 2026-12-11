import assert from 'node:assert/strict'
import test from 'node:test'
import { LIFE_CAST, LIFE_EVENTS, fillLifeNames } from '../src/vida-de-craque/life-events.ts'

const byId=new Map(LIFE_EVENTS.map(event=>[event.id,event]))
const tags=new Set(LIFE_EVENTS.flatMap(event=>event.choices.flatMap(choice=>choice.tags??[])))

test('catálogo original tem eventos pessoais e profissionais, sem duplicatas e com trocas reais',()=>{
 assert.ok(LIFE_EVENTS.length>=32)
 assert.equal(byId.size,LIFE_EVENTS.length)
 for(const kind of ['pessoal','profissional','misto'])assert.ok(LIFE_EVENTS.some(event=>event.kind===kind))
 for(const event of LIFE_EVENTS){
  assert.ok(event.title&&event.description,event.id)
  assert.ok(event.choices.length>=2&&event.choices.length<=4,event.id)
  assert.equal(new Set(event.choices.map(choice=>choice.id)).size,event.choices.length,event.id)
  for(const choice of event.choices){
   const changes=[...Object.values(choice.impacts),choice.relation??0,choice.cashMonths??0]
   assert.ok(changes.every(Number.isFinite))
   assert.ok(changes.some(change=>change>0)&&changes.some(change=>change<0),event.id+'/'+choice.id)
  }
 }
})

test('nove personagens fictícios têm histórias vinculadas e nomes podem vir do save',()=>{
 assert.equal(new Set(LIFE_EVENTS.map(event=>event.person).filter(Boolean)).size,9)
 for(const event of LIFE_EVENTS){
  assert.ok(!fillLifeNames(event.description).includes('{'),event.id)
  assert.ok(Object.hasOwn(LIFE_CAST,event.person),event.id)
  assert.ok(event.description.includes('{'+event.person+'}'),event.id)
 }
 assert.equal(fillLifeNames('{father} e {agent}',{agent:'Joana'}),'Davi e Joana')
})

test('modo de vida e traços habilitam e bloqueiam histórias sem caminhos impossíveis',()=>{
 for(const key of ['religioso','festeiro'])assert.ok(LIFE_EVENTS.some(event=>event.when?.personality?.includes(key)),key)
 for(const key of ['poquer','voluntariado'])assert.ok(LIFE_EVENTS.some(event=>event.when?.hobby?.includes(key)),key)
 assert.ok(LIFE_EVENTS.some(event=>event.when?.traits?.length))
 assert.ok(LIFE_EVENTS.some(event=>event.when?.excludesTraits?.length))
 for(const event of LIFE_EVENTS){
  for(const key of Object.keys(event.when?.tags??{}))assert.ok(tags.has(key),event.id)
  for(const key of [...event.when?.traits??[],...event.when?.excludesTraits??[]])assert.ok(tags.has(key),event.id)
 }
 assert.ok(byId.get('vida-festa-antes-jogo').choices.some(choice=>choice.tags?.includes('party')))
 assert.equal(byId.get('vida-video-de-madrugada').when.tags.party,2)
 assert.ok(byId.get('vida-reuniao-diretoria').when.traits.includes('party'))
 assert.ok(byId.get('vida-capitanear').when.excludesTraits.includes('unstable'))
})

test('filhos dependem de decisão explícita e relacionamentos adultos respeitam a idade',()=>{
 assert.ok(byId.get('vida-planejar-filho').choices.some(choice=>choice.tags?.includes('familyPlanning')))
 assert.ok(byId.get('vida-planejar-filho').choices.some(choice=>!choice.tags?.includes('familyPlanning')))
 assert.equal(byId.get('vida-chegada-filho').when.tags.familyPlanning,1)
 for(const event of LIFE_EVENTS.filter(event=>event.choices.some(choice=>choice.marital||choice.children))){
  assert.ok(event.when?.minAge>=18,event.id)
 }
 const actions=new Set(LIFE_EVENTS.flatMap(event=>event.choices.map(choice=>choice.action).filter(Boolean)))
 assert.deepEqual([...actions].sort(),['playThroughPain','refuseRenewal','requestExit','requestLoan','requestRaise','restFromPain'])
})
