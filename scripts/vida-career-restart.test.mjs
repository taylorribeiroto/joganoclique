import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,SAVE_KEY} from '../src/vida-de-craque/engine.ts'
import {LOCAL_LEGACY_KEY,readLocalCareerSaves,writeLocalCareerSave} from '../src/vida-de-craque/local-career-save.ts'

const entry=(name,seed)=>createCareer(name,'Centroavante','rapido',seed)
const storage=()=>{
 const slots=new Map()
 return {getItem:key=>slots.get(key)??null,setItem:(key,value)=>slots.set(key,value),removeItem:key=>slots.delete(key)}
}

test('save antigo aposentado só entra como legado e migra sem apagar a história',()=>{
 const disk=storage()
 const old={...entry('Atleta anterior',18),age:40,completed:true}
 disk.setItem(SAVE_KEY,JSON.stringify(old))
 const read=readLocalCareerSaves(disk)
 assert.equal(read.active,null)
 assert.equal(read.legacy.name,old.name)
 writeLocalCareerSave(disk,null,read.legacy)
 assert.equal(disk.getItem(SAVE_KEY),null)
 assert.ok(disk.getItem(LOCAL_LEGACY_KEY))
 assert.equal(readLocalCareerSaves(disk).legacy.seed,18)
})

test('nova jornada no mesmo modo recarrega só o novo atleta; o legado continua separado',()=>{
 const disk=storage()
 const old={...entry('Atleta anterior',18),age:40,completed:true}
 writeLocalCareerSave(disk,old)
 const newCareer=entry('Atleta novo',61)
 writeLocalCareerSave(disk,newCareer)
 const read=readLocalCareerSaves(disk)
 assert.equal(read.active.mode,read.legacy.mode)
 assert.equal(read.active.seed,61)
 assert.equal(read.active.name,'Atleta novo')
 assert.equal(read.active.phase,0)
 assert.equal(read.legacy.seed,18)
 assert.equal(read.legacy.name,'Atleta anterior')
})

test('falha na gravação do arquivo conserva o registro antigo sem voltar a executá-lo',()=>{
 const disk=storage()
 const old={...entry('Atleta anterior',18),age:40,completed:true}
 disk.setItem(SAVE_KEY,JSON.stringify(old))
 const quota={...disk,setItem(){throw Error('QuotaExceededError')}}
 assert.throws(()=>writeLocalCareerSave(quota,null,old),/QuotaExceededError/)
 assert.ok(disk.getItem(SAVE_KEY))
 assert.equal(readLocalCareerSaves(disk).active,null)
 assert.equal(readLocalCareerSaves(disk).legacy.seed,18)
})

test('uma cópia ativa antiga da mesma carreira aposentada nunca é retomada',()=>{
 const disk=storage(), old=entry('Mesmo atleta',3)
 writeLocalCareerSave(disk,{...old,completed:true,age:40})
 disk.setItem(SAVE_KEY,JSON.stringify(old))
 assert.equal(readLocalCareerSaves(disk).active,null)
 assert.equal(readLocalCareerSaves(disk).legacy.name,'Mesmo atleta')
})

test('abrir o último legado não apaga outra carreira iniciada por outra aba',()=>{
 const disk=storage()
 const finished={...entry('Último legado',101),completed:true,age:40}
 writeLocalCareerSave(disk,finished)
 writeLocalCareerSave(disk,entry('Outro atleta',102))
 writeLocalCareerSave(disk,finished)
 writeLocalCareerSave(disk,null,finished)
 assert.equal(readLocalCareerSaves(disk).active.name,'Outro atleta')
 assert.equal(readLocalCareerSaves(disk).legacy.name,'Último legado')
})
