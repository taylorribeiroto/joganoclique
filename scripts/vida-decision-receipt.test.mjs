import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {finishDecisionResult,isSecondaryEdition,professionalResultKey} from '../src/vida-de-craque/decision-result.ts'
import {alreadyReadHeadline,rememberHeadline} from '../src/vida-de-craque/headline-receipt.ts'

const edition=(id,season=1)=>({id,eventId:'beleza-'+id,age:16,club:'Santos',choice:'Escolher',headline:'Resultado confirmado',summary:'Resultado registrado.',tone:'mista',impacts:[],future:'',injury:true,press:{season}})
test('a duplicate queued result does not reopen and true secondary news stays separate',()=>{
 const c=createCareer('Atleta','Centroavante','rapido',10)
 const one=edition('once'),two=edition('later')
 const pending={...c,pendingNews:one,newsQueue:[one,two,two],newsArchive:[one,two],
  decisionPresentation:{at:1,lastAt:1,resultId:one.id,impacts:[]}}
 assert.equal(isSecondaryEdition(pending),false)
 const next=finishDecisionResult(pending)
 assert.equal(next.pendingNews.id,'later')
 assert.equal(isSecondaryEdition(next),true)
 assert.equal(finishDecisionResult(next).pendingNews,undefined)
 assert.deepEqual(next.newsArchive,[one,two])
 assert.equal(isSecondaryEdition(finishDecisionResult({...pending,decisionPresentation:undefined})),true)
})
test('professional result survives a remount without hiding a new decision or career',()=>{
 const c=createCareer('Atleta','Centroavante','lenda',10), other={...c,seed:12}
 const stored=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)}})
 try{
  const receipt=professionalResultKey(c,4)
  rememberHeadline('professional',c,receipt)
  assert.equal(alreadyReadHeadline('professional',{...c},receipt),true)
  assert.equal(alreadyReadHeadline('offline',c,receipt),false)
  assert.equal(alreadyReadHeadline('professional',other,professionalResultKey(other,4)),false)
  assert.equal(alreadyReadHeadline('professional',c,professionalResultKey(c,5)),false)
  assert.equal(alreadyReadHeadline('professional',c,professionalResultKey(c,4,'Rodada automática com lesão')),false)
 }finally{delete globalThis.localStorage}
})
