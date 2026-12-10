import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { getApp } from 'firebase/app'
import { applyActionCode, getAuth } from 'firebase/auth'
import { collection, deleteDoc, doc, getDoc, getDocs, getFirestore, updateDoc, serverTimestamp } from 'firebase/firestore/lite'

// Always Auth/Firestore on loopback, demo project only. Requires the Local Emulator Suite.
process.env.VITE_FIREBASE_EMULATOR='true'
process.env.VITE_FIREBASE_CONFIG=''
const project='demo-joga-no-clique'
const validate=v=>!!v&&typeof v==='object'&&Number.isSafeInteger(v.decision)&&v.decision>=0
const stamp=Date.now()
const firstEmail='profissional-a-'+stamp+'@example.test'
const secondEmail='profissional-b-'+stamp+'@example.test'
const password='LocalOnly_Prof_64_987'
const vite=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}})
try{
  const service=await vite.ssrLoadModule('/src/account-service.ts')
  globalThis.window={location:new URL('http://localhost:5173/vida-de-craque/?modo=profissional')}
  const auth=getAuth(getApp())
  const db=getFirestore(getApp())
  const career=uid=>doc(db,'professionalCareers',uid)
  async function verify(email){
    await service.register(email,password,'professional')
    const u=auth.currentUser
    assert.equal(u.emailVerified,false)
    await assert.rejects(service.readProfessionalCareer(u,validate),{code:'pro/not-verified'})
    await assert.rejects(getDoc(career(u.uid)),{code:'permission-denied'})
    const res=await fetch('http://127.0.0.1:9099/emulator/v1/projects/'+project+'/oobCodes')
    assert.equal(res.status,200)
    const out=await res.json()
    const code=out.oobCodes.find(x=>x.email===email&&x.requestType==='VERIFY_EMAIL')
    assert.ok(code)
    await applyActionCode(auth,code.oobCode)
    assert.equal(await service.refreshAccount(u),true)
    return auth.currentUser
  }
  await assert.rejects(getDoc(career('unverified')), {code:'permission-denied'})
  const first=await verify(firstEmail)
  assert.equal(await service.readProfessionalCareer(first,validate),null)
  const created=await service.commitProfessionalCareer(first,{decision:0},'setup',null,validate)
  assert.equal(created.revision,1)
  assert.equal(created.dayCount,0)
  assert.ok(created.savedAtMs>0)
  assert.equal(created.lastDailyAtMs,undefined)
  await assert.rejects(service.commitProfessionalCareer(first,{decision:0},'setup',null,validate),{code:'pro/conflict'})
  const race=await Promise.allSettled([
    service.commitProfessionalCareer(first,{decision:1,pick:'A'},'daily',1,validate),
    service.commitProfessionalCareer(first,{decision:1,pick:'B'},'daily',1,validate),
  ])
  assert.equal(race.filter(x=>x.status==='fulfilled').length,1)
  assert.equal(race.find(x=>x.status==='rejected').reason.code,'pro/conflict')
  const a=await service.readProfessionalCareer(first,validate)
  assert.equal(a.dayCount,1)
  assert.equal(a.revision,2)
  assert.ok(a.lastDailyAtMs>0)
  const b=await service.commitProfessionalCareer(first,{decision:2},'daily',2,validate)
  const c=await service.commitProfessionalCareer(first,{decision:3},'daily',3,validate)
  assert.equal(b.dayCount,2)
  assert.equal(c.dayCount,3)
  assert.equal(c.revision,4)
  await assert.rejects(service.commitProfessionalCareer(first,{decision:4},'daily',4,validate),{code:'pro/daily-denied'})
  await assert.rejects(updateDoc(career(first.uid),{revision:5,payload:'{"decision":100}',updatedAt:serverTimestamp(),lastDailyAt:serverTimestamp(),dailyCount:1}),{code:'permission-denied'})
  await assert.rejects(updateDoc(career(first.uid),{revision:5,payload:'{"decision":100}',updatedAt:serverTimestamp(),dailyCount:3}),{code:'permission-denied'})
  await assert.rejects(getDocs(collection(db,'professionalCareers')),{code:'permission-denied'})

  // Seed a prior day's timestamp with the emulator's local owner API, never with a real user/project.
  const yesterday=new Date(c.lastDailyAtMs-24*60*60*1000).toISOString()
  const endpoint='http://127.0.0.1:8080/v1/projects/'+project+'/databases/(default)/documents/professionalCareers/'+encodeURIComponent(first.uid)
  const seeded=await fetch(endpoint+'?updateMask.fieldPaths=lastDailyAt',{
    method:'PATCH',headers:{authorization:'Bearer owner','content-type':'application/json'},
    body:JSON.stringify({fields:{lastDailyAt:{timestampValue:yesterday}}}),
  })
  assert.equal(seeded.status,200,await seeded.text())
  const newDay=await service.commitProfessionalCareer(first,{decision:4},'daily',4,validate)
  assert.equal(newDay.dayCount,1)
  assert.equal(newDay.revision,5)

  await service.logOut()
  const second=await verify(secondEmail)
  await assert.rejects(getDoc(career(first.uid)),{code:'permission-denied'})
  await assert.rejects(updateDoc(career(first.uid),{updatedAt:serverTimestamp()}),{code:'permission-denied'})
  assert.equal(await service.readProfessionalCareer(second,validate),null)
  await service.removeAccount(second,password)
  await service.logIn(firstEmail,password)
  const restored=auth.currentUser
  assert.equal((await service.readProfessionalCareer(restored,validate)).revision,5)
  await assert.rejects(service.removeProfessionalCareer(restored,'wrongpassword'))
  assert.equal((await service.readProfessionalCareer(restored,validate)).revision,5)
  await service.removeProfessionalCareer(restored,password)
  assert.equal(await service.readProfessionalCareer(restored,validate),null)
  assert.equal(restored.emailVerified,true)
  await assert.rejects(deleteDoc(career(restored.uid)),{code:'permission-denied'})
  const fresh=await service.commitProfessionalCareer(restored,{decision:0},'setup',null,validate)
  assert.equal(fresh.revision,7)
  assert.equal(fresh.dayCount,1)
  await service.removeAccount(restored,password)
  console.log('OK: Auth verificado, save isolado por UID, CAS, três decisões UTC, virada, reentrada e exclusão local no emulador.')
} finally {
  await vite.close()
  delete globalThis.window
}
