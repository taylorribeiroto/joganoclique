import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer,validCareer,resolveRoleDecision } from '../src/vida-de-craque/engine.ts'
import { createProfessionalCareer,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { DEFAULT_PRESS_LANGUAGE } from '../src/vida-de-craque/press-language.ts'

test('a preferência do jornal é opcional para carreiras antigas e aceita apenas os dois idiomas da interface',()=>{
 const c=createCareer('Nuno','Goleiro','rapido',838)
 assert.ok(validCareer(c))
 assert.equal(DEFAULT_PRESS_LANGUAGE,'original')
 for(const pressLanguage of ['pt-BR','original']){
  const updated=resolveRoleDecision({...c,pressLanguage},'disputar')
  assert.equal(JSON.parse(JSON.stringify(updated)).pressLanguage,pressLanguage)
  assert.ok(validCareer(updated))
 }
 assert.equal(validCareer({...c,pressLanguage:'en-US'}),false)
})

test('o Profissional preserva o idioma escolhido sem importar o progresso da carreira local',()=>{
 const local=createCareer('Nuno','Goleiro','lenda',838)
 for(const pressLanguage of [undefined,'pt-BR','original']){
  const state=createProfessionalCareer({...local,pressLanguage,money:999999,goals:43},true)
  const saved=JSON.parse(JSON.stringify(state))
  assert.ok(validProfessionalSave(saved))
  assert.equal(saved.career.pressLanguage,pressLanguage)
  assert.equal(saved.career.goals,0)
  assert.notEqual(saved.career.money,999999)
 }
})
