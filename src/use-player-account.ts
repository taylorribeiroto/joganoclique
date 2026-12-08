import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { mergeProfile } from './account-profile'
import { loadProfile, saveProfile, type PlayerProfile } from './player'

export const accountsEnabled = !!import.meta.env.VITE_FIREBASE_CONFIG
  || (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATOR === 'true')
type Service = typeof import('./account-service')
type Mutation = { before: PlayerProfile; after: PlayerProfile }
type Sync = 'off' | 'loading' | 'ready' | 'saving' | 'error'
export function usePlayerAccount() {
  const [guest, setGuest] = useState(loadProfile)
  const guestRef = useRef(guest)
  const [service, setService] = useState<Service | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [cloud, setCloud] = useState<PlayerProfile | null>(null)
  const [sync, setSync] = useState<Sync>(accountsEnabled ? 'loading' : 'off')
  const snap = useRef<{
    user: User | null; id: string; ready: PlayerProfile | null;
    pending: Mutation[]; working: boolean; generation: number;
  }>({ user: null, id: '', ready: null, pending: [], working: false, generation: 0 })

  const flush = useCallback(async () => {
    const x = snap.current
    if (!service || !x.user?.emailVerified || !x.ready || x.working || !x.pending.length) return
    x.working = true
    setSync('saving')
    try {
      while (x.pending.length && x === snap.current) {
        const m = x.pending[0]
        const saved = await service.changeProfile(x.user, m.before, m.after)
        if (x !== snap.current) return
        x.pending.shift()
        const current = x.pending.reduce<PlayerProfile>((p, a) => mergeProfile(p, a.before, a.after), saved)
        x.ready = current
        setCloud(current)
      }
      if (x === snap.current) setSync('ready')
    } catch {
      if (x === snap.current) setSync('error')
    } finally { x.working = false }
  }, [service])

  const pull = useCallback(async () => {
    const x = snap.current
    if (!service || !x.user?.emailVerified || x.working || x.pending.length) return
    const gen = x.generation
    try {
      const profile = await service.readProfile(x.user)
      if (x !== snap.current || gen !== x.generation) return
      x.ready = profile
      setCloud(profile)
      setSync('ready')
    } catch {
      if (x === snap.current && gen === x.generation) setSync('error')
    }
  }, [service])

  useEffect(() => {
    if (!accountsEnabled) return
    let active = true
    import('./account-service').then(api => { if (active) setService(api) })
      .catch(() => { if (active) setSync('error') })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!service) return
    return service.listenToAccount(u => {
      const id = u ? u.uid + ':' + String(u.emailVerified) : ''
      if (id !== snap.current.id) {
        snap.current = { user: u, id, ready: null, pending: [], working: false, generation: 0 }
        setCloud(null)
        setSync(u?.emailVerified ? 'loading' : 'off')
        if (u?.emailVerified) void pull()
      } else {
        snap.current.user = u
        if (!u?.emailVerified) setSync('off')
      }
      setUser(u)
    })
  }, [service, pull])
  useEffect(() => {
    const syncNow = () => { if (snap.current.pending.length) void flush(); else void pull() }
    window.addEventListener('focus', syncNow)
    window.addEventListener('online', syncNow)
    return () => { window.removeEventListener('focus', syncNow); window.removeEventListener('online', syncNow) }
  }, [flush, pull])
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (snap.current.pending.length || snap.current.working) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const update = useCallback((fn: (p: PlayerProfile) => PlayerProfile) => {
    const x = snap.current
    if (x.user?.emailVerified && x.ready) {
      const before = x.ready
      const after = fn(before)
      // Pesquisas não são enviadas à conta.
      if (before.name === after.name && before.favorites === after.favorites
          && before.stats === after.stats && before.recent === after.recent
          && before.categoryPlays === after.categoryPlays) return
      x.ready = after
      x.generation++
      x.pending.push({ before, after })
      setCloud(after)
      void flush()
    } else {
      const next = fn(guestRef.current)
      guestRef.current = next
      saveProfile(next)
      setGuest(next)
    }
  }, [flush])
  const bringGuest = async () => {
    const x = snap.current
    if (!service || !x.user?.emailVerified || !x.ready || x.working) return
    x.working = true
    x.generation++
    setSync('saving')
    try {
      const moved = await service.importGuest(x.user, guestRef.current)
      if (x !== snap.current) return
      const current = x.pending.reduce<PlayerProfile>((p, a) => mergeProfile(p, a.before, a.after), moved)
      x.ready = current
      setCloud(current)
      setSync('ready')
    } catch (e) {
      if (x === snap.current) setSync('ready')
      throw e
    } finally {
      x.working = false
      if (x === snap.current && x.pending.length) void flush()
    }
  }
  const retry = () => { if (snap.current.pending.length) return flush(); return pull() }
  const signOut = async () => {
    if (snap.current.working || snap.current.pending.length) throw new Error('account/sync-pending')
    await service?.logOut()
  }
  const deleteAccount = async (password: string) => {
    const x = snap.current
    if (!service || !x.user || x.working || x.pending.length) throw new Error('account/sync-pending')
    x.working = true
    try { await service.removeAccount(x.user, password) }
    finally { x.working = false }
  }
  return {
    enabled: accountsEnabled, user, service, profile: cloud || guest, sync,
    usingCloud: !!cloud, update, retry, signOut, deleteAccount, bringGuest,
    canImport: !!cloud && !cloud.name && !cloud.favorites.length && !cloud.recent.length
      && (guest.favorites.length > 0 || guest.recent.length > 0),
  }
}
