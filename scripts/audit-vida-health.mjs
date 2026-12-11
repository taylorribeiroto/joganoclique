// Reproduz carreiras inteiras com sementes fixas, sem acesso à conta ou à rede.
import assert from 'node:assert/strict'
import { CAREER_BALANCE } from '../src/vida-de-craque/career-balance.ts'
import * as E from '../src/vida-de-craque/engine.ts'
import { activateCareerLife } from '../src/vida-de-craque/life-career.ts'
import { activateCareerChronology } from '../src/vida-de-craque/career-chronology.ts'
import { activateCareerEvolution } from '../src/vida-de-craque/career-evolution.ts'
import { advanceAbsentProfessionalMatch,applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { queueOfflineGoalMoment,resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'

function base(seed,mode){
 const clubs=['flamengo','criciuma','benfica','sevilla']
 const positions=['Centroavante','Volante','Meia direita','Goleiro']
 return E.createCareer('Teste de saúde',positions[seed%4],mode,seed,'','Direita',9,clubs[seed%4],'Brasil',16)
}
function stats(before,c,record){
 const last=c.seasonHistory?.at(-1)
 if(last?.season!==c.year||c.year===before.year)return
 const change=c.evolution.seasonOverall-before.evolution.seasonOverall
 if(last.age>=24&&last.age<=29)record.peak.push(change)
 record.missed+=last.gamesMissed??0
}
function recap(c,s){
 assert.ok(c.completed&&c.age===40&&c.year===24)
 const {careerMinimum,careerMaximum}=CAREER_BALANCE.evolution.injury
 assert.ok(c.injuries>=careerMinimum&&c.injuries<=careerMaximum,
  'Carreira '+c.seed+' ('+c.mode+') encerrou com '+c.injuries+' lesões, fora de '+careerMinimum+'–'+careerMaximum)
 return {injuries:c.injuries,missed:s.missed,peak:s.peak,medical:s.medical}
}
function rapid(seed){
 const s={peak:[],missed:0,medical:0}
 let c=activateCareerLife(activateCareerEvolution(activateCareerChronology(E.activateCareerVariety(E.activateStoryPack(base(seed,'rapido'))))))
 const settle=()=>{
  for(let n=0;n<24;n++){
   if(c.pendingGoalMoment)c=resolveOfflineGoalMoment(c,'grupo')
   else if(c.pendingNews)c=E.acknowledgeNews(c,true)
   else if(c.pendingMarket){
    const offers=E.eligibleMarketOffers(c)
    const move=offers.find(o=>o.isStay)??offers[0]
    assert.ok(move)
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
  const life=rapidSeasonPersonal(c)
  if(life){
   const eligible=life.choices.map((choice,id)=>({choice,id})).filter(v=>!v.choice.money||c.money+v.choice.money>=0)
   c=E.resolveRapidSeasonPersonal(c,eligible[(seed+c.year)%eligible.length]?.id??0)
   settle()
  }
  let office=E.rapidSeasonOffice(c),handled=0
  while(office&&handled++<3){
   const i=office.visual==='health'?(seed+c.year)%office.choices.length:0
   if(office.visual==='health')s.medical++
   c=E.resolveRapidSeasonOffice(c,i);settle()
   office=E.rapidSeasonOffice(c)
  }
  const before=c, match=E.rapidSeasonMatch(c)
  assert.ok(match,JSON.stringify({seed,age:c.age,year:c.year}))
  c=match.kind==='play'?E.resolveRapidSeasonMatch(c,match.options[(seed+c.year)%match.options.length].id):E.advanceAbsentRapidMatch(c)
  c=queueOfflineGoalMoment(before,c)
  assert.equal(c.year,before.year+1)
  assert.ok(E.validCareer(JSON.parse(JSON.stringify(c))))
  stats(before,c,s)
  settle()
 }
 return recap(c,s)
}
function pro(seed){
 const s={peak:[],missed:0,medical:0}
 let p=createProfessionalCareer(base(seed,'lenda'),true)
 for(let n=0;n<1600&&!p.career.completed;n++){
  const d=professionalDecision(p)
  assert.ok(d,JSON.stringify({seed,age:p.career.age,year:p.career.year}))
  const actions=d.choices.filter(o=>!o.id.endsWith(':aposentar'))
  const i=(seed+p.decisionCount+p.career.year)%actions.length
  const action=d.id.includes(':mercado-')?actions.find(o=>o.id.endsWith(':stay'))??actions[i]:actions[i]
  assert.ok(action)
  if(d.category==='saude'&&(d.id.includes('boletim-medico')||d.id.includes('volta-medica')))s.medical++
  const old=p
  p=d.automaticMatch?advanceAbsentProfessionalMatch(p):applyProfessionalChoice(p,action.id,true)
  if(p.career.year!==old.career.year){
   stats(old.career,p.career,s)
   assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(p))))
  }
 }
 return recap(p.career,s)
}
function metrics(list){
 const count=list.length,mean=(k)=>Math.round(100*list.reduce((n,r)=>n+r[k],0)/count)/100
 const swings=list.flatMap(r=>r.peak)
 return {careers:count,meanInjuries:mean('injuries'),meanGamesMissed:mean('missed'),meanMedicalChoices:mean('medical'),
  minInjuries:Math.min(...list.map(s=>s.injuries)),maxInjuries:Math.max(...list.map(s=>s.injuries)),
  plateau:swings.filter(n=>n===0).length,improve:swings.filter(n=>n===1).length,decline:swings.filter(n=>n===-1).length}
}
const quick=Array.from({length:Number(process.argv[2]??60)},(_,i)=>rapid(i+30))
const professional=Array.from({length:Number(process.argv[3]??8)},(_,i)=>pro(i+70))
console.log(JSON.stringify({rapido:metrics(quick),profissional:metrics(professional)},null,2))
