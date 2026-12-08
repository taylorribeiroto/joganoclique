import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getPcControls } from './pc-controls.mjs'

const games = JSON.parse(readFileSync(new URL('../src/data/games.json', import.meta.url), 'utf8'))
const controls = slug => getPcControls(games.find(game => game.slug === slug))

test('preserva os comandos específicos confirmados pelo catálogo', () => {
  assert.match(controls('rally-riot-08').description, /WASD.*Espaço.*freio de mão/)
  assert.match(controls('paper-minecraft').description, /E: abrir o inventário/)
  assert.deepEqual(controls('wordix').labels, ['Enter', 'Backspace'])
  assert.match(controls('minecraft-towerdefense').description, /Clique no caminho para colocar uma armadilha/)
})

test('extrai apenas comandos explícitos e distingue ações', () => {
  const pc = getPcControls({ instructionsOriginal: 'WASD - move Space - jump Left click to shoot' })
  assert.deepEqual(pc.labels, ['W, A, S, D', 'Espaço', 'Clique esquerdo'])
  assert.match(pc.description, /WASD para mover; Espaço para pular; Clique esquerdo para atirar/)
})

test('não inventa teclas com tutorial incompleto ou apenas toque', () => {
  assert.deepEqual(controls('top-drift-racing').labels, [])
  assert.equal(controls('top-drift-racing').description, '')
  assert.deepEqual(getPcControls({
    instructionsOriginal: 'Collect arrows and maximize space',
    instructionsPt: 'Use o teclado, o mouse ou os toques na tela.',
  }), { labels: [], description: '', partial: true })
})

test('cada jogo produz dados de controles sem conteúdo inventado como fallback', () => {
  for (const game of games) {
    const pc = getPcControls(game)
    assert.equal(pc.partial, !pc.description)
    assert.equal(new Set(pc.labels).size, pc.labels.length)
  }
})
