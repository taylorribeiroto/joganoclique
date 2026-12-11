import test from 'node:test'
import assert from 'node:assert/strict'
import {FICTIONAL_CELEBRITIES,PUBLIC_EVENTS,CONTROVERSY_EVENTS} from '../src/vida-de-craque/celebrity-events.ts'
import {activateCelebrityWorld,celebrityEventFor,celebrityScouting,publicOf,publicSponsorRevenue,validCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {createCareer,acknowledgeNews,applyCareerSideDecision,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {capturePressChanges} from '../src/vida-de-craque/press-facts.ts'
import {collectEditorialFacts,stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
function athlete(){const base=createCareer('Alex Ficto','Centroavante','rapido',19,'','Direita',9,'flamengo','Brasil',16)
 return activateCelebrityWorld(activateCareerLife(activateCareerEvolution({...base,pendingRoleDecision:false,age:27,year:11,money:100000,monthlySalary:9000,fame:105,coachTrust:67})))}
function discover(c,id){
 return Array.from({length:600},(_,i)=>celebrityEventFor(c,'teste-'+i,true)).find(e=>e?.id==='celebridade-'+id)
}
function pick(c,e,option){
 const i=e.choices.findIndex(o=>o.publicSelection.option===option)
 assert.ok(i>=0);const n=stampDecisionPresentation(c,applyCareerSideDecision(c,e,i,-590-c.year))
 assert.ok(validCelebrityWorld(n.publicLife))
 assert.ok(validCareer(JSON.parse(JSON.stringify(n))))
 return n
}
test('elenco e eventos originais têm nomes únicos, escolhas mistas e pelo menos 15 figuras',()=>{
 assert.ok(FICTIONAL_CELEBRITIES.length>=15)
 assert.equal(new Set(FICTIONAL_CELEBRITIES.map(x=>x[1])).size,FICTIONAL_CELEBRITIES.length)
 const corpus=[...PUBLIC_EVENTS,...CONTROVERSY_EVENTS]
 assert.ok(corpus.length>=18)
 for(const event of corpus){
  assert.ok(event.choices.length>=2&&event.choices.length<=4)
  for(const o of event.choices)assert.ok(Object.values(o.changes).some(x=>x>0)&&Object.values(o.changes).some(x=>x<0),event.id+' '+o.id)
 }
})
test('namoro privado permanece fora do portal e do jornal; o anúncio só existe após confirmar',()=>{
 let c=athlete()
 const p=publicOf(c),star='isadora-vilarte'
 c={...c,publicLife:{...p,contacts:{[star]:{affinity:72,romance:'flertando',last:'Convite',season:11}}}}
 const first=discover(c,'sem-fotos')
 assert.ok(first)
 assert.match(first.story,/Isadora Vilarte/)
 const hidden=pick(c,first,'reservar')
 assert.equal(hidden.publicLife.contacts[star].romance,'privado')
 assert.equal(hidden.publicLife.stories.at(-1).published,false)
 assert.equal(hidden.relationship,'namorando')
 assert.ok(!collectEditorialFacts(hidden).some(s=>s.news?.eventId===first.id))
 const after=acknowledgeNews(hidden),second=discover(after,'album-do-casal')
 const announced=pick(after,second,'compartilhar')
 assert.equal(announced.publicLife.contacts[star].romance,'publico')
 assert.equal(announced.publicLife.stories.at(-1).published,true)
 assert.ok(announced.publicLife.stories.at(-1).headline.includes('Isadora Vilarte'))
 assert.ok(capturePressChanges(after,announced).some(i=>i.key==='followers'))
})
test('repercussão pode aumentar seguidores, cancelar apoio familiar e fechar porta de clube de elite',()=>{
 let c=athlete(),p=publicOf(c)
 c={...c,sponsor:'Base Viva',publicLife:{...p,heat:70,image:41,contacts:{'maia-norvale':{affinity:64,last:'Contato',season:10}},
  deal:{name:'Quintal de Lua',kind:'familia',amount:9000,season:12}}}
 assert.equal(publicSponsorRevenue(c,12),9000)
 const crisis=discover(c,'post-rede');assert.ok(crisis)
 const more=pick(c,crisis,'rebater')
 assert.ok(more.publicLife.followers>c.publicLife.followers)
 assert.ok(more.publicLife.image<c.publicLife.image)
 assert.equal(more.sponsor,undefined)
 assert.equal(publicSponsorRevenue(more,12),0)
 assert.ok(celebrityScouting(more).eliteBlocked)
 assert.ok(more.decisionPresentation.impacts.some(i=>i.key==='publicImage'&&i.after<i.before))
})
test('histórias de celebridades não começam antes dos 18 e não somam uma segunda decisão pessoal no Rápido',()=>{
 const c=athlete()
 assert.equal(celebrityEventFor({...c,age:17},'rapido',true),undefined)
 const e=discover(c,'estreia-das-luzes');assert.ok(e)
 const after=pick(c,e,'ficar')
 assert.equal(after.phase,c.phase)
 assert.equal(after.year,c.year)
 assert.equal(celebrityEventFor(after,'rapido',true),undefined)
})
