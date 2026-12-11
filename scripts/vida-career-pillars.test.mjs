import test from 'node:test'
import assert from 'node:assert/strict'
import {CAREER_PILLARS,careerPillarFor} from '../src/vida-de-craque/career-pillars.ts'
test('a carreira tem três blocos, prioriza futebol e mantém as seções relacionadas',()=>{
 assert.deepEqual(CAREER_PILLARS.map(x=>x.id),['futebol','financas','fama'])
 for(const x of CAREER_PILLARS)assert.equal(careerPillarFor(x.target),x.id)
 for(const n of ['carreira','calendario','treino','desempenho','historico','estatisticas','conquistas'])
   assert.equal(careerPillarFor(n),'futebol')
 for(const n of ['financas','contratos','patrocinios'])assert.equal(careerPillarFor(n),'financas')
 for(const n of ['fama','midia','relacionamentos','vida'])assert.equal(careerPillarFor(n),'fama')
})
