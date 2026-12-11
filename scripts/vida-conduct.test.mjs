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

function athlete(mode='rapido',seed=133,{year=9,form=37,fame=75,club='santos'}={}){
 let c=createCareer('Alex Figueira','Centroavante',mode,seed,'FIGUEIRA','Direita',9,club,'Brasil',16)
 c=acknowledgeNews(resolveRoleDecision(activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(c))))),'disputar'),true)
 return {...c,year,age:16+year,phase:Math.min(year,c.decisionLimit),medicalForecastSeason:year+1,professionalContractSeason:2,contractUntilSeason:year+2,money:320000,monthlySalary:45000,
  rapidPersonalSeason:mode==='rapido'?year+1:undefined,marketValue:2250000,sponsor:'Marca sem nome',fame,coachTrust:68,
  evolution:{...c.evolution,form},life:{...c.life,metrics:{...c.life.metrics,form}}}
}
const read=c=>acknowledgeNews(c,true)
const find=(suffix,params={},testFn=()=>true)=>{
 for(let i=1;i<3000;i++){
  const c=athlete(params.mode??'rapido',i,params)
  const e=conductEventFor(c,'rapid')
  if(e?.id.endsWith(suffix)&&testFn(c,e))return [c,e]
 }
 throw Error('não há cenário para '+suffix)
}
test('Rápido: aceitar oferta arriscada abre uma apuração que não avança idade nem dias',()=>{
 const [c]=find('proposta',{},(c,e)=>!!applyCareerSideDecision(c,e,2,conductSerial(c,e)).conduct?.pending)
 assert.equal(rapidSeasonOffice(c).id,'conduta-antidoping-proposta')
 const result=resolveRapidSeasonOffice(c,2)
 assert.equal(result.year,c.year)
 assert.equal(result.conduct.pending.kind,'intentional')
 assert.equal(conductNewsPublic(result.pendingNews),false)
 assert.equal(result.evolution.condition<c.evolution.condition,true)
 assert.equal(canRetireCareer({...read(result),age:36}),false)
 const ready=read(result)
 assert.equal(rapidSeasonOffice(ready).id,'conduta-antidoping-suspensao')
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
  const preliminary=read(applyCareerSideDecision(c,e,2,conductSerial(c,e)))
  const review=conductFollowUpEvent(preliminary)
  return !!(review&&applyCareerSideDecision(preliminary,review,0,conductSerial(c,review)).pendingMarket?.conductDismissal)
 })
 const final=resolveRapidSeasonOffice(read(resolveRapidSeasonOffice(c,2)),0)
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
 let c,e
 for(let i=1;i<3000;i++){
  const x=athlete('rapido',i,{year:10,form:73,fame:0})
  x.medicalForecastSeason=x.year
  const event=conductEventFor(x,'rapid')
  if(event?.id.endsWith('investigacao')){c=x;e=event;break}
 }
 assert.ok(e)
 const provisional=applyCareerSideDecision(c,e,1,conductSerial(c,e))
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
  const x={...athlete('rapido',i,{year:17,form:34,fame:0}),conduct:refused.conduct}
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
 const veteran={...athlete('rapido',c.seed,{year:19,form:80}),conduct:supported.conduct}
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
 const [c,e]=find('proposta',{},(c,e)=>!!applyCareerSideDecision(c,e,2,conductSerial(c,e)).conduct?.pending)
 const disclosed=read(applyCareerSideDecision(c,e,2,conductSerial(c,e)))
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
 const [c]=find('proposta',{},(c,e)=>!!applyCareerSideDecision(c,e,2,conductSerial(c,e)).conduct?.pending)
 let punished=read(resolveRapidSeasonOffice(read(resolveRapidSeasonOffice(c,2)),0))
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
