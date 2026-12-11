import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { officialSponsorLogo } from '../src/vida-de-craque/official-sponsor-logos.ts'

const assets=new URL('../public/vida-de-craque-media/patrocinadores-oficiais/',import.meta.url)
const brands=[
 'Claren Men','Heinberg','Ambrix','Kola Nova','Pepzy','Red Bison','Beast Energy','Gatorix',
 'Volkwagen','BMV','Zavra','Kevin Klain','Arvani','Rovex','UniHope','Patrik Phillipe','Felipe',
 'Ray’s','PlaySphere','Nivora','Betaro','Bet360','Samtek','Pear','Burger Crown','MacRonald’s','Fly Emiratesa',
]

function webpSize(file){
 assert.equal(file.subarray(0,4).toString(),'RIFF')
 assert.equal(file.subarray(8,12).toString(),'WEBP')
 const chunk=file.subarray(12,16).toString()
 if(chunk==='VP8 ') {
  assert.equal(file.readUIntBE(23,3),0x9d012a)
  return [file.readUInt16LE(26)&0x3fff,file.readUInt16LE(28)&0x3fff]
 }
 if(chunk==='VP8L') {
  assert.equal(file.readUInt8(20),0x2f)
  const packed=file.readUInt32LE(21)
  return [(packed&0x3fff)+1,((packed>>>14)&0x3fff)+1]
 }
 if(chunk==='VP8X') return [file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1]
 assert.fail('Unexpected WebP chunk: '+chunk)
}

test('as 27 marcas do catálogo resolvem para WebPs únicos e válidos sem pesos desnecessários',()=>{
 const used=new Set()
 let bytes=0
 for(const brand of brands) {
  const logo=officialSponsorLogo(brand)
  assert.ok(logo,brand)
  assert.match(logo.path,/^vida-de-craque-media\/patrocinadores-oficiais\/[a-z0-9-]+\.webp$/)
  const name=logo.path.split('/').at(-1)
  assert.ok(!used.has(name),name)
  used.add(name)
  const file=readFileSync(new URL(name,assets))
  assert.deepEqual(webpSize(file),[logo.width,logo.height],brand)
  assert.ok(logo.width>=230&&logo.height>=124,brand)
  assert.ok(file.length<48_000,brand)
  bytes+=file.length
 }
 assert.deepEqual(readdirSync(assets).sort(),[...used].sort())
 assert.ok(bytes<500_000)
})

test('normaliza só variantes tipográficas sem substituir marcas reais ou legadas',()=>{
 assert.equal(officialSponsorLogo("Ray's"),officialSponsorLogo('Ray’s'))
 assert.equal(officialSponsorLogo('MacRonalds'),officialSponsorLogo('MacRonald’s'))
 assert.equal(officialSponsorLogo('Fly Emiratesã'),officialSponsorLogo('Fly Emiratesa'))
 assert.equal(officialSponsorLogo('ClarenMEN'),officialSponsorLogo('Claren Men'))
 assert.equal(officialSponsorLogo('Volkswagen'),undefined)
 assert.equal(officialSponsorLogo('Heineken'),undefined)
 assert.equal(officialSponsorLogo('Contrapasso'),undefined)
 assert.equal(officialSponsorLogo(undefined),undefined)
})
