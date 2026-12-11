import assert from 'node:assert/strict'
import test from 'node:test'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerLife } from '../src/vida-de-craque/life-career.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCareerEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { activateCelebrityWorld, publicArcCounts } from '../src/vida-de-craque/celebrity-world.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { recordSeasonArc, seasonArcEvent, validSeasonArcs } from '../src/vida-de-craque/season-arc-schedule.ts'
import { queueOfflineGoalMoment, resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'

const clubs=['flamengo','criciuma','benfica','sevilla']
const roles=['Centroavante','Volante','Meia direita','Goleiro']
const make=(seed)=>activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(
 E.activateCareerVariety(E.activateStoryPack(E.createCareer('Teste dos arcos',roles[seed%4],'rapido',seed,'','Direita',9,clubs[seed%4],'Brasil',16)))))))

function select(event,c,seed,approach){
 const eligible=event.choices.map((choice,i)=>({choice,i})).filter(({choice})=>!choice.money||c.money+choice.money>=0)
 assert.ok(eligible.length>=2,event.id)
 if(approach==='family'){
  // Testa as opções reais e não força o estado da família.
  const nextChapter=eligible.find(({choice})=>['sim','pedido','aceitar','simples','planejar','viajar','parto','dia'].includes(choice.lifeSelection?.choice))
  if(event.seasonArc==='family'&&nextChapter)return nextChapter.i
  const faithful=eligible.find(({choice})=>['nao','recusar','amizade','amistoso','sair','distancia'].includes(choice.publicSelection?.option))
  if(event.seasonArc==='romance'&&faithful)return faithful.i
 }
 return eligible[(Math.abs(seed+c.year+1))%eligible.length].i
}

export function auditRapid(seed,approach='mixed'){
 let c=make(seed),choices=0,personal=0,office=0,pitches=0,missed=0
 const picked=new Set(),dated=new Map()
 const settle=()=>{
  for(let n=0;n<34;n++){
   if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(c,'grupo')
   else if(c.pendingNews)c=E.acknowledgeNews(c,true)
   else if(c.pendingMarket){
    const offers=E.eligibleMarketOffers(c)
    const move=(seed%3!==0?offers.find(o=>o.isStay):offers.find(o=>!o.isStay))??offers[0]
    assert.ok(move,JSON.stringify({seed,season:c.year}))
    c=E.resolveMarket(c,move.id)
   }else return
  }
  throw Error('Fila pendente interminável')
 }
 c=E.resolveRoleDecision(c,'disputar');settle()
 while(!c.completed){
  if(E.earlyForeignOfferFor(c))c=E.resolveEarlyForeignOffer(c,'decline')
  settle()
  if(E.rivalWindowFor(c))c=E.resolveRivalWindow(c,'decline')
  settle()
  const event=rapidSeasonPersonal(c)
  if(event){
   const snapshot=JSON.parse(JSON.stringify(c))
   assert.equal(rapidSeasonPersonal(snapshot)?.id,event.id,'sorteio deve sobreviver à recarga')
   if(event.seasonArc){
    assert.ok(!picked.has(event.id),event.id);picked.add(event.id)
    dated.set(c.year+1,(dated.get(c.year+1)??0)+1)
   }
   c=E.resolveRapidSeasonPersonal(c,select(event,c,seed,approach))
   personal++;choices++;settle()
  }
  for(let n=0;n<5;n++){
   const e=E.rapidSeasonOffice(c)
   if(!e)break
   c=E.resolveRapidSeasonOffice(c,select(e,c,seed,approach))
   office++;choices++;settle()
  }
  const before=c,match=E.rapidSeasonMatch(c)
  assert.ok(match,JSON.stringify({seed,age:c.age,year:c.year}))
  c=match.kind==='play'?E.resolveRapidSeasonMatch(c,match.options[(seed+c.year)%match.options.length].id):E.advanceAbsentRapidMatch(c)
  if(match.kind==='play'){pitches++;choices++}
  c=queueOfflineGoalMoment(before,c)
  assert.equal(c.year,before.year+1)
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(c))),JSON.stringify({seed,age:c.age,year:c.year,track:c.seasonArcs?.played.at(-1)}))
  missed+=c.seasonHistory.at(-1)?.gamesMissed??0
  settle()
 }
 assert.equal(c.age,40)
 assert.equal(c.year,24)
 assert.ok(personal<=24)
 assert.ok([...dated.values()].every(n=>n<=1))
 return {seed,choices,personal,office,pitches,missed,years:c.year,injuries:c.injuries,money:c.money,
  ...publicArcCounts(c),family:c.life.family,
  tracks:[...new Set(c.seasonArcs?.played.map(x=>x.track))],events:c.seasonArcs?.played}
}

test('o placar dos arcos conta só resoluções e sobrevive ao save',()=>{
 let c=make(370)
 const e={id:'ensaio-arco',title:'Ensaio',story:'x',choices:[],seasonArc:'raise'}
 const next=recordSeasonArc(c,c,e)
 assert.equal(c.seasonArcs,undefined)
 assert.ok(validSeasonArcs(JSON.parse(JSON.stringify(next.seasonArcs))))
 assert.equal(recordSeasonArc(c,next,e),next)
 assert.ok(!validSeasonArcs({version:1,played:[...next.seasonArcs.played,...next.seasonArcs.played]}))
 assert.ok(!validSeasonArcs({version:1,played:[{id:'x',season:1,track:'inexistente'}]}))
 const draw=seasonArcEvent(c,'rapid')
 assert.deepEqual(seasonArcEvent(JSON.parse(JSON.stringify(c)),'rapid'),draw)
})

test('o Rápido fecha 24 temporadas sem repetir o arco ou empilhar decisões pessoais',()=>{
 const data=Array.from({length:Number(process.env.VIDA_ARC_CAREERS??24)},(_,i)=>auditRapid(i+30,process.env.VIDA_ARC_AUDIT_MODE))
 const avg=(k)=>Number((data.reduce((acc,row)=>acc+row[k],0)/data.length).toFixed(2))
 const summary={careers:data.length,min:{scandals:Math.min(...data.map(x=>x.scandals)),romanceInvites:Math.min(...data.map(x=>x.romanceInvites)),injuries:Math.min(...data.map(x=>x.injuries))},
  max:{scandals:Math.max(...data.map(x=>x.scandals)),romanceInvites:Math.max(...data.map(x=>x.romanceInvites)),injuries:Math.max(...data.map(x=>x.injuries))},
  avgPersonal:avg('personal'),avgOffice:avg('office'),avgInjuries:avg('injuries'),avgMissed:avg('missed'),avgMoneyBRL:avg('money'),
  arcs:Object.fromEntries([...new Set(data.flatMap(x=>x.tracks))].map(k=>[k,data.filter(x=>x.tracks.includes(k)).length]))}
 if(process.env.VIDA_ARC_REPORT)console.log('VIDA_ARC_REPORT '+JSON.stringify({summary,data}))
 // Cotas de toda carreira nesta amostra; saúde e fama continuam dependentes do contexto.
 assert.ok(data.every(x=>x.injuries>=3&&x.injuries<=8&&x.scandals>=3&&x.scandals<=6&&x.romanceInvites>=2&&x.romanceInvites<=4),JSON.stringify(summary))
 assert.ok(data.some(x=>x.tracks.includes('family'))&&data.some(x=>x.tracks.includes('raise')),JSON.stringify(summary))
})
