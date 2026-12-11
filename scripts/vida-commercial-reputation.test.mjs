import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {commercialBrand} from '../src/vida-de-craque/commercial-brands.ts'
import {enableCareerCommercial,progressCareerCommercial} from '../src/vida-de-craque/career-commercial.ts'
import {adjustCommercialRelationship,commercialReputationPolicy,prepareCommercialState,resolveSponsorAction,settleCommercialSeason,sponsorshipPanelView,validCommercialState} from '../src/vida-de-craque/commercial-sponsorship.ts'

const terms=(brand,duration)=>({annual:1_200_000,monthly:100_000,duration,signingBonus:0,performanceBonus:0,campaigns:3,hours:6,followers:4_000,
 reputation:1,fame:2,physical:1,mental:1,exclusivity:'Sem concorrentes',terminationFee:50_000,obligations:'Campanha confirmada',strict:!!commercialBrand(brand).strict,international:false})
const contract=(brandId,slot,duration)=>({id:'initial-'+brandId,brandId,slot,startSeason:8,startMonth:1,endSeason:7+duration,terms:terms(brandId,duration),relationship:100})
const full=(main='pear',secondary='red-bison',duration=3)=>{
 const p=createCareer('João Vitrine','Centroavante','lenda',17,'JOAO','Direita',19,'flamengo','Brasil',16)
 return {...p,year:7,age:27,clubId:'flamengo',club:'Flamengo',level:5,fame:125,trophies:6,nationalCaps:4,marketValue:50_000_000,professionalContractSeason:3,
  stats:{...p.stats,talento:90,disciplina:85},publicLife:{...p.publicLife,image:85,followers:500_000,heat:0,offPitchControversies:12},
  commercial:{version:1,principal:contract(main,'principal',duration),secundario:contract(secondary,'secundario',duration),
   relationships:{[main]:100,[secondary]:100},history:[],totalEarned:0}}
}
const play=(c,finished,image,heat,incidents)=>({...c,year:finished,publicLife:{...c.publicLife,image,heat,offPitchControversies:incidents}})
const advance=(c,nextYear,values)=>play(c,nextYear,...values)
const form={matches:33,goals:24,assists:7,averageRating:7.9}
const save=c=>JSON.parse(JSON.stringify(c))

test('save antigo em meio de carreira abre sem cobrança retroativa por manchetes antigas nem alteração do contrato',()=>{
 const c=full()
 c.publicLife={...c.publicLife,stories:[
  {kind:'polemica',choice:'Rebater as críticas'},{kind:'polemica',choice:'Responder à pressão'},{kind:'polemica',choice:'Manter a calma'},
 ]}
 const s=enableCareerCommercial(c)
 assert.deepEqual(s.commercial.principal,c.commercial.principal)
 assert.deepEqual(s.commercial.secundario,c.commercial.secundario)
 assert.equal(s.commercial.review.incidents,14)
 assert.equal(sponsorshipPanelView(s).reviewNotices.length,0)
 const cWithCalmResponses=play(s,8,85,0,12)
 cWithCalmResponses.publicLife={...cWithCalmResponses.publicLife,
  counts:{scandals:4,romanceInvites:0},publicReplies:2}
 const close=settleCommercialSeason(cWithCalmResponses,8,form)
 assert.ok(!close.state.history.some(x=>x.action==='warning'||x.action==='breach'))
 assert.deepEqual(close.state.relationships,c.commercial.relationships)
 assert.equal(close.cashDelta,2_400_000)
 assert.ok(validCommercialState(save(close.state)))
})

test('alcance não compensa crises repetidas: alerta, teto por marca, encerramento e chance de voltar',()=>{
 const c=enableCareerCommercial(full())
 assert.equal(commercialReputationPolicy(commercialBrand('pear')),'rigorosa')
 assert.equal(commercialReputationPolicy(commercialBrand('red-bison')),'tolera exposição')
 const firstYear=play(c,8,12,66,15)
 const review=settleCommercialSeason(firstYear,8,form)
 assert.equal(review.state.relationships.pear,43)
 assert.equal(review.state.relationships['red-bison'],64)
 assert.equal(review.state.history.filter(x=>x.action==='warning'&&x.season===8).length,2)
 assert.equal(review.state.principal.terms.annual,1_200_000)
 assert.equal(review.cashDelta,2_400_000)
 assert.equal(adjustCommercialRelationship(review.state,'pear',90,9).relationships.pear,43)
 const firstBoundary=enableCareerCommercial({...firstYear,commercial:review.state})
 assert.equal(sponsorshipPanelView(firstBoundary).reviewNotices.length,2)
 assert.equal(settleCommercialSeason(firstBoundary,8,form),undefined)
 const secondYear=advance(firstBoundary,9,[6,68,18])
 const decision=settleCommercialSeason(secondYear,9,form)
 assert.equal(decision.state.principal,undefined)
 assert.equal(decision.news.brandId,'pear')
 assert.match(decision.news.summary,/encerrou.*sem multa/)
 assert.ok(decision.state.secundario)
 assert.ok(decision.state.relationships['red-bison']<64)
 assert.ok(!decision.movements.some(x=>x.amount<0))
 const recovery=settleCommercialSeason(advance({...secondYear,commercial:decision.state},10,[74,7,18]),10,form)
 assert.equal(recovery.state.review.brands['pear'].outcome,'recovered')
 assert.equal(recovery.state.review.brands['red-bison'].outcome,'recovered')
 assert.equal(recovery.state.principal,undefined,'Não reativa vínculo encerrado')
 assert.ok(recovery.state.relationships.pear>decision.state.relationships.pear)
 assert.ok(recovery.state.relationships['red-bison']>decision.state.relationships['red-bison'])
 assert.ok(validCommercialState(save(recovery.state)))
})

test('marca tolerante oferece condição menor após desgaste, sem reduzir parcelas já pactuadas',()=>{
 const records=[]
 for(let seed=1;seed<=180;seed++){
  const base={...full('red-bison','playsphere',1),seed}
  const healthy=settleCommercialSeason(play(enableCareerCommercial(base),8,85,0,12),8,form)
  const pressure=settleCommercialSeason(play(enableCareerCommercial(base),8,16,48,13),8,form)
  assert.equal(healthy.cashDelta,pressure.cashDelta)
  const clean=prepareCommercialState({...play(base,8,85,0,12),commercial:healthy.state}).window.offers.find(x=>x.brandId==='red-bison'&&x.kind==='renovacao')
  const warned=prepareCommercialState({...play(base,8,16,48,13),commercial:pressure.state}).window.offers.find(x=>x.brandId==='red-bison'&&x.kind==='renovacao')
  if(clean&&warned){
   records.push([clean.terms.annual,warned.terms.annual])
   assert.ok(warned.terms.annual<clean.terms.annual)
  }
 }
 assert.ok(records.length>25)
})

test('reputação crítica suspende propostas rigorosas preservadas no save, mas não as marcas tolerantes por padrão',()=>{
 const c=enableCareerCommercial(full())
 const offers=[['pear','principal'],['red-bison','secundario']].map(([brandId,slot])=>({id:'offer-'+brandId,brandId,slot,season:8,kind:'proposta',terms:terms(brandId,1),relationship:50}))
 const before={...c,publicLife:{...c.publicLife,image:7,heat:69},commercial:{...c.commercial,principal:undefined,secundario:undefined,
  window:{season:8,offers,closed:[],timing:'senior'}}}
 const view=sponsorshipPanelView(before)
 assert.equal(view.offers.length,2)
 assert.match(view.offers[0].blocked,/risco de imagem/)
 assert.equal(view.offers[1].blocked,undefined)
 assert.equal(resolveSponsorAction(before,{kind:'sign',slot:'principal',offerId:offers[0].id}),undefined)
 assert.ok(resolveSponsorAction(before,{kind:'sign',slot:'secundario',offerId:offers[1].id}))
 assert.equal(prepareCommercialState({...before,publicLife:{...before.publicLife,image:95,heat:5}}),before.commercial)
})

test('fechamento publica os dois encerramentos reais no jornal, com histórias localizáveis e sem repetir pagamentos',()=>{
 const c=enableCareerCommercial(full('pear','rovex'))
 const before=play(c,8,15,79,16)
 const next=progressCareerCommercial(before,8)
 assert.equal(next.commercial.principal,undefined)
 assert.equal(next.commercial.secundario,undefined)
 assert.equal(next.money-before.money,2_400_000)
 assert.equal(next.commercial.history.filter(x=>x.action==='breach').length,2)
 const coverage=next.newsArchive.filter(x=>x.sponsorStory?.action==='ended')
 assert.deepEqual(coverage.map(x=>x.sponsorStory.name).sort(),['Pear','Rovex'])
 assert.equal(progressCareerCommercial(next,8),next)
 assert.equal(validCommercialState(save(next.commercial)),true)
})
