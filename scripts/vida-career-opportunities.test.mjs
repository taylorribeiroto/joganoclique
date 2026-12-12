import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer,generateMarket,resolveMarket,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activeClubArrival,confirmedClubArrival} from '../src/vida-de-craque/club-arrival.ts'
import {familyRelocationView,chooseFamilyRelocation} from '../src/vida-de-craque/family-relocation.ts'
import {prepareCommercialState} from '../src/vida-de-craque/commercial-sponsorship.ts'
import {familyRelocationShortcut,receiptOpportunity} from '../src/vida-de-craque/career-opportunities.ts'

function career(seed=17){
 const c=activateCareerLife(createCareer('Caio','Centroavante','lenda',seed,'CAIO','Direita',19,'santos','Brasil',16))
 return {...c,year:7,phase:7,age:23,pendingRoleDecision:false,money:500000,monthlySalary:9800,
  trophies:3,fame:90,nationalCaps:3,marketValue:12_000_000,life:{...c.life,family:{...c.life.family,marital:'casado',children:1}}}
}
const summary=c=>({season:c.year,age:c.age-1,club:c.club,goals:16,assists:7,matches:37,champion:false,salary:118_000})
function transferCase(){
 const c=career()
 const offer={id:'benfica',club:'Benfica',country:'Portugal',league:'Liga Portugal',level:6,salary:52000,bonus:12000,isStay:false,kind:'transfer',seasons:3,projectedRole:'Disputa por vaga'}
 const before={...c,pendingMarket:{...generateMarket(c,summary(c)),offers:[offer]}}
 const after=resolveMarket(before,offer.id)
 assert.ok(validCareer(JSON.parse(JSON.stringify(after))))
 const arrival=activeClubArrival(after,after.pendingNews?.clubArrival)
 assert.ok(arrival)
 return {before,after,arrival}
}
test('a mudança só vira atalho após transferência real e enquanto uma opção ainda pode ser tomada',()=>{
 const {before,after,arrival}=transferCase()
 assert.equal(familyRelocationShortcut(before),false)
 assert.equal(familyRelocationShortcut(after,arrival),true)
 assert.equal(familyRelocationShortcut(after),true)
 const serialized=JSON.stringify(after)
 assert.equal(familyRelocationShortcut(after,confirmedClubArrival('Porto','Benfica','transfer')),false)
 assert.equal(familyRelocationShortcut(after,confirmedClubArrival('Santos','Porto','transfer')),false)
 assert.equal(familyRelocationShortcut({...after,year:after.year+1},arrival),false)
 assert.equal(familyRelocationShortcut({...after,pendingPostMatchPress:{}},arrival),false)
 assert.equal(familyRelocationShortcut({...after,completed:true},arrival),false)
 assert.equal(JSON.stringify(after),serialized)
 const plan=familyRelocationView(after)
 const chosen=chooseFamilyRelocation(after,'visitas')
 assert.equal(chosen.year,after.year)
 assert.equal(chosen.money,after.money-plan.choices.find(x=>x.id==='visitas').cost)
 assert.equal(familyRelocationShortcut(chosen,arrival),false)
 assert.equal(chosen.pendingNews,after.pendingNews)
})
test('resultado só avança para proposta aberta e disponível; não desvia fase em jogo',()=>{
 const {before,after}=transferCase()
 assert.deepEqual(receiptOpportunity(before,true),{kind:'market',label:'Ver proposta de contrato'})
 assert.equal(receiptOpportunity(before,false),undefined)
 assert.equal(receiptOpportunity(before,true,true),undefined)
 assert.equal(receiptOpportunity({...before,pendingFixture:{}},true),undefined)
 assert.equal(receiptOpportunity({...before,pendingRoleDecision:true},true),undefined)
 assert.equal(receiptOpportunity(after,true),undefined)
})
test('atalho comercial só existe para janela persistida com oferta utilizável',()=>{
 let chosen
 for(let seed=1;seed<=120&&!chosen;seed++){
  const c=career(seed)
  const ready={...c,commercial:prepareCommercialState(c)}
  if(receiptOpportunity(ready,false)?.kind==='sponsors')chosen=ready
 }
 assert.ok(chosen)
 assert.match(receiptOpportunity(chosen,false).label,/patrocínio/)
 assert.equal(receiptOpportunity({...chosen,commercial:undefined},false),undefined)
 assert.equal(receiptOpportunity({...chosen,year:chosen.year+1},false),undefined)
 assert.equal(receiptOpportunity({...chosen,pendingMarket:{offers:[]}},false),undefined)
 assert.equal(receiptOpportunity({...chosen,commercial:{...chosen.commercial,window:{...chosen.commercial.window,closed:chosen.commercial.window.offers.map(o=>o.id)}}},false),undefined)
})
