import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const settings = JSON.parse(read('src/data/football.json'))
const source = JSON.parse(read('src/data/games.json'))
const published = JSON.parse(read('dist/data/index.json')).games

test('corrige Futebol sem tirar jogos do catálogo e do sitemap', () => {
  const bySlug = new Map(published.map(game => [game.slug, game]))
  const sitemap = read('dist/sitemap.xml')
  assert.equal(bySlug.size, source.length)
  for (const slug of settings.excludeFromFootball) {
    if (!source.some(game => game.slug === slug && game.categories.includes('futebol'))) continue
    assert.ok(bySlug.get(slug).categories.length)
    assert.ok(!bySlug.get(slug).categories.includes('futebol'))
    assert.ok(sitemap.includes('/jogo/' + slug + '/</loc>'))
    assert.ok(existsSync(new URL('../dist/jogo/' + slug + '/index.html', import.meta.url)))
  }
})
test('categoria Futebol e categoria Pênaltis apontam uma para a outra e priorizam jogos do tema', () => {
  for (const slug of ['futebol', 'penaltis']) {
    const html = read('dist/categoria/' + slug + '/index.html')
    const related = settings.related[slug]
    assert.ok(html.includes('href="/categoria/' + related.slug + '/"'))
    assert.ok(html.indexOf(related.label) < html.indexOf('<article>'))
    assert.ok(html.includes('name="robots" content="index,follow"'))
    const cards = [...html.matchAll(/href="\/jogo\/([^/]+)\//g)].map(hit => hit[1])
    const expected = settings.first[slug].filter(id => published.some(g => g.slug === id && g.categories.includes(slug)))
    assert.deepEqual(cards.slice(0, expected.length), expected)
  }
})
