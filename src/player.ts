// Perfil local do jogador (sem backend/conta falsa).
// Persistência versionada em localStorage, com migração dos dados antigos
// (jnc:favorites / jnc:recent / jnc:plays) sem perder nada. As chaves
// antigas continuam sincronizadas para compatibilidade (ex.: admin).
export interface GameStat { plays: number; seconds: number; lastPlayedAt: string | null }
export interface PlayerProfile {
  version: 2
  name: string
  createdAt: string
  updatedAt: string
  favorites: string[]
  recent: string[] // slugs, mais recente primeiro (continue jogando / histórico)
  stats: Record<string, GameStat> // por slug: partidas, tempo, última vez
  categoryPlays: Record<string, number> // partidas iniciadas por categoria
  searches: { term: string; at: string }[] // últimas pesquisas (máx. 20)
}
const KEY = 'jnc:player'
const now = () => new Date().toISOString()
export const newProfile = (): PlayerProfile => ({
  version: 2, name: '', createdAt: now(), updatedAt: now(),
  favorites: [], recent: [], stats: {}, categoryPlays: {}, searches: [],
})
function read<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d }
}
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && x))] : []
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

// Valida/normaliza um objeto qualquer (migração, importação de backup).
export function normalizeProfile(raw: any): PlayerProfile | null {
  if (!raw || typeof raw !== 'object') return null
  const p = newProfile()
  p.name = typeof raw.name === 'string' ? raw.name.slice(0, 40) : ''
  p.createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : p.createdAt
  p.favorites = strArr(raw.favorites)
  p.recent = strArr(raw.recent).slice(0, 50)
  if (raw.stats && typeof raw.stats === 'object') {
    for (const [slug, s] of Object.entries<any>(raw.stats)) {
      if (!/^[a-z0-9-]{1,130}$/.test(slug) || !s || typeof s !== 'object') continue
      p.stats[slug] = {
        plays: num(s.plays), seconds: num(s.seconds),
        lastPlayedAt: typeof s.lastPlayedAt === 'string' ? s.lastPlayedAt : null,
      }
    }
  }
  if (raw.categoryPlays && typeof raw.categoryPlays === 'object') {
    for (const [c, n] of Object.entries(raw.categoryPlays)) if (/^[a-z0-9-]{1,130}$/.test(c) && num(n)) p.categoryPlays[c] = num(n)
  }
  if (Array.isArray(raw.searches)) {
    p.searches = raw.searches
      .filter((s: any) => s && typeof s.term === 'string' && s.term.trim())
      .map((s: any) => ({ term: s.term.slice(0, 80), at: typeof s.at === 'string' ? s.at : now() }))
      .slice(0, 20)
  }
  return p
}

export function loadProfile(): PlayerProfile {
  const saved = normalizeProfile(read<any>(KEY, null))
  if (saved) return saved
  // Migração v1 → v2 a partir das chaves antigas.
  const p = newProfile()
  p.favorites = strArr(read('jnc:favorites', []))
  p.recent = strArr(read('jnc:recent', [])).slice(0, 50)
  const plays = read<Record<string, number>>('jnc:plays', {})
  if (plays && typeof plays === 'object') {
    for (const [slug, n] of Object.entries(plays)) {
      if (num(n)) p.stats[slug] = { plays: num(n), seconds: 0, lastPlayedAt: null }
    }
  }
  saveProfile(p)
  return p
}

export function saveProfile(p: PlayerProfile) {
  p.updatedAt = now()
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
    // Compatibilidade com código/dados antigos.
    localStorage.setItem('jnc:favorites', JSON.stringify(p.favorites))
    localStorage.setItem('jnc:recent', JSON.stringify(p.recent.slice(0, 12)))
    localStorage.setItem('jnc:plays', JSON.stringify(
      Object.fromEntries(Object.entries(p.stats).map(([s, v]) => [s, v.plays]))))
  } catch { /* armazenamento cheio/indisponível: o jogo continua */ }
}

export const totalPlays = (p: PlayerProfile) =>
  Object.values(p.stats).reduce((a, s) => a + s.plays, 0)
export const totalSeconds = (p: PlayerProfile) =>
  Object.values(p.stats).reduce((a, s) => a + s.seconds, 0)
export function formatDuration(seconds: number): string {
  if (seconds < 60) return seconds + 's'
  const m = Math.floor(seconds / 60)
  if (m < 60) return m + ' min'
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'min'
}
export function formatWhen(iso: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (days <= 0) return 'hoje'
  if (days === 1) return 'ontem'
  if (days < 30) return `há ${days} dias`
  return d.toLocaleDateString('pt-BR')
}
