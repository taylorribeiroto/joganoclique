import test from 'node:test'
import assert from 'node:assert/strict'
import {PRESS_BRANDS,pressBrandForCountry} from '../src/vida-de-craque/press-brands.ts'
import {pressAnchorForBrand} from '../src/vida-de-craque/press-anchors.ts'
import {pressIllustrationLabel,pressLocaleForBrand,pressScoreline} from '../src/vida-de-craque/press-locales.ts'
import {usesIllustrativeCelebration} from '../src/vida-de-craque/press-stills.ts'

test('redações nacionais preservam nomes, respectivos idiomas e âncoras próprias',()=>{
 assert.equal(PRESS_BRANDS.length,16)
 assert.equal(new Set(PRESS_BRANDS.map(x=>x.name)).size,16)
 assert.equal(pressBrandForCountry('Itália').name,'La Voce del Calcio')
 assert.equal(pressIllustrationLabel('it'),'Immagine illustrativa')
 assert.equal(pressLocaleForBrand('sa').dir,'rtl')
 assert.equal(pressLocaleForBrand('jp').code,'ja-JP')
 assert.equal(pressLocaleForBrand('kr').code,'ko-KR')
 assert.equal(pressBrandForCountry().name,'Gazeta do Estádio')
 for(const b of PRESS_BRANDS) assert.ok(pressAnchorForBrand(b.id),b.name)
})
test('placar e comemoração são opcionais e dependem dos fatos reais do simulador',()=>{
 assert.equal(pressScoreline('it',{details:{score:{home:1,away:0}}}),'1 – 0')
 assert.equal(pressScoreline('it',{details:{}}),undefined)
 assert.equal(pressScoreline('it',{details:{score:{home:1,away:-2}}}),undefined)
 assert.equal(usesIllustrativeCelebration({kind:'match-win',tone:'boa',details:{playerGoals:1}}),true)
 assert.equal(usesIllustrativeCelebration({kind:'title',tone:'boa'}),true)
 assert.equal(usesIllustrativeCelebration({kind:'match-win',tone:'boa',details:{playerGoals:0}}),false)
 assert.equal(usesIllustrativeCelebration({kind:'injury',tone:'boa'}),false)
 assert.equal(usesIllustrativeCelebration({kind:'transfer',tone:'boa'}),false)
})
