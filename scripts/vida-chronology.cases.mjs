import test from 'node:test'
import assert from 'node:assert/strict'
import { activateCareerChronology,ageAfterSeason,careerUiAge,careerUiSeason,closedSeasonForPhase,marketOpenForProfessional } from '../src/vida-de-craque/career-chronology.ts'
import { acknowledgeNews,createCareer,earlyForeignOfferFor,rapidSeasonMatch,rapidSeasonOffice,resolveRoleDecision,resolveRapidSeasonMatch,resolveRapidSeasonOffice,resolveRapidSeasonPersonal } from '../src/vida-de-craque/engine.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { goalMomentFor, queueOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { simulateSeason } from '../src/vida-de-craque/season-simulation.ts'

test('decisões entre temporadas não duplicam aniversário e resultados mostram a idade do calendário encerrado',()=>{
 assert.equal(closedSeasonForPhase({year:0,phase:0},1,22),0)
 assert.equal(closedSeasonForPhase({year:0,phase:1},2,22),1)
 assert.equal(closedSeasonForPhase({year:0,phase:10},11,22),1)
 assert.equal(closedSeasonForPhase({year:3,phase:1},2,22),3)
 assert.equal(ageAfterSeason({age:16,year:0,startAge:16},0),16)
 const base=createCareer('Lia','Centroavante','rapido',7)
 const closed={...base,age:17,year:1,seasonHistory:[{season:1,age:16}],pendingNews:{press:{season:1}}}
 assert.equal(careerUiSeason(closed),1)
 assert.equal(careerUiAge(closed),16)
 assert.equal(careerUiSeason({...closed,pendingNews:undefined}),2)
 assert.equal(careerUiAge({...closed,pendingNews:undefined}),17)
})
test('primeiro contrato fica antes de mercado externo e o ano profissional não usa calendário de base',()=>{
 let c=activateCareerChronology(createCareer('Iara','Centroavante','rapido',4,'','Direita',10,'flamengo','Brasil',16))
 c=acknowledgeNews(resolveRoleDecision(c,'disputar'))
 for(let season=1;season<=3;season++){
  assert.equal(c.age,15+season)
  if(season<=2){
   assert.equal(marketOpenForProfessional(c),false)
   assert.equal(earlyForeignOfferFor(c),undefined)
  }
  if(rapidSeasonPersonal(c))c=acknowledgeNews(resolveRapidSeasonPersonal(c,0))
  const office=rapidSeasonOffice(c)
  if(season===3)assert.equal(office?.id,'primeiro-contrato')
  if(office)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
  const m=rapidSeasonMatch(c)
  c=acknowledgeNews(resolveRapidSeasonMatch(c,m.kind==='play'?m.options[0].id:'automatico'))
  assert.equal(c.year,season)
  assert.equal(c.age,16+season)
  const last=c.seasonHistory.at(-1)
  assert.equal(last.age,15+season)
  assert.equal(last.squadTrack,season<3?'academy':'senior')
 }
 assert.equal(c.professionalContractSeason,3)
 assert.ok(marketOpenForProfessional(c))
})
test('primeiro gol novo exige uma partida que realmente gerou gol e minutos',()=>{
 const base=createCareer('Lia','Centroavante','rapido',17)
 const template={...base,year:1,age:17,goals:1}
 const row={club:base.club,season:1,age:16,squadTrack:'academy',goals:1,matches:18}
 assert.equal(goalMomentFor(base,{...template,seasonHistory:[row]}),undefined)
 const actual=simulateSeason({clubName:base.club,squadTrack:'academy',age:16,role:'titular',quality:.75,fitness:75,
  discipline:70,clubTier:3,trust:75,goalsPer90:1,assistsPer90:.3},()=>.75)
 assert.ok(actual.scoringAppearances?.length)
 const appearance=actual.scoringAppearances[0]
 const result=goalMomentFor(base,{...template,goals:actual.goals,seasonHistory:[{...row,...actual}]})
 assert.deepEqual(result.calendarMatch,appearance)
 assert.ok(result.calendarMatch.minutes>0&&result.calendarMatch.goals>0)
})

test('idade de save antigo não retrocede e mercado ainda mostra a idade da temporada encerrada',()=>{
 assert.equal(ageAfterSeason({age:23,year:3,startAge:16},4),24)
 const base=createCareer('Lia','Centroavante','rapido',7)
 const closed={...base,age:17,year:1,seasonHistory:[{season:1,age:16}],pendingMarket:{season:1}}
 assert.equal(careerUiSeason(closed),1)
 assert.equal(careerUiAge(closed),16)
})

test('primeiro gol do Rápido usa exatamente o adversário, minuto e placar gravados pela partida',async()=>{
 const {collectPressFacts}=await import('../src/vida-de-craque/press-facts.ts')
 let target
 for(let seed=1;seed<=65&&!target;seed++){
  let c=activateCareerChronology(createCareer('Atleta','Centroavante','rapido',seed,'','Direita',9,'flamengo','Brasil',16))
  c=acknowledgeNews(resolveRoleDecision(c,'disputar'))
  if(rapidSeasonPersonal(c))c=acknowledgeNews(resolveRapidSeasonPersonal(c,0))
  if(rapidSeasonOffice(c))c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
  const fixture=rapidSeasonMatch(c)
  const closed=queueOfflineGoalMoment(c,resolveRapidSeasonMatch(c,fixture.kind==='play'?fixture.options[0].id:'automatico'))
  if(closed.pendingGoalMoment?.calendarMatch?.match)target=closed
 }
 assert.ok(target,'uma carreira registrou o primeiro gol em jogo de calendário')
 const m=target.pendingGoalMoment
 const recorded=target.seasonHistory.at(-1).scoringAppearances.find(r=>r.round===m.calendarMatch.round&&r.competition===m.calendarMatch.competition)
 assert.deepEqual(m.calendarMatch,recorded)
 assert.equal(m.opponent,recorded.match.opponent)
 assert.equal(m.minute,recorded.match.minute)
 assert.deepEqual([m.scoreUs,m.scoreThem],[recorded.match.we,recorded.match.they])
 assert.ok(recorded.match.we>=recorded.goals)
 const fact=collectPressFacts({...target,pendingGoalMoment:undefined}).find(x=>x.kind==='first-goal')
 assert.equal(fact.opponent,m.opponent)
 assert.equal(fact.details.goalMinute,m.minute)
 assert.deepEqual(fact.details.score,{home:m.scoreUs,away:m.scoreThem})
})

test('aposentadoria deixa o legado acessível sem repedir a coletiva ou a comemoração residuais',async()=>{
 const {retireCareer}=await import('../src/vida-de-craque/engine.ts')
 const {createProfessionalCareer,professionalDecision}=await import('../src/vida-de-craque/professional-career.ts')
 const {queuePostMatchPress}=await import('../src/vida-de-craque/post-match-press.ts')
 const c=createCareer('Lia','Centroavante','lenda',21)
 const old={...createProfessionalCareer(c,true),career:{...c,year:18,age:34,pendingPostMatchPress:{season:18},pendingGoalMoment:{season:18},completed:true}}
 assert.equal(professionalDecision({...old,pendingCelebration:{season:18}}),null)
 const retired=retireCareer({...old.career,completed:false})
 assert.ok(retired.completed)
 assert.equal(retired.pendingPostMatchPress,undefined)
 assert.equal(retired.pendingGoalMoment,undefined)
 assert.equal(retired.newsArchive.at(-1).eventId,'aposentadoria')
 assert.equal(queuePostMatchPress({...retired,year:17},retired),retired)
})
