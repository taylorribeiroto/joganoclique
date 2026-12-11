import assert from 'node:assert/strict'
import test from 'node:test'
import {
 acknowledgeNews,activeRecovery,applyCareerSideDecision,captaincyForChoice,continueVeteran,createCareer,currentEvent,decide,
 decideVeteran,playerOverall,resolveRoleDecision,totalSteps,validCareer,veteranEvent,
} from '../src/vida-de-craque/engine.ts'
import {
 applySportingDecision,medicalReturnEvent,recoveryDecision,RETURN_TO_PLAY_ID,SPORTING_CAPTAIN_EVENT_ID,
 sportingModifiers,storyFootballEvent,validSportingState,
} from '../src/vida-de-craque/story-football.ts'

const baseline=(seed=1,position='Meia central',club='santos')=>acknowledgeNews(resolveRoleDecision(
 createCareer('Atleta',position,'rapido',seed,'ATLETA','Direita',8,club),'disputar'))

const scenario=(seed,extra={})=>({...baseline(seed),age:29,year:13,phase:13,
 money:700000,coachTrust:64,squadRole:'disputa',
 stats:{talento:74,fisico:62,mental:70,reputacao:63,familia:68,disciplina:64},...extra})

const draw=(pick,predicate,create=(seed)=>scenario(seed))=>{
 for(let seed=1;seed<=300;seed++){
  const c=create(seed),event=pick(c)
  if(event&&predicate(event))return {c,event}
 }
 throw new Error('Nenhum cenário de jogador corresponde à amostra')
}

test('a posição muda a formação e os três estilos persistem e mudam a simulação',()=>{
 const positions={goleiro:'Goleiro',zaga:'Zagueiro',lado:'Ponta direita',meio:'Meia central',ataque:'Centroavante'}
 const labels=new Set()
 for(const [role,position] of Object.entries(positions)){
  const {c,event}=draw(c=>storyFootballEvent(c,e=>e.id.startsWith('story-campo-perfil-'),'regular'),
   e=>e.id==='story-campo-perfil-'+role,seed=>({...baseline(seed,position),age:18,phase:2,year:2}))
  labels.add(event.choices[1].label)
  assert.deepEqual(event.choices.map(x=>x.sporting.style),['forte','tecnico','agressivo'])
  for(const choice of event.choices){
   const state=applySportingDecision(c,choice.sporting)
   assert.equal(state.style,choice.sporting.style)
   assert.ok(validSportingState(JSON.parse(JSON.stringify(state)),c.year))
  }
 }
 assert.equal(labels.size,5)
 const c=scenario(3)
 const mods=style=>sportingModifiers(c,14,80,74,{style})
 assert.ok(mods('forte').minutes>mods('tecnico').minutes)
 assert.ok(mods('tecnico').assists>mods('agressivo').assists)
 assert.ok(mods('agressivo').goals>mods('tecnico').goals)
 assert.ok(mods('agressivo').wear>mods('forte').wear)
})

test('veteranos recebem opção entre força e ritmo de jogo, e entre mentoria e disputar a vaga',()=>{
 for(const [stage,id] of [['veteran-training','story-campo-ritmo-veterano'],['veteran-opening','story-campo-mentor-ou-vaga']]){
  const {event}=draw(c=>storyFootballEvent(c,e=>e.id===id,stage),e=>e.id===id,seed=>scenario(seed,{age:34,year:18,phase:17}))
  assert.equal(event.choices.length,3)
  assert.equal(new Set(event.choices.map(x=>x.footballPlan)).size,3)
  if(stage==='veteran-opening'){
   assert.ok(event.choices[0].coachTrust>0)
   assert.ok(event.choices[1].risk>.10)
   assert.equal(event.choices[0].footballPlan,'minutos')
   assert.equal(event.choices[1].footballPlan,'ritmo')
  }
  const young=scenario(4,{age:25})
  assert.equal(storyFootballEvent(young,x=>x.id===id,stage),undefined)
 }
})

test('preparador custa caixa, atrita com o clube e protege as duas temporadas seguintes',()=>{
 const id='story-campo-preparador'
 const only=c=>storyFootballEvent(c,x=>x.id===id,'veteran-opening')
 const {c,event}=draw(only,e=>e.id===id,seed=>scenario(seed,{age:34,year:18,phase:17}))
 assert.ok(event.choices[0].money<0)
 assert.ok(event.choices[0].coachTrust<0)
 assert.equal(event.choices[1].money,undefined)
 const state=applySportingDecision(c,event.choices[0].sporting)
 assert.equal(state.coachUntil,c.year+2)
 assert.ok(sportingModifiers(c,c.year+1,64,74,state).wear<1)
 assert.ok(sportingModifiers(c,c.year+2,64,74,state).coachActive)
 assert.equal(sportingModifiers(c,c.year+3,64,74,state).coachActive,false)
 assert.equal(only({...c,money:0}),undefined)
 assert.equal(only({...c,coachTrust:80}),undefined)
 assert.equal(only({...c,sportingState:state}),undefined)
 const veteran={...c,phase:totalSteps(c),age:34}
 const neutral=continueVeteran(veteran)
 const paid=continueVeteran({...veteran,sportingState:state})
 assert.equal(paid.stats.fisico,neutral.stats.fisico+1)
 assert.ok(validCareer(JSON.parse(JSON.stringify(paid))))
 assert.ok(!validCareer({...c,sportingState:{coachUntil:c.year+20}}))
})

test('a especialidade de faltas muda gols ou assistências reais condicionados à confiança',()=>{
 let direct=0,crosses=0,ordinaryGoals=0,ordinaryAssists=0
 for(let seed=1;seed<=35;seed++){
  const c=scenario(seed,{age:35,year:19,phase:17,coachTrust:92,squadRole:'titular'})
  const base=continueVeteran(c)
  const goals=continueVeteran({...c,sportingState:{freeKicks:'direta'}})
  const assists=continueVeteran({...c,sportingState:{freeKicks:'levantamento'}})
  assert.equal(goals.seasonHistory.at(-1).minutes,base.seasonHistory.at(-1).minutes)
  assert.equal(assists.seasonHistory.at(-1).matches,base.seasonHistory.at(-1).matches)
  assert.ok(goals.goals>=base.goals)
  assert.ok(assists.assists>=base.assists)
  ordinaryGoals+=base.goals; ordinaryAssists+=base.assists; direct+=goals.goals; crosses+=assists.assists
 }
 assert.ok(direct>ordinaryGoals+15)
 assert.ok(crosses>ordinaryAssists+15)
 assert.equal(sportingModifiers(scenario(1),14,48,74,{freeKicks:'direta'}).goalBonus,0)
 assert.equal(sportingModifiers(baseline(1,'Goleiro'),14,97,74,{freeKicks:'direta'}).goalBonus,0)
})

test('pedir a braçadeira pode ganhar a função no clube, mas não burla a avaliação',()=>{
 const c=scenario(8,{squadRole:'titular',coachTrust:92})
 assert.equal(captaincyForChoice(c,SPORTING_CAPTAIN_EVENT_ID,0).captainClub,c.club)
 assert.match(captaincyForChoice(c,SPORTING_CAPTAIN_EVENT_ID,0).detail,/virou capitão/)
 assert.equal(captaincyForChoice({...c,squadRole:'reserva'},SPORTING_CAPTAIN_EVENT_ID,0).captainClub,undefined)
 assert.equal(captaincyForChoice(c,SPORTING_CAPTAIN_EVENT_ID,1).captainClub,undefined)
})

test('a volta antecipada na simulação pode acelerar ou agravar a mesma lesão; esperar mantém o laudo',()=>{
 const previous={kind:'ankle',gamesRemaining:7,overallPenalty:5}
 const setback=recoveryDecision(previous,'adiantada',34,61,.01)
 const quick=recoveryDecision(previous,'adiantada',34,61,.99)
 const wait=recoveryDecision(previous,'integral',34,61,.01)
 assert.deepEqual([setback.recovery.gamesRemaining,quick.recovery.gamesRemaining,wait.recovery.gamesRemaining],[11,4,7])
 assert.deepEqual([setback.recovery.overallPenalty,quick.recovery.overallPenalty,wait.recovery.overallPenalty],[7,4,5])
 assert.ok(setback.setback&&!quick.setback&&!wait.setback)
 // Uma única decisão para a mesma lesão, mesmo depois de recarregar.
 assert.equal(medicalReturnEvent(scenario(12,{recovery:setback.recovery})),undefined)
 const c=scenario(12,{age:35,year:19,phase:17,veteranPreparationYear:19,recovery:previous})
 assert.equal(veteranEvent(c).id,RETURN_TO_PLAY_ID)
 const after=decideVeteran(c,0)
 assert.equal(after.seasonHistory.at(-1).gamesMissed,7)
 assert.equal(after.injuries,c.injuries)
 assert.equal(activeRecovery(after),undefined)
 assert.equal(after.previousOverall,playerOverall(c))
 assert.match(after.pendingNews.future,/integral/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(after))))
})

test('o ponta veterano pode se tornar armador, recebe custo temporário e depois muda seu jogo',async()=>{
 const {veteranRoleEvent,effectivePosition,veteranRoleLabel}=await import('../src/vida-de-craque/veteran-role.ts')
 const {applySportingDecision,sportingModifiers,validSportingState}=await import('../src/vida-de-craque/story-football.ts')
 const {activateCareerEvolution}=await import('../src/vida-de-craque/career-evolution.ts')
 const base=activateCareerEvolution(createCareer('Ponta experiente','Ponta direita','rapido',17,'','Direita',19,'flamengo','Brasil',16))
 const c={...base,age:32,year:16,phase:16,pendingRoleDecision:false,varietyVersion:1,professionalContractSeason:3,monthlySalary:68000}
 const event=veteranRoleEvent(c)
 assert.ok(event?.choices[0].label.includes('armar por dentro'))
 const elected=applyCareerSideDecision(c,event,0,779)
 assert.equal(elected.position,'Ponta direita')
 assert.equal(effectivePosition(elected),'Meia central')
 assert.equal(veteranRoleLabel(elected),'Meia armador')
 assert.equal(veteranRoleEvent(elected),undefined)
 assert.ok(validSportingState(JSON.parse(JSON.stringify(elected.sportingState)),c.year,c.position))
 assert.equal(validSportingState(elected.sportingState,c.year,'Goleiro'),false)
 const adapt=sportingModifiers(elected,17,70,70,elected.sportingState)
 const mature=sportingModifiers(elected,18,70,70,elected.sportingState)
 assert.ok(adapt.minutes<mature.minutes&&adapt.selection<mature.selection)
 assert.ok(mature.wear<1&&mature.goals<1&&mature.assists>1)
 const stay={...c,sportingState:applySportingDecision(c,event.choices[1].sporting)}
 assert.equal(effectivePosition(stay),c.position)
 assert.equal(veteranRoleEvent(stay),undefined)
 assert.equal(veteranRoleEvent({...c,age:25}),undefined)
 assert.equal(veteranRoleEvent({...c,recovery:{gamesRemaining:4,overallPenalty:2}}),undefined)
})

test('calibração da temporada preserva uma cauda rara sem mudar escalação, minutos ou assistências',async()=>{
 const {simulateSeason}=await import('../src/vida-de-craque/season-simulation.ts')
 function rng(seed){let x=seed>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2**32}}
 let oldHistory=0,newHistory=0,legacyPeak=0,modernPeak=0
 for(let i=1;i<=900;i++){
  const key=Math.imul(i,137739)
  const p={age:26,developmentOverall:99,role:'titular',quality:.98,fitness:87,discipline:88,trust:91,
   clubLeague:'Premier League',clubTier:5,goalsPer90:1,assistsPer90:.22,selectionBoost:.014,minutesAdjustment:4,cupMatches:7,fixtureSeed:key}
  const old=simulateSeason(p,rng(key)),modern=simulateSeason({...p,performanceVersion:1},rng(key))
  assert.equal(old.matches,modern.matches);assert.equal(old.minutes,modern.minutes);assert.equal(old.assists,modern.assists)
  oldHistory+=Number(old.goals>=59);newHistory+=Number(modern.goals>=59)
  legacyPeak=Math.max(legacyPeak,old.goals);modernPeak=Math.max(modernPeak,modern.goals)
 }
 assert.ok(oldHistory>400&&newHistory>0&&newHistory<40&&modernPeak>=59&&modernPeak<legacyPeak,
  JSON.stringify({oldHistory,newHistory,legacyPeak,modernPeak}))
})

test('um craque não garante título a clube inferior e prêmios exigem minutos e rendimento',async()=>{
 const {eliteSeasonAward,seniorTitleChance}=await import('../src/vida-de-craque/elite-season-balance.ts')
 const peers=[2,2,3,3,4]
 const weak=seniorTitleChance(1,peers,.95,38,44)
 const favorite=seniorTitleChance(5,peers,.86,38,44)
 assert.ok(weak>0&&weak<.09&&favorite>weak*2&&favorite<.25)
 assert.ok(seniorTitleChance(2,peers,.90,30,42)>seniorTitleChance(2,peers,.90,1,42))
 assert.ok(!eliteSeasonAward(83,8,'La Liga',8.9,13,48,700,false))
 assert.ok(!eliteSeasonAward(83,8,'La Liga',7.4,40,48,3200,false))
 assert.ok(eliteSeasonAward(83,8,'La Liga',8.4,40,48,3200,false))
})
