import './vida-goalkeeper-status.test.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { decodeProfessionalRecord,decodeStoredProfessionalRecord,encodeProfessionalState,encodeStoredProfessionalState,professionalCloudEnabled,professionalErrorCode } from '../src/vida-de-craque/professional-save.ts'

const validate=value=>!!value&&typeof value==='object'&&Number.isSafeInteger(value.decision)&&value.decision>=0
const original={decision:0,notes:'Só nuvem, em português.'}
const noon=Date.parse('2026-12-10T12:00:00Z')
const timestamp=ms=>({toMillis(){return ms}})
const doc={version:1,revision:1,updatedAt:timestamp(noon),payload:JSON.stringify(original)}
test('feature flag off até regras publicadas; emulador só em dev',()=>{
 assert.equal(professionalCloudEnabled({VITE_FIREBASE_CONFIG:'{}'}),false)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_FIREBASE_EMULATOR:'true'}),false)
 assert.equal(professionalCloudEnabled({DEV:true,VITE_FIREBASE_EMULATOR:'true'}),true)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_PROFESSIONAL_CLOUD_ENABLED:'true'}),false)
 assert.equal(professionalCloudEnabled({DEV:false,VITE_PROFESSIONAL_CLOUD_ENABLED:'true',VITE_FIREBASE_CONFIG:'{}'}),true)
})
test('save profissional só aceita payload válido com timestamps concretos',()=>{
 assert.deepEqual(decodeProfessionalRecord(doc,validate),{state:original,revision:1,savedAtMs:noon})
 const long={...doc,revision:1071,payload:'{"decision":1070}'}
 assert.deepEqual(decodeProfessionalRecord(long,validate),{state:{decision:1070},revision:1071,savedAtMs:noon})
 for(const bad of [{...long,revision:0},{...long,updatedAt:undefined},{...long,payload:'{no}'},{...doc,payload:'[]'}])
  assert.throws(()=>decodeProfessionalRecord(bad,validate),{code:'pro/invalid-state'})
})
test('serialização usa limite real de bytes e despacha erros sem dados pessoais',()=>{
 assert.equal(encodeProfessionalState(original,validate),JSON.stringify(original))
 assert.throws(()=>encodeProfessionalState({decision:0,notes:'é'.repeat(210_000)},validate),{code:'pro/too-large'})
 assert.throws(()=>encodeProfessionalState({decision:-1},validate),{code:'pro/invalid-state'})
 assert.throws(()=>encodeProfessionalState({decision:0,a:1n},validate),{code:'pro/invalid-state'})
 assert.equal(professionalErrorCode(new Error('erro interno')),'pro/unavailable')
})

test('save comercial longo restaura todos os fatos sem aumentar o limite do Firestore',async()=>{
 const long={decision:1071,notes:'Temporada · Patrocínio · Decisão 🎯 '.repeat(18_000)}
 const stored=await encodeStoredProfessionalState(long,validate)
 assert.match(stored,/^gzip:v1:/)
 assert.ok(stored.length<420_000)
 assert.deepEqual((await decodeStoredProfessionalRecord({...doc,payload:stored},validate)).state,long)
 assert.deepEqual((await decodeStoredProfessionalRecord(doc,validate)).state,original)
 await assert.rejects(decodeStoredProfessionalRecord({...doc,payload:stored.slice(0,-16)},validate),{code:'pro/invalid-state'})
 await assert.rejects(encodeStoredProfessionalState({decision:1,notes:'a'.repeat(1_401_000)},validate),{code:'pro/too-large'})
})
