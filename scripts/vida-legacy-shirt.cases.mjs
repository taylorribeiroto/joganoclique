import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer } from '../src/vida-de-craque/engine.ts'
import {careerShirtNumber} from '../src/vida-de-craque/field-career.ts'
import { buildLegacy } from '../src/vida-de-craque/legacy-data.ts'

test('a cartinha usa a camisa salva e suporta carreiras antigas sem apelido ou número',()=>{
 const c=createCareer('Taylor Ribeiro','Meia central','rapido',17,'Tepy','Direita',17,'corinthians')
 const s=buildLegacy(c)
 assert.equal(s.shirtName,'Tepy')
 assert.equal(s.shirtNumber,17)
 assert.equal(s.finalClub,'Corinthians')
 assert.equal(s.name,'Taylor Ribeiro')
 const old=buildLegacy({...c,shirtName:undefined,shirtNumber:undefined})
 assert.equal(old.shirtName,'Taylor Ribeiro')
 assert.equal(old.shirtNumber,19)
 assert.equal(buildLegacy({...c,completed:true,shirtNumber:undefined}).shirtNumber,10)
})


test('criações reservam a camisa 10 para a conquista em todos os modos',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  assert.equal(createCareer('Davi','Centroavante',mode,3).shirtNumber,19)
  const c=createCareer('Davi','Centroavante',mode,3,'DA','Direita',10)
  assert.equal(c.shirtNumber,19)
  assert.equal(careerShirtNumber({...c,shirtNumber:10}),19)
  assert.equal(careerShirtNumber({...c,monthlySalary:8000,fieldCareer:{shirtClub:c.club,shirtEver:true}}),10)
 }
})
