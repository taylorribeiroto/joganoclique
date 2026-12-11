import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer } from '../src/vida-de-craque/engine.ts'
import { advanceAbsentProfessionalMatch, applyAndRememberProfessionalRoutine, applyProfessionalChoice, clearProfessionalRoutinePreferences, createProfessionalCareer, professionalDecision, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { validRoutinePreferences } from '../src/vida-de-craque/professional-routine-preferences.ts'

function fixture(){
 for(let seed=1;seed<20;seed++){
  let state=createProfessionalCareer(createCareer('Rui Teste','Centroavante','lenda',seed,'RUI','Direita',19,'criciuma','Brasil',17),true,true)
  for(let i=0;i<35;i++){
   const d=professionalDecision(state)
   if(!d)break
   if(d.routinePreference?.eligible.length)return {state,d}
   state=d.automaticMatch?advanceAbsentProfessionalMatch(state):applyProfessionalChoice(state,d.choices[0].id,true)
  }
 }
 throw new Error('Nenhuma rotina ordinária apareceu')
}

test('Profissional guarda só por opção explícita e a confirmação tem efeitos iguais à manual',()=>{
 const {state,d}=fixture(),id=d.routinePreference.eligible[0]
 assert.equal(state.routinePreferences,undefined)
 assert.equal(d.routinePreference.savedChoice,undefined)
 const manual=applyProfessionalChoice(state,id,true)
 const saved=applyAndRememberProfessionalRoutine(state,id)
 const {routinePreferences,...game}=saved
 assert.deepEqual(game,manual)
 assert.equal(routinePreferences.length,1)
 assert.equal(saved.decisionCount,state.decisionCount+1)
 assert.equal(validProfessionalSave(JSON.parse(JSON.stringify(saved))),true)
 assert.equal(manual.routinePreferences,undefined)
})

test('mesma situação mostra o atalho, mas mudança de contexto, opções ou crise mantém a pergunta',()=>{
 const {state,d}=fixture(),id=d.routinePreference.eligible[0]
 const {routinePreferences}=applyAndRememberProfessionalRoutine(state,id)
 const repeat=JSON.parse(JSON.stringify({...state,routinePreferences}))
 assert.equal(professionalDecision(repeat).routinePreference.savedChoice,id)
 assert.equal(repeat.decisionCount,state.decisionCount) // abrir ou reler não aplica nada
 const changed={...repeat,career:{...repeat.career,position:'Zagueiro'}}
 assert.equal(professionalDecision(changed)?.routinePreference?.savedChoice,undefined)
 const crisis={...repeat,career:{...repeat.career,publicLife:{...repeat.career.publicLife,heat:90}}}
 assert.equal(professionalDecision(crisis)?.routinePreference,undefined)
 const otherEffects={...repeat,routine:{...repeat.routine,trust:6,readiness:8,discipline:3}}
 assert.equal(professionalDecision(otherEffects)?.routinePreference?.savedChoice,undefined)
 const removed=clearProfessionalRoutinePreferences(repeat)
 assert.equal(removed.routinePreferences,undefined)
 assert.equal(removed.career,repeat.career)
 assert.equal(removed.seasonProgress,repeat.seasonProgress)
 assert.equal(professionalDecision(removed)?.routinePreference?.savedChoice,undefined)
})

test('preferências desconhecidas ou adulteradas não passam na validação do save',()=>{
 const {state,d}=fixture(),id=d.routinePreference.eligible[0]
 const {routinePreferences:[valid]}=applyAndRememberProfessionalRoutine(state,id)
 assert.equal(validRoutinePreferences([valid]),true)
 assert.equal(validProfessionalSave({...state,routinePreferences:[valid,valid]}),false)
 assert.equal(validProfessionalSave({...state,routinePreferences:[{...valid,scene:'contrato'}]}),false)
 assert.equal(validProfessionalSave({...state,routinePreferences:[{...valid,option:'o20'}]}),false)
 assert.equal(validProfessionalSave({...state,routinePreferences:[{...valid,context:'c'.repeat(1900)}]}),false)
})

test('uma escolha importante já pendente no save nunca vira preferência',()=>{
 const {state}=fixture()
 const next={...state,career:{...state.career,pendingRoleDecision:true}}
 const d=professionalDecision(next)
 assert.ok(d)
 assert.equal(d.routinePreference,undefined)
 const result=applyAndRememberProfessionalRoutine(next,d.choices[0].id)
 assert.deepEqual(result,applyProfessionalChoice(next,d.choices[0].id,true))
 assert.equal(result.routinePreferences,undefined)
})

test('preferências encontradas naturalmente encurtam a interface sem mudar 23 temporadas',()=>{
 let s=createProfessionalCareer(createCareer('Teste','Meia central','lenda',17,'TESTE','Direita',19,'criciuma','Brasil',17),true,true)
 const reused=new Set()
 for(let i=0;i<1300&&!s.career.completed;i++){
  const d=professionalDecision(s)
  assert.ok(d)
  if(d.automaticMatch){s=advanceAbsentProfessionalMatch(s);continue}
  const saved=d.routinePreference?.savedChoice
  if(saved){
   reused.add(s.career.year+1)
   const next=applyProfessionalChoice(s,saved,true)
   assert.equal(next.routineReuseSeason,s.career.year+1)
   assert.equal(next.decisionCount,s.decisionCount+1)
   s=next
   continue
  }
  const eligible=d.routinePreference?.eligible[0]
  s=eligible?applyAndRememberProfessionalRoutine(s,eligible):
   applyProfessionalChoice(s,d.choices.find(o=>!o.id.endsWith(':aposentar')).id,true)
 }
 assert.ok(s.career.completed)
 assert.equal(s.career.seasonHistory.length,23)
 assert.ok(reused.size>=3,[...reused])
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
})
