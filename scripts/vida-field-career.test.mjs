import assert from 'node:assert/strict'
import test from 'node:test'
import {
 acknowledgeNews, activateCareerVariety, activateStoryPack, applyCareerSideDecision,
 createCareer, finishAutomaticMatch, rapidSeasonMatch, rapidSeasonOffice, resolveRapidSeasonOffice, resolveRapidSeasonMatch, validCareer,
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


test('cobrador oficial continua batendo nas próximas temporadas mesmo na simulação; o banco não cobra',()=>{
 const scored={penaltiesScored:0,penaltiesMissed:0,freeKicksScored:0,freeKicksMissed:0}
 for(let seed=1;seed<=72;seed++){
  let c=player(seed,9)
  c={...c,age:25,fieldCareer:{kickerClub:c.club,kickerEver:true}}
  for(let i=0;i<3;i++){
   const current={...c,pendingFixture:kickoff(c,seed*1256137+i*13899921)}
   const next=finishAutomaticMatch(current)
   const last=next.matchHistory.at(-1)
   const line=last.line.find(l=>l.fieldAction==='penalti-assumir'||l.setPiece==='bater-falta')
   const stats=fieldSummary(next)
   const previous=fieldSummary(c)
   for(const key of Object.keys(scored)){
    const expected=line&&(key==='penaltiesScored'?line.fieldAction==='penalti-assumir'&&line.scorer==='athlete':
     key==='penaltiesMissed'?line.fieldAction==='penalti-assumir'&&line.scorer!=='athlete':
     key==='freeKicksScored'?line.setPiece==='bater-falta'&&line.scorer==='athlete':
     line.setPiece==='bater-falta'&&line.scorer!=='athlete')
    assert.equal(stats[key]-previous[key],Number(!!expected))
    scored[key]+=Number(!!expected)
   }
   if(line){
    assert.ok(next.newsArchive.some(n=>n.press?.season===last.season&&n.editorial===(line.setPiece?'falta':'penalti')))
    assert.equal(last.playerGoals,last.line.filter(l=>l.scorer==='athlete').length)
   }
   const bench=finishAutomaticMatch({...current,squadRole:'reserva'})
   assert.ok(!bench.matchHistory.at(-1).line.some(l=>l.fieldAction==='penalti-assumir'||l.setPiece==='bater-falta'))
   c={...next,age:c.age+1,year:c.year+1,squadRole:'titular',coachTrust:88}
  }
 }
 for(const value of Object.values(scored))assert.ok(value>=5,JSON.stringify(scored))
})

test('Rápido mostra a discussão aos 57 mesmo quando o rodízio normal escolheria 81',()=>{
 let scene
 for(let seed=1;seed<180&&!scene;seed++){
  let c={...player(seed,8),rapidPersonalSeason:9,rapidSignatures:{distance:true,luxury:true,vip:true}}
  for(let i=0;i<5&&rapidSeasonOffice(c);i++)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
  const game=rapidSeasonMatch(c)
  if(game?.kind==='play'&&game.options.some(o=>o.id==='arbitro-discutir'))scene={c,game}
 }
 assert.ok(scene)
 const {c,game}=scene
 assert.equal(game.minute,57)
 assert.ok(c.year%3!==1)
 assert.ok(Math.abs(game.fixture.scoreUs-game.fixture.scoreThem)<=1)
 const calm=resolveRapidSeasonMatch(c,'arbitro-voltar')
 const dispute=resolveRapidSeasonMatch(c,'arbitro-discutir')
 assert.ok(calm.matchHistory.at(-1).line.some(l=>l.fieldAction==='arbitro-voltar'&&!l.card))
 assert.equal(fieldSummary(calm).incidents,fieldSummary(c).incidents)
 assert.equal(fieldSummary(dispute).incidents,fieldSummary(c).incidents+1)
 assert.ok(dispute.personalityGrowth.stance<calm.personalityGrowth.stance)
 assertSave(calm)
 assertSave(dispute)
})

test('amarelo do árbitro gera notícia, reincidência gera multa e não inventa suspensão',()=>{
 const c=player()
 const f={...kickoff(c),line:[{minute:57,text:'O árbitro deu amarelo pela reclamação.',kind:'event',fieldAction:'arbitro-discutir',card:'amarelo'}]}
 const first=recordFieldMatch({...c,year:f.season},f,true)
 assert.ok(first.stories.some(n=>n.id==='arbitragem-amarelo'))
 assert.equal(first.career.money,c.money)
 const repeat=recordFieldMatch(first.career,{...f,season:f.season+1},true)
 assert.equal(fieldSummary(repeat.career).incidents,2)
 assert.equal(fieldSummary(repeat.career).dismissals,0)
 assert.equal(fieldSuspendedGames(repeat.career,f.season+2),0)
 assert.ok(repeat.career.money<c.money)
 assert.match(repeat.career.finance.movements.at(-1).label,/multa/i)
})

test('aos 81 no Rápido, perder por um gol muda as opções em vez de repetir a mesma decisão',()=>{
 const scenes=new Set(),options=new Set()
 let behind=0,ahead=0,credited=0
 for(let seed=1;seed<=150;seed++){
  let c={...player(Math.imul(seed,3266489917)>>>0,8),rapidPersonalSeason:9,rapidSignatures:{distance:true,luxury:true,vip:true}}
  for(let i=0;i<7&&rapidSeasonOffice(c);i++)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
  const match=rapidSeasonMatch(c)
  if(match?.kind!=='play'||match.minute!==81||match.fixture.scoreUs===match.fixture.scoreThem)continue
  assert.notEqual(match.title,'A chance que pode decidir o jogo')
  assert.ok(match.options.every(o=>!o.id.startsWith('decisivo-')))
  const losing=match.fixture.scoreUs<match.fixture.scoreThem
  if(losing){behind++;scenes.add(match.title);for(const o of match.options)options.add(o.label)}
  else ahead++
  const chosen=match.options[0]
  const next=resolveRapidSeasonMatch(c,chosen.id),last=next.matchHistory.at(-1)
  assertSave(next)
  assert.equal(next.year,c.year+1)
  assert.ok(last.line.some(r=>r.minute===81))
  assert.equal(last.playerGoals,last.line.filter(r=>r.scorer==='athlete').length)
  if(last.playerGoals)credited++
 }
 assert.ok(behind>=6&&ahead>=6&&scenes.size>=3&&options.size>=9&&credited>0,{behind,ahead,scenes:[...scenes],credited})
})

test('Goleiro, volante e atacante recebem escolhas e consequências específicas no Rápido',()=>{
 const expectations={
  Goleiro:['pos-goleiro-sair','pos-goleiro-comando'],
  Volante:['pos-volante-quebrar','pos-volante-cobrir'],
  Centroavante:['pos-centroavante-atacar','pos-centroavante-pivo'],
 }
 for(const [position,[first,second]] of Object.entries(expectations)){
  let checked=0,distinct=0,cover=0,goal=0,assists=0
  for(let seed=1;seed<=100;seed++){
   let c={...player(Math.imul(seed,3266489917)>>>0,7),position,rapidPersonalSeason:8,
    rapidSignatures:{distance:true,luxury:true,vip:true}}
   for(let i=0;i<8&&rapidSeasonOffice(c);i++)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
   const game=rapidSeasonMatch(c)
   if(!game?.options.some(o=>o.id===first))continue
   assert.equal(game.minute,57)
   assert.ok(game.options.some(o=>o.id===second))
   const a=resolveRapidSeasonMatch(c,first),b=resolveRapidSeasonMatch(c,second)
   const ra=a.matchHistory.at(-1),rb=b.matchHistory.at(-1)
   assertSave(a);assertSave(b)
   assert.equal(a.year,c.year+1)
   assert.equal(b.year,c.year+1)
   assert.ok(ra.line.some(l=>l.fieldAction===first))
   assert.ok(rb.line.some(l=>l.fieldAction===second))
   assert.equal(ra.playerGoals,ra.line.filter(l=>l.scorer==='athlete').length)
   assert.equal(ra.playerAssists,ra.line.filter(l=>l.assisted).length)
   assert.equal(rb.playerGoals,rb.line.filter(l=>l.scorer==='athlete').length)
   assert.equal(rb.playerAssists,rb.line.filter(l=>l.assisted).length)
   if(position==='Goleiro'){
    assert.ok([...ra.line,...rb.line].every(l=>!l.fieldAction?.startsWith('pos-goleiro-')||l.scorer!=='athlete'&&!l.assisted))
    cover+=Number(ra.line.some(l=>l.fieldAction===first&&l.kind==='save'))
   }
   if([ra.scoreUs,ra.scoreThem,ra.playerGoals,ra.playerAssists,a.coachTrust].join()!==[rb.scoreUs,rb.scoreThem,rb.playerGoals,rb.playerAssists,b.coachTrust].join())distinct++
   goal+=Number(ra.line.some(l=>l.fieldAction===first&&l.scorer==='athlete'))
   assists+=Number((position==='Volante'?ra:rb).line.some(l=>l.fieldAction===(position==='Volante'?first:second)&&l.assisted))
   checked++
  }
  assert.ok(checked>=3&&distinct>0,JSON.stringify({position,checked,distinct}))
  assert.ok(position==='Goleiro'?cover>0:position==='Volante'?assists>0:goal>0&&assists>0,JSON.stringify({position,checked,cover,goal,assists}))
 }
})

test('Profissional recarrega as escolhas da posição e mantém partidas antigas sem a nova pauta',()=>{
 let checked=0
 for(let seed=1;seed<=115&&!checked;seed++){
  const c={...player(Math.imul(seed,1103515245)>>>0),mode:'lenda',position:'Goleiro',decisionLimit:22,medicalForecastSeason:9}
  let s={...createProfessionalCareer(c,true),career:c,seasonProgress:43,decisionCount:301}
  for(let i=0;i<8&&s.career.year===8;i++){
   const d=professionalDecision(s)
   if(!d?.choices?.length)break
   const choice=d.choices.find(o=>o.id.endsWith(':pos-goleiro-linha'))
   if(choice){
    const old={...s,pendingMatch:{...s.pendingMatch}}
    delete old.pendingMatch.positionalPlay
    assert.ok(validProfessionalSave(old))
    assert.ok(!professionalDecision(old).choices.some(o=>o.id.includes('pos-goleiro')))
    const saved=JSON.parse(JSON.stringify(s))
    assert.equal(professionalDecision(saved).id,d.id)
    assert.ok(professionalDecision(saved).choices.some(o=>o.id===choice.id))
    s=applyProfessionalChoice(saved,choice.id,true)
    assert.ok(validProfessionalSave(s))
    const result=s.career.matchHistory.at(-1)
    assert.ok(result?.line.some(l=>l.fieldAction==='pos-goleiro-linha'))
    assert.equal(s.career.matchHistory.filter(m=>m.season===9).length,1)
    checked++
    break
   }
   s=applyProfessionalChoice(s,d.choices.find(o=>o.id.endsWith(':equilibrar'))?.id??d.choices[0].id,true)
  }
 }
 assert.equal(checked,1)
})

test('a mesma janela da final oferece lances diferentes pelo placar e pela posição',async()=>{
 const {resolveFixture}=await import('../src/vida-de-craque/engine.ts')
 const {positionalPlay}=await import('../src/vida-de-craque/positional-play.ts')
 let checked=0
 for(const [position,kind,scorer,protect,chase] of [
  ['Goleiro','keeper','teammate','pos-goleiro-socar-final','pos-goleiro-repor-final'],
  ['Meia central','midfield','teammate','pos-volante-esfriar-final','pos-volante-acelerar-final'],
 ]){
  const c={...player(),position}
  for(const ahead of [true,false]){
   const id=ahead?protect:chase
   for(let seed=1;seed<=70;seed++){
    const initial=kickoff(c,seed)
    const f={...initial,competition:'cup',positionalPlay:1,moment:1,scoreUs:Number(ahead),scoreThem:Number(!ahead),line:[
     {minute:22,text:'Gol no primeiro lance.',kind:'goal',scorer:ahead?'teammate':'opponent'},
    ]}
    const event=fieldMatchScene(c,f)
    if(event?.kind!==kind)continue
    assert.equal(event.minute,57)
    assert.ok(event.options.some(o=>o.id===id))
    assert.equal(event.options.some(o=>o.id===(ahead?chase:protect)),false)
    assert.match(event.story,ahead?/1 × 0/:/0 × 1/)
    assert.equal(fieldMatchScene(c,{...f,competition:undefined})?.options.some(o=>o.id===id)??false,false)
    const result=resolveFixture({...c,pendingFixture:f},id,true)
    const line=result.pendingFixture.line.find(l=>l.fieldAction===id)
    assert.ok(line)
    assert.equal(result.pendingFixture.moment,2)
    if(line.kind==='goal'){assert.equal(line.scorer,scorer);assert.equal(!!line.assisted,!ahead)}
    assertSave(result)
    assert.throws(()=>resolveFixture({...c,squadRole:'reserva',pendingFixture:f},id,true),/não entrou/)
    checked++
   }
  }
  const protectPlay=positionalPlay(protect,{opponentTier:3},70,70,70)
  const chasePlay=positionalPlay(chase,{opponentTier:3},70,70,70)
  assert.ok(chasePlay.attack>protectPlay.attack&&chasePlay.danger>protectPlay.danger)
 }
 assert.ok(checked>=20)
})

test('pré-jogo de final distingue função e edição, sem prometer ações de uma posição que o atleta não joga',async()=>{
 const {finalOpeningTactics}=await import('../src/vida-de-craque/final-tactics.ts')
 const f={competition:'cup',opponent:'Heerenveen',season:17}
 const scenes=['Goleiro','Meia central','Zagueiro'].flatMap(p=>[f,{...f,season:18}].map(x=>finalOpeningTactics(p,x)))
 assert.equal(new Set(scenes.map(x=>x.title)).size,6)
 assert.equal(finalOpeningTactics('Goleiro',{...f,competition:undefined}),undefined)
 for(const scene of scenes){
  assert.equal(scene.labels.length,3)
  assert.match(scene.story,/Heerenveen/)
 }
})
