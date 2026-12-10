import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer, generateMarket, resolveMarket, updateMarketValue, careerMarketValue, validCareer } from '../src/vida-de-craque/engine.ts'
import { quoteTransferTerms, quoteRenewalSalary } from '../src/vida-de-craque/transfer-markets.ts'
import { academyValuation, nextCareerValuation } from '../src/vida-de-craque/career-valuation.ts'

const roll=()=>.51
const established={age:26,overall:80,form:17,matches:28,prestige:6,fame:6,caps:2}
const veteran={...established,age:33,overall:90,form:22,matches:35,prestige:8,fame:9,caps:12}
const young={...established,age:17,overall:53,form:4,matches:3,prestige:1,fame:1,caps:0}
const quote=(id,profile,extra={})=>quoteTransferTerms({
 club:clubById(id),profile,strength:profile.overall+profile.form,remaining:2,valuation:17000000,...extra,
},roll)

test('a base tem salário e valor distintos, em escala menor que a de profissionais',()=>{
 const youth=createCareer('Base','Ponta direita','rapido',22,'Base','Esquerda',7,'brasil-b2')
 assert.equal(youth.money,0)
 assert.equal(youth.monthlySalary,clubById('brasil-b2').salary)
 assert.equal(youth.marketValue,academyValuation(clubById('brasil-b2'),16))
 assert.equal(youth.peakMarketValue,youth.marketValue)
 assert.notEqual(youth.marketValue,youth.monthlySalary*72)
 assert.ok(academyValuation(clubById('flamengo'),16)>youth.marketValue)
 assert.ok(academyValuation(clubById('brasil-b2'),17)>youth.marketValue)
 assert.ok(quote('flamengo',young).salary<quote('flamengo',established).salary)
})

test('país, divisão, experiência e jogador designado mudam o teto fictício',()=>{
 const serieB=quote('brasil-b2',established)
 const serieA=quote('flamengo',established)
 const saudi=quote('ksa-al-hilal',veteran)
 const qatar=quote('qat-al-sadd',veteran)
 const mls=quote('mls-inter-miami',veteran)
 const dp=quote('mls-inter-miami',veteran,{dp:true})
 assert.ok(serieB.salary<serieA.salary)
 assert.ok(serieA.salary<saudi.salary&&serieA.salary<qatar.salary)
 assert.ok(mls.salary<dp.salary)
 assert.ok(dp.salary>=305000&&mls.salary<=288000)
 assert.deepEqual(quote('mls-inter-miami',young,{dp:true}),quote('mls-inter-miami',young))
 assert.ok(quote('flamengo',established,{role:'Para o time titular'}).salary>quote('flamengo',established,{role:'Opção de elenco'}).salary)
 assert.ok(quoteRenewalSalary(360000,clubById('flamengo'),veteran,100,roll)>360000)
})

test('luvas, salário recebido e taxa entre clubes não são confundidos',()=>{
 const paid=quote('flamengo',established), close=quote('flamengo',established,{remaining:1}), free=quote('flamengo',established,{remaining:0})
 assert.equal(free.fee,0)
 assert.equal(paid.salary,free.salary)
 assert.ok(paid.fee>close.fee&&close.fee>0)
 assert.ok(free.bonus>paid.bonus)
 const before=createCareer('Atleta','Centroavante','rapido',22,'Atleta','Direita',9,'santos')
 const c={...before,age:22,monthlySalary:35000,marketValue:9500000,contractUntilSeason:9,money:190000}
 const season={season:6,age:21,club:c.club,goals:9,assists:5,matches:23,champion:false,salary:420000}
 const market=generateMarket(c,season), offer=market.offers.find(o=>o.kind==='transfer')
 assert.ok(offer.fee>0)
 const signed=resolveMarket({...c,pendingMarket:market},offer.id)
 assert.equal(signed.monthlySalary,offer.salary)
 assert.equal(signed.money,c.money+offer.bonus-Math.round(offer.bonus*.07))
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})

test('valor acompanha fase e vitrine, sem valor automático por salário, título ou idade',()=>{
 const c={previous:8000000,age:25,overall:83,previousOverall:79,level:4,club:clubById('flamengo'),
  expectedContribution:.45,goals:17,assists:8,matches:29,minutes:2500,discipline:78,reputation:78,caps:5}
 const form=nextCareerValuation(c)
 assert.ok(form>c.previous)
 assert.ok(nextCareerValuation({...c,champion:true})-form<c.previous*.10)
 assert.ok(nextCareerValuation({...c,age:37,overall:72,goals:0,assists:0,matches:4,minutes:190,gamesMissed:10,relegated:true,injured:true})<c.previous)
 assert.ok(nextCareerValuation({...c,club:clubById('liverpool'),level:5})>=form)
 const high={...c,previous:55000000,age:23,level:6,overall:98,previousOverall:95,club:clubById('man-city')}
 assert.ok(nextCareerValuation(high)>65000000)
})

test('carreira antiga mantém dados já registrados e propostas abertas exatas',()=>{
 const base=createCareer('Atleta','Volante','rapido',19,'Atleta','Direita',7,'santos')
 const season={season:3,age:18,club:base.club,goals:1,assists:4,matches:22,champion:false,salary:30000}
 const open=generateMarket(base,season)
 const saved={...base,monthlySalary:12450,money:60000,marketValue:340000,contractUntilSeason:7,pendingMarket:open}
 const reloaded=JSON.parse(JSON.stringify(saved))
 assert.ok(validCareer(reloaded))
 assert.equal(careerMarketValue(reloaded),340000)
 assert.deepEqual(reloaded.pendingMarket,open)
 const updated=updateMarketValue(reloaded,season)
 assert.equal(updated.money,saved.money)
 assert.equal(updated.monthlySalary,saved.monthlySalary)
 assert.equal(updated.contractUntilSeason,saved.contractUntilSeason)
 assert.deepEqual(updated.pendingMarket,open)
 assert.equal(updated.valueHistory.at(-1).previousValue,340000)
})

test('27 anos, Overall 75 e temporada de 49 jogos no Atlético: a estimativa reage à produção sem indexar o salário',()=>{
 const base=createCareer('Atleta','Segundo atacante','rapido',22,'Atleta','Direita',91,'atletico')
 const career={...base,age:27,year:11,level:5,clubId:'atletico',club:'Atlético de Madrid',
  monthlySalary:379700,marketValue:7437000,contractUntilSeason:13,squadRole:'titular',
  stats:{...base.stats,talento:76,fisico:75,mental:75,disciplina:75,reputacao:62}}
 const report={season:11,age:27,club:career.club,goals:18,assists:11,matches:49,minutes:3920,champion:false,salary:4556400}
 const valued=updateMarketValue(career,report)
 assert.equal(valued.monthlySalary,379700)
 assert.equal(valued.contractUntilSeason,13)
 assert.equal(valued.valueHistory.at(-1).previousValue,7437000)
 assert.ok(valued.marketValue>=10000000&&valued.marketValue<=17000000)
 assert.equal(valued.marketValue,updateMarketValue({...career,monthlySalary:990000},report).marketValue)
 assert.ok(valued.marketValue>updateMarketValue(career,{...report,goals:1,assists:1,matches:7,minutes:430}).marketValue)
 assert.ok(valued.marketValue>updateMarketValue({...career,marketValue:1700000},report).marketValue)
 assert.ok(updateMarketValue({...career,marketValue:1700000},report).marketValue>5000000)
 assert.equal(valued.marketValue,updateMarketValue({...career,clubId:undefined},report).marketValue)
 const player={age:27,overall:75,form:20,matches:49,prestige:4,fame:4,caps:0}
 const realMadrid=quote('real-madrid',player,{valuation:valued.marketValue,role:'Opção de elenco'})
 const gulfOffer=quote('ksa-al-ittihad',player,{valuation:valued.marketValue})
 assert.ok(realMadrid.salary<valued.marketValue&&gulfOffer.salary<valued.marketValue)
 assert.ok(realMadrid.salary<quote('real-madrid',player,{valuation:valued.marketValue,role:'Para o time titular'}).salary)
})

test('a proteção de cotações mensais absurdas não limita por ano nem altera passe livre, veterano ou DP',()=>{
 const lowValuation=475500
 const paid=quote('real-madrid',established,{valuation:lowValuation})
 const free=quote('real-madrid',established,{valuation:lowValuation,remaining:0})
 assert.ok(paid.salary>0&&paid.salary<=lowValuation)
 assert.ok(paid.salary*12>lowValuation,'salário anual e avaliação do passe medem coisas diferentes')
 assert.ok(free.salary>paid.salary)
 assert.equal(free.fee,0)
 for(const id of ['ksa-al-hilal','mls-inter-miami','real-madrid']){
  const a=quote(id,veteran,{valuation:lowValuation,dp:true})
  const b=quote(id,veteran,{valuation:17000000,dp:true})
  assert.equal(a.salary,b.salary)
 }
 const eredivisie=quote('ned-az',{...established,nationality:'Brasil'},{valuation:175000})
 assert.equal(eredivisie.salary,230000,'o piso da liga não é reduzido por uma avaliação antiga')
})
