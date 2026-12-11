import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,playerOverall,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {COMMERCIAL_SCENE_CATALOG} from '../src/vida-de-craque/commercial-event-catalog.ts'
import {commercialGiftRows,commercialSceneFor,resolveCommercialScene,validCommercialSceneHistory} from '../src/vida-de-craque/commercial-event-stories.ts'
const player=(seed=77)=>{
 const c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(createCareer('Ana Barros','Centroavante','rapido',seed,'BARROS','Direita',19,'flamengo'))))
 return {...c,year:7,phase:7,age:23,fame:75,money:450000,monthlySalary:60000,chronologyVersion:1,professionalContractSeason:2,
  fanAffinity:50,publicLife:{...c.publicLife,followers:440000},nextMatchReadiness:5}
}
const brand=(id,name,sector,annual=3_500_000,relationship=89)=>({id,name,sector,annual,relationship,slot:'principal'})
const kola=brand('kola-nova','Kola Nova','refrigerante')
const bmv=brand('bmv','BMV','automovel')
const ctx={mode:'completo',round:12}
const byAction=(scene,action)=>scene.choices.findIndex(x=>x.action===action)
function find(brands,condition=(s)=>!!s,context=ctx){
 for(let seed=1;seed<500;seed++){
  const c=player(seed),scene=commercialSceneFor(c,brands,context)
  if(scene&&condition(scene))return {c,scene}
 }
 throw Error('Cena não encontrada')
}
test('catálogo comercial possui dezenas de histórias e não repete IDs',()=>{
 assert.ok(COMMERCIAL_SCENE_CATALOG.length>=40)
 assert.equal(new Set(COMMERCIAL_SCENE_CATALOG.map(x=>x[0])).size,COMMERCIAL_SCENE_CATALOG.length)
 assert.ok(new Set(COMMERCIAL_SCENE_CATALOG.map(x=>x[1])).size>=14)
})
test('campanha real antes da final oferece cachê, menos carga, recusa e adiamento sem notícias inventadas',()=>{
 const c=player(),scene=commercialSceneFor(c,[kola],{mode:'completo',final:true,round:42})
 assert.equal(scene.sponsorScene.spec,'final-kola')
 assert.deepEqual(scene.choices.map(x=>x.action),['participar','recusar','reagendar','reduzir'])
 const [accept,decline,delay,short]=scene.choices.map((_,i)=>resolveCommercialScene(c,scene,i))
 assert.equal(accept.story.kind,'campaign')
 assert.equal(accept.story.published,true)
 assert.ok(accept.story.headline.includes('Kola Nova'))
 assert.equal(accept.career.money-c.money,168_000)
 assert.equal(accept.career.finance.movements.at(-1).amount,168_000)
 assert.equal(accept.career.evolution.condition,c.evolution.condition-8)
 assert.equal(accept.career.nextMatchReadiness,c.nextMatchReadiness-3)
 // Neither overall nor the raw ratings were given as a signing/campaign bonus.
 assert.deepEqual(accept.career.stats,c.stats)
 assert.equal(playerOverall({...accept.career,evolution:c.evolution}),playerOverall(c))
 assert.ok(short.career.money<accept.career.money&&short.career.money>c.money)
 assert.ok(short.career.evolution.condition>accept.career.evolution.condition)
 for(const r of [decline,delay]){
  assert.equal(r.story.published,false)
  assert.equal(r.story.headline,undefined)
  assert.equal(r.career.money,c.money)
  assert.equal(r.career.nextMatchReadiness,c.nextMatchReadiness)
 }
 assert.equal(delay.career.commercialScenes.pending.round,48)
 assert.equal(commercialSceneFor(delay.career,[kola],{mode:'completo',final:true,round:48})?.sponsorScene.rescheduled,undefined)
 const deferred=commercialSceneFor(delay.career,[kola],{mode:'completo',round:48})
 assert.equal(deferred.sponsorScene.rescheduled,true)
 assert.ok(deferred.choices.every(o=>o.action!=='reagendar'))
 const after=resolveCommercialScene(delay.career,deferred,0)
 assert.equal(after.career.commercialScenes.pending,undefined)
 assert.ok(after.career.evolution.condition>accept.career.evolution.condition)
 assert.ok(!resolveCommercialScene(after.career,deferred,0))
 for(const item of [accept,decline,delay,short,after]){
  const saved=JSON.parse(JSON.stringify(item.career))
  assert.ok(validCareer({...saved,commercialScenes:undefined}))
  assert.ok(validCommercialSceneHistory(saved.commercialScenes,saved.year))
 }
})
test('presente de veículo e imóvel entram no patrimônio sem mexer no caixa',()=>{
 const {c,scene}=find([bmv],s=>s.sponsorScene.spec==='presente-bmv')
 const after=resolveCommercialScene(c,scene,byAction(scene,'participar'))
 const gift=commercialGiftRows(after.career)[0]
 assert.equal(gift.kind,'veiculo')
 assert.equal(after.career.money,c.money)
 assert.equal(after.career.finance.assets-(c.finance?.assets??0),gift.value)
 assert.equal(after.career.lifeState.car,'esportivo')
 assert.equal(after.career.finance.movements?.length??0,c.finance?.movements?.length??0)
 const donation=resolveCommercialScene(c,scene,byAction(scene,'doar'))
 assert.equal(donation.career.finance,c.finance)
 assert.equal(commercialGiftRows(donation.career).length,0)
 const apt=find([brand('fly-emiratesa','Fly Emiratesa','aviacao',8_000_000)],s=>s.sponsorScene.spec==='presente-imovel')
 const saved=resolveCommercialScene(apt.c,apt.scene,0)
 assert.equal(saved.career.money,apt.c.money)
 assert.equal(saved.career.finance.propertyAssets-(apt.c.finance?.propertyAssets??0),saved.receipt.gift.value)
 assert.equal(saved.career.life.family.home,apt.c.life.family.home)
})
test('campanha humanitária paga zero, melhora imagem, e aposta/cerveja não entram em carreiras de menores',()=>{
 const charity=brand('unihope','UniHope','humanitario',0)
 const {c,scene}=find([charity])
 const good=resolveCommercialScene(c,scene,0)
 assert.equal(good.career.money,c.money)
 assert.ok(good.career.publicLife.image>c.publicLife.image)
 assert.ok(good.career.fanAffinity>c.fanAffinity)
 const casino=brand('betaro','Betaro','apostas')
 const beer=brand('heinberg','Heinberg','cervejaria')
 for(let seed=1;seed<=20;seed++)assert.equal(commercialSceneFor({...player(seed),age:17},[casino,beer],ctx),undefined)
 assert.ok(find([casino]).scene)
})
test('respostas à crise são distintas, só encerramento real recebe manchete e modo Rápido não acumula eventos',()=>{
 const {c,scene}=find([kola],s=>s.sponsorScene.spec.startsWith('crise'))
 const stand=resolveCommercialScene(c,scene,byAction(scene,'defender'))
 const quiet=resolveCommercialScene(c,scene,byAction(scene,'silencio'))
 const exit=resolveCommercialScene(c,scene,byAction(scene,'sair'))
 assert.equal(stand.story.kind,'crisis')
 assert.ok(stand.story.headline)
 assert.equal(quiet.story.headline,undefined)
 assert.equal(exit.story.published,exit.terminate)
 assert.equal(exit.career.money,c.money)
 assert.equal(commercialSceneFor(stand.career,[kola],{mode:'rapido',round:50}),undefined)
 assert.ok(!resolveCommercialScene(stand.career,scene,0))
})
