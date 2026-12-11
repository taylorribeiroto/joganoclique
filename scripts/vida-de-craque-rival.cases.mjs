import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, canRetireCareer, createCareer, decideVeteran, random,
 resolveRivalWindow, rivalWindowFor, totalSteps, validCareer, veteranEvent, veteranStage } from '../src/vida-de-craque/engine.ts'
import { clubRivals } from '../src/vida-de-craque/rival-transfers.ts'
import { simulateSeason } from '../src/vida-de-craque/season-simulation.ts'

function readyVeteran(seed=50){
 const c=createCareer('Teste do clássico','Centroavante','carreira',seed,'TESTE','Direita',9,'flamengo')
 return {...c,age:34,year:18,phase:totalSteps(c),veteranPreparationYear:18,stats:{talento:83,fisico:82,mental:84,reputacao:62,familia:63,disciplina:86},
  squadRole:'disputa',coachTrust:65,fame:121,prestigePoints:25,
  seasonHistory:[{season:18,age:33,club:'Flamengo',matches:32,minutes:2100,goals:15,assists:7,champion:false,salary:150000}],monthlySalary:150000,contractUntilSeason:20,pendingRoleDecision:false}
}
test('o primeiro e segundo turnos somam um calendário normal, sem partidas extras',()=>{
 const data={age:34,role:'titular',quality:.79,fitness:75,discipline:76,clubLeague:'Brasileirão',clubTier:4,trust:78,goalsPer90:.45,assistsPer90:.2}
 const [all,first,second]=[undefined,'first','second'].map(segment=>simulateSeason({...data,segment},random(77)))
 for(const k of ['clubMatches','matches','starts','minutes','gamesMissed','goals','assists'])assert.equal(all[k],first[k]+second[k])
 assert.equal(first.calendar.league,19)
 assert.equal(second.calendar.league,19)
})
test('proposta rival do Flamengo chega no meio do ano, troca o clube e preserva os jogos e salários de cada turno',()=>{
 const starter=readyVeteran()
 assert.equal(veteranStage(starter),2)
 const w=rivalWindowFor(starter)
 assert.ok(w)
 assert.ok(['Vasco da Gama','Fluminense'].includes(w.offer.club))
 assert.equal(w.firstHalf.calendar.league,19)
 assert.ok(w.offer.fee>0)
 assert.deepEqual(rivalWindowFor(JSON.parse(JSON.stringify(starter))),w)
 assert.equal(rivalWindowFor({...starter,veteranPreparationYear:undefined}),undefined)
 const signed=resolveRivalWindow(starter,'accept')
 assert.equal(signed.age,34)
 assert.equal(signed.year,18)
 assert.equal(signed.club,w.offer.club)
 assert.equal(signed.monthlySalary,w.offer.salary)
 assert.equal(signed.goals,starter.goals)
 assert.ok(signed.fame>starter.fame&&signed.stats.reputacao<starter.stats.reputacao)
 assert.ok(signed.money-starter.money<=w.offer.bonus,'taxa não é renda do jogador')
 assert.equal(canRetireCareer(signed),false)
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
 const playing=acknowledgeNews(signed)
 assert.equal(rivalWindowFor(playing),undefined)
 const season=decideVeteran(playing,0)
 const final=season.seasonHistory.at(-1)
 assert.equal(season.age,35)
 assert.equal(season.rivalSeason,undefined)
 assert.deepEqual(final.clubSpells.map(x=>x.club),['Flamengo',w.offer.club])
 assert.deepEqual(final.clubSpells[0],
  {club:'Flamengo',matches:w.firstHalf.matches,minutes:w.firstHalf.minutes,goals:w.firstHalf.goals,assists:w.firstHalf.assists,leagueProduction:w.firstHalf.leagueProduction})
 for(const k of ['matches','minutes','goals','assists'])assert.equal(final[k],final.clubSpells[0][k]+final.clubSpells[1][k])
 for(const k of ['goals','assists'])assert.equal(final.leagueProduction[k],final.clubSpells[0].leagueProduction[k]+final.clubSpells[1].leagueProduction[k])
 assert.equal(final.calendar.league,38)
 assert.equal(final.salary,(starter.monthlySalary+w.offer.salary)*6)
 assert.ok(validCareer(JSON.parse(JSON.stringify(season))))
})
test('recusar ou negociar não transfere o atleta às escondidas; rivalidade só na mesma liga',()=>{
 assert.equal(clubRivals({club:'Grêmio',clubId:'gremio'}).length,0,'Inter está na Série B do catálogo')
 let revised=0,withdrawn=0
 for(let seed=1;seed<=35;seed++){
  const c=readyVeteran(seed)
  const w=rivalWindowFor(c)
  const stay=resolveRivalWindow(c,'decline')
  assert.equal(stay.club,c.club)
  assert.equal(stay.monthlySalary,c.monthlySalary)
  assert.equal(stay.year,c.year)
  assert.ok(stay.coachTrust>c.coachTrust)
  assert.equal(rivalWindowFor(acknowledgeNews(stay)),undefined)
  const negotiation=resolveRivalWindow(c,'counter')
  assert.equal(negotiation.club,c.club)
  assert.equal(negotiation.money,c.money)
  assert.ok(validCareer(negotiation))
  const next=rivalWindowFor(JSON.parse(JSON.stringify(negotiation)))
  if(next){revised++;assert.equal(next.offer.id,w.offer.id);assert.ok(next.offer.salary>w.offer.salary&&next.revised)
   assert.deepEqual(next.firstHalf,w.firstHalf);assert.throws(()=>resolveRivalWindow(negotiation,'counter'),/respondeu/)}
  else{withdrawn++;assert.match(negotiation.pendingNews.headline,/contraproposta/)}
 }
 assert.ok(revised>0&&withdrawn>0)
})
