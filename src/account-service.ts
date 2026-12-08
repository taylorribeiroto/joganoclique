import { initializeApp, type FirebaseOptions } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, getAuth,
  getIdToken, onIdTokenChanged, reauthenticateWithCredential, reload, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User,
} from 'firebase/auth'
import { connectFirestoreEmulator, deleteDoc, doc, getDoc, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore/lite'
import { cleanProfile, mergeProfile } from './account-profile'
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
const returnTo = () => ({ url: new URL('perfil/', new URL(import.meta.env.BASE_URL, window.location.origin)).href })
const ref = (u: User) => doc(db, 'playerProfiles', u.uid)

export const listenToAccount = (receive: (u: User | null) => void) => onIdTokenChanged(auth, receive)
export const register = async (email: string, password: string) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await sendEmailVerification(user, returnTo())
}
export const logIn = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email, returnTo())
export const emailAgain = async (u: User) => { await sendEmailVerification(u, returnTo()) }
export const refreshAccount = async (u: User) => { await reload(u); await getIdToken(u, true); return u.emailVerified }
export const logOut = () => signOut(auth)
export const readProfile = async (u: User) => normalizeProfile((await getDoc(ref(u))).data()?.profile) || newProfile()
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
  if (u.emailVerified) await deleteDoc(ref(u))
  await deleteUser(u)
}
