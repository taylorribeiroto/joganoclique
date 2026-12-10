import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById, clubByName } from '../src/vida-de-craque/clubs.ts'
import { careerClub, validBrazilDivisions, withBrazilDivisionMove } from '../src/vida-de-craque/brazil-divisions.ts'
import { acknowledgeNews, createCareer, decide, generateMarket, rapidSeasonMatch, resolveRapidSeasonMatch, resolveRapidSeasonOffice, rapidSeasonOffice, resolveMarket, validCareer } from '../src/vida-de-craque/engine.ts'
import { createSeasonReport } from '../src/vida-de-craque/progression.ts'
import { collectEditorialFacts } from '../src/vida-de-craque/press-pacing.ts'
import { featuredMatchRivals } from '../src/vida-de-craque/rival-transfers.ts'

function ready(seed,club='santos',quality=52,mode='rapido'){
 const base=createCareer('Alex Teste','Centroavante',mode,seed,'ALEX','Direita',9,club,'Brasil',16)
 return {...base,age:19,year:3,phase:mode==='rapido'?3:4,pendingRoleDecision:false,
  coachTrust:quality,squadRole:quality>70?'titular':'disputa',rapidPersonalSeason:mode==='rapido'?4:undefined,
  stats:{talento:quality,fisico:quality,disciplina:quality,mental:quality,reputacao:48,familia:65}}
}
const toSummary=(c,champion=false)=>({season:4,age:c.age,club:c.club,matches:25,goals:4,assists:3,minutes:1150,champion,salary:30000})
const event={id:'auditoria-temporada',title:'Fechar a temporada',story:'Escolha de teste.',choices:[{label:'Continuar',description:'Fechar a temporada',effects:{}}]}

function closeRapid(c){
 const office=rapidSeasonOffice(c)
 if(office)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
 const round=rapidSeasonMatch(c)
 assert.ok(round)
 return {round,next:resolveRapidSeasonMatch(c,round.options[0]?.id??'automatico')}
}

test('promoção e rebaixamento valem no Brasil profissional, não na base, MLS ou ligas de divisão única',()=>{
 let relegations=0,promotions=0
 for(let seed=1;seed<=200;seed++){
  const a=ready(seed),b=ready(seed,'brasil-b5')
  const r=createSeasonReport(a,toSummary(a))
  if(r.leagueStatus==='Rebaixado'){
   relegations++
   assert.deepEqual(r.divisionMove,{from:'Brasileirão',to:'Série B'})
  }
  const promotion=createSeasonReport(b,toSummary(b,true))
  if(promotion.divisionMove)promotions++
  assert.equal(promotion.leagueStatus,'Campeão')
  assert.equal(promotion.competitions[0].name,'Série B')
  assert.equal(createSeasonReport(b,toSummary(b)).divisionMove,undefined)
  for(const current of [{...a,age:18},ready(seed,'ajax'),ready(seed,'mls-toronto')]){
   const none=createSeasonReport(current,toSummary(current))
   assert.equal(none.divisionMove,undefined)
   assert.notEqual(none.leagueStatus,'Rebaixado')
  }
  assert.equal(createSeasonReport({...b,age:18},toSummary({...b,age:18},true)).divisionMove,undefined)
 }
 assert.ok(relegations>2)
 assert.equal(promotions,200)
})
test('carreira atualiza de verdade no Rápido: o atual resultado fica na A e o calendário seguinte passa à B',()=>{
 let found
 for(let seed=1;seed<=200;seed++){
  const before=ready(seed,'santos',42)
  const {next,round}=closeRapid(before)
  if(next.seasonReports.at(-1)?.divisionMove?.to==='Série B'){found={before,next,round};break}
 }
 assert.ok(found)
 const {before,next,round}=found
 assert.equal(clubByName(round.fixture.opponent).league,'Brasileirão')
 assert.equal(next.seasonReports.at(-1).competitions[0].name,'Brasileirão')
 assert.equal(careerClub(next).league,'Série B')
 assert.equal(clubById('santos').league,'Brasileirão')
 assert.equal(next.level,before.level-1)
 assert.equal(next.year,before.year+1)
 assert.equal(next.phase,before.phase+1)
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
 assert.ok(collectEditorialFacts(next).some(f=>f.headline==='Santos é rebaixado à Série B'))
 const market=generateMarket(next,next.seasonHistory.at(-1))
 assert.equal(market.offers.find(o=>o.isStay).league,'Série B')
 assert.equal(market.offers.find(o=>o.isStay).level,next.level)
 const stay=resolveMarket({...next,pendingMarket:market},'stay')
 assert.equal(careerClub(stay).league,'Série B')
 const later={...acknowledgeNews(stay),pendingGoalMoment:undefined,rapidPersonalSeason:stay.year+1}
 const laterRound=rapidSeasonMatch(later)
 assert.ok(laterRound)
 for(const row of laterRound.fixture.standings){
  const id=clubByName(row.club)?.id
  assert.equal(careerClub({clubId:id,brazilDivisions:later.brazilDivisions}).league,'Série B',row.club)
 }
 const closed=resolveRapidSeasonMatch(later,laterRound.options[0]?.id??'automatico')
 assert.equal(closed.seasonHistory.at(-1).calendar.continental,0)
})
test('campeão sobe sem contar duas taças e pode seguir jogando na nova liga após salvar',()=>{
 let found
 for(let seed=1;seed<=200;seed++){
  const before=ready(seed,'brasil-b5',91,'carreira')
  const next=decide(before,0,{eventOverride:event})
  if(next.seasonReports.at(-1)?.divisionMove?.to==='Brasileirão'){found={before,next};break}
 }
 assert.ok(found)
 const {before,next}=found,report=next.seasonReports.at(-1)
 assert.equal(next.trophies-before.trophies,report.competitions.filter(x=>x.champion).length)
 assert.equal(report.leagueStatus,'Campeão')
 assert.equal(report.competitions[0].name,'Série B')
 assert.equal(careerClub(next).league,'Brasileirão')
 assert.equal(next.level,before.level+1)
 assert.ok(collectEditorialFacts(next).some(f=>f.headline==='Goiás é campeão da Série B e sobe à Série A'))
 const restored=JSON.parse(JSON.stringify(next))
 assert.ok(validCareer(restored))
 assert.equal(careerClub(restored).league,'Brasileirão')
 assert.equal(clubById('brasil-b5').league,'Série B')
 const returnToB=withBrazilDivisionMove(restored,{from:'Brasileirão',to:'Série B'})
 assert.equal(returnToB.brazilDivisions,undefined)
 assert.equal(returnToB.level,before.level)
 assert.deepEqual(returnToB.seasonReports,next.seasonReports)
 assert.equal(validBrazilDivisions({ajax:'Série B'}),false)
 assert.equal(validBrazilDivisions({santos:'Série C'}),false)
})
test('clássicos de liga acompanham as divisões sem mudar a configuração de outras carreiras',()=>{
 const santos=ready(1)
 assert.ok(featuredMatchRivals(santos).some(r=>r.club.id==='palmeiras'))
 const moved=withBrazilDivisionMove(santos,{from:'Brasileirão',to:'Série B'})
 assert.ok(!featuredMatchRivals(moved).some(r=>r.club.id==='palmeiras'))
 const together={...moved,brazilDivisions:{...moved.brazilDivisions,palmeiras:'Série B'}}
 assert.ok(featuredMatchRivals(together).some(r=>r.club.id==='palmeiras'&&r.club.league==='Série B'))
 assert.ok(featuredMatchRivals(santos).some(r=>r.club.id==='palmeiras'&&r.club.league==='Brasileirão'))
})
