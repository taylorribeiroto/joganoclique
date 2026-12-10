import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, generateMarket, resolveMarket, validCareer } from '../src/vida-de-craque/engine.ts'
import { clubById, clubsForLeague } from '../src/vida-de-craque/clubs.ts'
import { transferMarket } from '../src/vida-de-craque/transfer-markets.ts'

function veteran(seed, changes={}){
 const c=createCareer('Veterano de teste','Centroavante','lenda',seed,'TESTE','Direita',9,'flamengo')
 return {...c,pendingRoleDecision:false,age:35,year:19,phase:22,level:4,squadRole:'titular',nationalCaps:20,prestigePoints:85,fame:120,
   stats:Object.fromEntries(Object.keys(c.stats).map(k=>[k,89])),contractUntilSeason:19,...changes}
}
const summary={season:19,age:34,matches:35,club:'Flamengo',goals:18,assists:9,champion:false,salary:120000}
const isGulf=o=>['Arábia Saudita','Catar','Emirados Árabes Unidos'].includes(o.country)

test('veteranos de destaque veem Brasil, Golfo, MLS e Ásia, com ofertas reproduzíveis e salários distintos',()=>{
 const gulfSpotted=new Set(), allClubs=new Set()
 let dp=0, regularMls=0
 for(let seed=1;seed<=32;seed++){
   const c=veteran(seed), market=generateMarket(c,summary)
   assert.deepEqual(market,generateMarket(c,summary))
   assert.equal(market.offers.length,5)
   assert.equal(new Set(market.offers.map(o=>o.id)).size,5)
   const external=market.offers.filter(o=>!o.isStay)
   const brazil=external.find(o=>o.country==='Brasil')
   const gulf=external.find(isGulf)
   const mls=external.find(o=>o.league==='MLS')
   const asia=external.find(o=>['Japão','Coreia do Sul'].includes(o.country))
   assert.ok(brazil&&gulf&&mls&&asia)
   assert.ok(gulf.salary>brazil.salary,'jogador de destaque deve receber oferta maior do Golfo')
   assert.equal(gulf.fee,0,'sem taxa de transferência em fim de contrato')
   assert.ok(external.every(o=>o.seasons<=2))
   gulfSpotted.add(gulf.country)
   external.forEach(o=>allClubs.add(o.id))
   if(mls.interest.includes('vaga especial'))dp++
   else regularMls++
   const board={...c,pendingMarket:market}
   assert.ok(validCareer(JSON.parse(JSON.stringify(board))))
   const signed=resolveMarket(board,gulf.id)
   assert.equal(signed.monthlySalary,gulf.salary)
   assert.equal(signed.clubId,gulf.id)
   assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
 }
 assert.equal(gulfSpotted.size,3)
 assert.ok(allClubs.size>=15)
 assert.ok(dp>0&&regularMls>0)
})

test('a proposta depende do perfil; a idade sozinha não atrai clubes estrangeiros',()=>{
 const c=veteran(213,{age:36,year:20,level:1,nationalCaps:0,fame:0,prestigePoints:0,squadRole:'reserva',stats:Object.fromEntries(Object.keys(veteran(213).stats).map(k=>[k,36]))})
 const offers=generateMarket(c,{...summary,matches:3,goals:0,assists:0}).offers
 assert.ok(offers.length>=3)
 assert.ok(offers.every(o=>o.country==='Brasil'&&!o.interest.includes('Jogador Designado')))
})

test('mercados preservam país e liga e veterano brasileiro pode voltar ao Brasil',()=>{
 for(const [country,league,type,min] of [['Arábia Saudita','Saudi Pro League','saudita',14],['Catar','Qatar Stars League','catar',10],['Estados Unidos','MLS','mls',20],['Canadá','MLS','mls',3],['Japão','J1 League','asia',6],['Coreia do Sul','K League 1','asia',6],['Emirados Árabes Unidos','UAE Pro League','emirados',6]]){
   const pool=clubsForLeague(country,league)
   assert.ok(pool.length>=min, country+': '+pool.length)
   assert.ok(pool.every(c=>c.country===country&&transferMarket(c)===type))
 }
 const former=clubsForLeague('Catar','Qatar Stars League')[0]
 assert.ok(clubById(former.id))
 const c=veteran(42,{age:39,year:23,club:former.name,clubId:former.id,monthlySalary:300000,level:former.tier})
 const offers=generateMarket(c,summary).offers
 assert.ok(offers.some(o=>o.country==='Brasil'&&o.interest.includes('volta ao país')&&o.salary<c.monthlySalary))
 assert.ok(offers.every(o=>o.seasons===1))
})
