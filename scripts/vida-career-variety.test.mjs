import assert from 'node:assert/strict'
import test from 'node:test'
import './vida-variety-podcast.test.mjs'
import './vida-life-variety.test.mjs'
import {
 acknowledgeNews,activateCareerVariety,activateStoryPack,applyCareerSideDecision,createCareer,currentEvent,
 decide,decideVeteran,earlyForeignOfferFor,finishAutomaticMatch,resolveEarlyForeignOffer,resolveMarket,resolveNaturalization,
 resolveRivalWindow,resolveRoleDecision,rivalWindowFor,totalSteps,validCareer,veteranEvent,
} from '../src/vida-de-craque/engine.ts'
import { footballVarietyFor,FOOTBALL_VARIETY_EVENTS } from '../src/vida-de-craque/variety-football.ts'
import { lifeVarietyFor,LIFE_VARIETY_EVENTS } from '../src/vida-de-craque/variety-life.ts'
import { PODCAST_QUESTIONS,podcastInviteFor,podcastReplyFor } from '../src/vida-de-craque/variety-podcast.ts'
import { FRONT_OFFICE_VARIETY } from '../src/vida-de-craque/variety-front-office.ts'
import { bootSeasonBonus,bootSponsorshipEvent } from '../src/vida-de-craque/boot-sponsorship.ts'
import { SPONSORSHIPS,sponsorshipChoices } from '../src/vida-de-craque/sponsorship.ts'
import { naturalizationOffer } from '../src/vida-de-craque/national-teams.ts'
import { applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { PROFESSIONAL_MAX_BYTES } from '../src/vida-de-craque/professional-save.ts'
import { isRapidControversy,rapidPersonalControversy } from '../src/vida-de-craque/rapid-personal-controversies.ts'

const newCareer=(mode='lenda',seed=123,age=16,position='Meia central')=>activateCareerVariety(activateStoryPack(createCareer('Tomás',position,mode,seed,'TOMÁS','Direita',10,undefined,'Brasil',age)))
const initial=(options={})=>({...acknowledgeNews(resolveRoleDecision(newCareer(),'disputar')),...options})
const simplify=(s)=>s.replace(/[“”]/g,'').toLowerCase().trim()
const catalogs=[FOOTBALL_VARIETY_EVENTS,LIFE_VARIETY_EVENTS,PODCAST_QUESTIONS,FRONT_OFFICE_VARIETY]

test('acréscimo de 800 dilemas identificáveis, não 800 botões',()=>{
 const all=catalogs.flat()
 assert.ok(all.length>=800,all.length+' dilemas novos')
 assert.equal(new Set(all.map(x=>x.id)).size,all.length)
 assert.equal(new Set(all.map(x=>simplify(x.story))).size,all.length)
 assert.ok(all.every(x=>x.story.length>24&&x.choices.length>=2&&new Set(x.choices.map(c=>simplify(c.label))).size===x.choices.length))
 assert.ok(all.filter(x=>x.quick).length>=30)
 assert.ok(all.every(x=>x.choices.every(c=>c.headline&&Object.values(c.effects).some(n=>n>0)&&(Object.values(c.effects).some(n=>n<0)||c.footballPlan||c.coachTrust<0||c.readiness<0))))
})

test('o sorteio de marcas fictícias oferece quatro empresas diferentes, em valores variados, sem reposição',()=>{
 assert.ok(SPONSORSHIPS.length>=50)
 assert.equal(new Set(SPONSORSHIPS.map(c=>c.sponsor.name)).size,SPONSORSHIPS.length)
 const seen=new Set(),bonuses=new Set()
 for(let seed=0;seed<4096;seed++){
  const deck=sponsorshipChoices(seed,true)
  assert.deepEqual(deck,sponsorshipChoices(seed,true))
  assert.equal(deck.length,5)
  const offers=deck.filter(c=>c.sponsor)
  assert.equal(new Set(offers.map(c=>c.sponsor.name)).size,4)
  assert.ok(offers.some(c=>c.effects.reputacao<0))
  assert.ok(offers.some(c=>c.effects.reputacao>0))
  offers.forEach(c=>{seen.add(c.sponsor.name);bonuses.add(c.money)})
 }
 assert.equal(seen.size,SPONSORSHIPS.length)
 assert.ok(bonuses.size>=35)
})

test('chuteira paga o valor da ficha, dura o prazo indicado e não toma o lugar da parceria geral',()=>{
 const c=initial({sponsor:'Base Viva',money:20_000})
 const e=bootSponsorshipEvent(c)
 assert.ok(e)
 assert.ok(e.choices.length>=3)
 let durations=new Set()
 for(let i=0;i<e.choices.length;i++){
  const next=applyCareerSideDecision(c,e,i,i)
  assert.equal(next.sponsor,c.sponsor)
  assert.equal(next.money-c.money,e.choices[i].money??0)
  assert.equal(next.year,c.year)
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  if(!next.bootContract)continue
  const term=next.bootContract
  durations.add(term.term)
  assert.equal(bootSeasonBonus(next,term.signedYear+1),term.seasonBonus)
  assert.equal(bootSeasonBonus(next,term.untilYear+1),0)
  assert.equal(bootSponsorshipEvent({...next,pendingNews:undefined,year:term.signedYear}),undefined)
  assert.equal(bootSponsorshipEvent({...next,pendingNews:undefined,year:term.untilYear,age:next.age+term.untilYear-term.signedYear}),undefined)
 }
 assert.deepEqual(durations,new Set(['short','long']))
})

test('podcast aceito pede uma fala depois de recarregar; recusar nunca inventa entrevista',()=>{
 const before=initial({age:23,year:7,phase:9})
 const invitation=podcastInviteFor(before)
 assert.ok(invitation)
 const ignored=applyCareerSideDecision(before,invitation,1,111)
 assert.match(ignored.pendingNews.headline,/recusa/)
 assert.equal(podcastReplyFor(acknowledgeNews(ignored)),undefined)
 const accepted=applyCareerSideDecision(before,invitation,0,111)
 assert.match(accepted.pendingNews.headline,/aceita/)
 const reload=acknowledgeNews(JSON.parse(JSON.stringify(accepted)))
 const question=podcastReplyFor(reload)
 assert.ok(question)
 const answers=question.choices.map((_,i)=>applyCareerSideDecision(reload,question,i,112))
 assert.equal(new Set(answers.map(x=>x.pendingNews.summary)).size,question.choices.length)
 assert.ok(answers.every(x=>x.podcast.visits.at(-1).status==='answered'&&!podcastReplyFor(x)&&validCareer(x)))
})

function advanceOffline(c){
 if(c.pendingNews)return [acknowledgeNews(c),'news']
 if(c.pendingFixture)return [finishAutomaticMatch(c),'fixture']
 if(c.pendingRoleDecision)return [resolveRoleDecision(c,'disputar'),'role']
 if(c.pendingMarket)return [resolveMarket(c,'stay'),'market']
 if(earlyForeignOfferFor(c))return [resolveEarlyForeignOffer(c,'decline'),'foreign']
 if(naturalizationOffer(c))return [resolveNaturalization(c,'decline'),'national']
 if(rivalWindowFor(c))return [resolveRivalWindow(c,'decline'),'rival']
 const veteran=c.phase>=totalSteps(c)
 const event=veteran?veteranEvent(c):currentEvent(c)
 assert.ok(event,'decisão offline deve existir')
 const index=(c.year+c.seed+c.phase)%event.choices.length
 const next=(veteran?decideVeteran:decide)(c,index)
 return [next,event]
}

test('Rápido continua com 17 decisões centrais; Lenda tem 22, com sorteios variados e mais relógio',()=>{
 const seen=new Set(),timings=new Map()
 for(const mode of ['rapido','lenda']){
  const timedCounts=[]
  for(let seed=0;seed<24;seed++){
   let c=newCareer(mode,seed)
   let primary=0,countQuick=0
   for(let i=0;i<240&&!c.completed;i++){
    const previous=c
    const [next,event]=advanceOffline(c)
    assert.notEqual(next,c,mode+' '+String(event))
    if(typeof event==='object'){
     if(previous.phase<totalSteps(previous))primary++
     if(event.quick)countQuick++
     if(event.id.includes('-var-'))seen.add(event.id)
    }
    c=next
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))),mode+' '+seed+' '+(event?.id??event))
   }
   assert.equal(primary,mode==='lenda'?22:17)
   assert.ok(c.completed)
   assert.ok(countQuick>=1)
   timedCounts.push(countQuick)
  }
  timings.set(mode,timedCounts.reduce((a,b)=>a+b,0))
 }
 assert.ok(seen.size>100,seen.size)
 assert.ok(timings.get('lenda')>timings.get('rapido'),JSON.stringify([...timings]))
})

test('Profissional roda até os 40, usa escolhas temporizadas e não repete dilemas novos do mesmo save',()=>{
 for(const seed of [19,313,981]){
  let s=createProfessionalCareer(newCareer('lenda',seed,16),true)
  let clock=0
  for(let i=0;i<1400;i++){
   const next=professionalDecision(s)
   if(!next)break
   if(next.event?.quick)clock++
   const allowed=next.choices.filter(c=>!c.id.endsWith(':aposentar'))
   const prior=s
   s=applyProfessionalChoice(s,allowed[(i+seed)%allowed.length].id,true)
   assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))),next.id)
   assert.ok(s.decisionCount===prior.decisionCount+1)
   assert.ok(s.career.money>=0)
   assert.ok(Buffer.byteLength(JSON.stringify(s))<PROFESSIONAL_MAX_BYTES)
  }
  assert.equal(s.career.age,40)
  assert.ok(s.career.completed)
  assert.ok(s.decisionCount>=650&&s.decisionCount<1000,s.decisionCount)
  assert.equal(s.career.year,24)
  assert.ok(clock>=38,clock)
  assert.ok(s.career.seenVariety.length>=230,s.career.seenVariety.length)
  assert.ok(s.career.newsArchive.some(n=>n.age<=19&&n.eventId==='patrocinio-chuteira'),'o jornal preserva a notícia do primeiro contrato')
 }
})

test('dilemas pessoais e de futebol respeitam idade, posição e custos antes de mostrarem as opções',()=>{
 const c=initial({age:17,money:0})
 for(const e of [...footballVarietyFor(c),...lifeVarietyFor(c)]){
  assert.ok((e.minAge??0)<=c.age)
  if(e.choices.some(o=>(o.money??0)<0))assert.fail(e.id+' exibiu uma compra inacessível')
 }
})

test('sair cedo, ficar sem álcool e beber têm consequências distintas e só aparecem para adultos',()=>{
 const c=initial({age:22,year:6,money:5000,phase:8})
 const party=lifeVarietyFor(c).find(e=>e.id==='vida-var-casamento-brinde')??
   lifeVarietyFor(c).find(e=>e.quick&&e.choices.some(o=>/beber|bebida/.test(o.label))&&e.choices.length===3)
 assert.ok(party?.quick)
 assert.ok(!lifeVarietyFor({...c,age:17,year:1}).some(e=>e.id===party.id))
 const cases=party.choices.map((_,i)=>applyCareerSideDecision(c,party,i,99))
 assert.equal(new Set(cases.map(x=>x.pendingNews.headline)).size,3)
 assert.ok(new Set(cases.map(x=>x.nextMatchReadiness)).size>=2)
 assert.ok(cases.every(x=>x.money===c.money&&x.age===c.age))
})

test('carro esportivo reduz o caixa em R$ 180 mil, fica no save e não é oferecido sem recursos',()=>{
 const base=initial({age:26,year:10,phase:13,money:209_000,monthlySalary:25_700})
 const id='vida-var-dinheiro-carro-esportivo'
 const event=lifeVarietyFor(base).find(e=>e.id===id)
 assert.ok(event)
 const buy=event.choices.findIndex(o=>o.money===-180_000)
 assert.ok(buy>=0)
 const purchase=applyCareerSideDecision(base,event,buy,151)
 assert.equal(purchase.money,29_000)
 assert.equal(purchase.lifeState.car,'esportivo')
 assert.equal(purchase.pendingNews.press.impacts.find(i=>i.key==='cash')?.delta,-180_000)
 assert.ok(!lifeVarietyFor({...base,money:20_000}).some(e=>e.id===id&&e.choices.some(o=>o.money===-180_000)))
 assert.ok(validCareer(JSON.parse(JSON.stringify(purchase))))
})

test('Rápido mistura polêmicas pessoais sem encurtar futebol ou estender a carreira',()=>{
 const distinct=new Set(),counts=[]
 for(let seed=0;seed<48;seed++){
  let c=newCareer('rapido',937*seed+41,seed%2===0?16:17)
  const offField=[],field=[]
  let primary=0,timed=0
  for(let i=0;i<220&&!c.completed;i++){
   const [next,event]=advanceOffline(c)
   assert.notEqual(next,c)
   if(typeof event==='object'&&c.phase<totalSteps(c)){
    primary++
    if(event.quick)timed++
    if(isRapidControversy(event.id)){
     assert.ok(c.age>=(event.minAge??16))
     if(event.id.startsWith("polemica-")||event.id.endsWith("trair-relacao"))assert.ok(c.age>=18)
     assert.ok(event.choices.length>=2)
     assert.ok(event.choices.every(o=>c.money+(o.money??0)>=0))
     assert.ok(!offField.some(r=>r.id===event.id))
     offField.push({id:event.id,phase:c.phase});distinct.add(event.id)
    }else if(event.category==='campo'||event.id.startsWith('fut-'))field.push(c.phase)
   }
   c=next
   assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
  }
  assert.equal(primary,17)
  assert.ok(c.completed&&timed>=1)
  assert.ok(field.length>=1)
  assert.ok(offField.length>0,seed)
  counts.push(offField.length)
 }
 assert.ok(counts.filter(n=>n>=2).length>=36,JSON.stringify(counts))
 assert.ok(distinct.size>=9,JSON.stringify([...distinct]))
 console.log('Polêmicas pessoais no Rápido:',JSON.stringify({profiles:counts.length,min:Math.min(...counts),max:Math.max(...counts),twoOrMore:counts.filter(n=>n>=2).length,distinct:distinct.size}))
 const c={...newCareer('rapido',31),age:22,phase:6,year:6}
 assert.equal(rapidPersonalControversy({...c,mode:'lenda',decisionLimit:22},[]),undefined)
 assert.equal(rapidPersonalControversy({...c,decisionLimit:undefined},[]),undefined)
 assert.equal(rapidPersonalControversy({...c,storyPackVersion:undefined},[]),undefined)
})
