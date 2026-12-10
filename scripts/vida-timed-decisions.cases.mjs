import test from 'node:test'
import assert from 'node:assert/strict'
import { activateDilemmas, acknowledgeNews, createCareer, currentEvent, decide, finishAutomaticMatch, MODES, quickMoment, resolveMarket, resolveRoleDecision, totalSteps, validCareer, veteranQuickMoment } from '../src/vida-de-craque/engine.ts'
import { EVERYDAY_TIMED_DECISIONS } from '../src/vida-de-craque/timed-decisions.ts'

test('todos os modos têm ao menos um relâmpago cedo, com cenas variadas e duração preservada',()=>{
 for(const mode of MODES){
  const sceneIds=new Set(), phases=new Set()
  for(let seed=0;seed<32;seed++){
   let c={...createCareer('Bia','Volante',mode.id,seed,'','Direita',8,'brasil-b','Brasil',seed%2?16:17),veteranExtension:false}
   let first
   while(!c.completed&&c.phase<8&&!first){
    if(c.pendingFixture)c=finishAutomaticMatch(c)
    if(c.pendingNews)c=acknowledgeNews(c)
    if(c.pendingMarket)c=resolveMarket(c,'stay')
    if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
    const e=currentEvent(c)
    if(e.quick){
     assert.ok(EVERYDAY_TIMED_DECISIONS.some(x=>x.id===e.id))
     assert.equal(quickMoment(c)?.id,e.id)
     first=c.phase
     sceneIds.add(e.id)
     phases.add(c.phase)
    }
    const before=c.phase
    c=decide(c,seed%e.choices.length)
    assert.equal(c.phase,before+1)
    assert.equal(totalSteps(c),mode.steps)
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
   }
   assert.ok(first!==undefined&&first<=6,'seed '+seed+' · '+mode.id)
  }
  assert.ok(sceneIds.size>=4)
  assert.ok(phases.size>=2)
 }
})

test('saves antigos sem relâmpago têm nova chance no final e na fase veterana',()=>{
 const initial=createCareer('Ana','Goleiro','carreira',65)
 const old=activateDilemmas({...initial,dilemmaVersion:undefined,decisionLimit:undefined,year:16,age:32,phase:59,pendingRoleDecision:false})
 assert.ok(currentEvent(old).quick)
 const done=decide(old,0)
 assert.equal(done.newsArchive.at(-1).eventId,currentEvent(old).id)
 assert.ok(validCareer(done))
 const veteran={...initial,phase:totalSteps(initial),year:17,age:34,pendingRoleDecision:false}
 const overdue=veteranQuickMoment(veteran)
 assert.ok(overdue?.quick)
 assert.ok(EVERYDAY_TIMED_DECISIONS.some(e=>e.id===overdue.id))
 assert.equal(veteranQuickMoment({...veteran,completed:true}),undefined)
})

test('menos fama ou clube sem holofotes nunca oferece celebridades nos relâmpagos',()=>{
 const celebIds=new Set(['convite-cinema','convite-formula1','convite-modelo','evento-premiacao'])
 const initial=createCareer('Fábio','Meia direita','lenda',7)
 const oldQuick={age:18,title:EVERYDAY_TIMED_DECISIONS[0].title,choice:'Ação',outcome:''}
 for(const clubId of ['flamengo','brasil-b']){
  for(let seed=0;seed<48;seed++){
   for(let phase=8;phase<=20;phase++){
    const c={...initial,seed,phase,year:10,age:26,history:[oldQuick],clubId,club:clubId==='flamengo'?'Flamengo':'Ceará',
     fame:clubId==='flamengo'?10:200,stats:{...initial.stats,reputacao:75}}
    assert.ok(!celebIds.has(quickMoment(c)?.id))
   }
  }
 }
})
