import assert from 'node:assert/strict'
import test from 'node:test'
import {
 acknowledgeNews, activateCareerVariety, activateStoryPack, applyCareerSideDecision,
 createCareer, rapidSeasonMatch, rapidSeasonOffice, resolveRapidSeasonOffice, resolveRapidSeasonMatch, validCareer,
} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,fieldRoleEventFor} from '../src/vida-de-craque/life-career.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {createFixture,matchPoints,playMoment} from '../src/vida-de-craque/matches.ts'
import {createSeasonReport} from '../src/vida-de-craque/progression.ts'
import {careerShirtNumber,fieldMatchScene,fieldSummary,fieldSuspendedGames,fieldTraits,isOfficialKicker,recordFieldMatch} from '../src/vida-de-craque/field-career.ts'
import {simulateSeason} from '../src/vida-de-craque/season-simulation.ts'
import {validMatchView,fullMatchView} from '../src/vida-de-craque/professional-matches.ts'
import {createProfessionalCareer,professionalDecision,applyProfessionalChoice,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

const assertSave=c=>assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
function player(seed=7,year=8){
 const c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(createCareer(
  'Davi Chagas','Centroavante','rapido',seed,'','Direita',11,'flamengo','Brasil',16,
 )))))))
 return {...c,year,age:16+year,phase:year,pendingRoleDecision:false,squadRole:'titular',coachTrust:88,
  professionalContractSeason:3,contractUntilSeason:year+3,evolution:{...c.evolution,seasonOverall:72,potential:85},
  stats:{...c.stats,talento:78,fisico:73,mental:81,disciplina:89},marketValue:2_000_000,money:1_000_000}
}
function kickoff(c,seed=c.seed){
 return createFixture(seed,c.year+1,c.club,c.level,c.clubId,undefined,c.brazilDivisions)
}

test('camisa 10 e cobrador oficial são confirmados na carreira e não acompanham o atleta no outro clube',()=>{
 const player0=player()
 const ten=fieldRoleEventFor(player0)
 assert.equal(ten?.id,'vida-ligada-pro-arc-camisa-dez')
 const declined=applyCareerSideDecision(player0,ten,1,-709)
 assert.equal(fieldSummary(declined).shirtTen,false)
 assert.equal(careerShirtNumber(declined),11)
 const accepted=acknowledgeNews(applyCareerSideDecision(player0,ten,0,-709))
 assertSave(accepted)
 assert.equal(careerShirtNumber(accepted),10)
 assert.ok(accepted.marketValue>player0.marketValue)
 const next={...accepted,year:9,age:25}
 const kick=fieldRoleEventFor(next)
 assert.equal(kick?.id,'vida-ligada-pro-arc-bola-parada')
 const chosen=acknowledgeNews(applyCareerSideDecision(next,kick,0,-710))
 assertSave(chosen)
 assert.ok(isOfficialKicker(chosen)&&fieldTraits(chosen).includes('Cobrador oficial'))
 const other={...chosen,club:'Outro Clube'}
 assert.equal(careerShirtNumber(other),11)
 assert.equal(isOfficialKicker(other),false)
 assert.ok(fieldSummary(other).shirtTen&&fieldSummary(other).kicker)
})

test('pênaltis reais separam marcada, perdida e autoria do companheiro',()=>{
 let scored=0,missed=0,delegated=0
 const c=player()
 for(let seed=1;seed<100;seed++){
  const opening=kickoff(c,Math.imul(seed,2654435761))
  const live=playMoment(opening,'equilibrar',78,75,70)
  if(fieldMatchScene(c,live)?.kind!=='penalty')continue
  const personal=playMoment(live,'penalti-assumir',78,75,70)
  const other=playMoment(live,'penalti-ceder',78,75,70)
  const l=personal.line.find(l=>l.fieldAction==='penalti-assumir')
  if(l.kind==='goal'){assert.equal(l.scorer,'athlete');scored++}
  else{assert.equal(l.scorer,undefined);missed++}
  if(other.line.some(l=>l.fieldAction==='penalti-ceder'&&l.kind==='goal'&&l.scorer==='teammate'))delegated++
 }
 assert.ok(scored&&missed&&delegated,{scored,missed,delegated})
})

test('cartão vermelho real gera multa, suspensão e manchete, sem volume extra de lesão',()=>{
 const c=player()
 let f
 for(let seed=1;seed<250&&!f;seed++){
  const live=playMoment(kickoff(c,Math.imul(seed,2654435761)),'equilibrar',78,75,70)
  if(fieldMatchScene(c,live)?.kind!=='referee')continue
  const resolved=playMoment(live,'arbitro-discutir',78,75,70)
  if(resolved.line.some(l=>l.card==='vermelho'))f=playMoment(resolved,'segurar',78,75,70,false)
 }
 assert.ok(f)
 const committed=recordFieldMatch({...c,year:f.season},f,true)
 const updated=committed.career
 assert.equal(fieldSummary(updated).dismissals,1)
 assert.equal(updated.injuries,c.injuries)
 assert.equal(fieldSuspendedGames(updated,f.season+1),2)
 assert.equal(fieldSuspendedGames(updated,f.season+2),0)
 assert.match(updated.finance.movements.at(-1).label,/multa/i)
 assert.ok(updated.money<c.money)
 assert.ok(committed.stories.some(n=>n.topic==='expulsao'))
 const result=simulateSeason({age:24,role:'titular',quality:.70,fitness:80,discipline:90,clubTier:3,trust:80,
  goalsPer90:.22,assistsPer90:.11,injuryGames:3,suspensionGames:2},()=>.35)
 assert.equal(result.suspensionGames,2)
 assert.equal(result.gamesMissed,3)
})

test('final de copa tem vencedor com placar amarrado e sem pontos na liga',()=>{
 const c=player()
 const f={...kickoff(c,999),competition:'cup',moment:2}
 const winner=playMoment(f,'equilibrar',60,70,80)
 assert.equal(matchPoints(winner),0)
 assert.ok(winner.finalWinner)
 assert.match(winner.line.at(-1).text,/vence a final/)
 const summary={season:c.year+1,age:c.age,club:c.club,squadTrack:'senior',salary:5000,matches:17,minutes:1111,
  goals:3,assists:2,calendar:{cup:4,league:38,continental:6},champion:false,
  cupFinal:{opponent:f.opponent,won:true,penalties:false}}
 assert.ok(createSeasonReport(c,summary).competitions.some(row=>row.name==='Copa Nacional'&&row.champion))
 assert.ok(createSeasonReport(c,{...summary,cupFinal:{...summary.cupFinal,won:false}}).competitions.some(row=>row.result==='Vice-campeão'))
 assert.ok(validMatchView(fullMatchView({...winner,points:0,playerGoals:0,playerAssists:0})))
})

test('Rápido usa novos lances no ponto certo, sem inventar gols, pontos ou aparição no banco',()=>{
 let matchFound=0,goalFound=0,cupFound=0
 for(let seed=1;seed<55;seed++){
  let c={...player(Math.imul(seed,3266489917)>>>0),rapidPersonalSeason:9,rapidSignatures:{distance:true,luxury:true,vip:true}}; for(let i=0;i<3&&rapidSeasonOffice(c);i++)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
  const game=rapidSeasonMatch(c)
  if(game?.kind!=='play'||game.options[0]?.id!=='decisivo-responsa')continue
  const done=resolveRapidSeasonMatch(c,'decisivo-responsa')
  assertSave(done)
  const match=done.matchHistory.at(-1)
  assert.equal(match.season,c.year+1)
  assert.ok(match.line.some(l=>l.fieldAction==='decisivo-responsa'&&l.minute===81))
  assert.equal(match.playerGoals,match.line.filter(l=>l.scorer==='athlete').length)
  if(match.competition==='cup')cupFound++
  if(match.playerGoals)goalFound++
  matchFound++
 }
 assert.ok(matchFound>0&&goalFound>0,JSON.stringify({matchFound,goalFound,cupFound}))
})

test('Profissional salva e retoma as novas ações em campo sem duplicar o placar',()=>{
 let encountered=0,full=0
 for(let seed=10;seed<60;seed++){
  const p=player(Math.imul(seed,1103515245)>>>0)
  const fresh=createProfessionalCareer({...p,mode:'lenda',decisionLimit:22},true)
  let s={...fresh,career:{...p,mode:'lenda',decisionLimit:22,medicalForecastSeason:9},
    seasonProgress:43,decisionCount:401}
  assert.ok(validProfessionalSave(s))
  for(let j=0;j<9&&s.career.year===8;j++){
   const d=professionalDecision(s)
   if(!d?.choices?.length)break
   const selected=d.choices.find(o=>/arbitro-discutir|decisivo-responsa|penalti-assumir|rival-provocar/.test(o.id))
   const choice=selected??d.choices[0]
   if(selected)encountered++
   s=JSON.parse(JSON.stringify(applyProfessionalChoice(s,choice.id,true)))
   assert.ok(validProfessionalSave(s),'save válido para '+choice.id)
  }
  if(s.career.year===9){
   assert.equal(s.career.matchHistory.filter(m=>m.season===9).length,1)
   assert.equal(s.career.seasonReports.filter(r=>r.season===9).length,1)
   full++
  }
 }
 assert.ok(encountered>0&&full>0,JSON.stringify({encountered,full}))
})
