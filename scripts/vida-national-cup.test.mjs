import assert from 'node:assert/strict'
import test from 'node:test'
import {clubById,clubByName} from '../src/vida-de-craque/clubs.ts'
import {nationalCupRun,knockoutWinChance} from '../src/vida-de-craque/national-cup.ts'
import {createCupFinalFixture,playMoment} from '../src/vida-de-craque/matches.ts'
import * as E from '../src/vida-de-craque/engine.ts'
import {createSeasonReport} from '../src/vida-de-craque/progression.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'

function team(id,seed){
 const club=clubById(id)
 return {seed,clubId:id,club:club.name}
}
function cupResult(fixture){
 for(const choice of ['equilibrar','atacar','equilibrar'])fixture=playMoment(fixture,choice,75,74,70,false)
 return fixture
}
test('simulações francesas de mata-mata: o favorito chega mais longe, e a zebra ainda ganha',()=>{
 const tallies={}
 for(const id of ['fra-lehavre','fra-paris-fc','psg']){
  let finals=0,wins=0,upsets=0
  const opposing=new Set()
  const SAMPLE=1024
  for(let i=0;i<SAMPLE;i++){
   const season=3+i%21,seed=Math.imul(i+1,2654435761)>>>0,c=team(id,seed)
   const run=nationalCupRun(c,season)
   assert.deepEqual(nationalCupRun(JSON.parse(JSON.stringify(c)),season),run)
   assert.ok(run.matches>=1&&run.matches<=Math.ceil(Math.log2(16)))
   if(!run.finalOpponent)continue
   finals++;opposing.add(run.finalOpponent.id)
   assert.equal(run.finalOpponent.country,'França')
   assert.notEqual(run.finalOpponent.id,id)
   const fixture=createCupFinalFixture(seed,season,c.club,run.finalOpponent,run.matches)
   const score=cupResult(fixture)
   assert.ok(score.finalWinner)
   assert.equal(score.standings.length,0)
   if(score.finalWinner==='athlete-club'){wins++;upsets+=Number(run.finalOpponent.tier>clubById(id).tier)}
  }
  assert.ok(opposing.size>=3)
  tallies[id]={wins,finals,upsets}
 }
 for(const id of ['fra-lehavre','fra-paris-fc']){
  const weak=tallies[id],strong=tallies.psg
  assert.ok(weak.finals>10&&weak.finals<strong.finals/2,JSON.stringify(tallies))
  assert.ok(weak.upsets>0&&weak.wins<100&&weak.wins<strong.wins/3,JSON.stringify(tallies))
 }
 assert.ok(tallies.psg.wins<tallies.psg.finals,'Nem o PSG ganha todos os jogos')
 assert.ok(knockoutWinChance(2,6)<knockoutWinChance(6,2))
 if(process.env.VIDA_CUP_AUDIT)console.log(JSON.stringify(tallies))
})

function ready(seed,id='fra-lehavre',year=8){
 const club=clubById(id)
 let c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(E.activateCareerVariety(E.activateStoryPack(
  E.createCareer('Taylor','Centroavante','rapido',seed,'Ribeiro','Direita',19,id,'França')))))))
 c=E.acknowledgeNews(E.resolveRoleDecision(c,'disputar'),true)
 c={...c,year,phase:year,age:16+year,club:club.name,clubId:club.id,level:club.tier,
  squadRole:'titular',coachTrust:84,professionalContractSeason:2,contractUntilSeason:year+3,
  stats:{...c.stats,talento:75,fisico:76,mental:77,disciplina:85},
  rapidPersonalSeason:year+1,rapidSignatures:{distance:true,luxury:true,vip:true}}
 for(let i=0;i<6&&E.rapidSeasonOffice(c);i++)c=E.acknowledgeNews(E.resolveRapidSeasonOffice(c,0),true)
 assert.ok(E.validCareer(JSON.parse(JSON.stringify(c))))
 return c
}
test('Rápido francês joga só finais conquistadas no mata-mata e não troca o resultado da liga',()=>{
 let finals=0,league=0,titles=0,losses=0,onField=0
 for(let i=1;i<=140;i++){
  const c=ready(Math.imul(i,1640531527)>>>0,'fra-lehavre',6+(i%10))
  const season=c.year+1
  const path=nationalCupRun(c,season)
  const projected=E.rapidSeasonMatch(c)
  assert.ok(projected)
  const isFinal=projected.fixture.competition==='cup'
  assert.equal(E.upcomingFeaturedCupFinal(c),!!path.finalOpponent)
  assert.equal(isFinal,!!path.finalOpponent,JSON.stringify({seed:c.seed,season}))
  if(isFinal){
   finals++
   assert.equal(projected.fixture.opponent,path.finalOpponent.name)
   assert.equal(projected.fixture.round,path.matches)
   if(projected.kind==='play')onField++
  }else league++
  const outcome=E.resolveRapidSeasonMatch(c,projected.options.at(-1)?.id??'automatico')
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(outcome))))
  assert.equal(outcome.year,season)
  const summary=outcome.seasonHistory.at(-1),report=outcome.seasonReports.at(-1),match=outcome.matchHistory.at(-1)
  assert.equal(summary.calendar.cup,path.matches)
  assert.equal(report.competitions[0].champion,summary.champion)
  const cup=report.competitions.find(x=>x.name==='Copa da França')
  assert.ok(cup)
  assert.equal(cup.champion,isFinal&&match.finalWinner==='athlete-club')
  assert.equal(cup.result,!isFinal?'Participação':cup.champion?'Campeão':'Vice-campeão')
  if(isFinal){
   assert.equal(outcome.leaguePoints,c.leaguePoints)
   assert.equal(match.points,0)
   assert.equal(summary.cupFinal.won,cup.champion)
   if(cup.champion)titles++;else losses++
  }else assert.equal(summary.cupFinal,undefined)
 }
 assert.ok(finals>5&&league>95&&onField>1&&titles>0&&losses>0,JSON.stringify({finals,league,titles,losses,onField}))
 if(process.env.VIDA_CUP_AUDIT)console.log(JSON.stringify({sample:140,finals,league,titles,losses,onField}))
})

test('relatório nunca transforma uma rodada normal ou a quantidade de partidas em uma Copa',()=>{
 const c=ready(3),base={season:9,age:24,club:c.club,squadTrack:'senior',salary:25000,matches:20,minutes:1150,
  goals:5,assists:3,champion:true,calendar:{cup:5,league:34,continental:0}}
 for(let seed=1;seed<=70;seed++){
  const report=createSeasonReport({...c,seed},base)
  assert.equal(report.competitions[0].champion,true)
  assert.deepEqual(report.competitions[1],{name:'Copa da França',result:'Participação',champion:false})
 }
 const finalist=createSeasonReport(c,{...base,cupFinal:{won:false,opponent:clubByName('Paris Saint-Germain').name,penalties:true}})
 assert.equal(finalist.competitions[0].champion,true)
 assert.equal(finalist.competitions[1].result,'Vice-campeão')
})
