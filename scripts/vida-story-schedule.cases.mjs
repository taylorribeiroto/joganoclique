import test from 'node:test'
import assert from 'node:assert/strict'
import { activateStoryPack, createCareer, currentEvent, totalSteps, validCareer } from '../src/vida-de-craque/engine.ts'
import { offlineStorySlots, pickScheduledStory, recordScheduledStory, validScheduledStoryHistory } from '../src/vida-de-craque/offline-story-schedule.ts'

const event=(id,restrictions={})=>({id,title:id,story:'Situação de teste',choices:[
 {label:'A',description:'A',effects:{mental:2,reputacao:-1}},
 {label:'B',description:'B',effects:{familia:2,disciplina:-1}},
],...restrictions})
const candidates=[...Array.from({length:24},(_,i)=>event('story-fixture-'+i)),event('story-infantil',{maxAge:12}),event('story-so-fim',{minAge:41})]
const format=(mode, seed=1469)=>createCareer('Caio Teste','Volante',mode,seed,'C','Direita',10,'santos','Brasil',16)
function schedule(mode,seed,choices=candidates){
 let c=format(mode,seed)
 const span=totalSteps(c);const ordered=[]
 for(let i=0;i<span;i++){
  c.phase=i;c.year=Math.floor(17*i/span);c.age=(c.startAge??16)+c.year
  const pick=pickScheduledStory(c,span,choices)
  if(pick){ordered.push(pick.id);c.scheduledStories=recordScheduledStory(c,pick.id,'regular')}
  c=JSON.parse(JSON.stringify(c))
 }
 const normal=ordered.length
 c.phase=span
 for(let age=33;age<40;age++){
  c.age=age;c.year=age-16
  const pick=pickScheduledStory(c,span,choices,'veteran')
  if(pick){ordered.push(pick.id);c.scheduledStories=recordScheduledStory(c,pick.id,'veteran')}
  c=JSON.parse(JSON.stringify(c))
 }
 return {c,normal,ordered}
}
test('pacotes aleatórios distinguem Rápido, Intermediário e Lenda sem mudar a duração antiga',()=>{
 for(const [mode,span,max,regular] of [['rapido',17,3,2],['carreira',19,8,6],['lenda',22,12,9]]){
  const {c,normal,ordered}=schedule(mode,1469)
  assert.equal(totalSteps(c),span)
  assert.equal(normal,regular)
  assert.equal(ordered.length,max)
  assert.equal(new Set(ordered).size,max)
  assert.ok(ordered.every(id=>id.startsWith('story-fixture-')))
  assert.ok(validScheduledStoryHistory(c.scheduledStories))
  assert.ok(validCareer({...format(mode),scheduledStories:c.scheduledStories}))
  assert.deepEqual(ordered,schedule(mode,1469,candidates.slice().reverse()).ordered)
  assert.ok(new Set(Array.from({length:12},(_,i)=>schedule(mode,183+i).ordered.join('|'))).size>=9)
 }
 assert.equal(totalSteps({...format('rapido'),decisionLimit:undefined}),30)
 assert.equal(totalSteps({...format('carreira'),decisionLimit:undefined}),60)
 assert.equal(totalSteps({...format('lenda'),decisionLimit:undefined}),90)
})
test('um slot que encontra pendência pode passar à frente sem repetir eventos ou mexer na fase',()=>{
 const c=format('carreira')
 let phase=offlineStorySlots(c.seed,c.mode,totalSteps(c))[0]
 assert.equal(pickScheduledStory({...c,phase},totalSteps(c),[]),undefined)
 phase++
 const first=pickScheduledStory({...c,phase},totalSteps(c),candidates)
 assert.ok(first)
 const post={...c,phase,scheduledStories:recordScheduledStory(c,first.id,'regular')}
 assert.notEqual(pickScheduledStory(post,totalSteps(c),candidates)?.id,first.id)
 assert.equal(post.phase,phase)
 assert.equal(validScheduledStoryHistory({seen:[first.id,first.id],veteran:0}),false)
})

test('o banco novo é habilitado separadamente e não muda clube, fase ou escolhas gravadas',()=>{
 const c={...format('carreira'),phase:10,year:8,age:24,
  history:[{age:18,title:'Partida simulada',choice:'Treinar',outcome:'Registrado'}]}
 const before=currentEvent(c)
 assert.deepEqual(currentEvent(JSON.parse(JSON.stringify(c))),before)
 const updated=activateStoryPack(c)
 assert.deepEqual(updated,{...c,storyPackVersion:1})
 assert.deepEqual(c.history,updated.history)
 assert.ok(validCareer(JSON.parse(JSON.stringify(updated))))
 assert.equal(activateStoryPack(updated),updated)
 const legacy={...c,decisionLimit:undefined}
 assert.equal(activateStoryPack(legacy),legacy)
})
