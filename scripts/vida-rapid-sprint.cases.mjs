import assert from 'node:assert/strict'
import test from 'node:test'
import { activateCareerVariety,activateStoryPack,acknowledgeNews,createCareer,restoreRapidFormat,
 resolveRoleDecision,earlyForeignOfferFor,resolveEarlyForeignOffer,rivalWindowFor,resolveRivalWindow,resolveMarket,
 advanceAbsentRapidMatch,rapidSeasonOffice,resolveRapidSeasonOffice,rapidSeasonMatch,resolveRapidSeasonMatch,
 resolveRapidSeasonPersonal,outcome,canRetireCareer,retireCareer,validCareer } from '../src/vida-de-craque/engine.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { collectPressFacts } from '../src/vida-de-craque/press-facts.ts'
import { buildLegacy,legacyShareText } from '../src/vida-de-craque/legacy-data.ts'
const persisted=c=>JSON.parse(JSON.stringify(c))
function clear(c){
 for(let i=0;i<16;i++){
  if(c.pendingNews)c=acknowledgeNews(c,true)
  else if(c.pendingMarket)c=resolveMarket(c,c.pendingMarket.dismissal?c.pendingMarket.offers[0].id:'stay')
  else return c
 }
 throw new Error('Fila excessiva')
}
const create=(seed,mode='rapido')=>clear(resolveRoleDecision(activateCareerVariety(activateStoryPack(
 createCareer('Luca','Centroavante',mode,seed,'','Direita',9,seed%2?'flamengo':'botafogo','Brasil',16))),'disputar'))
function season(c){
 if(earlyForeignOfferFor(c))c=clear(resolveEarlyForeignOffer(c,'decline'))
 if(rivalWindowFor(c))c=clear(resolveRivalWindow(c,'decline'))
 const personal=rapidSeasonPersonal(c)
 if(personal)c=clear(resolveRapidSeasonPersonal(c,0))
 else assert.ok([8,12,16,20,24].includes(c.year+1))
 if(rapidSeasonOffice(c))c=clear(resolveRapidSeasonOffice(c,0))
 const match=rapidSeasonMatch(c)
 assert.ok(match)
 const result=match.kind==='play'?resolveRapidSeasonMatch(c,match.options[0].id):advanceAbsentRapidMatch(c)
 assert.equal(result.year,c.year+1)
 assert.equal(result.seasonReports.at(-1).season,result.year)
 if(match.kind==='automatic'){
  assert.equal(result.matchHistory.at(-1).playerGoals+result.matchHistory.at(-1).playerAssists,0)
  assert.equal(result.pressMatches.at(-1).participated,false)
 }
 return {result:clear(result),automatic:match.kind==='automatic',personal:!!personal}
}
test('Rápido volta à duração original, preserva lance e escolha pessoal depois de cinco temporadas e só aposenta a partir de 34',()=>{
 let skipped=0
 for(let seed=1;seed<=9;seed++){
  let c=create(seed)
  assert.equal(c.rapidSprint,undefined)
  let personalCount=0
  while(c.year<18){
   const {result,automatic,personal}=season(c)
   if(personal)personalCount++
   if(automatic)skipped++
   c=result
   assert.equal(c.completed,false)
   assert.ok(validCareer(persisted(c)))
   assert.equal(c.seasonReports.length,c.year)
  }
  assert.equal(personalCount,15)
  assert.equal(c.age,34)
  assert.equal(canRetireCareer(c),true)
  assert.equal(retireCareer(c).age,34)
  assert.equal(retireCareer(c).completed,true)
  assert.ok(rapidSeasonPersonal(c),'o jogador também pode continuar')
 }
 assert.ok(skipped>0)
})

test('salvo aberto de cinco temporadas retoma sem perder o placar, as dívidas, as escolhas ou o progresso',()=>{
 let c=create(11)
 while(c.year<4)c=season(c).result
 c=resolveRapidSeasonPersonal(c,0)
 const legacy=persisted({...c,rapidSprint:1})
 assert.ok(validCareer(legacy))
 const restored=restoreRapidFormat(legacy)
 const {rapidSprint,...expected}=legacy
 assert.equal(rapidSprint,1)
 assert.deepEqual(restored,expected)
 assert.ok(validCareer(persisted(restored)))
 assert.strictEqual(restoreRapidFormat(restored),restored)
 // The original fifth season is not skipped, duplicated, or turned back into a beginning.
 c=clear(restored)
 if(rapidSeasonOffice(c))c=clear(resolveRapidSeasonOffice(c,0))
 const match=rapidSeasonMatch(c)
 assert.ok(match)
 c=clear(resolveRapidSeasonMatch(c,match.kind==='automatic'?'automatico':match.options[0].id))
 assert.equal(c.year,5)
 assert.equal(c.completed,false)
 assert.deepEqual(c.seasonHistory.slice(0,4),legacy.seasonHistory)
 assert.equal(season(c).result.year,6)
})

test('cartinha de cinco temporadas já concluída continua legível e não vira aposentadoria precoce',()=>{
 let c=create(4)
 while(c.year<5)c=season(c).result
 const oldFinal=persisted({...c,rapidSprint:1,completed:true,pendingMarket:undefined,legacy:outcome(c)})
 assert.ok(validCareer(oldFinal))
 assert.strictEqual(restoreRapidFormat(oldFinal),oldFinal)
 assert.equal(rapidSeasonPersonal(oldFinal),undefined)
 assert.equal(rapidSeasonMatch(oldFinal),undefined)
 assert.equal(collectPressFacts(oldFinal).some(f=>f.kind==='retirement'),false)
 const stats=buildLegacy(oldFinal)
 assert.equal(stats.seasonCount,5)
 assert.match(legacyShareText(stats,true),/modo Rápido.*5 temporadas/)
 assert.match(legacyShareText(stats,true),/https:\/\/joganoclique\.top\/vida-de-craque\//)
 assert.equal(validCareer({...oldFinal,mode:'carreira'}),false)
 assert.equal(validCareer({...oldFinal,age:34}),false)
 for(const mode of ['carreira','lenda']){
  const draft=create(5,mode)
  assert.strictEqual(restoreRapidFormat(draft),draft)
 }
})
