import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sponsorshipByName, sponsorshipChoices, SPONSORSHIPS } from '../src/vida-de-craque/sponsorship.ts'
import { choicePhoto, editorialPhotos, newsPhoto, sponsorPhoto } from '../src/vida-de-craque/career-visuals.ts'
import { createCareer, currentEvent, decide, resolveRoleDecision, validCareer } from '../src/vida-de-craque/engine.ts'

const quickPlayed={age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'}
const seedFixture=(seed,legacy)=>({
 ...resolveRoleDecision(createCareer('Dani','Volante','rapido',seed,'DANI','Direita',8,'santos'),'disputar'),
 dilemmaVersion:legacy?undefined:1,phase:4,year:2,age:18,pendingNews:undefined,history:[quickPlayed]
})

test('sorteio de patrocínio exibe quatro das dez marcas e a recusa, sem duplicar nem trocar no reload',()=>{
 const sets=new Set(), catalog=new Set()
 assert.equal(SPONSORSHIPS.length,10)
 assert.equal(new Set(SPONSORSHIPS.map(offer=>offer.sponsor.name)).size,10)
 assert.equal(new Set(SPONSORSHIPS.map(offer=>offer.photo)).size,10)
 for(let seed=1;seed<=128;seed++){
  const current=seedFixture(seed,false)
  const first=currentEvent(current)
  assert.equal(first.id,'patrocinio')
  assert.equal(first.choices.length,5)
  const drawn=first.choices.filter(choice=>choice.sponsor).map(choice=>choice.sponsor.name)
  assert.equal(new Set(drawn).size,4)
  assert.equal(first.choices.at(-1).sponsor,undefined)
  assert.equal(first.choices.at(-1).label,'Recusar as propostas')
  assert.deepEqual(first.choices,currentEvent(JSON.parse(JSON.stringify(current))).choices)
  assert.deepEqual(first.choices,sponsorshipChoices(seed))
  const legacy=seedFixture(seed,true)
  assert.equal(currentEvent(legacy).id,'patrocinio')
  assert.deepEqual(first.choices,currentEvent(legacy).choices)
  sets.add(drawn.slice().sort().join(':'))
  drawn.forEach(name=>catalog.add(name))
 }
 assert.equal(catalog.size,10)
 assert.ok(sets.size>65,'cada carreira precisa ter um conjunto realmente variado')
})

test('todas as marcas mantêm imagem de capa, categoria e impacto real no contrato e no jornal',()=>{
 const checked=new Set()
 for(let seed=0;seed<128&&checked.size<10;seed++){
  const c=seedFixture(seed,false)
  const event=currentEvent(c)
  for(const [i,choice] of event.choices.entries()){
   if(!choice.sponsor||checked.has(choice.sponsor.name))continue
   checked.add(choice.sponsor.name)
   const meta=sponsorshipByName(choice.sponsor.name)
   assert.ok(meta)
   assert.equal(sponsorPhoto(choice.label),meta.photo)
   assert.equal(choicePhoto(event,choice,i),meta.photo)
   assert.equal(newsPhoto({eventId:event.id,choice:choice.label,headline:event.title}),meta.photo)
   assert.ok(editorialPhotos.includes(meta.photo))
   assert.ok(readFileSync(new URL('../public/vida-de-craque-media/opcoes/'+meta.photo+'.webp',import.meta.url)).length>1024)
   assert.ok(Object.values(choice.effects).some(v=>v>0))
   assert.ok(Object.values(choice.effects).some(v=>v<0))
   const signed=decide(c,i)
   const decline=decide(c,4)
   assert.equal(signed.sponsor,choice.sponsor.name)
   assert.equal(signed.money-decline.money,choice.money)
   assert.ok(signed.pendingNews.headline.includes(choice.sponsor.name))
   assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
  }
 }
 assert.equal(checked.size,10)
 assert.equal(sponsorPhoto(), 'contract-declined')
 assert.equal(sponsorPhoto('Marca de save legado'),'career')
})
