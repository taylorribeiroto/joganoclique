import assert from 'node:assert/strict'
import test from 'node:test'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave, PROFESSIONAL_SEASON_TARGET } from '../src/vida-de-craque/professional-career.ts'
import { createCareer } from '../src/vida-de-craque/engine.ts'

const setup=seed=>createProfessionalCareer(createCareer('Teste','Centroavante','lenda',seed,'TESTE','Direita',9,'criciuma','Brasil',17),true)
const choices=d=>d.choices.filter(choice=>!choice.id.endsWith(':aposentar'))
const pick=(d,seed,count)=>{const available=choices(d);return available[(seed+count)%available.length]}
const atCap=choice=>choice.description.includes('os valores não mudam')
const substantive=d=>new Set(choices(d).filter(choice=>!atCap(choice)).map(choice=>choice.description)).size
const legacy=({routineQualityVersion,...rest})=>rest

test('um save antigo mantém a decisão já exibida e só melhora o sorteio depois de confirmada',()=>{
 let state=legacy(setup(1))
 while(state.decisionCount<39){
  const d=professionalDecision(state)
  state=legacy(applyProfessionalChoice(state,pick(d,1,state.decisionCount).id,true))
 }
 const old=professionalDecision(state)
 assert.equal(old.title,'Uma pessoa nova sentou ao seu lado')
 assert.equal(substantive(old),0)
 assert.equal(professionalDecision(JSON.parse(JSON.stringify(state))).id,old.id)
 const enhanced={...state,routineQualityVersion:1}
 assert.ok(substantive(professionalDecision(enhanced))>=2)
 assert.notEqual(professionalDecision(enhanced).id,old.id)
 const applied=applyProfessionalChoice(state,old.choices[0].id,true)
 assert.equal(applied.lastOutcome.choice,old.choices[0].label)
 assert.equal(applied.routineQualityVersion,1)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(applied))))
 assert.ok(!validProfessionalSave({...applied,routineQualityVersion:0}))
})

test('quatro carreiras com rotina revista passam das mil decisões sem oferecer cena em que todas estejam sem efeito',t=>{
 const output=[]
 for(let seed=1;seed<=4;seed++){
  let s=setup(seed)
  let noEffect=0,atMostOne=0,marked=0,seasonStart=0
  const scenesInYear=new Set()
  while(!s.career.completed&&s.decisionCount<1600){
   const d=professionalDecision(s)
   if(d.id.includes(':rotina-')){
    const scene=d.id.split(':')[1]
    assert.ok(!scenesInYear.has(scene))
    scenesInYear.add(scene)
    const actual=substantive(d)
    if(actual===0)noEffect++
    if(actual<=1)atMostOne++
    marked++
   }
   const next=applyProfessionalChoice(s,pick(d,seed,s.decisionCount).id,true)
   assert.equal(next.decisionCount,s.decisionCount+1)
   if(next.career.year!==s.career.year){
    assert.ok(next.decisionCount-seasonStart>=PROFESSIONAL_SEASON_TARGET)
    seasonStart=next.decisionCount;scenesInYear.clear()
    assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(next))))
   }
   s=next
  }
  assert.equal(s.career.completed,true)
  assert.equal(s.career.age,40)
  assert.ok(s.decisionCount>=1000)
  assert.equal(noEffect,0)
  assert.equal(atMostOne,0)
  output.push({seed,decisions:s.decisionCount,routine:marked,atMostOne,noEffect})
 }
 t.diagnostic(JSON.stringify(output))
})
