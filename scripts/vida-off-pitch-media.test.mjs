import test from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews,activateCareerVariety,applyCareerSideDecision,createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld,publicArcCounts,publicCareerTotals} from '../src/vida-de-craque/celebrity-world.ts'
import {offPitchMediaEvent,OFF_PITCH_EVENT_IDS} from '../src/vida-de-craque/off-pitch-media.ts'
import {collectEditorialFacts} from '../src/vida-de-craque/press-pacing.ts'
import {localizedPressStory} from '../src/vida-de-craque/press-locales.ts'
import {pressBrandForCountry} from '../src/vida-de-craque/press-brands.ts'
import {archiveHeadline,restoreHeadline,validHeadlineArchive} from '../src/vida-de-craque/headline-archive.ts'
import {resolveSponsorAction,prepareCommercialState} from '../src/vida-de-craque/commercial-sponsorship.ts'

const any=(seed=88,options={})=>activateCelebrityWorld(activateCareerLife(activateCareerVariety({
 ...createCareer('Luca','Centroavante','lenda',seed,'','Direita',19,'avai','Brasil',16),
 pendingRoleDecision:false,year:2,phase:2,age:18,money:70_000,monthlySalary:2_000,...options,
})))
const load=c=>JSON.parse(JSON.stringify(c))
const pick=(editorial,options={})=>{
 for(const year of [2,1,0,4,6])for(let seed=1;seed<=60;seed++){
  const c=any(seed,{year,phase:year,age:16+year,...options}),e=offPitchMediaEvent(c,'profissional')
  if(!e)continue
  const i=e.choices.findIndex(x=>x.editorial===editorial)
  if(i>=0)return {c,e,i}
 }
 throw Error('Cena indisponível para '+editorial)
}
const commit=({c,e,i})=>applyCareerSideDecision(c,e,i,87)
const published=(c,e)=>collectEditorialFacts(c).find(f=>f.news?.eventId===e.id)

test('banco de 21 situações, equilibrado por experiência e sem interferir no Rápido',()=>{
 assert.equal(new Set(OFF_PITCH_EVENT_IDS).size,21)
 const local=new Set()
 for(let seed=1;seed<=140;seed++){
  const c=any(seed,{age:16,year:0,phase:0,money:0,monthlySalary:0})
  assert.equal(offPitchMediaEvent({...c,mode:'rapido'},'profissional'),undefined)
  const e=offPitchMediaEvent(c,'profissional')
  assert.ok(e)
  assert.ok(e.choices.length>=2)
  assert.ok(e.choices.every(x=>!x.money||x.money>=0))
  local.add(e.id)
 }
 assert.ok(local.size>=4)
 assert.equal(offPitchMediaEvent(any(44,{year:3,phase:3,age:19}),'intermediario'),undefined)
 assert.equal(offPitchMediaEvent(any(44,{year:2,phase:2,age:18}),'intermediario','late'),undefined)
})
test('projeto público custa dinheiro uma vez e fortalece reputação, sem expor saldo no jornal',()=>{
 const x=pick('projetoSocial'),after=commit(x)
 assert.ok(after.money<x.c.money)
 assert.equal(after.finance.movements.at(-1).amount,after.money-x.c.money)
 assert.ok(after.publicLife.image>x.c.publicLife.image)
 assert.ok(after.publicLife.followers>x.c.publicLife.followers)
 assert.equal(after.coachTrust,x.c.coachTrust)
 assert.equal(after.year,x.c.year)
 assert.ok(validCareer(load(after)))
 const fact=published(after,x.e)
 assert.ok(fact)
 assert.doesNotMatch(fact.summary+fact.body+fact.news.summary,/R\$/)
 assert.doesNotMatch(fact.summary,/Seguidores:|Cachê/)
 assert.equal(fact.impacts.some(i=>i.key==='cash'),false)
 const copy=localizedPressStory(fact,pressBrandForCountry('França'),'Luca')
 assert.match(copy.headline,/Soutien/)
 assert.match(copy.deck,/joueur/)
 const compact=archiveHeadline(fact)
 assert.ok(validHeadlineArchive(load([compact])))
 assert.match(localizedPressStory(restoreHeadline(compact,87),pressBrandForCountry('Japão'),'Luca').deck,/選手/)
 const current=acknowledgeNews(load(after))
 assert.equal(offPitchMediaEvent(current,'profissional','early'),undefined)
 const later=offPitchMediaEvent(current,'profissional','late')
 assert.ok(later)
 assert.notEqual(later.id,x.e.id)
 const twice=acknowledgeNews(applyCareerSideDecision(current,later,later.choices.length-1,88))
 assert.equal(offPitchMediaEvent(twice,'profissional','late'),undefined)
})
test('voluntariado reservado e recusa ficam no diário sem virar manchete ou gerar caixa',()=>{
 const x=pick('projetoSocial')
 const workshop=applyCareerSideDecision(x.c,x.e,1,87)
 assert.equal(workshop.money,x.c.money)
 assert.equal(workshop.publicLife.followers,x.c.publicLife.followers)
 assert.equal(workshop.publicLife.image,x.c.publicLife.image)
 assert.equal(workshop.life.history.at(-1).eventId,x.e.id)
 assert.equal(published(workshop,x.e),undefined)
 const declining=applyCareerSideDecision(x.c,x.e,x.e.choices.length-1,87)
 assert.equal(declining.money,x.c.money)
 const {offPitchSeen,offPitchWindow,...publicNumbers}=declining.publicLife
 assert.deepEqual(publicNumbers,x.c.publicLife)
 assert.deepEqual(offPitchSeen,[x.e.id])
 assert.equal(offPitchWindow.early,true)
 assert.equal(declining.life.history.at(-1).eventId,x.e.id)
 assert.equal(published(declining,x.e),undefined)
})
test('cachê avulso sensacionalista traz atenção e dinheiro em troca de imagem e descanso',()=>{
 const x=pick('midiaPolemica'),after=commit(x)
 assert.ok(after.money>x.c.money)
 assert.equal(after.finance.movements.at(-1).amount,x.e.choices[x.i].money)
 assert.ok(after.publicLife.followers>x.c.publicLife.followers)
 assert.ok(after.publicLife.image<x.c.publicLife.image)
 assert.ok(after.publicLife.heat>x.c.publicLife.heat)
 assert.ok(after.nextMatchReadiness<(x.c.nextMatchReadiness??0))
 assert.ok(after.fame>x.c.fame)
 assert.equal(after.publicLife.offPitchControversies,1)
 assert.equal(publicArcCounts(after).scandals,publicArcCounts(x.c).scandals)
 assert.equal(publicCareerTotals(after).scandals,publicCareerTotals(x.c).scandals+1)
 assert.equal(published(after,x.e).category,'Polêmicas')
 const mild=applyCareerSideDecision(x.c,x.e,1,87)
 assert.ok(mild.money<after.money&&mild.money>x.c.money)
 assert.ok(mild.publicLife.image>x.c.publicLife.image)
 assert.doesNotMatch(published(mild,x.e).summary,/crític/)
 assert.ok(validCareer(load(after)))
})
test('polêmicas reais afetam relações comerciais já contratadas; o convite sozinho não muda o contrato',()=>{
 const x=pick('polemica')
 const starter={...x.c,chronologyVersion:1,professionalContractSeason:1,age:18}
 const active=prepareCommercialState(starter)
 const offer=active.window.offers.find(o=>!o.blocked&&o.slot==='principal')
 assert.ok(offer)
 const signed=resolveSponsorAction({...starter,commercial:active},{kind:'sign',slot:'principal',offerId:offer.id})
 assert.ok(signed)
 const before={...starter,commercial:signed.state}
 const c=applyCareerSideDecision(before,x.e,x.i,87)
 assert.ok(c.commercial.principal.relationship<before.commercial.principal.relationship)
 assert.equal(c.money,before.money)
 assert.equal(before.commercial.principal.relationship,signed.state.principal.relationship)
 assert.equal(c.commercial.principal.id,before.commercial.principal.id)
 assert.ok(validCareer(load(c)))
})
test('palco internacional exige alcance real, idade e fama; cenas antigas não repetem',()=>{
 const international=/campo-sem-fronteiras|leilao-chuteiras|mesa-internacional|documentario-rival|especial-internacional|documentario-tv/
 let high=0,low=0
 for(let seed=1;seed<=120;seed++){
  const c=any(seed,{year:8,phase:8,age:25,fame:116,nationalCaps:12,money:3_000_000,monthlySalary:180_000})
  if(international.test(offPitchMediaEvent(c,'profissional')?.id??''))high++
  if(international.test(offPitchMediaEvent({...c,age:19},'profissional')?.id??''))low++
 }
 assert.ok(high>=18)
 assert.equal(low,0)
 let c=any(85,{age:19,fame:65,nationalCaps:2,money:650_000,monthlySalary:68_000})
 const ids=new Set()
 for(let season=3;season<=13;season++){
  const e=offPitchMediaEvent(c,'intermediario')
  if(e){
   assert.equal(ids.has(e.id),false)
   ids.add(e.id)
   c=acknowledgeNews(applyCareerSideDecision(c,e,e.choices.length-1,87+season))
  }
  c={...c,year:c.year+1,age:c.age+1}
 }
 assert.ok(ids.size>=7)
 assert.ok(validCareer(load(c)))
})
