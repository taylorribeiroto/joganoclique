import test from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews,activateCareerVariety,applyCareerSideDecision,createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld,validCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {offPitchMediaEvent} from '../src/vida-de-craque/off-pitch-media.ts'
import {publicCaseView,resolvePublicCase,trackPublicCase} from '../src/vida-de-craque/public-reputation.ts'
import {publishSocialPost} from '../src/vida-de-craque/social-network.ts'

const load=c=>JSON.parse(JSON.stringify(c))
function candidate(){
 for(const year of [2,1,0,4,6])for(let seed=1;seed<=60;seed++){
  const base=createCareer('Lia da Silva','Centroavante','lenda',seed,'','Direita',19,'avai','Brasil',16)
  const c=activateCelebrityWorld(activateCareerLife(activateCareerVariety({...base,pendingRoleDecision:false,
   year,age:16+year,phase:year,monthlySalary:1900,money:80_000})))
  const event=offPitchMediaEvent(c,'profissional')
  const i=event?.choices.findIndex(x=>x.editorial==='midiaPolemica')??-1
  if(i>=0)return {c,event,i}
 }
 throw Error('nenhum caso real de mídia disponível para o teste')
}
const record={version:1,offers:1,cleanChoices:0,cases:0,acquittals:0,playedSuspended:0,politicsInvites:0,political:0,endorsements:0}
const press=(c,editorial,id=editorial)=>({id,eventId:'conduta-antidoping-suspensao',choice:'Caso analisado',editorial,
 headline:'Pauta pública',summary:'Pauta pública confirmada no simulador.',tone:'ruim',age:c.age,visual:'training',club:c.club,
 impacts:[],future:'',injury:false,press:{season:c.year+1,country:'Brasil'}})
function advance(c){
 const year=c.year+1
 return trackPublicCase(c,{...c,year,age:c.age+1,phase:year})
}
test('apenas uma participação realmente nociva inicia um caso público na pauta',()=>{
 const {c,event,i}=candidate()
 assert.equal(c.publicLife.publicCase,undefined)
 const safe=applyCareerSideDecision(c,event,1,87)
 assert.equal(safe.publicLife.publicCase,undefined)
 const played=applyCareerSideDecision(c,event,i,87),caseId=played.publicLife.publicCase.current.id
 assert.equal(publicCaseView(played).active.title,'Repercussão fora de campo')
 assert.equal(resolvePublicCase(played,'nota'),played,'resultado pendente não pode ser pulado pela tela de fama')
 const settled=acknowledgeNews(played,true)
 assert.equal(trackPublicCase(c,settled).publicLife.publicCase.current.id,caseId)
 assert.ok(validCareer(load(settled)))
 const response=resolvePublicCase(settled,'nota')
 assert.ok(response.publicLife.image>settled.publicLife.image)
 assert.equal(response.publicLife.publicCase.current.strategy,'nota')
 assert.equal(response.year,settled.year)
 assert.equal(response.phase,settled.phase)
 assert.equal(response.money,settled.money)
 assert.equal(response.commercial,settled.commercial)
 assert.equal(resolvePublicCase(response,'reconstruir'),response,'uma postura por temporada')
 assert.ok(validCareer(load(response)))
})
test('boatos, investigações preliminares e saves anteriores não viram caso novo',()=>{
 const {c}=candidate()
 const investigation=press(c,'antidopingInvestigacao')
 assert.equal(trackPublicCase(c,{...c,newsArchive:[investigation]}).publicLife.publicCase,undefined)
 const rumor={...investigation,id:'privado',eventId:'rumor-encontro-reservado',editorial:'polemica'}
 const hypothetical={...c,newsArchive:[rumor],publicLife:{...c.publicLife,publicReplies:1,image:40,heat:63}}
 assert.equal(trackPublicCase(c,hypothetical).publicLife.publicCase,undefined)
 const baseline={...c,conduct:{...record,cases:1},newsArchive:[press(c,'doping')]}
 assert.equal(trackPublicCase(baseline,load(baseline)).publicLife.publicCase,undefined)
})
test('caso grave tem memória, silêncio não impede reavaliação e reconstrução não apaga suspensão',()=>{
 const {c}=candidate(),before={...c,conduct:record}
 const evidence=press(c,'antidopingMedicacao'),sanction={...record,medicineCases:1,ban:{season:c.year+1,games:6}}
 const penalized={...before,conduct:sanction,newsArchive:[evidence],publicLife:{...c.publicLife,image:39,heat:64}}
 const active=trackPublicCase(before,penalized)
 assert.equal(active.publicLife.publicCase.current.severity,3)
 assert.equal(active.publicLife.publicCase.current.topic,'punicao')
 const quiet=resolvePublicCase(active,'silencio')
 const rebuild=resolvePublicCase({...active,stats:{...active.stats,disciplina:70}},'reconstruir')
 assert.ok(quiet.publicLife.heat<rebuild.publicLife.heat)
 assert.equal(rebuild.conduct,sanction)
 const one=advance(advance(rebuild)),late=advance(advance(quiet))
 assert.ok(one.publicLife.publicCase.current.progress>late.publicLife.publicCase.current.progress)
 assert.ok(one.publicLife.image>late.publicLife.image)
 const done=advance(one)
 assert.equal(done.publicLife.publicCase.current,undefined)
 assert.equal(done.publicLife.publicCase.recent.topic,'punicao')
 assert.equal(done.conduct,sanction)
 assert.ok(validCelebrityWorld(load(done.publicLife)))
 assert.ok(advance(late).publicLife.publicCase.current)
 assert.ok(advance(advance(late)).publicLife.publicCase.recent)
})
test('o post crítico pode iniciar sua própria pauta, com encerramento natural',()=>{
 const {c}=candidate()
 const active=publishSocialPost({...c,publicLife:{...c.publicLife,heat:45}},'resposta')
 assert.equal(active.publicLife.publicCase.current.topic,'resposta')
 assert.equal(active.publicLife.publicCase.current.severity,1)
 assert.ok(advance(advance(active)).publicLife.publicCase.recent)
})
