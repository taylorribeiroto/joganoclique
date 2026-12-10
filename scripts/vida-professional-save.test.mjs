import assert from 'node:assert/strict'
import test from 'node:test'
import { PROFESSIONAL_DAILY_LIMIT,candidateDayCounts,decodeProfessionalRecord,encodeProfessionalState,professionalCloudEnabled,professionalDayKey,professionalErrorCode } from '../src/vida-de-craque/professional-save.ts'

const validate=value=>!!value&&typeof value==='object'&&Number.isSafeInteger(value.decision)&&value.decision>=0
const original={decision:0,notes:'Só nuvem, em português.'}
const noon=Date.parse('2026-12-10T12:00:00Z')
const later=Date.parse('2026-12-10T23:59:59Z')
const tomorrow=Date.parse('2026-12-11T00:00:00Z')
const timestamp=ms=>({toMillis(){return ms}})
const doc={version:1,revision:1,dailyCount:0,updatedAt:timestamp(noon),lastDailyAt:null,payload:JSON.stringify(original)}
test('feature flag off até regras publicadas; emulador só em dev',()=>{
 assert.equal(professionalCloudEnabled({VITE_FIREBASE_CONFIG:'{}'}),false)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_FIREBASE_EMULATOR:'true'}),false)
 assert.equal(professionalCloudEnabled({DEV:true,VITE_FIREBASE_EMULATOR:'true'}),true)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_PROFESSIONAL_CLOUD_ENABLED:'true'}),false)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_PROFESSIONAL_CLOUD_ENABLED:'true',VITE_FIREBASE_CONFIG:'{}'}),true)
})
test('save profissional só aceita payload válido com timestamps concretos',()=>{
 assert.deepEqual(decodeProfessionalRecord(doc,validate),{state:original,revision:1,savedAtMs:noon,dayCount:0,lastDailyAtMs:undefined})
 const daily={...doc,revision:4,dailyCount:3,updatedAt:timestamp(later),lastDailyAt:timestamp(noon),payload:'{"decision":3}'}
 assert.deepEqual(decodeProfessionalRecord(daily,validate),{state:{decision:3},revision:4,savedAtMs:later,dayCount:3,lastDailyAtMs:noon})
 for(const bad of [{...daily,dailyCount:4},{...daily,revision:2},{...daily,lastDailyAt:timestamp(tomorrow)},{...daily,updatedAt:undefined},{...daily,payload:'{no}'},{...doc,payload:'[]'}])
  assert.throws(()=>decodeProfessionalRecord(bad,validate),{code:'pro/invalid-state'})
})
test('ordem de tentativas nunca é a autorização: regra do banco distingue mesmo dia de virada UTC',()=>{
 assert.equal(PROFESSIONAL_DAILY_LIMIT,3)
 assert.equal(professionalDayKey(later),'2026-12-10')
 assert.equal(professionalDayKey(tomorrow),'2026-12-11')
 assert.deepEqual(candidateDayCounts({dayCount:0},noon),[1])
 assert.deepEqual(candidateDayCounts({dayCount:1,lastDailyAtMs:noon},later),[2,1])
 assert.deepEqual(candidateDayCounts({dayCount:2,lastDailyAtMs:noon},tomorrow),[1,3])
 assert.deepEqual(candidateDayCounts({dayCount:3,lastDailyAtMs:noon},later),[1])
})
test('serialização usa limite real de bytes e despacha erros sem dados pessoais',()=>{
 assert.equal(encodeProfessionalState(original,validate),JSON.stringify(original))
 assert.throws(()=>encodeProfessionalState({decision:0,notes:'é'.repeat(210_000)},validate),{code:'pro/too-large'})
 assert.throws(()=>encodeProfessionalState({decision:-1},validate),{code:'pro/invalid-state'})
 assert.throws(()=>encodeProfessionalState({decision:0,a:1n},validate),{code:'pro/invalid-state'})
 assert.equal(professionalErrorCode(new Error('erro interno')),'pro/unavailable')
})
