import test from 'node:test'
import assert from 'node:assert/strict'
import { PRESS_BRANDS, pressBrandById } from '../src/vida-de-craque/press-brands.ts'
import { PRESS_UI_KEYS } from '../src/vida-de-craque/press-ui-data.ts'
import { localizedPressStory, pressCategoryLabel, pressCountryLabel, pressLocaleForBrand, pressLocalizedDate, pressLocalizedImpactValue, pressMetricLabel, pressTagline, pressUI } from '../src/vida-de-craque/press-locales.ts'

const base={
 id:'transfer-62',country:'Países Baixos',club:'Ajax',kind:'transfer',category:'Mercado',summary:'O acordo foi concluído.',
 headline:'Transferência confirmada: Ajax',body:'O acordo foi concluído. A negociação foi conduzida pelo agente.',age:24,season:11,urgent:true,tone:'boa',visual:'career',seq:1,impacts:[],
 details:{transferType:'transfer',contractSeasons:4}
}
const edition={
 br:'pt-BR',pt:'pt-PT',gb:'en-GB',us:'en-US',ca:'en-CA',es:'es-ES',ar:'es-AR',it:'it-IT',fr:'fr-FR',de:'de-DE',nl:'nl-NL',
 sa:'ar-SA',qa:'ar-QA',ae:'ar-AE',jp:'ja-JP',kr:'ko-KR'
}
test('todos os 16 veículos têm idioma, editorias, títulos e TV no idioma do país',()=>{
 assert.equal(PRESS_BRANDS.length,16)
 for(const b of PRESS_BRANDS){
  const locale=pressLocaleForBrand(b)
  assert.equal(locale.code,edition[b.id])
  assert.equal(locale.dir,['sa','qa','ae'].includes(b.id)?'rtl':'ltr')
  assert.ok(PRESS_UI_KEYS.every(key=>typeof locale.ui[key]==='string'&&locale.ui[key].trim().length>0))
  assert.ok(pressTagline(b).length>4)
  const copy=localizedPressStory(base,b,'Taylor Ribeiro')
  assert.match(copy.headline,/Ajax/)
  if(b.id!=='br'){
   assert.match(copy.headline,/Taylor Ribeiro/)
   assert.notEqual(copy.headline,base.headline)
   assert.notEqual(copy.deck,base.summary)
   assert.equal(copy.source,base.body)
   assert.match(copy.body,/4|٤/)
   assert.doesNotMatch(copy.headline+copy.deck+copy.body,/Transferência confirmada|O acordo foi concluído/)
  }
  assert.doesNotMatch(copy.headline+copy.deck+copy.body,/\{\w+\}/)
 }
})
test('Oranje Tribune: manchete, contrato, estatísticas, rodadas e chamadas da TV em neerlandês',()=>{
 const b=pressBrandById('nl')
 const copy=localizedPressStory(base,b,'Taylor')
 assert.match(copy.headline,/Ajax.+Taylor|Taylor.+Ajax/)
 assert.match(copy.deck,/Na het akkoord gaat Taylor voor Ajax spelen/)
 assert.equal(copy.body,'Het contract loopt 4 seizoenen.')
 assert.equal(pressLocalizedDate(b,{season:11,round:7}),'Seizoen 11 · Speelronde 7')
 assert.equal(pressUI(b,'tvSpecial'),'Sportjournaal')
 assert.equal(pressUI(b,'latest'),'Laatste nieuws')
 assert.equal(pressUI(b,'continueCareer'),'Mijn carrière voortzetten')
 assert.equal(pressCategoryLabel(b,'Mercado'),'Transfers')
 assert.equal(pressCountryLabel(b,'Inglaterra'),'Engeland')
 assert.equal(pressMetricLabel(b,{key:'market',label:'Valor de mercado'}),'Marktwaarde')
 const match=localizedPressStory({...base,kind:'match-loss',category:'Partidas',opponent:'Feyenoord',details:{score:{home:1,away:3},playerGoals:0,playerAssists:1}},b,'Taylor')
 assert.match(match.headline,/Ajax verliest van Feyenoord · 1–3/)
 assert.match(match.body,/0 doelpunten.*1 assist/)
})
test('cobertura distingue recusa, proposta e empréstimo de transferência, e não inventa dados',()=>{
 const b=pressBrandById('nl')
 const refusal=localizedPressStory({...base,details:undefined,news:{choice:'Recusar e continuar no Ajax',eventId:'transferencia-primeiro-exterior'}},b,'Taylor')
 assert.match(refusal.headline,/slaat aanbod af/)
 assert.doesNotMatch(refusal.headline+refusal.deck+refusal.body,/seizoen/i)
 const offers=localizedPressStory({...base,kind:'offers',details:undefined,offers:['Feyenoord','PSV Eindhoven']},b,'Taylor')
 assert.match(offers.deck,/Feyenoord en PSV Eindhoven/)
 assert.match(offers.body,/bevestigt geen transfer/)
 const loan=localizedPressStory({...base,details:{transferType:'loan',contractSeasons:1}},b,'Taylor')
 assert.match(loan.headline,/huurbasis/)
 assert.match(loan.body,/1 seizoen\./)
 const value=localizedPressStory({...base,kind:'market-value',details:undefined,impacts:[{key:'market',before:123456,after:120000,delta:-3456}]},b,'Taylor')
 assert.match(value.headline,/daalt/)
 assert.ok(value.deck.includes(pressLocalizedImpactValue(b,123456,'R$')))
 assert.ok(value.deck.includes(pressLocalizedImpactValue(b,120000,'R$')))
})
