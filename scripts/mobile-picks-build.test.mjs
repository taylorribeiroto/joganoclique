import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const picks = JSON.parse(read('src/data/mobile-picks.json')).games
const games = new Map(JSON.parse(read('dist/data/index.json')).games.map(g => [g.slug, g]))
const source = new Map(JSON.parse(read('src/data/games.json')).map(g => [g.slug, g]))
test('20 jogos de toque têm dados do fornecedor e páginas com instruções específicas', () => {
  const category = read('dist/categoria/jogos-para-celular/index.html')
  assert.ok(category.includes('id="jogos-de-toque"'))
  const selected = category.split('<h2>Mais jogos para celular</h2>')[0]
  assert.equal(picks.length, 20)
  assert.equal(new Set(picks.map(pick => pick.slug)).size, 20)
  for (const pick of picks) {
    assert.ok(games.get(pick.slug)?.categories.includes('jogos-para-celular'), pick.slug)
    assert.match(source.get(pick.slug).instructionsOriginal, /\btouch\b|\btap\b|\bdrag\b|\bswipe\b|on-screen/i)
    assert.ok(selected.includes('href="/jogo/' + pick.slug + '/"'), pick.slug)
    assert.ok(selected.includes(pick.touch), pick.slug)
    const game = read('dist/jogo/' + pick.slug + '/index.html')
    assert.ok(game.includes('<h2>Como jogar no celular</h2>'))
    assert.ok(game.includes(pick.touch), pick.slug)
  }
})
