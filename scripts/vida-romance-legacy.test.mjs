import assert from 'node:assert/strict'
import test from 'node:test'
import {applyCareerSideDecision,createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,familyEventFor,familyStatus,validCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld,celebrityEventFor,lateCelebrityRomanceAvailable,publicCareerTotals} from '../src/vida-de-craque/celebrity-world.ts'
import {activeRomance,careerRomanceHistory,careerRomanceTotal,validRomanceLog} from '../src/vida-de-craque/romance-history.ts'
const begin=(age=19)=>activateCelebrityWorld(activateCareerLife({...createCareer('Rafael','Atacante','rapido',419,'RAFA','Direita',9,'criciuma','Brasil',16),
 year:age-16,age,phase:8,money:300000,fame:35,pendingRoleDecision:false,pendingMarket:undefined,pendingNews:undefined,pendingFixture:undefined}))
const clear=c=>({...c,pendingNews:undefined,pendingMarket:undefined})
const wait=(c,n=1)=>({...clear(c),year:c.year+n,age:c.age+n})
const family=c=>familyEventFor(c,'romances-test','arc')
const accept=(c,event,selector)=>{
 assert.ok(event)
 const i=event.choices.findIndex(selector)
 assert.ok(i>=0,event.title)
 return clear(applyCareerSideDecision(clear(c),event,i,3000+c.year))
}
const linked=id=>x=>x.lifeSelection?.choice===id
test('a primeira decisão pode ser ficar solteiro, um vínculo leve ou namoro sério',()=>{
 const c=begin(),event=family(c)
 assert.ok(event.choices.some(x=>/solteiro/i.test(x.label)))
 const single=accept(c,event,x=>/solteiro/i.test(x.label))
 assert.equal(careerRomanceTotal(single),0)
 assert.equal(single.life.family.marital,'solteiro')
 const casual=accept(c,event,linked('leve'))
 assert.equal(activeRomance(casual).status,'conhecendo')
 assert.equal(familyStatus(casual),'Conhecendo alguém · 0 filhos')
 assert.match(event.story,new RegExp(activeRomance(casual).name))
 const serious=accept(c,event,linked('sim'))
 assert.equal(activeRomance(serious).status,'namorando')
 assert.equal(activeRomance(serious).startSeason,c.year+1)
 assert.equal(publicCareerTotals(serious).romances,1)
 assert.ok(validCareerLife(serious.life))
})
test('romance curto termina antes de um novo e o legado preserva os dois nomes e temporadas',()=>{
 let c=begin()
 c=accept(c,family(c),linked('leve'))
 const first=activeRomance(c)
 c=wait(c)
 c=accept(c,family(c),linked('solteiro'))
 assert.equal(activeRomance(c),undefined)
 assert.equal(careerRomanceHistory(c)[0].endSeason,c.year+1)
 c=wait(c,8)
 c=accept(c,family(c),linked('sim'))
 assert.equal(activeRomance(c).startSeason,c.year+1)
 assert.notEqual(activeRomance(c).name,first.name)
 assert.equal(careerRomanceTotal(c),2)
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 c={...c,completed:true}
 assert.equal(careerRomanceHistory(c)[0].name,first.name)
})
test('celebridade também pode viver romance leve no fim ou evoluir a namoro privado',()=>{
 let c=begin(36)
 assert.equal(lateCelebrityRomanceAvailable(c),true)
 const invitation=celebrityEventFor(c,'romance-fim',true,'romance-invite')
 assert.match(invitation.id,/depois-do-homenagem|convite-na-despedida/)
 c=accept(c,invitation,x=>x.publicSelection?.option==='leve')
 const first=activeRomance(c)
 assert.equal(first.kind,'celebridade')
 assert.equal(first.intent,'leve')
 const following=wait(c)
 c=accept(following,family(following),linked('sim'))
 assert.equal(careerRomanceTotal(c),1)
 assert.equal(activeRomance(c).startSeason,first.startSeason)
 assert.equal(activeRomance(c).datingSeason,c.year+1)
 assert.equal(activeRomance(c).name,first.name)
 assert.equal(activeRomance(c).intent,'serio')
})
test('noivado e casamento preservam o início do namoro',()=>{
 let c=begin()
 c=accept(c,family(c),linked('sim'))
 const first=activeRomance(c)
 c=wait(c,3)
 c=accept(c,family(c),x=>['pedido','familia','aceitar'].includes(x.lifeSelection?.choice))
 assert.equal(activeRomance(c).engagementSeason,c.year+1)
 c=wait(c,2)
 c=accept(c,family(c),linked('simples'))
 assert.equal(activeRomance(c).marriageSeason,c.year+1)
 assert.equal(careerRomanceTotal(c),1)
 assert.equal(activeRomance(c).startSeason,first.startSeason)
 assert.ok(c.age<30)
})
test('um namoro comum em carreira legada não é apagado nem contado como convite',()=>{
 const c=begin(35)
 c.life.family.marital='namorando'
 c.life.family.togetherSince=9
 c.life.people.partner.name='Luna'
 assert.equal(careerRomanceTotal(c),1)
 assert.deepEqual(careerRomanceHistory(c).map(r=>[r.name,r.startSeason]),[['Luna',10]])
 assert.equal(publicCareerTotals(c).romances,1)
 assert.equal(validRomanceLog({version:1,records:[{...activeRomance(c),startSeason:-1}]}),false)
})
test('datas comuns novas continuam aparecendo para atleta veterano solteiro',()=>{
 const c=begin(37)
 const e=family(c)
 assert.match(e.id,/encontro-nova-etapa|parque-fim-carreira/)
 assert.ok(e.choices.some(x=>x.lifeSelection?.choice==='leve'))
 assert.ok(e.choices.some(x=>/solteiro/i.test(x.label)))
})
