import { collectEditorialFacts } from '../src/vida-de-craque/press-pacing.ts'
import { celebrationOptions } from '../src/vida-de-craque/goal-moments.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer, previewFixtureMoment} from '../src/vida-de-craque/engine.ts'
import {advanceAbsentProfessionalMatch, applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {previewSeasonChoice, validMatchView} from '../src/vida-de-craque/professional-matches.ts'
import {goalMomentFor} from '../src/vida-de-craque/goal-moments.ts'
import {clubRivals, featuredMatchRivals} from '../src/vida-de-craque/rival-transfers.ts'

const hydrate=s=>JSON.parse(JSON.stringify(s))
const decision=s=>professionalDecision(s)
const choose=(s,id)=>applyProfessionalChoice(s,id,true)
const tactic=(s,name)=>s?decision(s)?.choices.find(c=>c.id.endsWith(':'+name))?.id:undefined
function toMatch(seed=11,club='brasil-b5',base=false,stage='legacy'){
 const draft=createCareer('Lara Teste','Meia central','lenda',seed,undefined,undefined,undefined,club)
 let s=createProfessionalCareer(draft,!base)
 for(let i=0;i<60;i++){
  if(s.pendingMatch&&stage==='legacy')return {...s,pendingMatch:{...s.pendingMatch,featuredChoices:undefined}}
  if(s.pendingMatch&&stage==='week'&&decision(s)?.automaticMatch)return s
  if(decision(s)?.match?.status===stage)return s
  s=choose(s,decision(s).choices[0].id)
  if(s.career.year>0)return
 }
 throw Error('Primeira rodada em destaque não encontrada')
}

test('pré-jogo e lance ao vivo sobrevivem a recarga; placar e manchete usam a mesma rodada cadastrada',()=>{
 let s
 for(let seed=11;seed<=35;seed++){
  const ready=toMatch(seed)
  if(tactic(ready,'atacar')){s=ready;break}
 }
 assert.ok(s&&validProfessionalSave(hydrate(s)))
 const open=decision(s).match
 assert.equal(open.derby,'Clássico goiano')
 assert.equal(open.opponent,'Atlético-GO')
 assert.equal(open.scoreUs+open.scoreThem,0)
 assert.equal(s.career.matchHistory.length,0)
 assert.equal(s.career.year,0)
 const prep=previewSeasonChoice(s.career,s.pendingMatch)
 const expected=previewFixtureMoment(prep,prep.pendingFixture,'atacar')
 s=hydrate(choose(s,tactic(s,'atacar')))
 assert.ok(validProfessionalSave(s))
 assert.deepEqual(s.lastOutcome.match.line,expected.line)
 assert.deepEqual([s.lastOutcome.match.scoreUs,s.lastOutcome.match.scoreThem],[expected.scoreUs,expected.scoreThem])
 const live=decision(s)
 assert.equal(live.match.status,'live')
 assert.deepEqual(live.match.line,s.lastOutcome.match.line)
 assert.ok(live.choices.every(c=>!c.id.endsWith(':automatico')))
 assert.throws(()=>choose(s,'p0:partida-1-pre:atacar'),/não está disponível/)
 const expectedDuring=previewFixtureMoment(prep,expected,'segurar')
 s=hydrate(choose(s,tactic(s,'segurar')))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.pendingMatch,undefined)
 assert.equal(s.career.matchHistory.length,1)
 assert.equal(s.career.pressMatches.length,1)
 assert.equal(s.career.seasonReports.length,1)
 assert.equal(s.career.year,1)
 const full=s.lastOutcome.match
 const match=s.career.matchHistory.at(-1)
 const press=s.career.pressMatches.at(-1)
 assert.equal(press.featured,true)
 assert.equal(full.status,'full')
 const shape=({minute,kind})=>[minute,kind]
 assert.deepEqual(full.line.slice(0,expectedDuring.line.length).map(shape),expectedDuring.line.map(shape))
 assert.deepEqual(full.line,match.line)
 assert.deepEqual([full.scoreUs,full.scoreThem],[press.scoreUs,press.scoreThem])
 assert.ok(s.lastOutcome.summary.includes(expectedDuring.line.some(l=>l.minute===57&&l.kind==='goal')?'gerou gol':'não terminou em gol'))
 assert.equal(full.line.filter(l=>l.kind==='goal').length,full.scoreUs+full.scoreThem)
 assert.equal(s.career.leaguePoints,match.points)
 assert.equal(s.career.goals,s.career.seasonHistory.at(-1).goals,'sem duplicar gols do calendário')
 assert.equal(s.career.assists,s.career.seasonHistory.at(-1).assists,'sem duplicar assistências do calendário')
})

test('escolher tática altera a simulação e golaços não aparecem onde o lance foi sem gol',()=>{
 let tacticsMatter=0,goal=0,noGoal=0,lateGoal=0
 for(let seed=0;seed<22;seed++){
  const pending=toMatch(seed)
  if(!tactic(pending,'equilibrar'))continue
  const live=choose(pending,tactic(pending,'equilibrar'))
  if(!tactic(live,'segurar'))continue // this seeded fixture may offer a set piece instead
  const defend=choose(live,tactic(live,'segurar')).lastOutcome.match
  const attack=choose(live,tactic(live,'atacar')).lastOutcome.match
  if(attack.scoreUs!==defend.scoreUs||attack.scoreThem!==defend.scoreThem)tacticsMatter++
  if(attack.line.some(l=>l.minute===57&&l.kind==='goal'))goal++
  else noGoal++
  if(attack.line.some(l=>l.minute>=81&&l.kind==='goal'))lateGoal++
  assert.ok(attack.line.filter(l=>l.minute===81&&l.kind==='goal').every(l=>l.text.includes('lance simulado')),'último lance foi automático')
  assert.equal(validMatchView({...attack,scoreThem:9}),false)
 }
 assert.ok(tacticsMatter>0)
 assert.ok(goal>0&&noGoal>0&&lateGoal>0)
})

test('partida importante ainda existe sem rival elegível; simulação automática é opcional e deixa o placar',()=>{
 const p=Array.from({length:15},(_,i)=>23+i).map(seed=>toMatch(seed,'vila-nova',true)).find(Boolean)
 assert.ok(p)
 assert.equal(featuredMatchRivals({club:'Vila Nova'}).length,0,'Goiás e Vila Nova não estão na mesma divisão no catálogo')
 assert.equal(clubRivals({club:'Goiás'}).length,0,'sem mudar a janela de transferências')
 assert.ok(decision(p).match.opponent)
 assert.equal(decision(p).match.derby,undefined)
 const s=hydrate(choose(p,tactic(p,'automatico')))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.career.year,1)
 assert.equal(s.lastOutcome.match.status,'full')
 assert.ok(s.lastOutcome.summary.includes('simulou'))
 assert.ok(s.lastOutcome.match.line.every(l=>!l.text.includes('após sua decisão')))
 assert.equal(s.career.pressMatches.at(-1).featured,undefined)
 assert.ok(!s.pendingMatch)
})

test('escolhas da rodada também aparecem no calendário veterano',()=>{
 const proto=Array.from({length:15},(_,i)=>29+i).map(seed=>toMatch(seed)).find(Boolean)
 assert.ok(proto)
 const c=proto.career
 // O cenário começa na preparação em campo depois de resolver possíveis escolhas médicas.
 let s={...proto,pendingMatch:undefined,career:{...c,phase:22,year:18,age:34,professionalContractSeason:3,pendingRoleDecision:false,veteranPreparationYear:18,medicalForecastSeason:19,
  evolution:c.evolution?{...c.evolution,potential:Math.max(82,c.evolution.potential),seasonOverall:82}:undefined,
  squadRole:'titular',coachTrust:92,stats:{...c.stats,talento:82,fisico:83,disciplina:83,mental:84}}}
 assert.ok(validProfessionalSave(s))
 let d=decision(s)
 if(d.id.includes(':conduta-antidoping-exame')){
  s=choose(s,d.choices[0].id)
  d=decision(s)
 }
 s=choose(s,d.choices[0].id)
 assert.equal(s.pendingMatch?.stage,'veteran')
 const old={...s,career:{...s.career,conduct:undefined}}
 assert.ok(validProfessionalSave(old))
 assert.equal(decision(old).match?.season,19,'o novo exame espera a resolução da partida já salva')
 assert.equal(old.career.conduct,undefined)

 assert.equal(decision(s).match?.season,19)
 s={...s,pendingMatch:{...s.pendingMatch,featuredChoices:undefined}}
 s=choose(s,tactic(s,'equilibrar'))
 assert.ok(decision(s).choices.length>1)
 s=hydrate(choose(s,tactic(s,'atacar')??decision(s).choices[0].id))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.career.year,19)
 assert.equal(s.lastOutcome.match?.status,'full')
})

test('a disputa de falta cede, ensaia ou cobra no mesmo lance e registra só autoria confirmada',()=>{
 let kickChoices=0,goals=0,misses=0,rehearsed=0
 for(let seed=0;seed<90;seed++){
  const pre=toMatch(1873*seed+1117)
  if(!tactic(pre,'equilibrar'))continue
  const live=hydrate(choose(pre,tactic(pre,'equilibrar')))
  if(!tactic(live,'bater-falta'))continue
  const d=decision(live)
  assert.match(d.title,/quem bate a falta/)
  assert.equal(d.choices.length,3)
  kickChoices++
  const variants=['bater-falta','ceder-falta','ensaiar-falta'].map(option=>hydrate(choose(live,tactic(live,option))))
  variants.forEach((s,i)=>{
   assert.ok(validProfessionalSave(s))
   const expected=['bater-falta','ceder-falta','ensaiar-falta'][i]
   const m=s.lastOutcome.match
   const m57=m.line.find(l=>l.minute===57)
   assert.equal(m57.setPiece,expected)
   const match=s.career.matchHistory.at(-1)
   const total=s.career.seasonHistory.at(-1)
   assert.equal(match.playerGoals,m.line.filter(l=>l.scorer==='athlete').length)
   assert.equal(match.playerAssists,m.line.filter(l=>l.assisted).length)
   assert.equal(s.career.goals,total.goals)
   assert.equal(s.career.assists,total.assists)
   assert.ok(total.goals>=match.playerGoals)
   assert.ok(total.assists>=match.playerAssists)
   if(m57.kind==='goal'){
    assert.equal(m57.scorer,i===0?'athlete':'teammate')
    if(i===0){
     goals++
     assert.equal(s.career.sportingState.freeKicks,'direta')
    }
    if(i===2){rehearsed++;assert.equal(m57.assisted,true)}
   }else{
    if(i===0)misses++
    assert.equal(m57.scorer,undefined)
   }
  })
 }
 assert.ok(kickChoices>=5&&goals>0&&misses>0&&rehearsed>0,{kickChoices,goals,misses,rehearsed})
})

test('primeiro gol real oferece comemoração persistente, efeitos distintos e nenhum novo gol',()=>{
 let pending
 for(let seed=1;seed<=30;seed++){
  const prep=toMatch(337*seed)
  if(!prep)continue
  const complete=choose(prep,tactic(prep,'automatico'))
  if(complete.pendingCelebration){pending=hydrate(complete);break}
 }
 assert.ok(pending,'um primeiro gol real está contabilizado pelo calendário')
 assert.ok(validProfessionalSave(pending))
 assert.equal(pending.pendingCelebration.kind,'first')
 assert.ok(pending.career.goals>0)
 assert.ok(collectEditorialFacts({...pending.career,pendingPostMatchPress:undefined}).some(f=>f.season===pending.pendingCelebration.season&&f.kind==='first-goal'))
 const whileCelebrating=collectEditorialFacts({...pending.career,pendingGoalMoment:pending.pendingCelebration})
 assert.ok(whileCelebrating.every(f=>f.season!==pending.pendingCelebration.season||
  f.kind!=='first-goal'&&!f.kind.startsWith('match-')&&!f.news?.eventId.startsWith('campo-marco-')),
  'A carreira pode manter outras notícias da temporada, mas não pode antecipar o jogo nem a notícia do gol')
 assert.ok(celebrationOptions(pending.pendingCelebration).some(o=>o.id==='adversaria'))
 const chooseGroup=tactic(pending,'grupo')
 const group=hydrate(choose(pending,chooseGroup))
 const fan=hydrate(choose(pending,tactic(pending,'arquibancada')))
 assert.ok(validProfessionalSave(group)&&validProfessionalSave(fan))
 assert.notEqual(group.career.lifeState?.lockerRoom,pending.career.lifeState?.lockerRoom)
 assert.equal(fan.career.fanAffinity,(pending.career.fanAffinity??50)+3)
 assert.equal(fan.career.fame,pending.career.fame+1)
 assert.equal(group.career.goals,pending.career.goals)
 assert.equal(group.career.year,pending.career.year)
 assert.equal(group.career.matchHistory.length,pending.career.matchHistory.length)
 assert.equal(group.seasonProgress,pending.seasonProgress)
 assert.equal(group.pendingCelebration,undefined)
 assert.deepEqual(group.lastOutcome.match,pending.lastOutcome.match,'proteger o placar existente ao voltar para a matéria')
 assert.match(group.lastOutcome.summary,/dividiu a comemoração/)
 assert.equal(group.career.decisionPresentation?.storyKey,pending.career.decisionPresentation?.storyKey)
 const provoked=choose(pending,tactic(pending,'adversaria'))
 assert.equal(provoked.career.fame,pending.career.fame+4)
 assert.equal(provoked.career.coachTrust,Math.max(0,(pending.career.coachTrust??50)-3))
 assert.throws(()=>choose(group,chooseGroup),/não está disponível/)
})

test('comemora gol decisivo pessoal confirmado, nunca gol só do companheiro ou primeira vez retroativa',()=>{
 const before={...createProfessionalCareer(createCareer('Atleta','Meia central','lenda',11)).career,goals:4}
 const after={...before,year:1,goals:5,seasonHistory:[{season:1,club:before.club,goals:1}]}
 const m={season:1,club:before.club,opponent:'Atlético-GO',scoreUs:2,scoreThem:1,line:[
  {minute:22,kind:'goal',scorer:'teammate'},
  {minute:61,kind:'goal',scorer:'opponent'},
  {minute:81,kind:'goal',scorer:'athlete'},
 ]}
 assert.equal(goalMomentFor(before,after,m)?.turningPoint,'winner')
 const teammate={...m,line:m.line.map((l,i)=>i===2?{...l,scorer:'teammate'}:l)}
 assert.equal(goalMomentFor(before,after,teammate),undefined)
 assert.equal(goalMomentFor({...before,goals:0},{...after,goals:0,seasonHistory:[{...after.seasonHistory[0],goals:0}]},teammate),undefined)
 assert.equal(goalMomentFor(before,{...after,goals:4}),undefined)
 const aggregate=goalMomentFor({...before,goals:0},{...after,goals:2,seasonHistory:[{...after.seasonHistory[0],goals:2}]},m)
 assert.deepEqual(aggregate,{kind:'first',season:1,club:before.club},'sem inventar jogo ou minuto a partir do total da temporada')
})

test('modo local salva o primeiro gol e a comemoração não muda fase, gols ou temporada',async()=>{
 const {activateDilemmas,activateStoryPack,decide,resolveRoleDecision,validCareer,acknowledgeNews}=await import('../src/vida-de-craque/engine.ts')
 const {queueOfflineGoalMoment,resolveOfflineGoalMoment}=await import('../src/vida-de-craque/goal-moments.ts')
 let pending
 for(let seed=1;seed<=23;seed++){
  const c=activateStoryPack(activateDilemmas(createCareer('Teste local','Centroavante','rapido',seed*1113)))
  const ready=acknowledgeNews(resolveRoleDecision(c,'disputar'))
  const simulated=decide(ready,0)
  const cue=queueOfflineGoalMoment(ready,simulated)
  if(cue.pendingGoalMoment){pending=hydrate(cue);break}
 }
 assert.ok(pending&&validCareer(pending))
 assert.equal(pending.pendingGoalMoment.kind,'first')
 assert.ok(pending.pendingNews)
 assert.ok(collectEditorialFacts(pending).every(f=>f.season!==pending.pendingGoalMoment.season||
  f.kind!=='first-goal'&&!f.kind.startsWith('match-')&&!f.news?.eventId.startsWith('campo-marco-')))
 const options=celebrationOptions(pending.pendingGoalMoment)
 assert.ok(options.length>=7&&options.some(o=>o.id==='adversaria'))
 const done=hydrate(resolveOfflineGoalMoment(pending,'grupo'))
 assert.equal(done.pendingNews.id,pending.pendingNews.id)
 assert.deepEqual(done.newsQueue,pending.newsQueue)
 assert.ok(collectEditorialFacts(done).some(f=>f.season===pending.pendingGoalMoment.season&&f.kind==='first-goal'))
 assert.ok(done.history.some(h=>h.choice===options.find(o=>o.id==='grupo').label))
 const family=resolveOfflineGoalMoment(pending,'dedicacao')
 assert.equal(family.stats.familia,Math.min(100,pending.stats.familia+3))
 assert.ok(validCareer(done))
 assert.equal(done.pendingGoalMoment,undefined)
 assert.equal(done.phase,pending.phase)
 assert.equal(done.goals,pending.goals)
 assert.equal(done.year,pending.year)
 assert.equal(done.matchHistory.length,pending.matchHistory.length)
 assert.throws(()=>resolveOfflineGoalMoment(done,'grupo'),/comemoração pendente/)
})

test('semana de clássico joga a preparação no adversário real e repercussão só vem com o placar',()=>{
 const compared=[]
 for(let seed=0;seed<30&&new Set(compared).size<3;seed++){
  const week=toMatch(seed*1343+3,'brasil-b5',false,'week')
  if(!week)continue
  const d=decision(week)
  if(d.match.status!=='week')continue
  assert.equal(d.match.opponent,'Atlético-GO')
  assert.equal(d.match.derby,'Clássico goiano')
  assert.equal(d.choices.length,3)
  assert.ok(d.choices.every(o=>!o.description.includes('%')))
  const id=tactic(week,'declaracao-classico')
  const voice=hydrate(choose(week,id))
  const focus=choose(week,tactic(week,'foco-treino'))
  assert.equal(voice.career.goals,week.career.goals)
  assert.equal(voice.career.fame,week.career.fame)
  assert.equal(voice.career.pressMatches?.length,week.career.pressMatches?.length)
  assert.ok(validProfessionalSave(voice))
  assert.equal(decision(voice).match.status,'pre')
  assert.equal(previewSeasonChoice(voice.career,voice.pendingMatch).pendingFixture.derbyPrep,'declaracao-classico')
  assert.equal(previewSeasonChoice(focus.career,focus.pendingMatch).pendingFixture.derbyPrep,'foco-treino')
  assert.throws(()=>choose(voice,id),/não está disponível/)
  const signed=choose(voice,tactic(voice,'automatico'))
  const match=signed.lastOutcome.match
  const verdict=match.scoreUs===match.scoreThem?'empate':match.scoreUs>match.scoreThem?'vitória':'derrota'
  compared.push(verdict)
  assert.ok(signed.lastOutcome.summary.includes(verdict==='empate'?'não mudou por causa dela':
   verdict==='vitória'?'A vitória deu força':'pesou contra você'))
  assert.equal(signed.career.pressMatches.at(-1).opponent,d.match.opponent)
  assert.ok(signed.career.history.some(h=>h.title==='Semana do clássico · Atlético-GO'&&h.choice==='Falar o que a torcida sente'&&signed.lastOutcome.summary.includes(h.outcome)))
 }
 assert.equal(new Set(compared).size,3)
 const notADerby=Array.from({length:15},(_,i)=>35+i).map(seed=>toMatch(seed,'vila-nova',false,'pre')).find(Boolean)
 assert.ok(notADerby&&!decision(notADerby).match.derby)
})

test('o cruzamento final aparece só no 0–0 e pode resultar em gol, assistência ou finalização sem gol',()=>{
 let opportunities=0,goals=0,assists=0,misses=0
 for(let seed=0;seed<512;seed++){
  const pre=toMatch(seed*1873+1117,'brasil-b5',false,'pre')
  if(!tactic(pre,'segurar'))continue
  const live=choose(pre,tactic(pre,'segurar'))
  const short=tactic(live,'segurar')??tactic(live,'ceder-falta')
  const late=hydrate(choose(live,short))
  if(!late.pendingMatch?.during)continue
  opportunities++
  assert.ok(validProfessionalSave(late))
  const board=decision(late)
  assert.equal(board.match.status,'live')
  assert.deepEqual([board.match.scoreUs,board.match.scoreThem],[0,0])
  assert.equal(board.match.nextMinute,81)
  assert.ok(board.match.line.some(l=>l.minute===57))
  assert.equal(board.choices.length,3)
  for(const [choice,expected] of [['desviar-cruzamento','athlete'],['amortecer-e-servir','teammate'],['proteger-e-rearmar','teammate']]){
   const final=hydrate(choose(late,tactic(late,choice)))
   const match=final.lastOutcome.match
   const cruzamento=match.line.find(l=>l.lateChance===choice)
   assert.ok(validProfessionalSave(final))
   assert.equal(cruzamento.minute,81)
   assert.equal(final.career.matchHistory.length,1)
   assert.equal(final.career.goals,final.career.seasonHistory.at(-1).goals)
   assert.equal(final.career.assists,final.career.seasonHistory.at(-1).assists)
   assert.equal(final.career.matchHistory[0].playerGoals,Number(match.line.some(l=>l.scorer==='athlete')))
   if(cruzamento.kind==='goal'){
    assert.equal(cruzamento.scorer,expected)
    if(choice==='desviar-cruzamento')goals++
    if(choice==='amortecer-e-servir'){
     assert.equal(cruzamento.assisted,true)
     assert.equal(final.career.matchHistory[0].playerAssists,1)
     assists++
    }
   }else{
    assert.equal(cruzamento.scorer,undefined)
    misses++
   }
  }
  if(opportunities>=10&&goals&&assists&&misses)break
 }
 assert.ok(opportunities>=5&&goals>0&&assists>0&&misses>0,JSON.stringify({opportunities,goals,assists,misses}))
})


test('Profissional: DNP novo não acrescenta escolha nem espera; save antigo ignora tática e avança uma vez',()=>{
 let found
 for(let seed=1;seed<=30&&!found;seed++){
  let s=createProfessionalCareer(createCareer('Rafa','Meia central','lenda',seed,undefined,undefined,undefined,'flamengo'),true)
  for(let i=0;i<58;i++){
   const d=decision(s),id=d?.choices[0]?.id
   if(!id)break
   const next=choose(s,id)
   if(next.pendingMatch)break
   if(next.career.year===s.career.year+1&&d.id.startsWith('p')&&/\:o\d+$/.test(id)){
    const [,event]=d.id.split(':')
    const [_,index]=id.match(/\:o(\d+)$/)
    const old={...s,decisionCount:s.decisionCount+1,lastOutcome:undefined,
     pendingMatch:{stage:'central',event,index:Number(index),season:next.career.year,goalMoments:true,
      opening:'atacar',during:'bater-falta',derbyPrep:'declaracao-classico',featuredChoices:true}}
    if(validProfessionalSave(old)&&decision(old).automaticMatch){found={s,next,old};break}
   }
   s=next
  }
 }
 assert.ok(found)
 const {s,next,old}=found,result=next.career.matchHistory.at(-1)
 assert.equal(next.decisionCount,s.decisionCount+1)
 assert.ok(validProfessionalSave(hydrate(next)))
 assert.equal(next.pendingMatch,undefined)
 assert.equal(result.playerGoals+result.playerAssists,0)
 const menu=decision(hydrate(old))
 assert.equal(menu.automaticMatch,true)
 assert.equal(menu.match.status,'pre')
 assert.deepEqual(menu.match.line,[])
 assert.match(menu.context,/não entrou|fora da partida/)
 assert.deepEqual(menu.choices,[])
 assert.throws(()=>choose(old,menu.id+':automatico'),/não está disponível/)
 const resumed=hydrate(advanceAbsentProfessionalMatch(hydrate(old)))
 assert.ok(validProfessionalSave(resumed))
 const row=resumed.career.matchHistory.at(-1)
 assert.equal(resumed.career.year,old.career.year+1)
 assert.equal(resumed.decisionCount,old.decisionCount)
 assert.equal(resumed.pendingMatch,undefined)
 assert.equal(advanceAbsentProfessionalMatch(resumed),resumed)
 assert.equal(row.playerGoals+row.playerAssists,0)
 assert.ok(row.line.every(l=>!l.setPiece&&!l.lateChance&&l.scorer!=='athlete'&&!l.assisted))
 assert.equal(resumed.career.pressMatches.at(-1).featured,undefined)
 assert.deepEqual(row,result)
 assert.equal(resumed.career.fame,next.career.fame)
})

test('pré-jogo veterano varia por contexto no mesmo espaço e preserva IDs, inclusive simulação',async()=>{
 const {veteranOpeningTactics,professionalTactics}=await import('../src/vida-de-craque/professional-matches.ts')
 const base={club:'Criciúma',away:'Outro',season:17}
 assert.equal(veteranOpeningTactics({age:31,position:'Centroavante'},base),undefined)
 const cases=[
  [{age:32,position:'Centroavante'},base],
  [{age:33,position:'Centroavante'},{...base,away:'Criciúma'}],
  [{age:34,position:'Centroavante'},{...base,season:18}],
  [{age:34,position:'Goleiro'},{...base,season:18}],
  [{age:34,position:'Goleiro'},{...base,season:18,competition:'cup'}],
 ]
 const menus=cases.map(([player,fixture])=>veteranOpeningTactics(player,fixture))
 assert.equal(new Set(menus.map(m=>m.title)).size,menus.length)
 for(const menu of menus){
  assert.deepEqual(menu.tactics.map(x=>x.id),professionalTactics.map(x=>x.id))
  assert.notDeepEqual(menu.tactics.slice(0,3).map(x=>x.label),professionalTactics.slice(0,3).map(x=>x.label))
 }
})
