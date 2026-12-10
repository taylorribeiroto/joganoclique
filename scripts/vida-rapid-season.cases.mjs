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

test('Rápido oferece 1 decisão pessoal e 1 lance real por temporada, inclusive veteranos',()=>{
 let checked=0,winners=0,timed=0,different=0
 for(let seed=1;seed<=18;seed++){
  let c=create(seed)
  for(let season=1;season<=23&&!c.completed;season++){
   c=clean(c)
   if(earlyForeignOfferFor(c))c=clean(resolveEarlyForeignOffer(c,'decline'))
   if(rivalWindowFor(c))c=clean(resolveRivalWindow(c,'decline'))
   const personal=rapidSeasonPersonal(c)
   assert.ok(personal,[seed,season])
   if(personal.quick)timed++
   const update=resolveRapidSeasonPersonal(c,seed%personal.choices.length)
   assert.ok(validCareer(JSON.parse(JSON.stringify(update))))
   assert.equal(update.year,c.year)
   assert.equal(update.phase,c.phase)
   assert.equal(update.rapidPersonalSeason,season)
   assert.equal(rapidSeasonPersonal(clean(update)),undefined)
   c=clean(update)
   const office=rapidSeasonOffice(c)
   if(office)c=clean(resolveRapidSeasonOffice(c,office.choices.length-1))
   const match=rapidSeasonMatch(c)
   assert.ok(match,[seed,season])
   assert.deepEqual(match,rapidSeasonMatch(JSON.parse(JSON.stringify(c))))
   const outcomes=match.options.map(o=>resolveRapidSeasonMatch(c,o.id))
   const scores=outcomes.map(x=>x.matchHistory.at(-1)).map(x=>x.scoreUs+':'+x.scoreThem)
   if(new Set(scores).size>1)different++
   const done=outcomes[seed%outcomes.length]
   assert.equal(done.year,c.year+1)
   assert.equal(done.seasonReports.at(-1).season,season)
   const last=done.matchHistory.at(-1)
   assert.match(done.pendingNews.summary,new RegExp(last.scoreUs+' × '+last.scoreThem))
   assert.ok(last.line.some(l=>l.minute===match.minute))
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
 assert.ok(checked>=400&&timed>0&&different>0&&winners>0,JSON.stringify({checked,timed,different,winners}))
 const medium=create(3,'carreira')
 assert.equal(rapidSeasonPersonal(medium),undefined)
 assert.equal(rapidSeasonMatch(medium),undefined)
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
