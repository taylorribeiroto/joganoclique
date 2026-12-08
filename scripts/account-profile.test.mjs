import test from 'node:test'
import assert from 'node:assert/strict'
import { newProfile } from '../src/player.ts'
import { cleanProfile, mergeProfile } from '../src/account-profile.ts'
const ts1 = '2026-12-08T14:00:00.000Z'
const ts2 = '2026-12-08T15:00:00.000Z'

test('dois aparelhos preservam partidas, tempo e favoritos sem duplicação', () => {
  const start = newProfile()
  const a = { ...start, favorites: ['mario'], recent: ['mario'], stats: { mario: { plays: 1, seconds: 10, lastPlayedAt: ts1 } }, categoryPlays: { arcade: 1 } }
  const b = { ...start, favorites: ['rally'], recent: ['mario'], stats: { mario: { plays: 1, seconds: 50, lastPlayedAt: ts2 } }, categoryPlays: { arcade: 1 } }
  const merged = mergeProfile(a, start, b)
  assert.deepEqual(merged.favorites, ['rally', 'mario'])
  assert.deepEqual(merged.stats.mario, { plays: 2, seconds: 60, lastPlayedAt: ts2 })
  assert.equal(merged.categoryPlays.arcade, 2)
  const removed = mergeProfile(merged, b, { ...b, favorites: [] })
  assert.deepEqual(removed.favorites, ['mario'])
  assert.equal(removed.stats.mario.plays, 2)
})

test('sincronização exclui buscas e campos fora do perfil', () => {
  const p = { ...newProfile(), password: 'never-upload', email: 'private@example.invalid', favorites: ['a', 'a', '../outside'], searches: [{ term: 'local-only', at: ts1 }] }
  const result = cleanProfile(p)
  assert.deepEqual(result.favorites, ['a'])
  assert.equal('searches' in result, false)
  assert.equal('password' in result, false)
  assert.equal('email' in result, false)
})
