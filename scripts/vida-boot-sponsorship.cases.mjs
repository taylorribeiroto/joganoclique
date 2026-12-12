import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, activateCareerVariety, applyCareerSideDecision, createCareer, currentEvent, decide, resolveMarket, resolveRoleDecision, totalSteps, validCareer } from '../src/vida-de-craque/engine.ts'
import {
 BOOT_SPONSORSHIP_EVENT_ID, bootChoiceUpdate, bootDuration, bootOfferDetails, bootSeasonBonus,
 bootSponsorByName, bootSponsorshipEvent, legacyBootSponsorshipEvent, setBootAutoRenew, settleBootRenewal, validBootSponsorship,
} from '../src/vida-de-craque/boot-sponsorship.ts'
import { choicePhoto, newsPhoto } from '../src/vida-de-craque/career-visuals.ts'
import { replaySeasonChoice } from '../src/vida-de-craque/professional-matches.ts'
import { activateCareerLife } from '../src/vida-de-craque/life-career.ts'
import { advanceAbsentProfessionalMatch, applyProfessionalChoice, createProfessionalCareer, professionalDecision, updateProfessionalCareerLife, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

test('chuteiras: contrato curto, longo ou recusa, separados do patrocinador geral',()=>{
 const newCareer={...createCareer('Jogadora','Meia central','rapido',141),sponsor:'Campo Norte'}
 assert.ok(validBootSponsorship(newCareer))
 const event=bootSponsorshipEvent(newCareer)
 assert.equal(event.id,BOOT_SPONSORSHIP_EVENT_ID)
 assert.equal(event.choices.length,3)
 const [short,long,refuse]=event.choices
 const one=bootOfferDetails(short), many=bootOfferDetails(long)
 assert.equal(bootDuration(one),1)
 assert.equal(bootDuration(many),3)
 assert.notEqual(one.brand,many.brand)
 assert.ok(many.signingBonus>one.signingBonus&&many.seasonBonus>one.seasonBonus)
 assert.ok(many.signedYear===newCareer.year)
 assert.equal(bootOfferDetails(refuse),undefined)
 for(const choice of event.choices){
  const terms=bootOfferDetails(choice)
  const expected=terms?bootSponsorByName(terms.brand).photo:'contract-declined'
  assert.equal(choicePhoto(event,choice,0),expected)
  assert.equal(newsPhoto({eventId:event.id,choice:choice.label,headline:event.title}),expected)
 }
 const signed={...newCareer,...bootChoiceUpdate(newCareer,event,short)}
 assert.equal(signed.sponsor,'Campo Norte')
 assert.equal(signed.bootContract.brand,one.brand)
 assert.ok(validBootSponsorship(JSON.parse(JSON.stringify(signed))))
 assert.equal(bootSponsorshipEvent(signed),undefined)
 assert.deepEqual(bootChoiceUpdate(signed,event,long),{})
 assert.equal(bootSeasonBonus(signed,one.signedYear),0)
 assert.equal(bootSeasonBonus(signed,one.untilYear),one.seasonBonus)
 assert.equal(bootSeasonBonus(signed,one.untilYear+1),0)
})

test('chuteiras: janela estável e renovável só após prazo; recusa não altera caixa nem outra parceria',()=>{
 const first={...createCareer('Jogador','Centroavante','carreira',3),sponsor:'Pulso Iso'}
 const initial=bootSponsorshipEvent(first)
 assert.deepEqual(bootSponsorshipEvent(JSON.parse(JSON.stringify(first))),initial)
 const longer=bootOfferDetails(initial.choices[1])
 const signed={...first,...bootChoiceUpdate(first,initial,initial.choices[1])}
 for(let season=1;season<=3;season++)assert.equal(bootSeasonBonus(signed,season),longer.seasonBonus)
 assert.equal(bootSeasonBonus(signed,4),0)
 assert.equal(bootSponsorshipEvent({...signed,age:18,year:2}),undefined)
 const expired={...signed,age:19,year:3,fame:90}
 const renewal=bootSponsorshipEvent(expired)
 assert.equal(renewal.title,'Novas condições de chuteiras')
 assert.ok(bootOfferDetails(renewal.choices[0]).seasonBonus>longer.seasonBonus)
 assert.equal(bootOfferDetails(renewal.choices[0]).brand,longer.brand)
 const keep={...expired,...bootChoiceUpdate(expired,renewal,renewal.choices.at(-1))}
 assert.equal(keep.money,expired.money)
 assert.equal(keep.sponsor,expired.sponsor)
 assert.equal(keep.bootContract,expired.bootContract)
 assert.equal(bootSponsorshipEvent(keep),undefined)
 assert.equal(bootSponsorshipEvent({...keep,age:20,year:4}),undefined)
 assert.equal(bootSponsorshipEvent({...keep,age:21,year:5}),undefined)
 const returnOffer=bootSponsorshipEvent({...keep,age:22,year:6})
 assert.equal(returnOffer.title,'Nova proposta de chuteiras')
 assert.equal(bootOfferDetails(returnOffer.choices[0]).brand,longer.brand)
 assert.equal(bootSeasonBonus(keep,4),0)
 assert.deepEqual(settleBootRenewal(keep).patch,{})
 const closing={...first,age:38,year:22}
 assert.equal(bootDuration(bootOfferDetails(bootSponsorshipEvent(closing).choices[1])),2)
 assert.equal(bootSponsorshipEvent({...closing,age:39,year:23}),undefined)
 assert.equal(bootSponsorshipEvent({...first,completed:true}),undefined)
 assert.ok(!validBootSponsorship({...signed,bootContract:{...signed.bootContract,untilYear:26}}))
})

test('manchete da chuteira preserva a grafia da marca escolhida',()=>{
 const c={...createCareer('Caio','Centroavante','carreira',55),pendingRoleDecision:false}
 const option={label:'Adirra por 1 temporada',description:'A marca financia seu material.',effects:{}}
 const event={id:BOOT_SPONSORSHIP_EVENT_ID,title:'Patrocínio de chuteiras',desc:'Compare as propostas',choices:[option]}
 const result=applyCareerSideDecision(c,event,0,1)
 assert.match(result.pendingNews.summary,/optou por Adirra por 1 temporada/)
})


test('chuteiras: uma recusa nova persiste no save e pula duas temporadas',()=>{
 const first=resolveRoleDecision(activateCareerVariety(createCareer('Caio','Centroavante','carreira',44,'','Direita',19,'criciuma')),'disputar')
 const event=currentEvent(first)
 assert.equal(event.title,'Primeiro contrato de chuteiras')
 const cash=first.money
 const declined=decide(first,2)
 const saved=JSON.parse(JSON.stringify(declined))
 assert.ok(validCareer(saved))
 assert.equal(saved.money,cash)
 assert.equal(saved.bootNextOfferYear,3)
 assert.equal(saved.bootDecline.club,'Criciúma')
 assert.equal(bootSponsorshipEvent(saved),undefined)
 assert.equal(bootSponsorshipEvent({...saved,age:17,year:1}),undefined)
 assert.equal(bootSponsorshipEvent({...saved,age:18,year:2}),undefined)
 const returnCareer={...saved,age:19,year:3}
 const offer=bootSponsorshipEvent(returnCareer)
 assert.equal(offer.title,'Nova proposta de chuteiras')
 const signed=applyCareerSideDecision({...returnCareer,pendingNews:undefined},offer,0,1819)
 assert.equal(signed.bootDecline,undefined)
 assert.ok(signed.bootContract)
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})

test('chuteiras: só transferência com alcance novo ou título profissional confirmado reabre antes',()=>{
 const first=createCareer('Caio','Centroavante','carreira',44,'','Direita',19,'criciuma')
 const event=bootSponsorshipEvent(first)
 const declined={...first,...bootChoiceUpdate(first,event,event.choices[2])}
 const next={...declined,year:1,age:17}
 const sameTier={club:'Novorizontino',level:first.level}
 assert.equal(bootSponsorshipEvent({...next,...sameTier}),undefined)
 assert.equal(bootSponsorshipEvent({...declined,club:'Roma',level:4}),undefined)
 const transfer=bootSponsorshipEvent({...next,club:'Roma',level:4})
 assert.equal(transfer.title,'Nova proposta de chuteiras')
 assert.match(transfer.story,/mudança para Roma/)
 assert.match(bootSponsorshipEvent({...next,club:'Roma',level:first.level}).story,/mudança para Roma/)
 const leagueWin={season:1,minutes:860,stage:'Profissional',competitions:[{champion:true}]}
 assert.equal(bootSponsorshipEvent({...next,seasonReports:[{...leagueWin,stage:'Sub-17'}]}),undefined)
 assert.equal(bootSponsorshipEvent({...next,seasonReports:[{...leagueWin,season:2}]}),undefined)
 assert.equal(bootSponsorshipEvent({...next,seasonReports:[{...leagueWin,minutes:0}]}),undefined)
 const champion={...next,seasonReports:[leagueWin]}
 const fast=bootSponsorshipEvent(champion)
 assert.equal(fast.title,'Nova proposta de chuteiras')
 assert.match(fast.story,/Uma conquista/)
 const refuseAgain={...champion,...bootChoiceUpdate(champion,fast,fast.choices[2]),year:2,age:18}
 assert.equal(bootSponsorshipEvent(refuseAgain),undefined,'o mesmo título não reabre após outra recusa')
})

test('chuteiras: recusa persistida em versão antiga não se torna primeira oferta de novo',()=>{
 const c=createCareer('Caio','Centroavante','carreira',44)
 const old={...c,year:1,age:17,bootNextOfferYear:1}
 assert.ok(validBootSponsorship(old))
 assert.equal(bootSponsorshipEvent(old).title,'Nova proposta de chuteiras')
 assert.equal(bootSponsorshipEvent({...old,bootNextOfferYear:2}),undefined)
})


test('chuteiras: save antigo sem preferência mantém termos, sem novo bônus, e não duplica no recarregamento',()=>{
 const c=acknowledgeNews(resolveRoleDecision(activateCareerVariety(createCareer('Caio','Centroavante','carreira',44)),'disputar'))
 const offer=bootSponsorshipEvent(c)
 const term=bootOfferDetails(offer.choices[0])
 // Não depende da nova chave para existir em uma carreira antiga.
 const expired={...c,age:17,year:1,bootContract:term,bootNextOfferYear:term.untilYear}
 for(const reload of [expired,JSON.parse(JSON.stringify(expired))]){
  assert.ok(validCareer(reload))
  assert.equal(bootSponsorshipEvent(reload),undefined)
  const renewal=settleBootRenewal(reload)
  assert.equal(renewal.history.title,'Chuteiras · renovação automática')
  assert.equal(renewal.patch.bootContract.brand,term.brand)
  assert.equal(renewal.patch.bootContract.term,term.term)
  assert.equal(renewal.patch.bootContract.seasonBonus,term.seasonBonus)
  assert.equal(renewal.patch.bootContract.signingBonus,0)
  assert.equal(renewal.patch.bootContract.untilYear,2)
  assert.deepEqual(settleBootRenewal({...reload,...renewal.patch}).patch,{})
  assert.deepEqual(settleBootRenewal({...reload,...renewal.patch,completed:true}).patch,{})
 }
 const optedOut=JSON.parse(JSON.stringify(setBootAutoRenew(expired,false)))
 assert.ok(validCareer(optedOut))
 assert.equal(optedOut.bootAutoRenew,false)
 assert.equal(optedOut.bootContract.untilYear,1)
 assert.equal(settleBootRenewal(optedOut).patch.bootContract,undefined)
 assert.equal(settleBootRenewal(setBootAutoRenew(optedOut,true)).patch.bootContract.untilYear,2)
 const late=settleBootRenewal({...expired,age:18,year:2})
 assert.equal(late.patch.bootContract,undefined,'não reativa contrato que já deixou vencer uma temporada inteira')
 assert.ok(!validBootSponsorship({...optedOut,bootAutoRenew:1}))
})

test('chuteiras: proposta rival e aumento sobrevivem ao reload; ignorar não aceita novas condições',()=>{
 const c=acknowledgeNews(resolveRoleDecision(activateCareerVariety(createCareer('Caio','Centroavante','carreira',44)),'disputar'))
 const offer=bootSponsorshipEvent(c)
 const {bootContract,bootNextOfferYear,bootReviewYear}=bootChoiceUpdate(c,offer,offer.choices[0])
 const expiry={...c,year:4,age:20,fame:95,bootReviewYear,bootContract:{...bootContract,signedYear:3,untilYear:4},bootNextOfferYear:4}
 const event=bootSponsorshipEvent(expiry)
 assert.deepEqual(bootSponsorshipEvent(JSON.parse(JSON.stringify(expiry))),event)
 assert.match(event.story,/aumento/)
 assert.equal(event.choices.length,3)
 assert.ok(bootOfferDetails(event.choices[0]).seasonBonus>bootContract.seasonBonus)
 const clause=bootOfferDetails(event.choices[1])
 assert.equal(clause.brand,bootContract.brand)
 assert.equal(clause.term,'long')
 assert.match(event.choices[1].label,/exclusividade/)
 const competitor=Array.from({length:30},(_,i)=>bootSponsorshipEvent({...expiry,seed:i}))
  .find(e=>e?.choices.some(x=>bootOfferDetails(x)&&bootOfferDetails(x).brand!==bootContract.brand))
 assert.ok(competitor,'há janelas com empresa diferente além da mudança de cláusula')
 assert.match(competitor.story,/marca rival/)
 const ignored=settleBootRenewal(expiry)
 assert.equal(ignored.patch.bootContract.brand,bootContract.brand)
 assert.equal(ignored.patch.bootContract.seasonBonus,bootContract.seasonBonus)
 assert.equal(ignored.patch.bootReviewYear,4)
 assert.equal(bootSponsorshipEvent({...expiry,...ignored.patch,year:5,age:21}),undefined)
})

test('chuteiras: Rápido, Intermediário e Lenda pagam uma vez no fim da temporada e respeitam opt-out',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c=acknowledgeNews(resolveRoleDecision(activateCareerLife(activateCareerVariety(createCareer('Caio','Centroavante',mode,44,'CAIO','Direita',19,'criciuma','Brasil',16))),'disputar'))
  const e=bootSponsorshipEvent(c),signed=acknowledgeNews(applyCareerSideDecision(c,e,0,10))
  const play=(seed)=>{
   let p=seed
   for(let i=0;i<100&&p.year<2;i++){
    if(p.pendingNews||p.newsQueue?.length){p=acknowledgeNews(p);continue}
    if(p.pendingMarket){p=resolveMarket(p,p.pendingMarket.offers.find(o=>o.isStay)?.id??p.pendingMarket.offers[0].id);continue}
    if(p.pendingRoleDecision)p=resolveRoleDecision(p,'disputar')
    p=decide(p,0)
   }
   assert.equal(p.year,2)
   return p
  }
  const off=play(setBootAutoRenew(signed,false)),on=play(signed)
  assert.equal(on.bootContract.signingBonus,0)
  assert.equal(on.history.filter(x=>x.title==='Chuteiras · renovação automática').length,1)
  assert.equal(off.history.filter(x=>x.title==='Chuteiras · renovação automática').length,0)
  assert.equal(on.finance.history.at(-1).sponsors-off.finance.history.at(-1).sponsors,signed.bootContract.seasonBonus)
  assert.ok(validCareer(JSON.parse(JSON.stringify(on))))
 }
})

test('chuteiras: modo Profissional retoma save com uma única renovação e sem abrir tela para acordo igual',()=>{
 const s=createProfessionalCareer(createCareer('Caio','Centroavante','lenda',44,'CAIO','Direita',19,'criciuma','Brasil',16),true,true)
 const play=(disable)=>{
  let p=s,menus=0
  for(let i=0;i<135&&p.career.year<2;i++){
   const d=professionalDecision(p)
   assert.ok(d)
   if(d.event?.id===BOOT_SPONSORSHIP_EVENT_ID){
    menus++
    p=applyProfessionalChoice(p,d.choices[0].id,true)
    if(disable)p=updateProfessionalCareerLife(p,c=>setBootAutoRenew(c,false))
    p=JSON.parse(JSON.stringify(p))
    assert.ok(validProfessionalSave(p))
   }else p=d.automaticMatch?advanceAbsentProfessionalMatch(p):applyProfessionalChoice(p,d.choices[0].id,true)
  }
  assert.equal(p.career.year,2)
  assert.equal(menus,1)
  assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(p))))
  return p.career
 }
 const on=play(false),off=play(true)
 assert.equal(on.finance.history.at(-1).sponsors-off.finance.history.at(-1).sponsors,on.bootContract.seasonBonus)
 assert.equal(on.bootContract.signingBonus,0)
 assert.equal(off.bootAutoRenew,false)
})


test('chuteiras: uma decisão já escolhida em partida profissional antiga conserva marca, prazo e pagamento',()=>{
 const c=acknowledgeNews(resolveRoleDecision(activateCareerVariety(createCareer('Caio','Centroavante','lenda',44)),'disputar'))
 const initial=bootSponsorshipEvent(c)
 const term=bootOfferDetails(initial.choices[0])
 const old={...c,year:17,age:33,phase:totalSteps(c),veteranPreparationYear:17,bootContract:{...term,signedYear:16,untilYear:17},bootNextOfferYear:17}
 assert.equal(bootSponsorshipEvent(old),undefined)
 const expected=bootOfferDetails(legacyBootSponsorshipEvent(old).choices[1])
 const plan={stage:'veteran',event:BOOT_SPONSORSHIP_EVENT_ID,index:1,season:18,cupFormat:1}
 const prepared=replaySeasonChoice(JSON.parse(JSON.stringify(old)),plan,{capture:true})
 assert.ok(prepared.pendingFixture)
 assert.deepEqual(prepared.bootContract,expected)
 assert.equal(prepared.history.at(-1).title,'Renovação do contrato de chuteiras')
})

test('comunicado das chuteiras usa a confiança resultante, inclusive quando ela não muda',async()=>{
 const {activateStoryPack}=await import('../src/vida-de-craque/engine.ts')
 const {activateCareerChronology}=await import('../src/vida-de-craque/career-chronology.ts')
 const {activateCareerEvolution}=await import('../src/vida-de-craque/career-evolution.ts')
 const {activateCelebrityWorld}=await import('../src/vida-de-craque/celebrity-world.ts')
 const fresh=createCareer('Gabriel Monteiro','Centroavante','carreira',1331206,'','Direita',19,'criciuma','Brasil',16)
 let career=activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(activateStoryPack(fresh))))))
 career=resolveRoleDecision(career,'disputar')
 while(career.pendingNews)career=acknowledgeNews(career)
 assert.equal(career.coachTrust,59)
 assert.equal(currentEvent(career).id,BOOT_SPONSORSHIP_EVENT_ID)
 const declined=decide(career,2)
 assert.equal(declined.coachTrust,59)
 assert.match(declined.pendingNews.summary,/Confiança do treinador: sem mudança \(59\/100\)/)
 assert.doesNotMatch(declined.pendingNews.summary,/melhora a relação|fica mais difícil/)
 const accepted=decide(career,0)
 assert.equal(accepted.coachTrust,60)
 assert.match(accepted.pendingNews.summary,/Confiança do treinador: 59 → 60\/100/)
})
