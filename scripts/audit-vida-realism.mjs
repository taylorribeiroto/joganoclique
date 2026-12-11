import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCareerEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { queueOfflineGoalMoment,resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { leagueStandings } from '../src/vida-de-craque/league-standings.ts'
const result=[]
for(let seed=0;seed<24;seed++){
 const origin=seed%2?'flamengo':'criciuma'
 const raw=E.createCareer('Teste de carreira','Centroavante','rapido',seed,'','Direita',9,origin,'Brasil',16)
 let c=activateCareerLife(activateCareerEvolution(activateCareerChronology(E.activateCareerVariety(E.activateStoryPack(raw)))))
 const growth=[{age:c.age,overall:c.evolution.seasonOverall,club:c.club}],choices={personal:0,field:0,office:0,contracts:0}
 const settle=()=>{for(let i=0;i<18;i++){
  if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(c,'grupo')
  else if(c.pendingNews)c=E.acknowledgeNews(c,true)
  else if(c.pendingMarket){
   const next=E.eligibleMarketOffers(c),offer=c.pendingMarket.dismissal?next[0]:seed%3===0?next.find(x=>!x.isStay&&!x.id.startsWith('loan:')&&x.level>c.level)??next[0]:next.find(x=>x.isStay)??next[0]
   assert.ok(offer,'o mercado não pode travar a carreira')
   if(c.pendingMarket.dismissal)assert.ok(next.length<=2&&next.every(x=>x.level<=c.level))
   c=E.resolveMarket(c,offer.id);choices.contracts++
  }else return
 }
 throw Error('Fila excessiva')}
 c=E.resolveRoleDecision(c,'disputar');settle()
 while(!c.completed&&c.age<40){
  if(E.earlyForeignOfferFor(c))c=E.resolveEarlyForeignOffer(c,'decline')
  settle()
  if(E.rivalWindowFor(c))c=E.resolveRivalWindow(c,'decline')
  settle()
  const life=rapidSeasonPersonal(c)
  if(life){
   const choice=life.choices.findIndex(x=>!x.money||c.money+x.money>=0)
   c=E.resolveRapidSeasonPersonal(c,Math.max(0,choice));choices.personal++;settle()
  }
  for(let office=0;office<3&&E.rapidSeasonOffice(c);office++){c=E.resolveRapidSeasonOffice(c,0);choices.office++;settle()}
  const before=c
  const match=E.rapidSeasonMatch(c)
  assert.ok(match,JSON.stringify({seed,age:c.age,year:c.year}))
  c=match.kind==='play'?E.resolveRapidSeasonMatch(c,match.options[0].id):E.advanceAbsentRapidMatch(c)
  if(match.kind==='play')choices.field++
  c=queueOfflineGoalMoment(before,c)
  if(c.pendingGoalMoment?.kind==='first')assert.ok(c.pendingGoalMoment.calendarMatch||c.pendingGoalMoment.minute,'gol exige jogo documentado')
  const s=c.seasonHistory.at(-1)
  assert.equal(c.age,before.age+1)
  assert.equal(s.age,before.age)
  assert.equal(c.year,before.year+1)
  const delta=c.evolution.seasonOverall-before.evolution.seasonOverall
  if(s.age<=23){assert.ok(delta>=Math.min(2,c.evolution.potential-before.evolution.seasonOverall)&&delta<=5,{seed,delta})}
  else if(s.age<=30){assert.ok(delta>=-1&&delta<=1,{seed,delta})}
  else assert.ok(delta>=-3&&delta<=-Math.min(1,before.evolution.seasonOverall-50),{seed,delta})
  assert.ok(Math.abs(c.evolution.potential-before.evolution.potential)<=1)
  assert.equal(c.finance.history.at(-1).season,c.year)
  assert.equal(c.life.seasonRatings[c.year].overall,c.evolution.seasonOverall)
  assert.ok(c.evolution.seasonOverall<=c.evolution.potential)
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(c))),JSON.stringify({seed,age:c.age,ns:c.pendingNews,market:c.pendingMarket?.offers.length}).slice(0,950))
  const report=c.seasonReports.at(-1)
  if(s.squadTrack==='senior')assert.ok(report.competitions.every(x=>!x.name.includes('Sub-20')))
  if(report.leagueTable){
   const ranks=leagueStandings(report.leagueTable)
   assert.ok(ranks.some(x=>x.club===report.club))
  }
  if(s.squadTrack==='academy')assert.equal(report.calledUp,false)
  growth.push({age:c.age,overall:c.evolution.seasonOverall,club:c.club})
  settle()
  if(seed===2&&c.year===4&&process.env.VIDA_AUDIT_FIXTURE)writeFileSync(process.env.VIDA_AUDIT_FIXTURE,JSON.stringify(c))
 }
 assert.equal(c.age,40)
 assert.equal(c.year,24)
 assert.ok(c.completed)
 const latest={seed,origin,potential:c.evolution.potential,peak:c.peakOverall,final:c.evolution.seasonOverall,fame:E.fameRating(c),goals:c.goals,
  games:c.seasonHistory.reduce((n,s)=>n+s.matches,0),titles:c.trophies,cash:c.money,lifeEvents:c.life.seen.length,taxes:c.finance.history.reduce((a,b)=>a+b.tax,0),choices,growth}
 result.push(latest)
}
console.log(JSON.stringify({runs:result.length,seasons:result.length*24,minPeak:Math.min(...result.map(r=>r.peak)),maxPeak:Math.max(...result.map(r=>r.peak)),
 minFinal:Math.min(...result.map(r=>r.final)),maxFinal:Math.max(...result.map(r=>r.final)),sample:result[2],all:result},null,2))
