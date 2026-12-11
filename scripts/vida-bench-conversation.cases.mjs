import test from 'node:test'
import assert from 'node:assert/strict'
import { BENCH_CONVERSATION_ID,benchConversationEvent } from '../src/vida-de-craque/bench-conversation.ts'
import { acknowledgeNews,activateCareerVariety,activateStoryPack,careerRoleThresholds,createCareer,rapidSeasonMatch,rapidSeasonOffice,resolveRapidSeasonOffice,resolveBenchConversation,resolveMarket,resolveRoleDecision,validCareer } from '../src/vida-de-craque/engine.ts'
import { applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const clear=c=>{while(c.pendingNews)c=acknowledgeNews(c);return c}
const raw=(mode='rapido')=>createCareer('Nando','Meia central',mode,41,'NANDO','Direita',10,'flamengo','Brasil',17)
const season=(n,c,patch={})=>({season:n,club:c.club,age:16+n,clubMatches:38,matches:8,starts:0,minutes:140+n,goals:0,assists:1,gamesMissed:0,champion:false,salary:120_000,...patch})
const eligible=(c,year=2)=>({...c,age:17+year,year,phase:year,contractUntilSeason:6,earlyForeignDecision:'declined',
 squadRole:'reserva',coachTrust:careerRoleThresholds(c).dispute-4, pendingRoleDecision:false,rapidPersonalSeason:c.mode==='rapido'?year+1:undefined,
 seasonHistory:[season(year-1,c),season(year,c)]})
const offline=(mode='rapido')=>eligible(clear(resolveRoleDecision(activateCareerVariety(activateStoryPack(raw(mode))),'reserva')))

test('vontade de sair do banco vem de duas temporadas saudáveis com poucos minutos no mesmo clube',()=>{
 const c=offline()
 const event=benchConversationEvent(c)
 assert.equal(event.id,BENCH_CONVERSATION_ID)
 assert.match(event.story,/141 min na T1 e 142 min na T2/)
 assert.deepEqual(benchConversationEvent(JSON.parse(JSON.stringify(c))),event)
 for(const x of [
  {...c,squadRole:'titular'},
  {...c,seasonHistory:[season(1,c,{gamesMissed:13}),season(2,c)]},
  {...c,seasonHistory:[season(1,c,{minutes:1500}),season(2,c)]},
  {...c,seasonHistory:[season(1,c),season(2,c,{gamesMissed:undefined})]},
  {...c,seasonHistory:[season(1,c,{club:'Cruzeiro'}),season(2,c)]},
  {...c,seasonHistory:[season(1,c,{clubSpells:[{club:c.club},{club:'Cruzeiro'}]}),season(2,c)]},
  {...c,seasonHistory:[season(1,c)]},
  {...c,recovery:{kind:'joelho',gamesRemaining:4,overallPenalty:5}},
 ])assert.equal(benchConversationEvent(x),undefined)
})

test('conversa dá uma chance real sem promover automaticamente; salva registro e cooldown sem avançar calendário',()=>{
 const c=offline()
 const next=resolveBenchConversation(c,0)
 assert.equal(next.phase,c.phase)
 assert.equal(next.year,c.year)
 assert.equal(next.squadRole,'disputa')
 assert.equal(next.coachTrust,c.coachTrust+8)
 assert.equal(next.nextMatchReadiness,4)
 assert.equal(next.pendingMarket,undefined)
 assert.match(next.pendingNews.summary,/passou a disputar/)
 assert.deepEqual(next.benchConversation,{club:c.club,year:2,path:'treinador'})
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
 assert.equal(benchConversationEvent(clear(next)),undefined)
 assert.equal(benchConversationEvent(eligible(clear(next),3)),undefined)
 assert.ok(benchConversationEvent(eligible(clear(next),4)))
 const little=resolveBenchConversation({...c,coachTrust:20},0)
 assert.equal(little.squadRole,'reserva')
 assert.match(little.pendingNews.summary,/ainda não mudou/)
 assert.throws(()=>resolveBenchConversation(clear(next),0),/indisponível/)
 let ready=clear(next)
 const office=rapidSeasonOffice(ready)
 if(office)ready=clear(resolveRapidSeasonOffice(ready,office.choices.length-1))
 assert.ok(rapidSeasonMatch(ready))
})

test('empresário e sondagem oferecem empréstimo ou transferência reais; recusar não mexe no vínculo',()=>{
 const c=offline('carreira')
 const loan=resolveBenchConversation(c,1)
 assert.equal(loan.agentTrust,c.agentTrust+8)
 assert.equal(loan.pendingMarket.storyContract.action,'pedir-emprestimo')
 const loans=loan.pendingMarket.offers.filter(x=>!x.isStay)
 assert.ok(loans.length>0)
 assert.ok(loans.every(x=>x.kind==='loan'&&x.seasons===1&&x.bonus===0))
 const scouting=resolveBenchConversation(c,2)
 assert.equal(scouting.pendingMarket.storyContract.action,'sondar-clubes')
 assert.ok(scouting.pendingMarket.offers.filter(x=>!x.isStay).every(x=>x.kind==='transfer'))
 assert.equal(scouting.fanAffinity,c.fanAffinity)
 for(const next of [loan,scouting]){
  for(const k of ['club','clubId','monthlySalary','contractUntilSeason','year','phase'])assert.equal(next[k],c[k],k)
  const absent=resolveMarket(clear(next),'stay')
  for(const k of ['club','clubId','monthlySalary','contractUntilSeason','year','phase'])assert.equal(absent[k],c[k],k)
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  const chosen=next.pendingMarket.offers.find(x=>!x.isStay)
  const signed=resolveMarket(clear(next),chosen.id)
  assert.equal(signed.club,chosen.club)
  assert.equal(signed.loanParentClub,chosen.kind==='loan'?c.club:undefined)
  assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
 }
 const expired=resolveBenchConversation({...c,contractUntilSeason:c.year},1)
 assert.equal(expired.pendingMarket,undefined)
 assert.match(expired.pendingNews.summary,/não foi aberta/)
})

test('Profissional salva a conversa e a janela na conta, sem avançar o calendário nem substituir opção antiga',()=>{
 const base=createProfessionalCareer(raw('lenda'),true)
 const state={...base,career:{...eligible(base.career),professionalContractSeason:2},seasonProgress:3,decisionCount:90}
 const before=professionalDecision(state)
 assert.equal(before.title,'Poucos minutos: o banco incomoda')
 const previous={...state,benchConversationVersion:undefined}
 assert.notEqual(professionalDecision(previous).id,before.id)
 const choice=before.choices.find(x=>x.label==='Sondar outros clubes')
 const after=applyProfessionalChoice(JSON.parse(JSON.stringify(state)),choice.id,true)
 assert.equal(after.career.age,state.career.age)
 assert.equal(after.career.club,state.career.club)
 assert.equal(after.career.year,state.career.year)
 assert.equal(after.decisionCount,state.decisionCount+1)
 assert.equal(after.career.benchConversation.path,'sondar-clubes')
 assert.ok(after.career.pendingMarket)
 assert.match(professionalDecision(after).title,/Propostas/)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(after))))
})
