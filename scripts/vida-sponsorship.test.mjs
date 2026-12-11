import './vida-boot-sponsorship.cases.mjs'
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
 assert.deepEqual(sponsorshipChoices(1).map(choice=>choice.label),['Ritmo Fisio','Base Viva','Pulso Iso','Vestiário TV','Recusar as propostas'])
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


test('catálogo expandido tem 58 marcas e combina os quatro estilos sem trocar no reload',()=>{
 assert.equal(SPONSORSHIPS.length,58)
 assert.equal(new Set(SPONSORSHIPS.map(offer=>offer.label)).size,58)
 assert.equal(new Set(SPONSORSHIPS.map(offer=>offer.sector)).size,10)
 const combinations=new Set(), seen=new Set()
 for(let seed=0;seed<512;seed++){
  const offers=sponsorshipChoices(seed,true)
  const brands=offers.slice(0,4)
  assert.equal(offers.length,5)
  assert.equal(offers[4].label,'Recusar as propostas')
  assert.equal(new Set(brands.map(offer=>offer.sponsor.name)).size,4)
  assert.equal(new Set(brands.map(offer=>offer.sector)).size,4)
  assert.equal(new Set(brands.map(offer=>offer.photo)).size,4)
  assert.deepEqual(brands.map(offer=>offer.profile),['comunidade','desempenho','vitrine','controversia'])
  assert.ok(brands[0].effects.reputacao>0)
  assert.ok(brands[2].fame>0)
  assert.ok(brands[3].effects.reputacao<0)
  assert.ok(brands[3].money>brands[0].money)
  assert.deepEqual(sponsorshipChoices(JSON.parse(JSON.stringify({seed})).seed,true),offers)
  for(const offer of brands)seen.add(offer.label)
  combinations.add(brands.map(offer=>offer.label).join(':'))
 }
 assert.equal(seen.size,58)
 assert.ok(combinations.size>450)
 for(const offer of SPONSORSHIPS){
  assert.ok(editorialPhotos.includes(offer.photo))
  assert.ok(readFileSync(new URL('../public/vida-de-craque-media/opcoes/'+offer.photo+'.webp',import.meta.url)).length>1024)
  assert.ok(Object.values(offer.effects).some(v=>v>0))
  assert.ok(Object.values(offer.effects).some(v=>v<0))
 }
})

test('cada marca geral ou de chuteiras tem slogan próprio sem criar texto para a recusa',async()=>{
 const {sponsorSlogan}=await import('../src/vida-de-craque/sponsor-slogans.ts')
 const {bootOfferDetails,bootSponsorshipEvent}=await import('../src/vida-de-craque/boot-sponsorship.ts')
 const general=SPONSORSHIPS.map(offer=>offer.sponsor.name)
 const boots=new Set()
 for(let seed=0;seed<128;seed++){
  const event=bootSponsorshipEvent({seed,age:16,year:0,fame:0,completed:false})
  for(const choice of event.choices){
   const terms=bootOfferDetails(choice)
   if(terms)boots.add(terms.brand)
   else assert.equal(sponsorSlogan(choice.label),undefined)
  }
 }
 assert.equal(general.length,58)
 assert.equal(boots.size,6)
 const values=[...general,...boots].map(name=>{
  const slogan=sponsorSlogan(name)
  assert.ok(slogan?.trim(),'marca sem slogan: '+name)
  assert.ok(slogan.length<=44,'slogan longo demais: '+name)
  return slogan
 })
 assert.equal(new Set(values).size,64)
 assert.equal(sponsorSlogan(undefined),undefined)
 assert.equal(sponsorSlogan('Recusar as propostas'),undefined)
 assert.equal(sponsorSlogan('constructor'),undefined)
})

test('nova coleção apresenta setores, referências, marcas originais e prós e contras próprios',async()=>{
 const {SHOWCASE_SPONSORS,sponsorIdentity}=await import('../src/vida-de-craque/sponsor-showcase.ts')
 assert.equal(SHOWCASE_SPONSORS.length,8)
 for(let seed=0;seed<512;seed++)assert.ok(sponsorshipChoices(seed,true).some(c=>sponsorIdentity(c.sponsor?.name)))
 assert.equal(new Set(SHOWCASE_SPONSORS.map(x=>x[2])).size,8)
 const names=new Set()
 const shapes=new Set()
 for(const [name,,category,profile,,,description] of SHOWCASE_SPONSORS){
  const data=sponsorIdentity(name)
  assert.ok(data?.reference&&data?.benefit&&data?.drawback&&data?.slogan)
  assert.notEqual(name.toLowerCase(),data.reference.toLowerCase())
  assert.ok(!description.includes(data.reference))
  assert.ok(category)
  assert.equal(sponsorshipByName(name)?.profile,profile)
  names.add(data.reference);shapes.add(data.symbol)
 }
 assert.equal(names.size,8)
 assert.equal(shapes.size,8)
 assert.equal(sponsorIdentity('constructor'),undefined)
})

test('chuteiras mostram nomes fictícios na vitrine sem alterar as chaves e bônus dos contratos antigos',async()=>{
 const {bootSponsorshipEvent,bootOfferDetails,bootSponsorByName,bootBrandLabel,validBootSponsorship,bootSeasonBonus}=await import('../src/vida-de-craque/boot-sponsorship.ts')
 const names=new Map([['Raiz FG','Mizora'],['Ponta Ágil','Hiken'],['Trava Norte','Novo Balanço'],['Vértice 90','Adirra'],['Faixa Pro','Umbrava'],['Giro de Campo','Pumaro']])
 const seen=new Set()
 for(let seed=0;seed<128;seed++){
  const event=bootSponsorshipEvent({seed,age:17,year:0,fame:0,completed:false})
  for(const choice of event.choices.slice(0,2)){
   const terms=bootOfferDetails(choice)
   assert.equal(choice.label,names.get(terms.brand))
   assert.equal(bootBrandLabel(terms.brand),choice.label)
   assert.equal(bootSponsorByName(choice.label)?.name,terms.brand)
   assert.ok(choice.headline.startsWith(choice.label))
   assert.equal(bootSeasonBonus({bootContract:terms},1),terms.seasonBonus)
   assert.ok(validBootSponsorship({bootContract:JSON.parse(JSON.stringify(terms)),year:0}))
   seen.add(terms.brand)
  }
 }
 assert.deepEqual(seen,new Set(names.keys()))
})

test('convite de WhatsApp da carreira Rápida é curto e mantém o desafio jogável',async()=>{
 const {buildLegacy,legacyShareText}=await import('../src/vida-de-craque/legacy-data.ts')
 const {createCareer}=await import('../src/vida-de-craque/engine.ts')
 const c=createCareer('Dani','Centroavante','rapido',71)
 const summary={...buildLegacy(c),seasonCount:5,knownOverall:71,goals:13,totalTitles:2}
 const message=legacyShareText(summary,true)
 assert.equal(message.split('\n').length,4)
 assert.match(message,/modo Rápido.*5 temporadas/)
 assert.match(message,/71\/99.*13 gols.*2 títulos/)
 assert.match(message,/https:\/\/joganoclique\.top\/vida-de-craque\/\?desafio=71$/)
})
