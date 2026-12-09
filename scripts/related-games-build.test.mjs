import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = p => readFileSync(p, 'utf8')
const details = JSON.parse(read('dist/data/details.json')).games
test('links semelhantes são variados, válidos e equivalentes ao HTML público', () => {
  const unique = new Set()
  for (const [slug, game] of Object.entries(details)) {
    assert.ok(game.relatedSlugs.length > 0 && game.relatedSlugs.length <= 8, slug)
    const html = read('dist/jogo/' + slug + '/index.html').split('id="jogos-semelhantes"')[1].split('</section>')[0]
    assert.deepEqual([...html.matchAll(/href="\/jogo\/([^/]+)\//g)].map(m => m[1]), game.relatedSlugs)
    assert.equal(new Set(game.relatedSlugs).size, game.relatedSlugs.length)
    for (const related of game.relatedSlugs) {
      assert.ok(related !== slug && details[related], slug + ' -> ' + related)
      unique.add(related)
    }
  }
  assert.ok(unique.size > Object.keys(details).length * 0.75)
})
test('recomendações priorizam o tipo de jogo e não a ordem de importação', () => {
  assert.ok(details['motocross-22-super'].relatedSlugs.slice(0, 3).includes('motocross-rush'))
  assert.ok(details['penalty-superstar'].relatedSlugs.slice(0, 3).every(s => /penalt|free-kick/.test(s)))
  assert.ok(details['chess-master-king'].relatedSlugs.slice(0, 3).some(s => /chess|draughts|checkers/.test(s)))
  assert.ok(details['top-drift-racing'].relatedSlugs.slice(0, 2).includes('drift-racing-racing'))
})
