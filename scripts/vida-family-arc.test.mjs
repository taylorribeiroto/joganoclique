import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,createCareer,applyCareerSideDecision,resolveMarket,validCareer } from '../src/vida-de-craque/engine.ts'
import { activateCareerLife, familyChildren,familyEventFor,recordLifeTransfer,settleLifeSeason,validCareerLife,familyStatus,familyHome } from '../src/vida-de-craque/life-career.ts'
import { activateCelebrityWorld } from '../src/vida-de-craque/celebrity-world.ts'
import {chooseFamilyRelocation,familyRelocationView} from '../src/vida-de-craque/family-relocation.ts'
import { FAMILY_EVENTS } from '../src/vida-de-craque/family-events.ts'
import { collectPressFacts,capturePressChanges } from '../src/vida-de-craque/press-facts.ts'
const begin=(seed=19)=>activateCelebrityWorld(activateCareerLife({...createCareer('Rafael','Atacante','rapido',seed),year:4,age:20,
 money:500_000,pendingRoleDecision:false,pendingFixture:undefined,pendingNews:undefined,pendingMarket:undefined,monthlySalary:18_000,squadRole:'titular',coachTrust:71,decisionLimit:17}))
const select=(c,event,matcher)=>{const i=event.choices.findIndex(x=>matcher.test(x.label));assert.ok(i>=0,event.title);return applyCareerSideDecision(c,event,i,350+c.year)}
const rest=c=>({...c,pendingNews:undefined,year:c.year+1,age:c.age+1})
const current=c=>familyEventFor(c,'familia-teste','arc')
test('20 histórias de família originais com efeitos positivos e negativos',()=>{
 assert.equal(new Set(FAMILY_EVENTS.map(e=>e.id)).size,FAMILY_EVENTS.length)
 assert.ok(FAMILY_EVENTS.length>=20)
 for(const e of FAMILY_EVENTS)for(const x of e.choices){
  const effects=[...Object.values(x.impacts),x.relation??0,x.childRelation??0,x.cashMonths??0]
  assert.ok(e.choices.length>=2&&e.choices.length<=4,e.id)
  assert.ok(effects.some(x=>x<0)&&effects.some(x=>x>0),e.id+' / '+x.id)
 }
})
test('namoro, noivado, casamento, planejamento e nascimento dependem de escolhas em temporadas distintas',()=>{
 for(let i=0;i<32;i++){
  const athlete=begin(i)
  const dating=current(athlete)
  assert.equal(dating?.choices.some(x=>/namorar|assumir o namoro/i.test(x.label)),true)
  let c=select(athlete,dating,/namorar|assumir o namoro/i)
  assert.equal(c.life.family.marital,'namorando')
  assert.equal(current(c),undefined)
  c=rest(c)
  assert.equal(current(c),undefined)
  c=rest(c)
  if(!current(c))c=rest(c)
  c=select(c,current(c),/pedido|noivar e combinar/i)
  assert.equal(c.life.family.engaged,true)
  assert.equal(current(c),undefined)
  c=rest(c)
  const followers=c.publicLife.followers
  c=select(c,current(c),/festa grande|fazer a festa/i)
  assert.equal(c.life.family.marital,'casado')
  assert.equal(c.life.family.home,'parceiro')
  assert.ok(c.publicLife.followers>followers)
  c=rest(c)
  c=select(c,current(c),/ter um filho|planejar a chegada/i)
  assert.equal(c.life.family.children,0)
  assert.equal(c.life.family.childExpectedSince,c.year)
  c=rest(c)
  c=select(c,current(c),/acompanhar o parto|ir para a maternidade/i)
  assert.equal(c.life.family.children,1)
  assert.equal(c.life.family.childExpectedSince,undefined)
  assert.ok(familyChildren(c)[0].name)
  assert.ok(validCareerLife(c.life))
  assert.equal(familyChildren(JSON.parse(JSON.stringify(c)))[0].name,familyChildren(c)[0].name)
 }
})
test('distância internacional explica a queda; não há separação automática e divórcio divide bens',()=>{
 let c=begin()
 c={...c,club:'Flamengo',nationality:'Brasil',life:{...c.life,family:{marital:'casado',home:'propria',children:0},
    people:{...c.life.people,partner:{name:'Luna',level:30}}}}
 const next=recordLifeTransfer(c,{...c,club:'Benfica',clubId:undefined})
 assert.ok(next.life.people.partner.level<c.life.people.partner.level)
 assert.match(next.life.family.lastFamilyReason,/mudança de país/)
 const closed=settleLifeSeason(next,rest(next),{season:next.year+1,matches:12,goals:2,assists:1,minutes:900})
 assert.equal(closed.life.family.marital,'casado')
 assert.equal(closed.life.people.partner.level,next.life.people.partner.level)
 const cash=closed.money,assets=200000
 const funded={...closed,finance:{version:1,portfolio:0,assets,propertyAssets:assets,familySupport:0,lastDecisionSeason:-1,history:[]}}
 const divorce=select(funded,current(funded),/aceitar o divórcio/i)
 assert.equal(divorce.life.family.marital,'separado')
 assert.equal(divorce.life.family.home,'sozinho')
 assert.ok(divorce.money<cash)
 assert.ok(divorce.finance.assets<assets)
 assert.ok(divorce.finance.movements.some(m=>/divórcio/i.test(m.label)))
})
test('menores não recebem romance; após perda de vínculo, há oportunidade de recuperar',()=>{
 const c=begin(), life={...c.life,family:{...c.life.family,marital:'namorando',togetherSince:1},people:{...c.life.people,partner:{name:'Luna',level:52}}}
 assert.equal(current({...c,age:17}),undefined)
 const recovery=current({...c,life})
 assert.match(recovery.title,/voltar a conversar/i)
 const resolved=select({...c,life},recovery,/reservar um dia/i)
 assert.equal(resolved.life.people.partner.level,67)
 assert.match(resolved.life.family.lastFamilyReason,/tempo juntos/)
})

test('cerimônia reservada destaca só a confirmação; festa autorizada rende seguidores medidos',()=>{
 const c=begin()
 c.life.family={...c.life.family,marital:'namorando',engaged:true,engagedSince:c.year-1}
 c.life.people.partner.level=77
 const event=current(c)
 const secret=select(c,event,/segredo|sem convidados/i)
 assert.ok(secret.pendingNews)
 assert.equal(collectPressFacts(secret).some(f=>f.news?.eventId===event.id),true)
 assert.match(secret.pendingNews.headline,/confirma casamento/)
 assert.doesNotMatch(secret.pendingNews.headline,/convidados|segredo/)
 assert.equal(secret.publicLife.followers,c.publicLife.followers)
 const publicParty=select(c,event,/festa grande|fazer a festa/i)
 assert.equal(collectPressFacts(publicParty).some(f=>f.news?.eventId===event.id),true)
 assert.ok(capturePressChanges(c,publicParty).some(x=>x.key==='followers'&&x.after>x.before))
})

test('segunda gestação mantém os filhos com nomes e a moradia ao casar',()=>{
 let c=begin()
 c.life.family={...c.life.family,home:'mansao',marital:'namorando',engaged:true,engagedSince:c.year-1}
 c.life.people.partner.level=76
 c=select(c,current(c),/festa grande|fazer a festa/i)
 assert.equal(c.life.family.home,'mansao')
 c=rest(c)
 c=select(c,current(c),/ter um filho|planejar a chegada/i)
 c=rest(c)
 c=select(c,current(c),/acompanhar o parto|ir para a maternidade/i)
 assert.equal(familyStatus(c),'Casado · 1 filho')
 assert.equal(current(rest(c)),undefined)
 c=rest(rest(rest(c)))
 c=select(c,current(c),/planejar a chegada de outro filho/i)
 c=rest(c)
 c=select(c,current(c),/pedir folga para ficar com a família/i)
 assert.equal(familyStatus(c),'Casado · 2 filhos')
 assert.equal(familyHome(c),'Mansão com cônjuge e filhos')
 assert.equal(new Set(familyChildren(c).map(x=>x.name)).size,2)
 assert.match(c.pendingNews.headline,/chegada de um filho/)
 assert.ok(validCareerLife(c.life))
})
test('noitadas recorrentes aparecem como causa explícita de crise familiar',()=>{
 const c=begin()
 c.life.family={...c.life.family,marital:'casado',marriedSince:1,home:'parceiro',seasonPartyTotal:0}
 c.life.people.partner.level=55
 c.life.tags.party=4
 const settled=settleLifeSeason(c,rest(c),{season:c.year+1,matches:18,goals:4,assists:1,minutes:1050})
 assert.match(settled.life.family.lastFamilyReason,/noitadas/)
 assert.ok(settled.life.people.partner.level<43)
 assert.match(current(settled).title,/divórcio/i)
})

test('transferência internacional confirmada dá escolha familiar real e sem duplicar custos',()=>{
 const a=begin()
 const before={...a,club:'Santos',clubId:'santos',life:{...a.life, family:{...a.life.family,marital:'casado',children:1}}}
 const foreign={id:'benfica',club:'Benfica',country:'Portugal',league:'Liga Portugal',level:4,salary:62_000,bonus:85_000,seasons:2,isStay:false,kind:'transfer'}
 const domestic={...foreign,id:'carreira-brasil',club:'Santos',country:'Brasil',isStay:true,kind:'stay'}
 const summary={season:before.year,age:before.age,club:before.club,matches:20,goals:2,assists:3,champion:false,salary:120_000}
 const board={...before,pendingMarket:{season:before.year,summary,offers:[foreign,domestic]}}
 assert.equal(familyRelocationView(board),undefined)
 const pending=acknowledgeNews(resolveMarket(board,foreign.id))
 const q=familyRelocationView(pending)
 assert.equal(q.from,'Brasil')
 assert.equal(q.to,'Portugal')
 assert.equal(q.choices.length,3)
 assert.equal(familyRelocationView(resolveMarket(board,domestic.id)),undefined)
 const yes=chooseFamilyRelocation(pending,'acompanhar'),visit=chooseFamilyRelocation(pending,'visitas'),no=chooseFamilyRelocation(pending,'ficar')
 assert.equal(yes.life.family.residenceCountry,'Portugal')
 assert.equal(visit.life.family.residenceCountry,'Brasil')
 assert.equal(no.life.family.residenceCountry,'Brasil')
 assert.ok(yes.money<visit.money&&visit.money<no.money&&no.money===pending.money)
 assert.equal(pending.money-yes.money,q.choices[0].cost)
 assert.equal(yes.finance.movements.at(-1).amount,-q.choices[0].cost)
 assert.equal(yes.year,pending.year)
 assert.equal(yes.monthlySalary,pending.monthlySalary)
 assert.ok(yes.life.metrics.family>no.life.metrics.family)
 assert.ok(yes.life.metrics.adaptation<no.life.metrics.adaptation)
 assert.equal(yes.newsArchive.length,pending.newsArchive.length)
 assert.equal(chooseFamilyRelocation(yes,'visitas'),yes)
 const low={...pending,money:0}
 assert.equal(chooseFamilyRelocation(low,'acompanhar'),low)
 assert.notEqual(chooseFamilyRelocation(low,'ficar'),low)
 assert.ok([yes,visit,no].every(c=>validCareer(JSON.parse(JSON.stringify(c)))))
})
