import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const app = read('src/App.tsx')

test('os detalhes individuais correspondem a todo o catálogo', () => {
  const full = JSON.parse(read('dist/data/details.json')).games
  const files = readdirSync('dist/data/game')
  assert.equal(files.length, Object.keys(full).length)
  for (const [slug, detail] of Object.entries(full)) {
    assert.deepEqual(JSON.parse(read('dist/data/game/' + slug + '.json')), detail, slug)
  }
  assert.ok(read('dist/data/game/paper-minecraft.json').length < read('dist/data/details.json').length / 100)
  const gamePage = app.split('function GamePage(')[1].split('\nfunction ')[0]
  assert.match(gamePage, /loadGameDetail\(slug\)/)
  assert.doesNotMatch(gamePage, /ensureDetails|loadCatalogDetails/)
})

test('acessos da home e seleção de corrida existem no HTML sem JavaScript', () => {
  const racing = JSON.parse(read('src/data/racing-picks.json'))
  const hrefs = JSON.parse(read('src/data/home-shortcuts.json'))
  const home = read('dist/index.html').split('aria-label="Escolha o que jogar"')[1].split('</nav>')[0]
  for (const item of hrefs) assert.ok(home.includes('href="/categoria/' + item.slug + '/"'))
  const races = read('dist/categoria/corrida/index.html')
  assert.ok(races.includes(racing.title))
  for (const group of racing.groups) {
    assert.ok(races.includes('id="' + group.id + '"'))
    for (const game of group.games) assert.ok(races.includes('href="/jogo/' + game.slug + '/"'), game.slug)
  }
})
