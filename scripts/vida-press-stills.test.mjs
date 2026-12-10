import test from 'node:test'
import assert from 'node:assert/strict'
import { PRESS_STILLS, pressStillFor } from '../src/vida-de-craque/press-stills.ts'
test('o assunto da notícia escolhe a natureza-morta editorial, não a cena do atleta',()=>{
 const subjects={transfer:'contrato','market-value':'contrato','match-win':'partida','first-goal':'partida',title:'trofeu',award:'trofeu',injury:'medico',controversy:'imprensa',coach:'treino'}
 for(const [kind,still] of Object.entries(subjects))assert.equal(pressStillFor('career','/cover-career.webp',kind),still)
})
test('arquivos antigos são só pistas; imagens de atleta e links arbitrários não são reutilizados',()=>{
 assert.equal(pressStillFor('press-room','/imprensa-apresentacao.webp'),'contrato')
 assert.equal(pressStillFor('training','/imprensa-estreia.webp'),'partida')
 assert.equal(pressStillFor('health','https://example.com/portrait.webp'),'medico')
 for(const scene of ['night','home','training','career','trophy','private-support'])assert.ok(PRESS_STILLS.includes(pressStillFor(scene)))
})
