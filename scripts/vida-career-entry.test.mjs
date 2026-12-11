import test from 'node:test'
import assert from 'node:assert/strict'
import {CAREER_SAVE_KEY,CAREER_LEGACY_KEY,needsFullCareerOnArrival} from '../src/vida-de-craque/career-entry-state.ts'
import {SAVE_KEY} from '../src/vida-de-craque/engine.ts'
import {LOCAL_LEGACY_KEY} from '../src/vida-de-craque/local-career-save.ts'
import {readCareerChallenge} from '../src/vida-de-craque/challenge.ts'
const storage=values=>({getItem:key=>values[key]??null})
test('capa leve só considera a existência dos dois saves; validação continua no motor',()=>{
 assert.equal(CAREER_SAVE_KEY,SAVE_KEY)
 assert.equal(CAREER_LEGACY_KEY,LOCAL_LEGACY_KEY)
 assert.equal(needsFullCareerOnArrival('',storage({})),false)
 assert.equal(needsFullCareerOnArrival('',storage({[SAVE_KEY]:'{'})),true)
 assert.equal(needsFullCareerOnArrival('',storage({[LOCAL_LEGACY_KEY]:'{}'})),true)
 assert.equal(needsFullCareerOnArrival('',{getItem(){throw Error('storage bloqueado')}}),true)
})
test('histórico, Profissional e convites antigos mantêm a entrada original',()=>{
 for(const url of ['?modo=profissional','?aba=historico','?modo=express&desafio=85']) {
  assert.equal(needsFullCareerOnArrival(url,storage({})),true)
 }
 assert.equal(needsFullCareerOnArrival('?desafio=85',storage({})),false)
 assert.equal(readCareerChallenge('?desafio=85'),85)
 assert.equal(needsFullCareerOnArrival('?desafio=85',storage({[SAVE_KEY]:'{}'})),true)
})
