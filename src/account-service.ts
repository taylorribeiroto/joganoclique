import { initializeApp, type FirebaseOptions } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, getAuth,
  getIdToken, getIdTokenResult, onIdTokenChanged, reauthenticateWithCredential, reload, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User,
} from 'firebase/auth'
import { connectFirestoreEmulator, doc, getDoc, getFirestore, runTransaction, serverTimestamp, writeBatch } from 'firebase/firestore/lite'
import { cleanProfile, mergeProfile } from './account-profile'
import { decodeStoredProfessionalRecord, encodeStoredProfessionalState, ProfessionalSaveError, professionalCloudEnabled, type ProfessionalCommit } from './vida-de-craque/professional-save'
import { decodeCareerHistory, historyWithEntry, type ArchivedCareer } from './vida-de-craque/career-account-history'
import { newProfile, normalizeProfile, type PlayerProfile } from './player'

const localTest = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATOR === 'true'
const config = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG || (localTest
  ? '{"apiKey":"demo-key","authDomain":"demo-joga-no-clique.firebaseapp.com","projectId":"demo-joga-no-clique","appId":"1:123:web:demo"}' : '{}')) as FirebaseOptions
if (!config.projectId || !config.apiKey || !config.authDomain || !config.appId) throw new Error('account/unconfigured')
const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)
auth.languageCode = 'pt-BR'
if (localTest) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
export type AccountReturn = 'profile'|'professional'|'history'
const returnTo = (target:AccountReturn='profile') => ({
  url: new URL(target==='professional'?'vida-de-craque/?modo=profissional':target==='history'?'vida-de-craque/?aba=historico':'perfil/',
    new URL(import.meta.env.BASE_URL, window.location.origin)).href,
})
const ref = (u: User) => doc(db, 'playerProfiles', u.uid)
const proRef = (u: User) => doc(db, 'professionalCareers', u.uid)
const historyRef = (u: User) => doc(db, 'careerHistories', u.uid)
const erasedProfile = (revision:number) => ({payload:null,revision:revision+1,updatedAt:serverTimestamp()})
const permissionDenied = (e: unknown) => !!e && typeof e === 'object' && 'code' in e && e.code === 'permission-denied'
function professionalUser(u:User){
  if(!professionalCloudEnabled(import.meta.env))throw new ProfessionalSaveError('pro/unavailable')
  if(!u.emailVerified||auth.currentUser?.uid!==u.uid||!auth.currentUser.emailVerified)
    throw new ProfessionalSaveError('pro/not-verified')
}

async function ensureVerifiedToken(u:User){
  const token=await getIdTokenResult(u)
  if(token.claims.email_verified!==true&&(await getIdTokenResult(u,true)).claims.email_verified!==true)
    throw new ProfessionalSaveError('pro/not-verified')
}

export const listenToAccount = (receive: (u: User | null) => void) => onIdTokenChanged(auth, receive)
export const register = async (email: string, password: string, target?:AccountReturn) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await sendEmailVerification(user, returnTo(target))
}
export const logIn = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const resetPassword = (email: string, target?:AccountReturn) => sendPasswordResetEmail(auth, email, returnTo(target))
export const emailAgain = async (u: User, target?:AccountReturn) => { await sendEmailVerification(u, returnTo(target)) }
export const refreshAccount = async (u: User) => { await reload(u); await getIdToken(u, true); return u.emailVerified }
export const logOut = () => signOut(auth)
export const readProfile = async (u: User) => {
  await ensureVerifiedToken(u)
  return normalizeProfile((await getDoc(ref(u))).data()?.profile) || newProfile()
}
export const changeProfile = (u: User, before: PlayerProfile, after: PlayerProfile) =>
  runTransaction(db, async tx => {
    const row = ref(u)
    const saved = normalizeProfile((await tx.get(row)).data()?.profile) || newProfile()
    const next = cleanProfile(mergeProfile(saved, before, after))
    tx.set(row, { profile: next, updatedAt: serverTimestamp() })
    return { ...next, version: 2 as const, updatedAt: new Date().toISOString(), searches: [] }
  })
export const importGuest = (u: User, guest: PlayerProfile) =>
  runTransaction(db, async tx => {
    const row = ref(u)
    if ((await tx.get(row)).exists()) throw new Error('account/profile-exists')
    const next = cleanProfile(guest)
    tx.set(row, { profile: next, updatedAt: serverTimestamp() })
    return { ...next, version: 2 as const, updatedAt: new Date().toISOString(), searches: [] }
  })
export const removeAccount = async (u: User, password: string) => {
  if (!u.email) throw new Error('account/no-email')
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password))
  if (u.emailVerified) {
    // The normal profile still deletes before the Pro rules are deployed. Once present,
    // erase the gameplay payload before removing Auth, even if Pro is hidden from the game.
    const pro = await getDoc(proRef(u)).catch(error => {
      if(!permissionDenied(error) || professionalCloudEnabled(import.meta.env))throw error
      return null
    })
    await getIdToken(u,true)
    const batch=writeBatch(db)
    if(pro?.exists()&&pro.data()?.payload!==null)
      batch.update(proRef(u),erasedProfile(pro.data()!.revision))
    batch.delete(historyRef(u))
    batch.delete(ref(u))
    await batch.commit()
  }
  await deleteUser(u)
}


export const readProfessionalCareer = async <T>(u:User,validate:(value:unknown)=>value is T) => {
  professionalUser(u)
  // reload() may expose emailVerified before Firebase refreshes the ID token;
  // the rule checks the signed claim, not the client-side account property.
  await ensureVerifiedToken(u)
  professionalUser(u)
  const row=await getDoc(proRef(u))
  professionalUser(u)
  return row.exists()&&row.data()?.payload!==null?decodeStoredProfessionalRecord(row.data(),validate):null
}

export const commitProfessionalCareer = async <T>(u:User,state:T,kind:ProfessionalCommit,expectedRevision:number|null,validate:(value:unknown)=>value is T) => {
  professionalUser(u)
  if(kind!=='setup'&&kind!=='progress')throw new ProfessionalSaveError('pro/invalid-state')
  const payload=await encodeStoredProfessionalState(state,validate)
  const row=proRef(u)
  const commit=()=>runTransaction(db,async tx=>{
    professionalUser(u)
    const snapshot=await tx.get(row)
    const raw=snapshot.data()
    const saved=snapshot.exists()&&raw?.payload!==null?await decodeStoredProfessionalRecord(raw,validate):null
    if(kind==='setup'){
      if(expectedRevision!==null||saved)throw new ProfessionalSaveError('pro/conflict')
      const nextRevision=raw?raw.revision+1:1
      tx.set(row,{version:1,revision:nextRevision,payload,updatedAt:serverTimestamp()})
      return nextRevision
    }
    if(!saved||saved.revision!==expectedRevision)throw new ProfessionalSaveError('pro/conflict')
    const nextRevision=saved.revision+1
    tx.set(row,{version:1,payload,revision:nextRevision,updatedAt:serverTimestamp()})
    return nextRevision
  })
  let revision:number
  try{revision=await commit()}catch(error){
    if(!permissionDenied(error))throw error
    // A concurrent write may be rejected by the rules before Firestore can
    // rerun the transaction. Distinguish that conflict from an access error.
    const current=await readProfessionalCareer(u,validate)
    if((current?.revision??null)!==expectedRevision)throw new ProfessionalSaveError('pro/conflict',error)
    throw error
  }
  // Return only what the server actually committed; never invent server timestamps.
  const saved=await readProfessionalCareer(u,validate)
  if(!saved||saved.revision<revision)throw new ProfessionalSaveError('pro/unavailable')
  return saved
}


export const removeProfessionalCareer = async (u:User,password:string) => {
  professionalUser(u)
  if(!u.email)throw new ProfessionalSaveError('pro/not-verified')
  await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,password))
  await getIdToken(u,true)
  professionalUser(u)
  const row=proRef(u)
  await runTransaction(db,async tx=>{
    professionalUser(u)
    const current=await tx.get(row)
    const data=current.data()
    if(data&&data.payload!==null)tx.update(row,erasedProfile(data.revision))
  })
}


// These records are summaries, not resumable saves. They never modify the
// separate active Profissional save or the local Rápido/Intermediário/Lenda slot.
function historyUser(u:User){
 if(!u.emailVerified||auth.currentUser?.uid!==u.uid||!auth.currentUser.emailVerified)throw new Error('history/session')
}
const decodeHistoryDocument = (v:unknown):ArchivedCareer[]=>{
 if(v===undefined)return []
 const row=v as {version?:unknown;payload?:unknown}
 if(row.version!==1)throw new Error('history/invalid')
 return decodeCareerHistory(row.payload)
}
export const readCareerHistory = async (u:User)=>{
 historyUser(u)
 await ensureVerifiedToken(u)
 historyUser(u)
 const snapshot=await getDoc(historyRef(u))
 historyUser(u)
 return decodeHistoryDocument(snapshot.data())
}
export const updateCareerHistory = async (u:User,operation:{entry:ArchivedCareer}|{remove:string})=>{
 historyUser(u)
 await ensureVerifiedToken(u)
 historyUser(u)
 const row=historyRef(u)
 const next=await runTransaction(db,async tx=>{
  historyUser(u)
  const snapshot=await tx.get(row)
  historyUser(u)
  const current=decodeHistoryDocument(snapshot.data())
  const updated='entry' in operation?historyWithEntry(current,operation.entry):current.filter(x=>x.id!==operation.remove)
  if(updated===current||('remove' in operation&&updated.length===current.length))return current
  if(updated.length===0)tx.delete(row)
  else{
   const payload=JSON.stringify(updated)
   decodeCareerHistory(payload)
   tx.set(row,{version:1,payload,updatedAt:serverTimestamp()})
  }
  return updated
 })
 historyUser(u)
 return next
}
