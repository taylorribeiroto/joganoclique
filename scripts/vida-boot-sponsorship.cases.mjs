import test from 'node:test'
import assert from 'node:assert/strict'
import { activateCareerVariety, applyCareerSideDecision, createCareer, currentEvent, decide, resolveRoleDecision, validCareer } from '../src/vida-de-craque/engine.ts'
import {
 BOOT_SPONSORSHIP_EVENT_ID, bootChoiceUpdate, bootDuration, bootOfferDetails, bootSeasonBonus,
 bootSponsorByName, bootSponsorshipEvent, validBootSponsorship,
} from '../src/vida-de-craque/boot-sponsorship.ts'
import { choicePhoto, newsPhoto } from '../src/vida-de-craque/career-visuals.ts'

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
 const expired={...signed,age:19,year:3}
 const renewal=bootSponsorshipEvent(expired)
 assert.match(renewal.title,/Renovação/)
 assert.equal(bootOfferDetails(renewal.choices[0]).brand,longer.brand)
 const keep={...expired,...bootChoiceUpdate(expired,renewal,renewal.choices[2])}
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
