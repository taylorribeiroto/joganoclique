import {careerTraits} from '../src/vida-de-craque/career-traits.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {acknowledgeNews,activateCareerVariety,applyCareerSideDecision,canRetireCareer,createCareer,currentEvent,decide,
 rapidSeasonMatch,rapidSeasonOffice,resolveMarket,resolveRapidSeasonMatch,resolveRapidSeasonOffice,resolveRoleDecision,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCareerLife,legacyLifePaths} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {choosePostCareer} from '../src/vida-de-craque/progression.ts'
import {conductEventFor,conductFollowUpEvent,conductNewsInternational,conductNewsPublic,conductSerial,
 conductSummary,conductSuspendedGames,conductTraits,FICTIONAL_CAMPAIGNS,settleConductSeason,validConduct} from '../src/vida-de-craque/conduct-events.ts'

const cleanRecord={version:1,offers:0,cleanChoices:0,cases:0,acquittals:0,playedSuspended:0,politicsInvites:0,political:0,endorsements:0}
function athlete(mode='rapido',seed=133,{year=9,form=37,fame=75,club='santos',scheduled=true}={}){
 let c=createCareer('Alex Figueira','Centroavante',mode,seed,'FIGUEIRA','Direita',9,club,'Brasil',16)
 c=acknowledgeNews(resolveRoleDecision(activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(c))))),'disputar'),true)
 return {...c,conduct:scheduled?{...cleanRecord,nextTest:year+2}:undefined,year,age:16+year,phase:Math.min(year,c.decisionLimit),medicalForecastSeason:year+1,professionalContractSeason:2,contractUntilSeason:year+2,money:320000,monthlySalary:45000,
  rapidPersonalSeason:mode==='rapido'?year+1:undefined,marketValue:2250000,sponsor:'Marca sem nome',fame,coachTrust:68,
  evolution:{...c.evolution,form},life:{...c.life,metrics:{...c.life.metrics,form}}}
}
const read=c=>acknowledgeNews(c,true)
const select=(c,e,index)=>applyCareerSideDecision(c,e,index,conductSerial(c,e))
const testedFor=(c,e,index)=>{const exposed=read(select(c,e,index));const exam=conductEventFor(exposed,'rapid')
 return exam?.id.endsWith('exame')?select(exposed,exam,0):undefined}
const deliberate=(c,e)=>testedFor(c,e,2)?.conduct?.pending?.kind==='intentional'
const routine=(c,index=0)=>{const event=conductEventFor(c,'rapid');assert.match(event?.id??'',/exame$/);return select(c,event,index)}
const find=(suffix,params={},testFn=()=>true)=>{
 for(let i=1;i<3000;i++){
  const c=athlete(params.mode??'rapido',i,params)
  const e=conductEventFor(c,'rapid')
  if(e?.id.endsWith(suffix)&&testFn(c,e))return [c,e]
 }
 throw Error('não há cenário para '+suffix)
}
test('uma sanção invalida o traço exemplar herdado das escolhas de vida em saves antigos',()=>{
 const c=athlete('lenda')
 c.life={...c.life,traits:['Profissional exemplar']}
 assert.ok(careerTraits(c).includes('Profissional exemplar'))
 const traits=careerTraits({...c,conduct:{...c.conduct,cases:1}})
 assert.ok(traits.includes('Manchado pelo doping'))
 assert.ok(!traits.includes('Profissional exemplar'))
})

test('Rápido: aceitar oferta arriscada abre uma apuração que não avança idade nem dias',()=>{
 const [c]=find('proposta',{},deliberate)
 assert.equal(rapidSeasonOffice(c).id,'conduta-antidoping-proposta')
 const result=resolveRapidSeasonOffice(c,2)
 assert.equal(result.year,c.year)
 assert.equal(result.conduct.exposure.kind,'intentional')
 assert.equal(result.conduct.pending,undefined)
 assert.equal(conductNewsPublic(result.pendingNews),false)
 assert.equal(result.evolution.condition<c.evolution.condition,true)
 assert.equal(canRetireCareer({...read(result),age:36}),false)
 const screened=resolveRapidSeasonOffice(read(result),0)
 assert.equal(screened.conduct.pending.kind,'intentional')
 assert.equal(screened.pendingNews.editorial,'antidopingInvestigacao')
 const ready=read(screened)
 assert.equal(rapidSeasonOffice(ready).id,'conduta-antidoping-suspensao')
 assert.deepEqual(rapidSeasonOffice(ready).choices.map(x=>x.label),['Assumir o erro','Provar que foi remédio','Negar e recorrer'])
 const final=resolveRapidSeasonOffice(ready,0)
 assert.ok(validCareer(JSON.parse(JSON.stringify(final))))
 assert.ok(conductNewsInternational(final.pendingNews))
 assert.match(final.pendingNews.headline,/8 jogos/)
 assert.equal(conductSuspendedGames(final,c.year+1),8)
 assert.equal(final.sponsor,undefined)
 assert.equal(final.money<c.money,true)
 assert.equal(final.marketValue<c.marketValue,true)
 assert.equal(final.publicLife.image<c.publicLife.image,true)
 assert.ok(final.finance.movements.some(m=>m.amount<0&&m.label.startsWith('Multa')))
 assert.ok(conductTraits(final).includes('Manchado pelo doping'))
 assert.equal(conductSummary(final).suspensions,1)
 const season=final.year+1
 const settlement=settleConductSeason(final,{...final,year:season},{season,suspensionGames:8})
 assert.equal(conductSummary(settlement).suspensionGames,8)
 assert.equal(conductSuspendedGames(settlement,season+1),0)
})
test('a diretoria pode rescindir: propostas sem ficar, sem taxa, e a troca não apaga a sanção',()=>{
 const [c]=find('proposta',{},(c,e)=>{
  const result=testedFor(c,e,2)
  if(result?.conduct?.pending?.kind!=='intentional')return false
  const preliminary=read(result),review=conductFollowUpEvent(preliminary)
  return !!select(preliminary,review,0).pendingMarket?.conductDismissal
 })
 const offered=read(resolveRapidSeasonOffice(c,2))
 const final=resolveRapidSeasonOffice(read(resolveRapidSeasonOffice(offered,0)),0)
 assert.match(final.pendingNews.headline,/rescinde/)
 assert.equal(final.monthlySalary,0)
 assert.ok(final.pendingMarket.offers.every(o=>!o.isStay&&o.fee===0&&o.club!==c.club))
 assert.ok(validCareer(JSON.parse(JSON.stringify(final))))
 const signed=resolveMarket(read(final),final.pendingMarket.offers[0].id)
 assert.notEqual(signed.club,c.club)
 assert.equal(conductSuspendedGames(signed,c.year+1),8)
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})
test('a investigação de contaminação não atribui infração nem registra suspensão; inocência confirmada',()=>{
 let c,provisional
 for(let i=1;i<3000;i++){
  const x=athlete('rapido',i,{year:10,form:73,fame:0,scheduled:false})
  x.medicalForecastSeason=x.year
  const result=routine(x,1)
  if(result.conduct.pending?.kind==='contamination'){c=x;provisional=result;break}
 }
 assert.ok(provisional)
 assert.equal(provisional.conduct.pending.kind,'contamination')
 assert.match(provisional.pendingNews.headline,/preliminar/)
 assert.ok(!provisional.pendingNews.headline.includes('doping'))
 const reopened=read(provisional)
 const review=conductFollowUpEvent(reopened)
 const innocent=applyCareerSideDecision(reopened,review,1,conductSerial(reopened,review))
 assert.ok(validConduct(innocent.conduct,innocent.year))
 assert.equal(conductSummary(innocent).exonerations,1)
 assert.equal(conductSuspendedGames(innocent,innocent.year+1),0)
 assert.match(innocent.pendingNews.headline,/inocenta/)
 assert.equal(innocent.sponsor,c.sponsor)
 assert.ok(!conductTraits(innocent).includes('Manchado pelo doping'))
})
test('recusar/denunciar protege a carreira e concede o traço exemplar depois da segunda decisão',()=>{
 const [c,e]=find('proposta')
 const refused=applyCareerSideDecision(c,e,0,conductSerial(c,e))
 assert.equal(refused.conduct.cleanChoices,1)
 assert.equal(refused.conduct.pending,undefined)
 assert.equal(conductNewsPublic(refused.pendingNews),false)
 let later,follow
 for(let i=1;i<3000;i++){
  const x={...athlete('rapido',i,{year:17,form:34,fame:0}),conduct:{...refused.conduct,nextTest:20}}
  const ev=conductEventFor(x,'rapid')
  if(ev?.id.endsWith('proposta')){later=x;follow=ev;break}
 }
 assert.ok(follow)
 const exemplary=applyCareerSideDecision(later,follow,1,conductSerial(later,follow))
 assert.ok(conductTraits(exemplary).includes('Profissional exemplar'))
 assert.match(exemplary.life.people.rival.last,/desconforto/)
})
test('campanhas fictícias: neutralidade, apoio que divide torcida, e convite de pós-carreira reais',()=>{
 assert.equal(new Set(FICTIONAL_CAMPAIGNS.map(c=>c.party)).size,FICTIONAL_CAMPAIGNS.length)
 const [c,e]=find('convite',{form:80,year:12})
 const supported=applyCareerSideDecision(c,e,0,conductSerial(c,e))
 const neutral=applyCareerSideDecision(c,e,2,conductSerial(c,e))
 assert.equal(conductSummary(neutral).political,0)
 assert.ok(neutral.publicLife.image>supported.publicLife.image)
 assert.ok(supported.publicLife.followers>c.publicLife.followers)
 assert.ok(conductNewsPublic(supported.pendingNews))
 assert.equal(conductSummary(supported).political,1)
 const veteran={...athlete('rapido',c.seed,{year:19,form:80}),conduct:{...supported.conduct,nextTest:22}}
 const invite=conductEventFor(veteran,'rapid')
 assert.match(invite.id,/pos-carreira$/)
 const entered=applyCareerSideDecision(veteran,invite,0,conductSerial(veteran,invite))
 assert.ok(conductTraits(entered).includes('Político'))
 assert.ok(conductSummary(entered).appointments)
 assert.ok(validCareer(JSON.parse(JSON.stringify(entered))))
 const retired={...entered,completed:true}
 const path=legacyLifePaths(retired).find(p=>p.id==='politica')
 assert.equal(choosePostCareer(retired,path.id).postCareer,'Entrar na política')
})
test('Profissional e Intermediário aplicam pauta pessoal sem fechar temporada',()=>{
 const [c]=find('convite',{mode:'lenda',form:80,year:12})
 const pro=createProfessionalCareer(c,true)
 const fixture={...pro,seasonProgress:34,decisionCount:183,career:{...c,mode:'lenda',storyPackVersion:1}}
 const decision=professionalDecision(fixture)
 assert.match(decision.id,/conduta-politica-convite/)
 const after=applyProfessionalChoice(fixture,decision.choices[0].id,true)
 assert.equal(after.career.year,c.year)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(after))))
 assert.equal(after.career.conduct.political,1)
 const intermediate={...c,mode:'carreira',decisionLimit:19}
 assert.match(currentEvent(intermediate).id,/conduta-politica-convite/)
 const changed=decide(intermediate,0)
 assert.equal(changed.year,c.year)
 assert.equal(changed.phase,c.phase)
})

test('uma pena ainda aberta não invalida save anterior nem legado aos 40; serve apenas a parte simulada',()=>{
 const [c,e]=find('proposta',{},deliberate)
 const disclosed=read(testedFor(c,e,2))
 const verdict=conductFollowUpEvent(disclosed)
 const punished=applyCareerSideDecision(disclosed,verdict,0,conductSerial(disclosed,verdict))
 const saved={...punished,pendingMarket:undefined,pendingNews:undefined,year:23,age:39}
 assert.ok(validCareer(JSON.parse(JSON.stringify(saved))))
 const partial=settleConductSeason(saved,{...saved,year:24,age:40,completed:true},{season:24,suspensionGames:3,gamesMissed:8})
 assert.equal(conductSummary(partial).suspensionGames,3)
 assert.equal(conductSummary(partial).pendingGames,5)
 assert.ok(validCareer(JSON.parse(JSON.stringify(partial))))
})

test('calendário real debita punições de campo e do antidoping sem inflar os jogos perdidos por lesão',()=>{
 const [c]=find('proposta',{},deliberate)
 const preparedTest=read(resolveRapidSeasonOffice(c,2))
 let punished=read(resolveRapidSeasonOffice(read(resolveRapidSeasonOffice(preparedTest,0)),0))
 if(punished.pendingMarket)punished=read(resolveMarket(punished,punished.pendingMarket.offers[0].id))
 assert.equal(conductSummary(punished).pendingGames,8)
 const season=c.year+1
 const prepared={...punished,fieldCareer:{...punished.fieldCareer,suspension:{season,games:3}},
  recovery:{kind:'muscular',severity:'moderada',gamesRemaining:7,overallPenalty:3,approach:'integral'}}
 let ready=prepared
 for(let i=0;i<6&&rapidSeasonOffice(ready);i++)ready=read(resolveRapidSeasonOffice(ready,0))
 const match=rapidSeasonMatch(ready)
 assert.ok(match)
 const played=resolveRapidSeasonMatch(ready,match.kind==='automatic'?'automatico':match.options[0].id)
 const summary=played.seasonHistory.at(-1)
 assert.equal(summary.suspensionGames,11)
 assert.equal(summary.gamesMissed,7)
 assert.equal(conductSummary(played).suspensionGames,8)
 assert.equal(conductSummary(played).pendingGames,0)
 assert.ok(validCareer(JSON.parse(JSON.stringify(played))))
})

test('exames começam nas temporadas 4–6, têm intervalos imprevisíveis e o negativo não vira notícia',()=>{
 const starts=new Set(),gaps=new Set()
 for(let seed=1;seed<=48;seed++){
  let conduct
  for(let year=2;year<22;year++){
   const c={...athlete('rapido',seed,{year,form:80,fame:0,scheduled:false}),medicalForecastSeason:undefined,conduct}
   const exam=conductEventFor(c,'rapid')
   if(!exam?.id.endsWith('exame'))continue
   if(!conduct)starts.add(year+1)
   else gaps.add(year+1-conduct.lastTest)
   const result=routine(c,seed%2)
   assert.equal(result.conduct.tests,result.conduct.negatives)
   assert.equal(conductNewsPublic(result.pendingNews),false)
   assert.equal(result.sponsor,c.sponsor)
   assert.equal(result.money,c.money)
   assert.equal(result.conduct.pending,undefined)
   conduct=result.conduct
  }
  assert.ok(conduct.tests>=4)
 }
 assert.deepEqual([...starts].sort(),[4,5,6])
 assert.deepEqual([...gaps].sort(),[3,4,5])
})
test('consultar o médico garante laudo negativo no jogo; automedicação pode exigir provas ou sofrer sanções',()=>{
 const [c,e]=find('remedio',{form:80,fame:0},(c,e)=>testedFor(c,e,1)?.conduct?.pending?.kind==='medicine')
 assert.deepEqual(e.choices.map(x=>x.label),['Consultar o médico do clube','Tomar por conta própria'])
 const cleared=testedFor(c,e,0)
 assert.equal(cleared.conduct.negatives,1)
 assert.match(cleared.pendingNews.summary,/médico do clube/)
 assert.equal(conductNewsPublic(cleared.pendingNews),false)
 const provisional=testedFor(c,e,1)
 assert.equal(provisional.conduct.pending.kind,'medicine')
 assert.equal(provisional.sponsor,c.sponsor)
 assert.equal(provisional.money,c.money)
 const ready=read(provisional),response=conductFollowUpEvent(ready)
 const proof=select(ready,response,1),admit=select(ready,response,0),appeal=select(ready,response,2)
 assert.equal(proof.conduct.medicineExonerations,1)
 assert.equal(proof.sponsor,c.sponsor)
 assert.equal(proof.money,c.money)
 assert.equal(admit.conduct.medicineCases,1)
 assert.equal(admit.pendingNews.editorial,'antidopingMedicacao')
 assert.ok(admit.money<c.money&&admit.sponsor===undefined)
 assert.ok(admit.publicLife.image<c.publicLife.image)
 assert.ok(conductTraits(admit).includes('Manchado pelo doping'))
 assert.equal(conductSummary(admit).pendingGames,4)
 assert.ok(appeal.finance.movements.some(x=>x.label.startsWith('Honorários')))
 for(const r of [proof,admit,appeal])assert.ok(validCareer(JSON.parse(JSON.stringify(r))))
})
test('consulta particular não muda laudo e uso intencional não é apagado por alegar remédio',()=>{
 const [c,e]=find('proposta',{},deliberate)
 const exposure=read(select(c,e,2))
 const publicResult=routine(exposure,0),privateResult=routine(exposure,1)
 assert.deepEqual(publicResult.conduct.pending,privateResult.conduct.pending)
 const ready=read(privateResult),review=conductFollowUpEvent(ready)
 const proof=select(ready,review,1),appeal=select(ready,review,2)
 assert.equal(proof.conduct.cases,1)
 assert.match(proof.pendingNews.summary,/não encontrou provas/)
 assert.equal(conductSummary(proof).pendingGames,14)
 assert.ok(appeal.finance.movements.some(x=>x.label.startsWith('Honorários')))
})

test('Profissional oferece retomar uma prévia antiga incompatível sem avançar ou apagar resultados',async()=>{
 const P=await import('../src/vida-de-craque/professional-career.ts')
 const E=await import('../src/vida-de-craque/engine.ts')
 let saved=P.createProfessionalCareer(E.createCareer('Carreira antiga','Volante','lenda',22),true)
 const role=P.professionalDecision(saved)
 saved=P.applyProfessionalChoice(saved,role.choices[1].id,true)
 const old={...saved,pendingMatch:{stage:'central',season:1,index:0,event:'pauta-antiga-nao-esta-disponivel'}}
 assert.ok(P.validProfessionalSave(old))
 const decision=P.professionalDecision(old)
 assert.match(decision.title,/Retomar a preparação/)
 const next=P.applyProfessionalChoice(old,decision.choices[0].id,true)
 assert.equal(next.pendingMatch,undefined)
 assert.deepEqual(next.career,old.career)
 assert.equal(next.decisionCount,old.decisionCount)
 assert.equal(next.seasonProgress,old.seasonProgress)
 assert.ok(P.validProfessionalSave(next))
})

test('a proposta proibida aparece na véspera de final durante a carreira, sem inventar uma lesão',async()=>{
 const {upcomingFeaturedCupFinal}=await import('../src/vida-de-craque/engine.ts')
 let scenario
 for(let seed=1;seed<=350&&!scenario;seed++){
  const c={...athlete('rapido',seed,{year:8,form:83,fame:0}),medicalLastKind:undefined}
  if(!upcomingFeaturedCupFinal(c))continue
  const before=rapidSeasonOffice(c)
  if(before?.id==='conduta-antidoping-proposta')scenario={c,before}
 }
 assert.ok(scenario)
 const {c,before}=scenario
 assert.match(before.story,/véspera da final da copa/)
 assert.equal(c.age,24)
 let ready=read(resolveRapidSeasonOffice(c,0))
 for(let turns=0;turns<5&&rapidSeasonOffice(ready);turns++)ready=read(resolveRapidSeasonOffice(ready,0))
 assert.equal(rapidSeasonMatch(ready)?.fixture.competition,'cup')
})

test('Profissional encontra a oferta ainda no meio da carreira mesmo fora dos slots antigos',()=>{
 let game
 for(let seed=1;seed<=80&&!game;seed++){
  const c={...athlete('lenda',seed,{year:8,form:36,fame:0}),medicalLastKind:undefined}
  const s={...createProfessionalCareer(c,true),career:{...c,storyPackVersion:1},decisionCount:350,seasonProgress:35}
  const d=professionalDecision(s)
  if(d?.title==='Um atalho perigoso')game={s,d}
 }
 assert.ok(game)
 const {s,d}=game
 const opt=d.choices.find(o=>o.label==='Aceitar a substância proibida')
 const result=applyProfessionalChoice(s,opt.id,true)
 assert.equal(result.career.conduct.exposure.kind,'intentional')
 assert.equal(result.career.year,s.career.year)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(result))))
})

test('Intermediário e Lenda locais mantêm oferta, exame e resposta reais sem adiantar a temporada',()=>{
 for(const mode of ['carreira','lenda']){
  const [candidate]=find('proposta',{mode,year:8,fame:0},deliberate)
  const c={...candidate,storyPackVersion:1}
  assert.equal(currentEvent(c).id,'conduta-antidoping-proposta')
  const exposed=read(decide(c,2))
  assert.equal(currentEvent(exposed).id,'conduta-antidoping-exame')
  const flagged=read(decide(exposed,0))
  const review=currentEvent(flagged)
  assert.deepEqual(review.choices.map(option=>option.label),['Assumir o erro','Provar que foi remédio','Negar e recorrer'])
  const sanctioned=decide(flagged,0)
  assert.equal(sanctioned.year,c.year)
  assert.equal(sanctioned.phase,c.phase)
  assert.equal(sanctioned.conduct.cases,1)
  assert.equal(sanctioned.conduct.ban.games,8)
  assert.equal(sanctioned.sponsor,undefined)
  assert.ok(sanctioned.money<c.money)
  assert.ok(validCareer(JSON.parse(JSON.stringify(sanctioned))))
 }
})
