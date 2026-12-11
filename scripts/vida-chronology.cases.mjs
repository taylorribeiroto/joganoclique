import test from 'node:test'
import assert from 'node:assert/strict'
import { activateCareerChronology,ageAfterSeason,careerUiAge,careerUiSeason,closedSeasonForPhase,marketOpenForProfessional } from '../src/vida-de-craque/career-chronology.ts'
import { acknowledgeNews,createCareer,earlyForeignOfferFor,rapidSeasonMatch,rapidSeasonOffice,resolveRoleDecision,resolveRapidSeasonMatch,resolveRapidSeasonOffice,resolveRapidSeasonPersonal } from '../src/vida-de-craque/engine.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { goalMomentFor } from '../src/vida-de-craque/goal-moments.ts'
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
