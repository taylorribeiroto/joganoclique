import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,activateCareerVariety,activateStoryPack,createCareer,earlyForeignOfferFor,
 resolveEarlyForeignOffer,resolveRoleDecision,resolveMarket,resolveRivalWindow,rivalWindowFor,rapidSeasonMatch,
 rapidSeasonOffice,resolveRapidSeasonMatch,resolveRapidSeasonOffice,resolveRapidSeasonPersonal,validCareer } from '../src/vida-de-craque/engine.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { celebrationOptions,queueOfflineGoalMoment,resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
const create=(seed,mode='rapido')=>acknowledgeNews(resolveRoleDecision(
 activateCareerVariety(activateStoryPack(createCareer('Luca','Centroavante',mode,seed,'','Direita',10,'flamengo','Brasil',17))),'disputar'))
const clearNews=(c)=>{while(c.pendingNews)c=acknowledgeNews(c);return c}
const clean=(c)=>{while(c.pendingNews||c.pendingMarket)c=c.pendingNews?acknowledgeNews(c):resolveMarket(c,'stay');return c}

test('Rápido tem uma rodada real por temporada e pula somente as cenas pessoais de rotina em intervalos fixos',()=>{
 let checked=0,winners=0,timed=0,different=0,automatic=0,skipped=0
 for(let seed=1;seed<=18;seed++){
  let c=create(seed)
  for(let season=1;season<=23&&!c.completed;season++){
   c=clean(c)
   if(earlyForeignOfferFor(c))c=clean(resolveEarlyForeignOffer(c,'decline'))
   if(rivalWindowFor(c))c=clean(resolveRivalWindow(c,'decline'))
   const personal=rapidSeasonPersonal(c)
   if([8,12,16,20].includes(season)){
    assert.equal(personal,undefined)
    assert.equal(resolveRapidSeasonPersonal(c,0),c,'não inventa decisão para preencher o intervalo')
    skipped++
   }else{
    assert.ok(personal,[seed,season])
    if(personal.quick)timed++
    const update=resolveRapidSeasonPersonal(c,seed%personal.choices.length)
    assert.ok(validCareer(JSON.parse(JSON.stringify(update))))
    assert.equal(update.year,c.year)
    assert.equal(update.phase,c.phase)
    assert.equal(update.rapidPersonalSeason,season)
    assert.equal(rapidSeasonPersonal(clean(update)),undefined)
    c=clean(update)
   }
   const office=rapidSeasonOffice(c)
   if(office)c=clean(resolveRapidSeasonOffice(c,office.choices.length-1))
   const match=rapidSeasonMatch(c)
   assert.ok(match,[seed,season])
   assert.deepEqual(match,rapidSeasonMatch(JSON.parse(JSON.stringify(c))))
   const outcomes=match.kind==='play'?match.options.map(o=>resolveRapidSeasonMatch(c,o.id)):[resolveRapidSeasonMatch(c,'automatico')]
   if(match.kind==='automatic'){
    automatic++
    assert.deepEqual(match.options,[])
    assert.equal(resolveRapidSeasonMatch(c,'atacar'),c)
   }
   const scores=outcomes.map(x=>x.matchHistory.at(-1)).map(x=>x.scoreUs+':'+x.scoreThem)
   if(new Set(scores).size>1)different++
   const done=outcomes[seed%outcomes.length]
   assert.equal(done.year,c.year+1)
   assert.equal(done.seasonReports.at(-1).season,season)
   const last=done.matchHistory.at(-1)
   assert.match(done.pendingNews.summary,new RegExp(last.scoreUs+' × '+last.scoreThem))
   if(match.kind==='play')assert.ok(last.line.some(l=>l.minute===match.minute))
   else{
    assert.equal(last.playerGoals+last.playerAssists,0)
    assert.equal(done.pressMatches.at(-1).featured,undefined)
    assert.match(done.pendingNews.summary,/não entrou|fora da partida/)
   }
   c=queueOfflineGoalMoment(c,done)
   if(c.pendingGoalMoment?.rivalAudience){
    const flags=celebrationOptions(c.pendingGoalMoment).map(o=>o.id)
    assert.ok(flags.includes('arquibancada')&&flags.includes('adversaria'))
    const changed=resolveOfflineGoalMoment(clearNews(c),'adversaria')
    assert.equal(changed.fame,c.fame+4)
    assert.equal(changed.coachTrust,Math.max(0,(c.coachTrust??50)-3))
    assert.equal(changed.goals,c.goals)
    assert.equal(changed.pendingGoalMoment,undefined)
    winners++
    c=changed
   }else if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(clearNews(c),'grupo')
   assert.ok(validCareer(JSON.parse(JSON.stringify(c))),String(seed)+'/'+season)
   checked++
  }
 }
 assert.ok(checked>=400&&timed>0&&different>0&&winners>0&&automatic>0,JSON.stringify({checked,timed,different,winners}))
 assert.equal(skipped,18*4)
 const medium=create(3,'carreira')
 assert.equal(rapidSeasonPersonal(medium),undefined)
 assert.equal(rapidSeasonMatch(medium),undefined)
})


test('marco pessoal atrasado tem prioridade sobre a pausa, inclusive depois de recarregar o save',()=>{
 const base=create(4)
 const queued={...base,phase:7,year:7,age:24,rapidSignatures:{luxury:true}}
 assert.equal(rapidSeasonPersonal(JSON.parse(JSON.stringify(queued)))?.id,'rapido-marco-convite')
 assert.equal(rapidSeasonMatch(queued),undefined,'não passa por cima do marco pendente')
 const after=resolveRapidSeasonPersonal(queued,0)
 assert.equal(after.rapidSignatures.vip,true)
 assert.ok(after.pendingNews)
 const resumed=JSON.parse(JSON.stringify(clean(after)))
 assert.equal(rapidSeasonPersonal(resumed),undefined,'não repete marco confirmado em um save')
 const office=rapidSeasonOffice(resumed)
 assert.ok(rapidSeasonMatch(office?clean(resolveRapidSeasonOffice(resumed,0)):resumed))
})

test('um save que já jogou a escolha publicada no #88 continua direto para o futebol',()=>{
 const c=create(4)
 const personal=rapidSeasonPersonal(c)
 assert.ok(personal)
 const played=clean(resolveRapidSeasonPersonal(c,1))
 const legacy={...played,rapidPersonalSeason:undefined}
 assert.equal(rapidSeasonPersonal(legacy),undefined)
 const office=rapidSeasonOffice(legacy)
 assert.ok(rapidSeasonMatch(office?clean(resolveRapidSeasonOffice(legacy,office.choices.length-1)):legacy))
})

test('nove contextos distintos preservam um lance por temporada e mudam a jogada sem inventar a autoria',async()=>{
 const {createFixture,playMoment}=await import('../src/vida-de-craque/matches.ts')
 const {rapidMatchMoment}=await import('../src/vida-de-craque/rapid-season.ts')
 const {rapidPlays,isRapidPlayAction}=await import('../src/vida-de-craque/rapid-play-actions.ts')
 const titles=new Set(),observed=new Set(),scored=new Set(),maskedScorer=new Set()
 let accounts=0,passes=0,goals=0
 for(let seed=1;seed<=100;seed++){
  for(const [moment,scoreUs,scoreThem,keeper] of [[1,0,0,false],[2,1,1,false],[2,1,0,false],[2,0,1,false],[2,0,1,true]]){
   const f={...createFixture(Math.imul(seed,1597334677)>>>0,5,'Flamengo',5,'flamengo'),moment,scoreUs,scoreThem}
   const scene=rapidMatchMoment(f,true,keeper)
   if(!isRapidPlayAction(scene.options[0]?.id))continue
   const abs=rapidMatchMoment(f,false,keeper)
   titles.add(scene.title)
   assert.deepEqual(abs.options.map(x=>x.id),scene.options.map(x=>x.id))
   assert.equal(new Set(scene.options.map(x=>x.label)).size,3)
   for(const option of scene.options){
    observed.add(option.id)
    const next=playMoment(f,option.id,85,82,81,true,false,true)
    const line=next.line.find(row=>row.rapidPlay===option.id)
    assert.ok(line,option.id)
    assert.equal(line.minute,scene.minute)
    assert.equal(next.moment,f.moment+1)
    assert.equal(next.scoreUs-scoreUs,Number(line.kind==='goal'))
    assert.deepEqual(next,playMoment(JSON.parse(JSON.stringify(f)),option.id,85,82,81,true,false,true))
    if(line.kind==='goal')scored.add(option.id)
    if(line.scorer==='athlete'){goals++;assert.equal(line.assisted,undefined)}
    if(line.assisted){passes++;assert.equal(line.scorer,'teammate')}
    if(keeper)assert.ok(line.scorer!=='athlete'&&line.assisted===undefined)
    const absent=playMoment(f,option.id,85,82,81,true,false,false)
    const play=absent.line.find(row=>row.rapidPlay===option.id)
    assert.ok(play.scorer!=='athlete'&&play.assisted===undefined)
    if(play.kind==='goal')maskedScorer.add(option.id)
    accounts++
   }
  }
 }
 assert.equal(titles.size,rapidPlays.length)
 assert.equal(observed.size,rapidPlays.length*3)
 assert.ok(scored.size>=14&&maskedScorer.size>=14)
 assert.ok(accounts>1100&&passes>0&&goals>0)
})

test('jogada decisiva só atribui vitória ou empate confirmado ao autor real',async()=>{
 const {rapidDecisiveSummary}=await import('../src/vida-de-craque/rapid-play-actions.ts')
 const score={scoreUs:1,scoreThem:1}
 const play=(scorer,assisted)=>({minute:81,kind:'goal',text:'A partida continuou.',scorer,assisted})
 const athlete=play('athlete'),assist=play('teammate',true),teammate=play('teammate')
 assert.match(rapidDecisiveSummary(score,81,{scoreUs:2,scoreThem:1,line:[athlete]}),/Seu gol decidiu/)
 assert.match(rapidDecisiveSummary(score,81,{scoreUs:2,scoreThem:1,line:[assist]}),/Sua assistência/)
 assert.match(rapidDecisiveSummary(score,81,{scoreUs:2,scoreThem:1,line:[teammate]}),/sem gol ou assistência sua/)
 assert.equal(rapidDecisiveSummary(score,81,{scoreUs:2,scoreThem:1,line:[{...athlete,minute:57},teammate]}).startsWith('Sua'),false)
 assert.equal(rapidDecisiveSummary(score,81,{scoreUs:3,scoreThem:1,line:[athlete]}),'')
 assert.equal(rapidDecisiveSummary(score,81,{scoreUs:2,scoreThem:2,line:[athlete]}),'')
 assert.equal(rapidDecisiveSummary(score,81,{scoreUs:1,scoreThem:0,line:[{...athlete,kind:'save'}]}),'')
 assert.match(rapidDecisiveSummary({scoreUs:0,scoreThem:1},81,{scoreUs:1,scoreThem:1,line:[athlete]}),/garantiu o empate/)
})


test('banco ou afastamento impedem comandos em campo mesmo no replay; reserva que entrou pode jogar',async()=>{
 const {createFixture}=await import('../src/vida-de-craque/matches.ts')
 const {featuredMatchParticipation,previewFixtureMoment,resolveFixture}=await import('../src/vida-de-craque/engine.ts')
 const f=createFixture(1515,4,'Flamengo',5,'flamengo')
 const source={...create(4),year:4,pendingFixture:f,squadRole:'reserva'}
 const unavailable={...source,seasonHistory:[{season:4,clubMatches:38,matches:28,gamesMissed:6}]}
 const stayed={...source,seasonHistory:[{season:4,clubMatches:38,matches:0,gamesMissed:0}]}
 const entered={...source,seasonHistory:[{season:4,clubMatches:38,matches:38,gamesMissed:0}]}
 assert.equal(featuredMatchParticipation(unavailable,f),'unavailable')
 assert.equal(featuredMatchParticipation(stayed,f),'bench')
 assert.equal(featuredMatchParticipation(entered,f),'on-field')
 for(const mode of ['rapido','carreira','lenda']){
  for(const c of [unavailable,stayed]){
   assert.throws(()=>previewFixtureMoment({...c,mode},f,'atacar'),/não entrou/)
   assert.throws(()=>resolveFixture({...c,mode},'equilibrar'),/não entrou/)
   assert.equal(resolveFixture({...c,mode},'equilibrar',false).pendingFixture.moment,1)
  }
  assert.equal(resolveFixture({...entered,mode},'equilibrar').pendingFixture.moment,1)
 }
})


test('Rápido: rodada no banco anda uma vez sem despachar uma escolha ou apagar o placar',async()=>{
 const {advanceAbsentRapidMatch}=await import('../src/vida-de-craque/engine.ts')
 let absent
 for(let seed=1;seed<=64;seed++){
  const base=clean(resolveRoleDecision(createCareer('Rafa','Centroavante','rapido',seed,'','Direita',9,'flamengo','Brasil',17),'reserva'))
  let c={...base,year:4,phase:4,age:21,rapidPersonalSeason:5,coachTrust:22}
  const office=rapidSeasonOffice(c)
  if(office)c=clean(resolveRapidSeasonOffice(c,0))
  if(rapidSeasonMatch(c)?.kind!=='automatic')continue
  const withReceipt=resolveRapidSeasonMatch(c,'automatico')
  if(withReceipt.pendingNews?.eventId==='rapido-jogo-decisivo'&&!withReceipt.pendingNews.injury&&withReceipt.trophies===c.trophies){
   absent={c,withReceipt};break
  }
 }
 assert.ok(absent)
 const {c,withReceipt}=absent
 const fresh=advanceAbsentRapidMatch(c)
 assert.equal(fresh.year,c.year+1)
 assert.notEqual(fresh.pendingNews?.eventId,'rapido-jogo-decisivo')
 assert.deepEqual(fresh.matchHistory,withReceipt.matchHistory)
 assert.deepEqual(fresh.newsArchive,withReceipt.newsArchive)
 assert.equal(fresh.matchHistory.at(-1).playerGoals+fresh.matchHistory.at(-1).playerAssists,0)
 assert.equal(advanceAbsentRapidMatch(fresh),fresh)
})

test('o Rápido integra consequências comuns à próxima tela sem consumir outra rodada ou apagar o jornal',async()=>{
 const {inlineRapidPersonalResult,rapidPersonalReceipt}=await import('../src/vida-de-craque/rapid-pacing.ts')
 const {stampDecisionPresentation}=await import('../src/vida-de-craque/press-pacing.ts')
 const {stampPressTransition}=await import('../src/vida-de-craque/press-facts.ts')
 let routine=0
 for(let i=1;i<=30;i++){
  const before=create(i)
  const e=rapidSeasonPersonal(before)
  const after=stampDecisionPresentation(before,stampPressTransition(before,resolveRapidSeasonPersonal(before,e.choices.length-1)))
  const next=inlineRapidPersonalResult(before,after)
  if(after!==next){
   routine++
   assert.equal(next.pendingNews,undefined)
   assert.equal(next.year,before.year)
   assert.equal(next.phase,before.phase)
   assert.deepEqual(next.stats,after.stats)
   assert.equal(next.newsArchive,after.newsArchive)
   assert.equal(rapidPersonalReceipt(JSON.parse(JSON.stringify(next)))?.id,after.pendingNews.id)
  }
  for(const override of [{injury:true},{edition:'polemica'}]){
   const important={...after,pendingNews:{...after.pendingNews,...override}}
   assert.equal(inlineRapidPersonalResult(before,important),important)
  }
 }
 assert.ok(routine>0)
})
