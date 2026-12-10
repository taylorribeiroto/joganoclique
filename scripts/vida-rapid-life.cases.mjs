import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,activateCareerVariety,activateStoryPack,canRetireCareer,createCareer,currentEvent,decide,
 finishAutomaticMatch,resolveEarlyForeignOffer,resolveMarket,resolveRivalWindow,rivalWindowFor,earlyForeignOfferFor,
 resolveRoleDecision,resolveRapidOpeningLife,retireCareer,totalSteps,validCareer } from '../src/vida-de-craque/engine.ts'
import { rapidAdultLife,rapidOpeningLife,RAPID_LIFE_OPENERS } from '../src/vida-de-craque/rapid-life-opening.ts'
const create=(seed,mode='rapido')=>activateCareerVariety(activateStoryPack(createCareer('Luca','Meia central',mode,seed)))

test('todo Rápido tem escolha de vida pessoal antes de jogar a primeira temporada, sem avançar o calendário',()=>{
 const scenes=new Set()
 for(let seed=0;seed<72;seed++){
  const c=acknowledgeNews(resolveRoleDecision(create(seed),'disputar'))
  const event=rapidOpeningLife(c)
  assert.ok(event);scenes.add(event.id)
  assert.equal(rapidOpeningLife(JSON.parse(JSON.stringify(c))).id,event.id)
  for(let i=0;i<event.choices.length;i++){
   const next=resolveRapidOpeningLife(c,i)
   assert.equal(next.phase,0)
   assert.equal(next.year,0)
   assert.equal(next.age,c.age)
   assert.notDeepEqual(next.stats,c.stats)
   assert.ok(validCareer(next))
   assert.equal(next.pendingNews.headline,event.choices[i].headline)
   assert.equal(next.pendingNews.edition,(event.choices[i].fame??0)>=7?'polemica':undefined)
   assert.equal(rapidOpeningLife(acknowledgeNews(next)),undefined)
   assert.equal(totalSteps(next),17)
  }
 }
 assert.equal(scenes.size,RAPID_LIFE_OPENERS.length)
 for(const mode of ['carreira','lenda'])assert.equal(rapidOpeningLife(acknowledgeNews(resolveRoleDecision(create(2,mode),'disputar'))),undefined)
 const start=acknowledgeNews(resolveRoleDecision(create(7),'disputar'))
 assert.equal(rapidOpeningLife({...start,completed:true}),undefined)
 assert.equal(rapidOpeningLife({...start,phase:1,year:1})?.id,rapidOpeningLife(start)?.id)
})

test('convite de celebridade é reservado à carreira adulta de destaque, e encontro respeita relacionamento',()=>{
 const c={...create(3),club:'Flamengo',clubId:'flamengo',age:26,fame:100,stats:{...create(3).stats,reputacao:65}}
 assert.ok(rapidAdultLife(c).some(e=>e.id.endsWith('famosa-premiacao')))
 assert.ok(!rapidAdultLife({...c,age:17}).length)
 assert.ok(!rapidAdultLife({...c,fame:14}).some(e=>e.id.endsWith('famosa-premiacao')))
 assert.ok(!rapidAdultLife({...c,relationship:'casado'}).some(e=>e.id.endsWith('encontro-restaurante')))
})

test('a escolha pessoal permanece no diário até a primeira aposentadoria elegível do Rápido',()=>{
 let c=acknowledgeNews(resolveRoleDecision(activateCareerVariety(activateStoryPack(createCareer('Luca','Meia central','rapido',7,'','Direita',10,undefined,'Brasil',17))),'disputar'))
 const id=rapidOpeningLife(c).id
 c=resolveRapidOpeningLife(c,0)
 for(let i=0;i<160&&!c.completed&&!canRetireCareer(c)&&c.phase<totalSteps(c);i++){
  if(c.pendingNews)c=acknowledgeNews(c)
  else if(c.pendingFixture)c=finishAutomaticMatch(c)
  else if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
  else if(c.pendingMarket)c=resolveMarket(c,'stay')
  else if(earlyForeignOfferFor(c))c=resolveEarlyForeignOffer(c,'decline')
  else if(rivalWindowFor(c))c=resolveRivalWindow(c,'decline')
  else {assert.ok(currentEvent(c));c=decide(c,0)}
 }
 assert.ok(canRetireCareer(c))
 assert.ok(retireCareer(c).newsArchive.some(n=>n.eventId===id))
})
