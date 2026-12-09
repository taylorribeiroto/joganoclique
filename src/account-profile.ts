import type { GameStat, PlayerProfile } from './player'

export type SyncedProfile = Omit<PlayerProfile, 'searches' | 'version' | 'updatedAt'>

const cap = (n: number) => Math.max(0, Math.min(Number.isFinite(n) ? Math.floor(n) : 0, 2_000_000_000))
const slugs = (xs: string[], limit: number) =>
  [...new Set(xs.filter((s) => /^[a-z0-9-]{1,130}$/.test(s)))].slice(0, limit)
const entries = <T>(m: Record<string, T>, max: number) =>
  Object.fromEntries(Object.entries(m).filter(([s]) => /^[a-z0-9-]{1,130}$/.test(s)).slice(0, max))
const iso = (s: string | null) => (s && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) ? s : null)

export const cleanProfile = (p: PlayerProfile): SyncedProfile => ({
  name: p.name.slice(0, 40), createdAt: iso(p.createdAt) || new Date().toISOString(),
  favorites: slugs(p.favorites, 500), recent: slugs(p.recent, 50),
  stats: Object.fromEntries(Object.entries(entries(p.stats, 3500)).map(([s, v]) => [
    s, { plays: cap(v.plays), seconds: cap(v.seconds), lastPlayedAt: iso(v.lastPlayedAt) },
  ])),
  categoryPlays: Object.fromEntries(Object.entries(entries(p.categoryPlays, 150)).map(([s, v]) => [s, cap(v)])),
  playDays: p.playDays, dailyGameDays: slugs(p.dailyGameDays, 400),
})

export function mergeProfile(remote: PlayerProfile, before: PlayerProfile, next: PlayerProfile): PlayerProfile {
  if (before === next) return remote
  const addFav = next.favorites.filter((x) => !before.favorites.includes(x))
  const dropFav = before.favorites.filter((x) => !next.favorites.includes(x))
  const stats = { ...remote.stats }
  const empty: GameStat = { plays: 0, seconds: 0, lastPlayedAt: null }
  const newRecent: string[] = []
  for (const [slug, newStat] of Object.entries(next.stats)) {
    const last = before.stats[slug] || empty
    if (last === newStat) continue
    const cur = stats[slug] || empty
    const candidate = newStat.lastPlayedAt !== last.lastPlayedAt ? iso(newStat.lastPlayedAt) : null
    stats[slug] = {
      plays: cap(cur.plays + newStat.plays - last.plays),
      seconds: cap(cur.seconds + newStat.seconds - last.seconds),
      lastPlayedAt: candidate && candidate > (cur.lastPlayedAt || '') ? candidate : cur.lastPlayedAt,
    }
    if (candidate) newRecent.push(slug)
  }
  const categoryPlays = { ...remote.categoryPlays }
  for (const [slug, val] of Object.entries(next.categoryPlays)) {
    const delta = val - (before.categoryPlays[slug] || 0)
    if (delta) categoryPlays[slug] = cap((categoryPlays[slug] || 0) + delta)
  }
  return {
    ...remote,
    name: before.name !== next.name ? next.name : remote.name,
    favorites: slugs([...addFav, ...remote.favorites.filter((x) => !dropFav.includes(x))], 500),
    recent: slugs([...newRecent, ...remote.recent].sort((a, b) =>
      (stats[b]?.lastPlayedAt || '').localeCompare(stats[a]?.lastPlayedAt || '')), 50),
    stats, categoryPlays,
    playDays: { ...remote.playDays, ...next.playDays },
    dailyGameDays: slugs([...remote.dailyGameDays, ...next.dailyGameDays], 400),
  }
}
