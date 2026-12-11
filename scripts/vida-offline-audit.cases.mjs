import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,activateCareerVariety,activateStoryPack,applyCareerSideDecision,createCareer,
 earlyForeignOfferFor,rapidSeasonMatch,rapidSeasonOffice,resolveEarlyForeignOffer,resolveMarket,
 resolveRapidSeasonMatch,resolveRapidSeasonOffice,resolveRapidSeasonPersonal,resolveRivalWindow,resolveRoleDecision,
 rivalWindowFor,validCareer } from '../src/vida-de-craque/engine.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { queueOfflineGoalMoment,resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { RAPID_VIP } from '../src/vida-de-craque/rapid-signatures.ts'
import { STORY_LIFE_EVENTS,STORY_LIFE_HIDDEN_EVENT } from '../src/vida-de-craque/story-life.ts'

const create=(id,position,seed,age,mode='rapido')=>activateCareerVariety(activateStoryPack(
 createCareer('Luca',position,mode,seed,'LUCA','Direita',12,id,'Brasil',age)))
const news=c=>{let guard=0;while(c.pendingNews){assert.ok(++guard<16);c=acknowledgeNews(c)}return c}
const resolveExtras=(state,seed)=>{
 let c=state,n=0
 while(true){
  assert.ok(++n<24,'fluxo lateral não pode ficar em loop')
  if(c.pendingNews)c=acknowledgeNews(c)
  else if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(c,'grupo')
  else if(c.completed)return c
  else if(c.pendingMarket){
   const forced=!!c.pendingMarket.dismissal
   if(forced)assert.ok(c.pendingMarket.offers.length>=2)
   c=resolveMarket(c,forced||seed%4===0?c.pendingMarket.offers[0]?.id??'stay':'stay')
  }else if(c.pendingRoleDecision)c=resolveRoleDecision(c,seed%2?'disputar':'reserva')
  else if(earlyForeignOfferFor(c))c=resolveEarlyForeignOffer(c,'decline')
  else if(rivalWindowFor(c))c=resolveRivalWindow(c,'decline')
  else return c
 }
}

test('Rápido: carreira inteira, rodadas reais até os 40 e menos cenas pessoais de rotina; lances ativos só em campo',t=>{
 const teams=['flamengo','criciuma','vitoria','palmeiras','operario-pr','brasil-b4']
 const positions=['Centroavante','Meia central','Goleiro','Zagueiro','Lateral direito','Ponta direita']
 const tally={seasons:0,personal:0,divergentPersonal:0,skipped:0,field:0,automatic:0,distinctMatchScore:0,completed:0,forcedMoves:0}
 for(let seed=1;seed<=36;seed++){
  let c=create(teams[seed%teams.length],positions[seed%positions.length],seed,seed%2===0?16:17)
  for(let turn=0;turn<26&&!c.completed;turn++){
   c=resolveExtras(c,seed)
   if(c.completed)break
   const event=rapidSeasonPersonal(c)
   let ready=c
   if(event){
    const choices=event.choices.map((_,i)=>resolveRapidSeasonPersonal(c,i))
    const state=x=>JSON.stringify([x.stats,x.money,x.fame,x.nextMatchReadiness,x.relationship,x.lifeState,x.coachTrust])
    if(new Set(choices.map(state)).size>1)tally.divergentPersonal++
    // Already capped attributes can converge, but distinct actions still have distinct receipts.
    assert.equal(new Set(choices.map(branch=>branch.pendingNews.choice)).size,event.choices.length,[seed,event.id])
    for(const branch of choices){
     assert.equal(branch.year,c.year)
     assert.equal(branch.age,c.age)
     assert.ok(validCareer(JSON.parse(JSON.stringify(branch))),[seed,turn,event.id])
     for(const effect of branch.pendingNews.impacts){
      assert.equal(effect.direction,branch.stats[effect.stat]>c.stats[effect.stat]?'up':'down')
     }
    }
    ready=news(choices[(seed+turn)%choices.length]);tally.personal++
   }else{
    assert.ok([8,12,16,20,24].includes(c.year+1),[seed,turn,c.age])
    assert.equal(resolveRapidSeasonPersonal(c,0),c)
    tally.skipped++
   }
   const office=rapidSeasonOffice(ready)
   if(office)ready=news(resolveRapidSeasonOffice(ready,office.choices.length-1))
   const match=rapidSeasonMatch(ready)
   assert.ok(match,[seed,turn])
   const options=match.kind==='play'?match.options.map(option=>resolveRapidSeasonMatch(ready,option.id)):
    [resolveRapidSeasonMatch(ready,'automatico')]
   const scores=options.map(option=>option.matchHistory.at(-1)).map(result=>result.scoreUs+':'+result.scoreThem)
   if(new Set(scores).size>1)tally.distinctMatchScore++
   const next=options[(turn+seed)%options.length]
   const result=next.matchHistory.at(-1)
   const report=next.seasonHistory.at(-1)
   assert.equal(next.year,ready.year+1)
   assert.equal(result.playerGoals,result.line.filter(x=>x.scorer==='athlete').length)
   assert.equal(result.playerAssists,result.line.filter(x=>x.assisted===true).length)
   assert.ok(result.playerGoals+result.playerAssists<=result.scoreUs)
   assert.ok(report.matches<=report.clubMatches&&report.minutes<=90*report.matches)
   assert.ok(report.leagueProduction.goals<=report.goals&&report.leagueProduction.assists<=report.assists)
   assert.equal(next.goals-ready.goals,report.goals)
   assert.equal(next.assists-ready.assists,report.assists)
   assert.ok(next.money>=0)
   assert.match(next.pendingNews.summary,new RegExp(result.scoreUs+' × '+result.scoreThem))
   if(next.pendingMarket?.dismissal)tally.forcedMoves++
   c=queueOfflineGoalMoment(ready,next)
   assert.ok(validCareer(JSON.parse(JSON.stringify(c))),[seed,turn])
   if(match.kind==='play')tally.field++
   else {
    tally.automatic++
    assert.equal(result.playerGoals+result.playerAssists,0)
    assert.equal(resolveRapidSeasonMatch(ready,'chutar-de-longe'),ready)
   }
   tally.seasons++
  }
  assert.ok(c.completed&&c.age===40,[seed,c.age])
  tally.completed++
 }
 assert.equal(tally.completed,36)
 assert.equal(tally.skipped,18*4+18*5)
 assert.equal(tally.personal+tally.skipped,tally.field+tally.automatic)
 assert.ok(tally.divergentPersonal>=tally.personal*.99)
 assert.ok(tally.automatic>0)
 assert.ok(tally.distinctMatchScore>tally.field/2,JSON.stringify(tally))
 t.diagnostic(JSON.stringify(tally))
})

test('convite principal usa consequências completas no Rápido; no modo longo o mesmo evento continua com deltas menores',()=>{
 let c=news(resolveRoleDecision(create('flamengo','Centroavante',7,17),'disputar'))
 c={...c,year:6,phase:6,age:23,rapidSignatures:{luxury:true,distance:true}}
 const event=rapidSeasonPersonal(c)
 assert.equal(event.id,RAPID_VIP)
 const go=resolveRapidSeasonPersonal(c,0),stay=resolveRapidSeasonPersonal(c,2)
 assert.equal(go.nextMatchReadiness,-12)
 assert.equal(stay.nextMatchReadiness,8)
 assert.equal(go.fame-c.fame,event.choices[0].fame)
 assert.equal(go.stats.fisico,c.stats.fisico-7)
 assert.equal(go.pendingNews.press.impacts.find(x=>x.key==='preparation')?.delta,-12)
 const gentle=applyCareerSideDecision({...c,mode:'carreira'},event,0,20)
 assert.equal(gentle.nextMatchReadiness,-5)
 assert.equal(gentle.stats.fisico,c.stats.fisico-3)
})

test('convite falso revela o prejuízo na decisão diária, não na ficha antes da escolha',()=>{
 const c={...news(resolveRoleDecision(create('flamengo','Meia central',23,17,'carreira'),'disputar')),age:25,money:840}
 const event=STORY_LIFE_EVENTS.find(x=>x.id===STORY_LIFE_HIDDEN_EVENT)
 const offers=event.choices
 assert.ok(!offers[0].headline?.includes('golpe'))
 const accepted=applyCareerSideDecision(c,event,0,10)
 assert.equal(accepted.money,0)
 assert.match(accepted.pendingNews.summary,/evento não existia/)
 const checked=applyCareerSideDecision(c,event,1,10)
 assert.equal(checked.money,c.money)
 assert.ok(checked.agentTrust>(c.agentTrust??55))
 assert.match(checked.pendingNews.summary,/confirmou que o evento não existia/)
})

test('um contrato vencido abre mercado no fim da temporada mesmo fora das janelas padrão',()=>{
 const c=news(resolveRoleDecision(create('flamengo','Centroavante',11,17),'disputar'))
 const expiring={...c,year:4,phase:4,age:21,contractUntilSeason:5,rapidPersonalSeason:5}
 const office=rapidSeasonOffice(expiring)
 const ready=office?news(resolveRapidSeasonOffice(expiring,office.choices.length-1)):expiring
 const match=rapidSeasonMatch(ready)
 const done=resolveRapidSeasonMatch(ready,match.options[0]?.id??'automatico')
 assert.equal(done.year,5)
 assert.equal(done.pendingMarket.season,5)
 assert.equal(rapidSeasonPersonal(news(done)),undefined)
 const renewed=resolveMarket(news(done),'stay')
 assert.ok(renewed.contractUntilSeason>5)
 assert.ok(rapidSeasonPersonal(news(renewed)))
})

test('o goleiro orienta o chute de longe sem receber gol ou assistência do lance ofensivo',()=>{
 let teamGoals=0
 for(let seed=1;seed<=64;seed++){
  const c={...news(resolveRoleDecision(create('flamengo','Goleiro',seed,17),'disputar')),
   year:7,phase:7,age:24,coachTrust:90,squadRole:'titular',rapidPersonalSeason:8,rapidSignatures:{luxury:true,vip:true}}
  const office=rapidSeasonOffice(c)
  const ready=office?news(resolveRapidSeasonOffice(c,office.choices.length-1)):c
  const match=rapidSeasonMatch(ready)
  if(match.kind==='automatic')continue
  assert.equal(match.fixture.distanceScenario,true)
  assert.match(match.story,/Da sua área/)
  for(const action of ['chutar-de-longe','tocar-na-infiltracao']){
   const next=resolveRapidSeasonMatch(ready,action)
   const lance=next.matchHistory.at(-1).line.find(line=>line.distanceChance===action)
   assert.ok(lance)
   assert.notEqual(lance.scorer,'athlete')
   assert.ok(!lance.assisted)
   if(lance.scorer==='teammate')teamGoals++
  }
 }
 assert.ok(teamGoals>0)
})
