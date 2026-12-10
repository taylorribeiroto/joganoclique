import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CLUBS, clubById } from '../src/vida-de-craque/clubs.ts'
import { crestIdList, crestTile, crestViewBox } from '../src/vida-de-craque/club-crests.ts'
import { BRAZIL_CREST_IDS, CREST_IDS } from '../src/vida-de-craque/crest-atlas.ts'
import { INTERNATIONAL_CREST_ATLASES } from '../src/vida-de-craque/international-crest-atlases.ts'

test('escudos cobrem todo o catálogo e preservam o Amazonas nos saves antigos',()=>{
 const ids=[...CREST_IDS,...BRAZIL_CREST_IDS,...INTERNATIONAL_CREST_ATLASES.flatMap(atlas=>atlas.ids)]
 assert.equal(new Set(ids).size,ids.length,'IDs de escudos duplicados')
 assert.deepEqual([...crestIdList()].sort(),[...CLUBS.map(club=>club.id),'amazonas'].sort())
 for(const {id} of CLUBS)assert.ok(crestTile(id),id)
 assert.equal(crestTile('clube-que-nao-existe'),undefined)
 assert.equal(crestTile(undefined),undefined)
 assert.ok(ids.every(id=>clubById(id)))
})

test('os três escudos novos da Itália têm tiles próprios e Inter continua no atlas anterior',()=>{
 const tiles=['ita-bologna','ita-lecce','ita-udinese','inter'].map(crestTile)
 assert.ok(tiles.every(Boolean))
 assert.equal(new Set(tiles.map(tile=>tile.asset+'#'+crestViewBox(tile))).size,4)
 assert.ok(tiles.slice(0,3).every(tile=>tile.asset.includes('europa-argentina')))
 assert.equal(tiles[3].asset,'escudos.webp')
})

test('atlases internacionais locais têm fonte por ID e a geometria confere com o WebP',()=>{
 const source=new URL('../docs/escudos-internacionais-fontes.json',import.meta.url)
 const manifest=JSON.parse(readFileSync(source,'utf8'))
 let size=0
 for(const atlas of INTERNATIONAL_CREST_ATLASES){
  const entry=Object.values(manifest).find(value=>value.arquivo===atlas.asset)
  assert.ok(entry,atlas.asset)
  assert.equal(entry.colunas,atlas.columns)
  assert.equal(entry.linhas,atlas.rows)
  assert.deepEqual(entry.clubes.map(club=>club.id),atlas.ids)
  assert.equal(new Set(entry.clubes.map(club=>club.imagem)).size,entry.clubes.length)
  for(const club of entry.clubes){
   assert.equal(club.clube,clubById(club.id)?.name)
   assert.equal(new URL(club.fonte).protocol,'https:')
   assert.equal(new URL(club.imagem).protocol,'https:')
  }
  const bytes=readFileSync(new URL('../public/vida-de-craque-media/'+atlas.asset,import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'RIFF')
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X')
  assert.equal(bytes.readUIntLE(24,3)+1,entry.tile*entry.colunas)
  assert.equal(bytes.readUIntLE(27,3)+1,entry.tile*entry.linhas)
  size+=bytes.length
 }
 assert.ok(size<650_000,'cobertura internacional deve custar menos de 650 kB divididos em atlases locais')
})
