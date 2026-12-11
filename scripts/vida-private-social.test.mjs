import {rapidSeasonPersonal} from '../src/vida-de-craque/rapid-season.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {acknowledgeNews,activateCareerVariety,activateStoryPack,createCareer,currentEvent,decide,
 rapidSeasonOffice,resolveRapidSeasonOffice,resolveRapidSeasonPersonal,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {careerRomanceTotal} from '../src/vida-de-craque/romance-history.ts'
import {applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {isSecondaryEdition} from '../src/vida-de-craque/decision-result.ts'
import {collectPressFacts} from '../src/vida-de-craque/press-facts.ts'
import {collectCareerHeadlines,currentEditorialStory,stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
import {privateSocialFollowUp,privateSocialInvite,SOCIAL_INVITE,SOCIAL_RESPONSE,SOCIAL_PUBLIC_RUMOR} from '../src/vida-de-craque/private-social-event.ts'

const initial=(seed,mode='rapido',year=8)=>{
 const c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(
  createCareer('Carlos Ribeiral','Centroavante',mode,seed,'RIBEIRAL','Direita',19,'santos','Brasil',16)
 ))))))
 return {...c,year,age:16+year,phase:year,rapidSignatures:mode==='rapido'?{distance:true,luxury:true,vip:true}:undefined,professionalContractSeason:2,contractUntilSeason:year+2,
  seasonArcs:mode==='rapido'?{version:1,played:[{id:'teste-outro-arco',season:year+1,track:'family'}]}:undefined,
  money:220_000,monthlySalary:30_000,medicalForecastSeason:year+1,pendingRoleDecision:false,relationship:'casado',
  life:{...c.life,family:{...c.life.family,marital:'casado'}},conduct:{version:1,offers:0,cleanChoices:0,cases:0,acquittals:0,
   playedSuspended:0,politicsInvites:0,political:0,endorsements:0,lastOffer:year+1,nextTest:year+2}}
}
const load=c=>JSON.parse(JSON.stringify(c))
const valid=c=>assert.ok(validCareer(load(c)))
const media=c=>[...collectPressFacts(c),...collectCareerHeadlines(c)]
const privacy=c=>{
 const report=JSON.stringify(media(c))
 assert.doesNotMatch(report,/convite-social-reservado|resposta-social-reservada|Lívia Norvane|Mara Venteluz|Bela Serravim|acompanhante|assessoria de imagem|aceitar o convite em particular/i)
}
const publicRumor=c=>collectCareerHeadlines(c).find(f=>f.news?.eventId===SOCIAL_PUBLIC_RUMOR)
const read=c=>acknowledgeNews(c,true)
function invites(callback){
 for(let seed=1;seed<250;seed++){
  const c=initial(seed,'rapido',4+seed%14)
  if(rapidSeasonPersonal(c)?.id!==SOCIAL_INVITE)continue
  const accepted=resolveRapidSeasonPersonal(c,0)
  if(callback(c,accepted))return true
 }
 return false
}

test('convite reservado respeita maioridade, não compra companhia e não vira romance ou matéria',()=>{
 assert.equal(privateSocialInvite(initial(3,'rapido',1)),undefined)
 assert.ok(invites((c,accepted)=>{
  if(accepted.privateSocial?.tip)return false
  const d=rapidSeasonPersonal(c)
  assert.match(d.story,/sem contratação ou pagamento/)
  const declined=resolveRapidSeasonPersonal(c,1)
  for(const [outcome,result] of [['private',accepted],['declined',declined]]){
   const save=load(result)
   valid(save)
   assert.equal(save.privateSocial.records[0].outcome,outcome)
   assert.equal(save.money,c.money)
   assert.equal(save.fame,c.fame)
   assert.equal(save.relationship,c.relationship)
   assert.equal(careerRomanceTotal(save),careerRomanceTotal(c))
   assert.equal(save.life.people.partner.level,c.life.people.partner.level)
   assert.ok(save.life.history.some(h=>h.eventId===SOCIAL_INVITE))
   assert.ok(!save.newsArchive.some(n=>n.eventId===SOCIAL_INVITE))
   const resumed={...save,decisionPresentation:{at:3,lastAt:2,resultId:'manchete-de-um-jogo-anterior',impacts:[]}}
   assert.equal(isSecondaryEdition(resumed),false)
   assert.equal(currentEditorialStory(resumed,save.pendingNews),undefined)
   assert.equal(currentEditorialStory(stampDecisionPresentation(c,save),save.pendingNews),undefined)
   privacy(save)
   assert.equal(publicRumor(save),undefined)
  }
  return true
 }))
})

test('assessoria tem custo real e pode evitar a matéria, mas sem promessa de silêncio',()=>{
 let contained=false,failed=false
 invites((c,accepted)=>{
  if(!accepted.privateSocial?.tip)return false
  const ready=load(read(accepted))
  const response=privateSocialFollowUp(ready)
  assert.equal(response.id,SOCIAL_RESPONSE)
  assert.match(response.choices[0].description,/não garante/)
  assert.equal(privateSocialFollowUp({...ready,money:0}).choices.length,1)
  assert.doesNotMatch(privateSocialFollowUp({...ready,money:0}).choices[0].label,/Contratar/)
  assert.equal(publicRumor(ready),undefined)
  const pay=resolveRapidSeasonOffice(ready,0),wait=resolveRapidSeasonOffice(ready,1)
  valid(pay);valid(wait)
  assert.ok(pay.money<c.money)
  assert.equal(wait.money,c.money)
  assert.equal(pay.year,c.year)
  assert.equal(wait.year,c.year)
  assert.ok(pay.finance.movements.some(m=>m.label.startsWith('Assessoria de imagem')&&m.amount===pay.money-c.money))
  assert.equal(pay.relationship,c.relationship)
  privacy(pay);privacy(wait)
  const post=publicRumor(pay),published=publicRumor(wait)
  if(!post&&published){
   contained=true
   assert.equal(pay.fame,c.fame)
   assert.equal(pay.life.people.partner.level,c.life.people.partner.level)
   assert.ok(wait.publicLife.followers>ready.publicLife.followers)
   assert.ok(wait.life.people.partner.level<c.life.people.partner.level)
  }
  if(post){
   failed=true
   assert.ok(published)
   assert.match(post.summary,/sem contexto|não há confirmação/i)
   assert.equal(post.kind,'controversy')
   assert.equal(post.radar,undefined)
   assert.equal(collectCareerHeadlines(pay).slice(0,5).filter(f=>f.id===post.id).length,1)
   assert.equal(collectCareerHeadlines(pay).filter(f=>f.id===post.id).length,1)
  }
  return contained&&failed
 })
 assert.ok(contained&&failed)
})

test('a escolha roda no Intermediário, Lenda e Profissional sem adiantar a carreira',()=>{
 for(const mode of ['carreira','lenda']){
  let c
  for(let seed=1;seed<300;seed++){
   const candidate=initial(seed,mode)
   if(currentEvent(candidate).id===SOCIAL_INVITE){c=candidate;break}
  }
  assert.ok(c)
  const final=decide(c,1)
  assert.equal(final.phase,c.phase)
  assert.equal(final.year,c.year)
  assert.equal(final.privateSocial.records[0].outcome,'declined')
  valid(final)
 }
 let selected
 for(let seed=1;seed<300;seed++){
  const career=initial(seed,'lenda')
  const saved={...createProfessionalCareer(career,true),career,seasonProgress:19,decisionCount:350}
  const choice=professionalDecision(saved)
  if(choice?.id.includes(SOCIAL_INVITE)){selected={saved,choice};break}
 }
 assert.ok(selected)
 const {saved,choice}=selected
 const advanced=applyProfessionalChoice(saved,choice.choices[1].id,true)
 assert.equal(advanced.career.year,saved.career.year)
 assert.equal(advanced.career.privateSocial.records[0].outcome,'declined')
 assert.ok(validProfessionalSave(load(advanced)))
 privacy(advanced.career)
})
