import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dailyDeck, gameDay, flipMemory, closeMiss, blankRound, memoryScore} from '../src/daily-memory.ts'
const read = p => readFileSync(p, 'utf8')
test('a data vira à meia-noite de Brasília, sem depender do fuso do aparelho', () => {
  assert.equal(gameDay(new Date('2026-12-09T02:59:59Z')), '2026-12-08')
  assert.equal(gameDay(new Date('2026-12-09T03:00:00Z')), '2026-12-09')
})
test('o tabuleiro diário é reproduzível e tem seis pares exatos', () => {
  const d = dailyDeck('2026-12-08')
  assert.deepEqual(d, dailyDeck('2026-12-08'))
  assert.notDeepEqual(d, dailyDeck('2026-12-09'))
  assert.equal(d.length, 12)
  const unique = new Set(d)
  assert.equal(unique.size, 6)
  for (const icon of unique) assert.equal(d.filter(i => i === icon).length, 2)
})
test('erro conta uma jogada, bloqueia viradas até fechar e não marca um par', () => {
  const d = dailyDeck('2026-12-08')
  let s = blankRound()
  s = flipMemory(s, d, 0)
  assert.equal(flipMemory(s, d, 0), s)
  s = flipMemory(s, d, d.findIndex(v => v !== d[0]))
  assert.equal(s.moves, 1)
  assert.equal(s.matched.length, 0)
  assert.equal(flipMemory(s, d, 11), s)
  s = closeMiss(s)
  assert.equal(s.first, null)
  assert.equal(s.second, null)
})
test('seis pares fecham a partida em seis jogadas com 1.000 pontos', () => {
  const d = dailyDeck('2026-12-08')
  let s = blankRound()
  for (let i = 0; i < d.length; i++) {
    if (s.matched.includes(i)) continue
    const other = d.findIndex((v,j) => v === d[i] && j !== i)
    s = flipMemory(flipMemory(s, d, i), d, other)
  }
  assert.equal(s.moves, 6)
  assert.equal(s.matched.length, 12)
  assert.equal(memoryScore(s.moves), 1000)
  assert.equal(memoryScore(7), 925)
  assert.equal(memoryScore(30), 0)
})
test('jogo tem página própria, link estático na home e URL no sitemap', () => {
  assert.match(read('dist/index.html'), /href="\/desafio-diario\/">Jogar desafio diário/)
  assert.match(read('dist/desafio-diario/index.html'), /Memória Relâmpago.*horário de Brasília/)
  assert.match(read('dist/sitemap.xml'), /https:\/\/joganoclique.top\/desafio-diario\//)
})
