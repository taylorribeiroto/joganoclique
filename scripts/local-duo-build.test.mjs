import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const picks = JSON.parse(read('src/data/local-duo.json')).games
const games = new Map(JSON.parse(read('dist/data/index.json')).games.map(g => [g.slug, g]))
test('os 12 jogos publicados têm modo com comando para cada jogador', () => {
  const html = read('dist/categoria/dois-jogadores/index.html')
  assert.match(html, /<h2 id="mesmo-pc">Jogos para 2 jogadores no mesmo PC<\/h2>/)
  const section = html.split('<h2>Mais jogos para dois</h2>')[0]
  assert.equal(picks.length, 12)
  assert.equal(new Set(picks.map(p => p.slug)).size, picks.length)
  for (const p of picks) {
    assert.ok(games.get(p.slug)?.categories.includes('dois-jogadores'), p.slug)
    assert.equal(p.players.length, 2)
    assert.ok(section.includes('href="/jogo/' + p.slug + '/"'), p.slug)
    for (const value of p.players) {
      assert.ok(section.includes(value), value)
      assert.ok(read('dist/jogo/' + p.slug + '/index.html').includes(value), p.slug)
    }
  }
  assert.ok(!section.includes('turkish-draughts'), 'não mescla jogos sem confirmação')
})
