import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { getApp } from 'firebase/app'
import { applyActionCode, getAuth } from 'firebase/auth'
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore/lite'

const project = 'demo-joga-no-clique'
process.env.VITE_FIREBASE_EMULATOR = 'true'
process.env.VITE_FIREBASE_CONFIG = ''
const ssr = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
try {
  const service = await ssr.ssrLoadModule('/src/account-service.ts')
  const { newProfile } = await ssr.ssrLoadModule('/src/player.ts')
  globalThis.window = { location: new URL('http://localhost:5173/perfil/') }
  const auth = getAuth(getApp())
  const db = getFirestore(getApp())
  const password = 'OnlyForLocalTest_987'
  const stamp = Date.now()
  const firstEmail = 'teste-a-' + stamp + '@example.test'
  const secondEmail = 'teste-b-' + stamp + '@example.test'
  async function registerAndVerify(email) {
    await service.register(email, password)
    const unverified = auth.currentUser
    assert.equal(unverified.emailVerified, false)
    await assert.rejects(service.readProfile(unverified), { code: 'permission-denied' })
    const codesResponse = await fetch('http://127.0.0.1:9099/emulator/v1/projects/' + project + '/oobCodes')
    assert.equal(codesResponse.status, 200)
    const { oobCodes } = await codesResponse.json()
    const code = oobCodes.find(x => x.email === email && x.requestType === 'VERIFY_EMAIL')
    assert.ok(code)
    await applyActionCode(auth, code.oobCode)
    assert.equal(await service.refreshAccount(unverified), true)
    return auth.currentUser
  }
  await assert.rejects(getDoc(doc(db, 'playerProfiles', 'example')), { code: 'permission-denied' })
  const first = await registerAndVerify(firstEmail)
  const before = await service.readProfile(first)
  const after = { ...before, name: 'Jogador teste', favorites: ['paper-minecraft'], recent: ['paper-minecraft'],
    stats: { 'paper-minecraft': { plays: 1, seconds: 30, lastPlayedAt: new Date().toISOString() } } }
  await service.changeProfile(first, before, after)
  await service.logOut()
  const other = await registerAndVerify(secondEmail)
  assert.deepEqual((await service.readProfile(other)).favorites, [])
  await assert.rejects(getDoc(doc(db, 'playerProfiles', first.uid)), { code: 'permission-denied' })
  await assert.rejects(setDoc(doc(db, 'playerProfiles', first.uid), {}), { code: 'permission-denied' })
  await service.removeAccount(other, password)
  await service.logIn(firstEmail, password)
  const current = auth.currentUser
  const restored = await service.readProfile(current)
  assert.deepEqual(restored.favorites, after.favorites)
  assert.deepEqual(restored.recent, after.recent)
  assert.deepEqual(restored.stats, after.stats)
  await assert.rejects(service.importGuest(current, newProfile()), /profile-exists/)
  await service.resetPassword(firstEmail)
  await service.removeAccount(current, password)
  await assert.rejects(service.logIn(firstEmail, password))
  console.log('OK: cadastro, confirmação, persistência, recuperação, exclusão e isolamento entre contas (emuladores).')
} finally {
  await ssr.close()
  delete globalThis.window
}
