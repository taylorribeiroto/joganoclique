import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,legacyLifePaths} from '../src/vida-de-craque/life-career.ts'
import {choosePostCareer} from '../src/vida-de-craque/progression.ts'
import {retirementReserve,savedRetirementProject} from '../src/vida-de-craque/retirement-projects.ts'

const retired=(extra={})=>({...activateCareerLife(createCareer('João','Centroavante','lenda',17,'JOAO','Direita',19,'criciuma','Brasil',16)),
 completed:true,year:20,age:36,goals:175,trophies:3,money:15_000,...extra})
const finance=(extra={})=>({version:1,portfolio:0,assets:0,familySupport:0,lastDecisionSeason:0,history:[],...extra})
const position=value=>({value,inception:3,opened:3,lastOrder:3})
const ids=c=>legacyLifePaths(c).map(x=>x.id)

test('empresa real habilita administrar a operação, sem contar a participação como caixa ou garantir riqueza',()=>{
 const c=retired({finance:finance({investments:{'empresa-propria':position(500_000)}})})
 assert.ok(ids(c).includes('tocar-empresa'))
 assert.ok(!ids(c).includes('viver-patrimonio'))
 assert.ok(!ids({...c,finance:finance({investments:{'empresa-propria':position(0)}})}).includes('tocar-empresa'))
 const next=choosePostCareer(c,'tocar-empresa')
 assert.equal(next.postCareer,'Assumir sua empresa')
 for(const field of ['age','year','money','finance','goals','trophies']) assert.deepEqual(next[field],c[field])
 const reloaded=JSON.parse(JSON.stringify(next))
 assert.ok(validCareer(reloaded))
 assert.match(savedRetirementProject(reloaded),/balanço/)
 assert.throws(()=>choosePostCareer(reloaded,'tranquilo'),/indisponível/)
})

test('viver do patrimônio exige reserva líquida e ausência de dívida, nunca passe ou mansão',()=>{
 const c=retired({money:59_999,marketValue:10_000_000,finance:finance({assets:5_000_000})})
 assert.equal(retirementReserve(c).months,23)
 assert.ok(!ids(c).includes('viver-patrimonio'))
 const enough={...c,finance:finance({investments:{'renda-fixa':{value:1,opened:1,lastOrder:1}}})}
 assert.ok(ids(enough).includes('viver-patrimonio'))
 assert.ok(!ids({...enough,rapidLuxuryDebt:1}).includes('viver-patrimonio'))
 assert.ok(!ids({...enough,finance:{...enough.finance,personalDebt:1}}).includes('viver-patrimonio'))
 assert.throws(()=>choosePostCareer(c,'viver-patrimonio'),/não ficou disponível/)
 assert.match(savedRetirementProject(choosePostCareer(enough,'viver-patrimonio')),/24 meses/)
 assert.ok(ids(c).includes('tranquilo'))
 const legacy={...c,postCareer:'Aproveitar a vida'}
 assert.ok(validCareer(legacy))
 assert.equal(savedRetirementProject(legacy),undefined)
})
