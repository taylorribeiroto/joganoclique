import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COUNTRIES } from '../src/vida-de-craque/clubs.ts'
import { countryFlagCode } from '../src/vida-de-craque/country-flags.ts'

test('todos os países da criação têm bandeiras locais, inclusive a da Inglaterra',()=>{
 const code=COUNTRIES.map(countryFlagCode)
 assert.ok(code.every(Boolean))
 assert.equal(new Set(code).size,COUNTRIES.length)
 assert.equal(countryFlagCode('Inglaterra'),'gb-eng')
 assert.equal(countryFlagCode('Brasil'),'br')
 assert.equal(countryFlagCode('toString'),undefined)
 const svg=readFileSync(new URL('../public/vida-de-craque-media/bandeiras.svg',import.meta.url),'utf8')
 assert.ok(!/<script|https?:\/\/[^"]+\.svg|onload\s*=/i.test(svg))
 for(const flag of code)assert.ok(svg.includes('id="flag-'+flag+'"'))
})
