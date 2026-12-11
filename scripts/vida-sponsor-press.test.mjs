import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {collectCareerHeadlines,preserveCareerHeadlines} from '../src/vida-de-craque/press-pacing.ts'
import {pressFactForNews,publishablePressNews} from '../src/vida-de-craque/press-facts.ts'
import {PRESS_BRANDS,pressBrandById} from '../src/vida-de-craque/press-brands.ts'
import {localizedPressStory,pressLocaleForBrand} from '../src/vida-de-craque/press-locales.ts'
import {SPONSOR_STORY_ACTIONS,validSponsorStory} from '../src/vida-de-craque/sponsor-press.ts'

const base=()=>createCareer('Aya Lima','Ponta esquerda','rapido',92,'AYA','Direita',19,'juventus','Brasil',17)
const factInput=(id,sponsorStory)=>({
 id,eventId:'comercial-'+id,age:23,club:'Juventus',choice:'Registro comercial',tone:'boa',
 headline:'Parceria confirmada com UniHope',summary:'O atleta e a organização oficializaram o acordo.',
 future:'O lançamento ficou marcado para a próxima janela.',impacts:[],injury:false,
 press:{season:7,phase:6,country:'Itália',fame:28},sponsorStory,
})
test('acordo sem pagamento entra no jornal e no arquivo sem preço inventado nem troca de idioma',()=>{
 const old=base(),meta={action:'signed',name:'UniHope',slot:'main',annual:0,duration:2,first:true}
 const publicNews=factInput('assinatura',meta)
 const pending=factInput('proposta',undefined)
 const previous={...old,newsArchive:[publicNews,pending]}
 assert.equal(publishablePressNews(previous,pending),false)
 const recent=collectCareerHeadlines(previous)
 assert.equal(recent.length,1)
 assert.equal(recent[0].category,'Patrocínios')
 assert.deepEqual(recent[0].details.sponsorStory,meta)
 assert.equal(recent[0].details.bonus,undefined)
 const it=pressBrandById('it')
 const local=localizedPressStory(recent[0],it,old.name)
 assert.match(local.headline,/primo accordo.*UniHope/)
 assert.match(local.body,/0,00/)
 assert.doesNotMatch(local.body,/Bonus/)
 const evolved=preserveCareerHeadlines(previous,{...previous,newsArchive:[]})
 const saved=JSON.parse(JSON.stringify(evolved))
 assert.ok(validCareer(saved))
 const [archived]=collectCareerHeadlines(saved)
 assert.deepEqual(archived.details.sponsorStory,meta)
 assert.equal(localizedPressStory(archived,it,old.name).headline,local.headline)
 assert.equal(archived.country,'Itália')
})

test('todos os veículos recebem manchetes localizadas por ação sem valores ou assinatura fabricados',()=>{
 const c=base()
 for(const brand of [...PRESS_BRANDS,pressBrandById('local')]){
  const all=SPONSOR_STORY_ACTIONS.map(action=>{
   const n=factInput(action,{action,name:'Samtek'})
   return localizedPressStory(pressFactForNews(c,n),brand,c.name)
  })
  assert.ok(all.every(copy=>copy.headline.includes('Samtek')||pressLocaleForBrand(brand).group==='pt-BR'))
  if(pressLocaleForBrand(brand).group!=='pt-BR')assert.equal(new Set(all.map(copy=>copy.headline)).size,SPONSOR_STORY_ACTIONS.length)
  assert.ok(all.every(copy=>!/[{}]/.test(copy.headline+copy.deck+copy.body)&&!copy.body.includes('R$')))
 }
 const jp=pressBrandById('jp')
 const refusal=localizedPressStory(pressFactForNews(c,factInput('recusa',{action:'refused'})),jp,c.name)
 assert.match(refusal.headline,/辞退/)
 assert.equal(refusal.body,'')
 const rejectedCampaign=localizedPressStory(pressFactForNews(c,factInput('campanha',{action:'campaign',name:'Samtek',campaignStatus:'declined'})),jp,c.name)
 assert.match(rejectedCampaign.headline,/キャンペーンを辞退/)
 assert.doesNotMatch(rejectedCampaign.headline,/完了/)
})

test('notícias comerciais não divulgam ofertas particulares nem aceitam uma renovação sem marca',()=>{
 const c=base()
 for(const value of [{action:'renewed'},{action:'campaign',name:'Samtek',annual:50_000},{action:'signed',name:'Samtek',duration:-1},{action:'pretended',name:'Samtek'}]){
  assert.equal(validSponsorStory(value),false)
  assert.equal(publishablePressNews(c,factInput('invalido',value)),false)
 }
 assert.ok(validSponsorStory({action:'refused'}))
 assert.ok(validSponsorStory({action:'ended',name:'Samtek',slot:'campaign'}))
})
