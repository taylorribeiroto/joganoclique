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
  // Retenção local (sem backend): dias jogados p/ sequência/desafios.
  playDays: Record<string, { plays: number; categories: string[] }> // 'YYYY-MM-DD' local
  dailyGameDays: string[] // dias em que jogou o Jogo do Dia
}
const KEY = 'jnc:player'
const now = () => new Date().toISOString()
const empty = (): PlayerProfile => ({
  version: 2, name: '', createdAt: now(), updatedAt: now(),
  favorites: [], recent: [], stats: {}, categoryPlays: {}, searches: [], playDays: {}, dailyGameDays: [],
})
export const newProfile = empty
function read<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d }
}
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && x))] : []
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

// Valida/normaliza um objeto qualquer (migração, importação de backup).
export function normalizeProfile(raw: any): PlayerProfile | null {
  if (!raw || typeof raw !== 'object') return null
  const p = empty()
  p.name = typeof raw.name === 'string' ? raw.name.slice(0, 40) : ''
  p.createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : p.createdAt
  p.favorites = strArr(raw.favorites)
  p.recent = strArr(raw.recent).slice(0, 50)
  if (raw.stats && typeof raw.stats === 'object') {
    for (const [slug, s] of Object.entries<any>(raw.stats)) {
      if (!s || typeof s !== 'object') continue
      p.stats[slug] = {
        plays: num(s.plays), seconds: num(s.seconds),
        lastPlayedAt: typeof s.lastPlayedAt === 'string' ? s.lastPlayedAt : null,
      }
    }
  }
  if (raw.categoryPlays && typeof raw.categoryPlays === 'object') {
    for (const [c, n] of Object.entries(raw.categoryPlays)) if (num(n)) p.categoryPlays[c] = num(n)
  }
  if (Array.isArray(raw.searches)) {
    p.searches = raw.searches
      .filter((s: any) => s && typeof s.term === 'string' && s.term.trim())
      .map((s: any) => ({ term: s.term.slice(0, 80), at: typeof s.at === 'string' ? s.at : now() }))
      .slice(0, 20)
  }
  if (raw.playDays && typeof raw.playDays === 'object') {
    for (const [d, v] of Object.entries<any>(raw.playDays)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && v && typeof v === 'object')
        p.playDays[d] = { plays: num(v.plays), categories: strArr(v.categories).slice(0, 20) }
    }
  }
  p.dailyGameDays = strArr(raw.dailyGameDays).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-90)
  return p
}

export function loadProfile(): PlayerProfile {
  const saved = normalizeProfile(read<any>(KEY, null))
  if (saved) return saved
  // Migração v1 → v2 a partir das chaves antigas.
  const p = empty()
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

// ---- Retenção: sequência diária, conquistas e desafio semanal (local) ----
export const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA') // YYYY-MM-DD local
const shiftDay = (key: string, delta: number) => {
  const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + delta); return dayKey(d)
}
export function recordPlayDay(p: PlayerProfile, categories: string[], isDailyGame = false): PlayerProfile {
  const today = dayKey()
  const cur = p.playDays[today] || { plays: 0, categories: [] }
  const playDays = { ...p.playDays, [today]: {
    plays: cur.plays + 1,
    categories: [...new Set([...cur.categories, ...categories])].slice(0, 20),
  } }
  // Poda: manter ~90 dias.
  for (const d of Object.keys(playDays)) if (d < shiftDay(today, -90)) delete playDays[d]
  return { ...p, playDays,
    dailyGameDays: isDailyGame && !p.dailyGameDays.includes(today)
      ? [...p.dailyGameDays, today].slice(-90) : p.dailyGameDays }
}
export function currentStreak(p: PlayerProfile): number {
  const today = dayKey()
  let cursor = p.playDays[today]?.plays ? today : shiftDay(today, -1)
  if (!p.playDays[cursor]?.plays) return 0
  let streak = 0
  while (p.playDays[cursor]?.plays) { streak++; cursor = shiftDay(cursor, -1) }
  return streak
}
export function bestStreak(p: PlayerProfile): number {
  const days = Object.keys(p.playDays).filter(d => p.playDays[d].plays > 0).sort()
  let best = 0, run = 0, prev = ''
  for (const d of days) { run = prev && shiftDay(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d }
  return best
}
export interface Achievement { id: string; title: string; desc: string; current: number; target: number; done: boolean }
export function achievements(p: PlayerProfile): Achievement[] {
  const plays = totalPlays(p), cats = Object.keys(p.categoryPlays).length
  const streak = Math.max(currentStreak(p), bestStreak(p))
  const defs: [string, string, string, number, number][] = [
    ['primeira', 'Primeira partida', 'Inicie o seu primeiro jogo', plays, 1],
    ['dez', 'Aquecendo', 'Inicie 10 partidas', plays, 10],
    ['cinquenta', 'Jogador fiel', 'Inicie 50 partidas', plays, 50],
    ['fav5', 'Colecionador', 'Favorite 5 jogos', p.favorites.length, 5],
    ['cats5', 'Explorador', 'Jogue em 5 categorias diferentes', cats, 5],
    ['cats12', 'Turista de categorias', 'Jogue em 12 categorias diferentes', cats, 12],
    ['streak3', 'Três dias seguidos', 'Jogue 3 dias seguidos', streak, 3],
    ['streak7', 'Semana perfeita', 'Jogue 7 dias seguidos', streak, 7],
    ['dia5', 'Fã do Jogo do Dia', 'Jogue o Jogo do Dia em 5 dias diferentes', p.dailyGameDays.length, 5],
    ['tempo', 'Maratonista', 'Acumule 1 hora jogando', Math.floor(totalSeconds(p) / 60), 60],
  ]
  return defs.map(([id, title, desc, current, target]) =>
    ({ id, title, desc, current: Math.min(current, target), target, done: current >= target }))
}
export function weeklyChallenge(p: PlayerProfile) {
  const today = dayKey()
  const dow = (new Date(today + 'T12:00:00').getDay() + 6) % 7 // segunda=0
  const monday = shiftDay(today, -dow)
  let plays = 0; const cats = new Set<string>(); let days = 0
  for (let i = 0; i < 7; i++) {
    const d = p.playDays[shiftDay(monday, i)]
    if (d?.plays) { plays += d.plays; days++; d.categories.forEach(c => cats.add(c)) }
  }
  return [
    { title: 'Jogue 20 partidas esta semana', current: Math.min(plays, 20), target: 20, done: plays >= 20 },
    { title: 'Explore 5 categorias esta semana', current: Math.min(cats.size, 5), target: 5, done: cats.size >= 5 },
    { title: 'Jogue em 4 dias diferentes esta semana', current: Math.min(days, 4), target: 4, done: days >= 4 },
  ]
}
