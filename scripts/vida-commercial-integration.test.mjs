import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
 acknowledgeNews, activateCareerVariety, activateStoryPack, createCareer, decide, currentEvent, playerOverall,
 rapidSeasonMatch, rapidSeasonOffice, resolveRapidSeasonMatch, resolveRapidSeasonOffice, resolveRapidSeasonPersonal, resolveRoleDecision,
 validCareer,
} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {activateCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {enableCareerCommercial,progressCareerCommercial,takeCareerCommercialAction} from '../src/vida-de-craque/career-commercial.ts'
import {applyProfessionalSponsorship,createProfessionalCareer,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {sponsorshipPanelView} from '../src/vida-de-craque/commercial-sponsorship.ts'
import {rapidSeasonPersonal} from '../src/vida-de-craque/rapid-season.ts'
import {collectPressFacts} from '../src/vida-de-craque/press-facts.ts'

const source=(seed,mode='rapido')=>createCareer('Luca','Centroavante',mode,seed,'','Direita',19,'avai','Brasil',17)
const restore=x=>JSON.parse(JSON.stringify(x))
const sign=offer=>({kind:'sign',slot:offer.slot,offerId:offer.id})
const clear=acknowledgeNews
function starter(seed,mode){
 let c=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(source(seed,mode)))))))
 c=clear(resolveRoleDecision(c,'disputar'))
 return enableCareerCommercial(c)
}
function findStart(mode){
 for(let seed=1;seed<140;seed++){
  const c=starter(seed,mode)
  const offer=sponsorshipPanelView(c).offers.find(o=>!o.blocked&&o.terms.annual>0)
  if(offer)return {c,offer}
 }
 throw Error('Nenhuma oferta de entrada na amostra.')
}
test('carreiras existentes entram no novo painel sem dinheiro retroativo; só um aceite cria notícia e caixa',()=>{
 const {c,offer}=findStart('rapido')
 const original={...c,commercial:undefined,sponsor:'Marca histórica'}
 assert.ok(validCareer(restore(original)))
 assert.equal(enableCareerCommercial(restore(original)).money,original.money)
 assert.equal(sponsorshipPanelView(original).legacy,'Marca histórica')
 const selected=sponsorshipPanelView(enableCareerCommercial(original)).offers.find(o=>o.id===offer.id)
 const updated=takeCareerCommercialAction(original,sign(selected))
 assert.ok(validCareer(restore(updated)))
 assert.equal(updated.money-original.money,selected.terms.signingBonus)
 assert.equal(updated.phase,original.phase)
 assert.equal(updated.year,original.year)
 assert.equal(updated.sponsor,original.sponsor)
 assert.equal(playerOverall(updated),playerOverall(original))
 assert.equal(takeCareerCommercialAction(updated,sign(selected)),updated)
 const stories=collectPressFacts(updated).filter(f=>f.details?.sponsorStory)
 assert.equal(stories.length,1)
 assert.equal(stories[0].details.sponsorStory.annual,selected.terms.annual)
 assert.equal(stories[0].details.sponsorStory.first,true)
})
test('Rápido, Intermediário e Lenda liquidam a temporada na simulação real, não no recarregamento',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const {c,offer}=findStart(mode)
  let current=clear(takeCareerCommercialAction(c,sign(offer)))
  if(mode==='rapido'){
   if(rapidSeasonPersonal(current)) current=clear(resolveRapidSeasonPersonal(current,0))
   const office=rapidSeasonOffice(current)
   if(office)current=clear(resolveRapidSeasonOffice(current,0))
   const match=rapidSeasonMatch(current)
   assert.ok(match)
   current=resolveRapidSeasonMatch(current,match.kind==='automatic'?'automatico':match.options[0].id)
  }else{
   for(let i=0;i<8&&current.year===0;i++){
    assert.ok(currentEvent(current))
    current=clear(decide(current,0))
   }
  }
  assert.equal(current.year,1,mode)
  assert.ok(validCareer(restore(current)),mode)
  const movement=current.finance.movements.filter(m=>m.season===1&&m.label.startsWith('Receita de patrocínio ·'))
  assert.equal(movement.length,1,mode)
  assert.equal(movement[0].amount,offer.terms.annual,mode)
  assert.equal(current.commercial.paidThrough.month,12,mode)
  assert.equal(current.commercial.window.season,2,mode)
  const period=current.finance.history.find(r=>r.season===1)
  assert.ok(period.commercialGross>=offer.terms.annual,mode)
  assert.equal(period.closingCash,current.money,mode)
  const loaded=restore(current)
  assert.equal(progressCareerCommercial(loaded,1,loaded.seasonHistory.at(-1),12),loaded,mode)
 }
})
test('salvamento profissional assina no meio da temporada e paga somente meses posteriores, uma vez',()=>{
 let save,offer
 for(let seed=1;seed<140;seed++){
  save=createProfessionalCareer(source(seed,'lenda'),true,true)
  offer=sponsorshipPanelView(save.career).offers.find(o=>!o.blocked&&o.terms.annual>0)
  if(offer)break
 }
 assert.ok(offer)
 save={...save,seasonProgress:32,decisionCount:32}
 assert.ok(validProfessionalSave(restore(save)))
 const updated=applyProfessionalSponsorship(save,sign(offer))
 assert.ok(validProfessionalSave(restore(updated)))
 assert.equal(updated.decisionCount,save.decisionCount)
 assert.equal(updated.seasonProgress,save.seasonProgress)
 assert.equal(updated.career.commercial[offer.slot].startMonth,9)
 assert.equal(updated.career.pendingNews,undefined)
 const c=restore(updated.career)
 assert.equal(progressCareerCommercial(c,1,undefined,8).money,c.money)
 const paid=progressCareerCommercial(c,1,undefined,10)
 assert.equal(paid.money-c.money,2*offer.terms.monthly)
 assert.equal(progressCareerCommercial(paid,1,undefined,10),paid)
})
