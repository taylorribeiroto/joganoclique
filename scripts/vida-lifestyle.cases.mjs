import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, createCareer, currentEvent, decide, finishAutomaticMatch, resolveMarket, resolveRoleDecision, totalSteps, validCareer, veteranEvent } from '../src/vida-de-craque/engine.ts'
import { DEFAULT_LIFESTYLE, HOBBIES, PERSONALITIES, chooseLifestyle, lifestyleMoment } from '../src/vida-de-craque/lifestyle.ts'

const make=(seed,lifestyle,mode='carreira')=>createCareer('Léo','Centroavante',mode,seed,'','Direita',9,'brasil-b2','Brasil',16,'independente',lifestyle)
const matches=c=>e=>c.age>=(e.minAge??0)&&!(c.newsArchive??[]).some(n=>n.eventId===e.id)
test('personalidade e hobby são escolhas independentes; saves antigos continuam válidos',()=>{
 const a=make(22)
 const b=make(22,{personality:'religioso',hobby:'games'})
 assert.ok(validCareer(a)&&validCareer(b))
 assert.equal(a.lifestyle,undefined)
 assert.deepEqual(b.lifestyle,{personality:'religioso',hobby:'games'})
 assert.deepEqual(a.stats,b.stats)
 assert.equal(a.squadRole,b.squadRole)
 assert.ok(!validCareer({...b,lifestyle:{hobby:'games',personality:'outro'}}))
 assert.ok(!validCareer({...a,lifestyleChosenPhase:0}))
 assert.ok(!validCareer({...b,lifestyleChosenYear:1}))
 assert.deepEqual(make(2,{hobby:'invalid',personality:'festeiro'}).lifestyle,DEFAULT_LIFESTYLE)
 const old={...a,year:8,phase:9,age:24,money:123,goals:19}
 const applied=chooseLifestyle(old,{personality:'festeiro',hobby:'musica'})
 assert.ok(validCareer(JSON.parse(JSON.stringify(applied))))
 assert.deepEqual({...applied,lifestyle:undefined,lifestyleChosenPhase:undefined,lifestyleChosenYear:undefined},{...old,lifestyle:undefined,lifestyleChosenPhase:undefined,lifestyleChosenYear:undefined})
 assert.equal(chooseLifestyle(applied,DEFAULT_LIFESTYLE),applied)
 assert.equal(lifestyleMoment(applied,matches(applied)),undefined)
})
test('opções mudam as histórias sem repetição e não aparecem em perfis errados',()=>{
 const aged=(lifestyle,extra={})=>({...make(22,lifestyle),age:24,year:8,phase:13,...extra})
 const allIds=new Set()
 for(const p of PERSONALITIES.filter(p=>p.id!=='equilibrado')){
  const c=aged({personality:p.id,hobby:'nenhum'})
  const e=lifestyleMoment(c,matches(c))
  assert.ok(e?.id.startsWith('perfil-'))
  assert.ok(!allIds.has(e.id));allIds.add(e.id)
  assert.notEqual(lifestyleMoment({...c,newsArchive:[{eventId:e.id}]},x=>x.id!==e.id)?.id,e.id)
 }
 for(const h of HOBBIES.filter(h=>h.id!=='nenhum')){
  const c=aged({personality:'equilibrado',hobby:h.id})
  const e=lifestyleMoment(c,matches(c))
  assert.ok(e?.id.startsWith('perfil-'))
  assert.ok(!allIds.has(e.id));allIds.add(e.id)
  assert.ok(e.choices.every(x=>x.headline&&x.description))
 }
 for(const hobby of ['poquer','poquer-compulsivo']){
  const minor=aged({personality:'equilibrado',hobby},{age:17})
  assert.equal(lifestyleMoment(minor,matches(minor)),undefined)
 }
 const veteran=aged({personality:'religioso',hobby:'musica'},{phase:19,year:18,age:34,veteranPreparationYear:18,pendingRoleDecision:false})
 assert.match(veteranEvent(veteran)?.id??'',/^perfil-/)
})
test('perfil aparece no fluxo real dos três modos, mantém patrocínio e decisões rápidas',()=>{
 for(const mode of ['rapido','carreira','lenda'])for(let seed=31;seed<39;seed++){
  let c=make(seed,{personality:'festeiro',hobby:'poquer-compulsivo'},mode)
  let quick=0,sponsors=0;const seen=new Set()
  for(let i=0;i<200&&c.phase<totalSteps(c);i++){
   if(c.pendingNews){c=acknowledgeNews(c,true);continue}
   if(c.pendingRoleDecision){c=resolveRoleDecision(c,'disputar');continue}
   if(c.pendingFixture){c=finishAutomaticMatch(c);continue}
   if(c.pendingMarket){c=resolveMarket(c,c.pendingMarket.offers[0].id);continue}
   const e=currentEvent(c); if(e.quick)quick++; if(e.id==='patrocinio')sponsors++
   if(e.id.startsWith('perfil-')){
    assert.ok(c.age>=18); assert.ok(!seen.has(e.id));seen.add(e.id)
   }
   c=decide(c,0)
   if(e.id==='perfil-festa-amigos'){
    assert.equal(c.pendingNews.edition,'polemica')
    assert.match(c.pendingNews.headline,/flagrado/)
   }
  }
  assert.ok(validCareer(c),mode+':'+seed)
  assert.ok(quick>=1,mode+':'+seed)
  assert.equal(sponsors,1,mode+':'+seed)
  assert.ok([...seen].some(id=>id.includes('festa')),mode+':'+seed)
  assert.ok([...seen].some(id=>id.includes('poquer')),mode+':'+seed)
 }
})
