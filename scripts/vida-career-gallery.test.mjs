import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,SAVE_KEY} from '../src/vida-de-craque/engine.ts'
import {readCareerGallery,saveGalleryCareer} from '../src/vida-de-craque/career-gallery.ts'
import {LOCAL_LEGACY_KEY,localCareerSaveKeys,readLocalCareerSaves,writeLocalCareerSave} from '../src/vida-de-craque/local-career-save.ts'
import {startCareerDuel} from '../src/vida-de-craque/career-duel-game.ts'

const entry=(name,seed,mode='rapido')=>createCareer(name,'Centroavante',mode,seed)
const retired=(name,seed,mode='rapido')=>({...entry(name,seed,mode),age:40,completed:true})
function makeStorage(initial={}){
 const values=new Map(Object.entries(initial))
 return {get length(){return values.size},key:i=>[...values.keys()][i]??null,
  getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)}
}

test('galeria arquiva carreiras concluídas ao longo do tempo, sem misturar nem trocar o save ativo',()=>{
 const disk=makeStorage()
 const first=retired('Craque da Vila',82)
 const second=retired('Craque da Vila',471,'lenda')
 const draft=entry('Um atleta novo',82)
 writeLocalCareerSave(disk,first)
 writeLocalCareerSave(disk,second)
 writeLocalCareerSave(disk,draft,second)
 const raw=disk.getItem(SAVE_KEY)
 const gallery=readCareerGallery(disk)
 assert.equal(gallery.entries.length,2)
 assert.deepEqual(gallery.entries.map(x=>x.mode).sort(),['lenda','rapido'])
 assert.notEqual(gallery.entries[0].id,gallery.entries[1].id)
 assert.equal(readLocalCareerSaves(disk).legacy.seed,471)
 assert.equal(disk.getItem(SAVE_KEY),raw)
 assert.equal(readLocalCareerSaves(disk).active.name,draft.name)
})

test('relidos repetidos deduplicam; a galeria só guarda resumo, não notícias, escolhas, conta ou o save inteiro',()=>{
 const disk=makeStorage()
 const c=retired('Lenda do bairro',89)
 c.money=12_960.5
 c.goals=212
 c.assists=61
 c.finance={version:1,assets:10_000,portfolio:40_000,personalDebt:3_000}
 c.rapidLuxuryDebt=1_000
 c.peakOverall=89
 c.fame=130
 c.publicLife={followers:75_000}
 c.clubPath=['Santos','Juventude']
 c.club='Juventude'
 c.seasonHistory=[{season:1,age:16,club:'Santos',matches:12,minutes:702},{season:2,age:17,club:'Juventude',matches:23,minutes:1675}]
 c.seasonReports=[{competitions:[{champion:true},{champion:false}]}]
 c.trophies=4
 assert.equal(saveGalleryCareer(disk,c,false,200),true)
 assert.equal(saveGalleryCareer(disk,c,false,999),true)
 const [r,...extras]=readCareerGallery(disk).entries
 assert.equal(extras.length,0)
 assert.equal(r.savedAt,200)
 assert.equal(r.goals,212)
 assert.equal(r.assists,61)
 assert.equal(r.games,35)
 assert.equal(r.minutes,2377)
 assert.equal(r.seasons,2)
 assert.equal(r.followers,75_000)
 assert.equal(r.fame,8)
 assert.equal(r.overall,89)
 assert.equal(r.partialOverall,false)
 assert.equal(r.titles,4)
 assert.equal(r.firstClub,'Santos')
 assert.equal(r.club,'Juventude')
 assert.equal(r.cash,12_960.5)
 assert.equal(r.worth,58_961)
 assert.ok(!('history' in r)&&!('publicLife' in r)&&!('finance' in r))
 assert.ok(disk.getItem(disk.key(0)).length<600)
})

test('saves antigos sem estatísticas completas mostram dados faltantes em vez de inventar zeros',()=>{
 const c=retired('Registro antigo',22)
 for(const key of ['seasonHistory','seasonReports','publicLife','finance','peakOverall','rapidLuxuryDebt'])delete c[key]
 const disk=makeStorage({[LOCAL_LEGACY_KEY]:JSON.stringify(c)})
 const recent=readLocalCareerSaves(disk).legacy
 assert.ok(recent)
 const first=readCareerGallery(disk,recent)
 assert.equal(first.fallbackOnly,true)
 const [r]=first.entries
 assert.equal(r.games,undefined)
 assert.equal(r.minutes,undefined)
 assert.equal(r.followers,undefined)
 assert.equal(r.worth,undefined)
 assert.equal(r.partialOverall,true)
 // Replacing the legacy migrates the old record before it vanishes.
 writeLocalCareerSave(disk,retired('Registro novo',33))
 const second=readCareerGallery(disk)
 assert.equal(second.fallbackOnly,false)
 assert.deepEqual(second.entries.map(x=>x.name),['Registro novo','Registro antigo'])
})

test('cópia Profissional é voluntária e não substitui carreira local nem altera cache da conta',()=>{
 const c=retired('Atleta da conta',817,'lenda')
 const active=entry('Local intacto',19)
 const disk=makeStorage({[SAVE_KEY]:JSON.stringify(active),'prof-cache':'untouched'})
 assert.equal(readCareerGallery(disk).entries.length,0)
 assert.equal(saveGalleryCareer(disk,{...c,completed:false},true),false)
 assert.equal(saveGalleryCareer(disk,c,true),true)
 const [r]=readCareerGallery(disk).entries
 assert.equal(r.mode,'profissional')
 assert.equal(r.name,c.name)
 assert.equal(disk.getItem('prof-cache'),'untouched')
 assert.equal(disk.getItem(SAVE_KEY),JSON.stringify(active))
 assert.equal(disk.getItem(LOCAL_LEGACY_KEY),null)
})

test('duelo continua com legado isolado da galeria normal e do save ativo',()=>{
 const active=entry('Local intacto',19)
 const disk=makeStorage({[SAVE_KEY]:JSON.stringify(active)})
 const duelSeed=0x123456
 const duel={...startCareerDuel(duelSeed),completed:true}
 writeLocalCareerSave(disk,duel,null,true,duelSeed)
 assert.equal(readCareerGallery(disk).entries.length,0)
 assert.ok(disk.getItem(localCareerSaveKeys(duelSeed).legacy))
 assert.equal(readLocalCareerSaves(disk).legacy,null)
 assert.equal(readLocalCareerSaves(disk).active.name,active.name)
})

test('quota da galeria não afeta save, retomada nem último legado e registros corrompidos ficam isolados',()=>{
 const disk=makeStorage(), originalSet=disk.setItem
 const c=retired('Carreira preservada',99)
 disk.setItem=(key,raw)=>{if(key.includes(':galeria:'))throw Error('QuotaExceededError');originalSet(key,raw)}
 writeLocalCareerSave(disk,c)
 const draft=entry('Ativo preservado',100)
 writeLocalCareerSave(disk,draft,c)
 const local=readLocalCareerSaves(disk)
 assert.equal(local.active.name,draft.name)
 assert.equal(local.legacy.name,c.name)
 assert.equal(readCareerGallery(disk,local.legacy).entries[0].name,c.name)
 originalSet(SAVE_KEY+':galeria:v1:broken','{')
 assert.equal(readCareerGallery(disk,local.legacy).entries.length,1)
 assert.equal(readCareerGallery(undefined,local.legacy).available,false)
})
