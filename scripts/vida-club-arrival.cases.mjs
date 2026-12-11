import test from 'node:test'
import assert from 'node:assert/strict'
import { clubArrivalArt, clubArrivalPresentation } from '../src/vida-de-craque/club-arrival-presentation.ts'
import { acknowledgeKeepingClubArrivals, activeClubArrival, validClubArrival } from '../src/vida-de-craque/club-arrival.ts'
import {
 acknowledgeNews, createCareer, decide, earlyForeignOfferFor, generateMarket, resolveEarlyForeignOffer,
 resolveMarket, resolveRivalWindow, resolveRoleDecision, rivalWindowFor, validCareer,
} from '../src/vida-de-craque/engine.ts'
import {
 applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave,
} from '../src/vida-de-craque/professional-career.ts'

const preview=(source,season=source.year)=>({club:source.club,season,age:source.age-1,matches:22,minutes:1_480,goals:6,assists:4,champion:false,salary:50000})
const base=(seed=4,club='roma')=>({...createCareer('Chegada','Meia central','rapido',seed,'Chegada','Direita',14,club,'Brasil'),
 phase:3,year:3,age:19,pendingRoleDecision:false,contractUntilSeason:7,squadRole:'disputa',coachTrust:64,
 stats:{talento:71,mental:70,fisico:71,familia:60,disciplina:72,reputacao:62}})
const atMarket=(c=base())=>({...c,pendingMarket:generateMarket(c,preview(c))})

test('só uma troca confirmada pode anunciar a chegada; nenhum texto legado a inventa',()=>{
 const original=atMarket()
 assert.equal(original.pendingNews,undefined)
 assert.equal(activeClubArrival(original,original.pendingNews?.clubArrival),undefined)
 assert.equal(createCareer('Estreante','Goleiro','carreira').pendingNews,undefined)
 const stay=resolveMarket(original,'stay')
 assert.equal(stay.club,original.club)
 assert.equal(stay.pendingNews.clubArrival,undefined)
 const target=original.pendingMarket.offers.find(offer=>offer.kind==='transfer')
 const signed=resolveMarket(original,target.id)
 const marker=signed.pendingNews.clubArrival
 assert.equal(marker.kind,'transfer')
 assert.equal(marker.from,original.club)
 assert.equal(marker.club,target.club)
 assert.equal(marker.term,target.seasons)
 assert.equal(marker.salary,target.salary)
 assert.equal(marker.bonus,target.bonus||undefined)
 assert.equal(activeClubArrival(signed,marker),marker)
 assert.equal(activeClubArrival({...signed,club:'Outro clube'},marker),undefined)
 assert.equal(activeClubArrival({...signed,completed:true},marker),undefined)
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
 assert.equal(activeClubArrival(signed,{...marker,from:marker.club}),undefined)
 const legacy={...signed,pendingNews:{...signed.pendingNews,clubArrival:undefined}}
 assert.ok(validCareer(JSON.parse(JSON.stringify(legacy))))
 assert.equal(activeClubArrival(legacy,legacy.pendingNews.clubArrival),undefined)
 assert.equal(acknowledgeNews(signed).pendingNews,undefined)
})

test('empréstimo e retorno registrados uma vez, sem atribuir termos novos ou antecipados',()=>{
 const c=atMarket()
 const offer=c.pendingMarket.offers.find(item=>item.kind==='loan')
 assert.ok(offer)
 const loan=resolveMarket(c,offer.id)
 assert.equal(loan.pendingNews.clubArrival.kind,'loan')
 assert.equal(loan.pendingNews.clubArrival.term,1)
 assert.equal(loan.pendingNews.clubArrival.untilSeason,undefined)
 assert.equal(loan.loanParentClub,c.club)
 assert.ok(validClubArrival(loan.pendingNews.clubArrival))
 const returned=decide({...acknowledgeNews(loan),earlyForeignDecision:'declined'},0)
 assert.equal(returned.club,c.club)
 const queued=returned.newsQueue.filter(news=>news.clubArrival)
 assert.equal(queued.length,1)
 assert.equal(queued[0].clubArrival.kind,'return')
 assert.equal(queued[0].clubArrival.from,loan.club)
 assert.equal(queued[0].clubArrival.salary,c.monthlySalary)
 assert.equal(queued[0].clubArrival.term,undefined)
 assert.notEqual(returned.pendingNews?.id,queued[0].id,'o desfecho da temporada vem antes')
 assert.ok(validCareer(JSON.parse(JSON.stringify(returned))))
 const welcome=acknowledgeKeepingClubArrivals(returned)
 assert.equal(welcome.pendingNews.id,queued[0].id)
 assert.equal(welcome.newsQueue,undefined)
 assert.equal(welcome.history,returned.history)
 assert.equal(welcome.seasonReports,returned.seasonReports)
 assert.equal(acknowledgeKeepingClubArrivals(welcome).pendingNews,undefined)
 assert.equal(returned.newsArchive.filter(news=>news.id===queued[0].id).length,1)
 const legacy=decide({...acknowledgeNews(loan),earlyForeignDecision:'declined',loanParentSalary:undefined},0)
 assert.equal(legacy.newsQueue.find(news=>news.clubArrival)?.clubArrival.salary,undefined)
})

test('primeira proposta no exterior e rival só anunciam após assinatura, preservando a matéria',()=>{
 const young=base(19,'brasil-b')
 const early={...young,seasonHistory:[preview(young)]}
 const abroad=earlyForeignOfferFor(early)
 assert.ok(abroad)
 assert.equal(resolveEarlyForeignOffer(early,'decline').pendingNews.clubArrival,undefined)
 const accepted=resolveEarlyForeignOffer(early,'accept')
 assert.equal(accepted.pendingNews.eventId,'transferencia-primeiro-exterior')
 assert.equal(accepted.pendingNews.clubArrival.club,abroad.offer.club)
 assert.equal(accepted.pendingNews.clubArrival.kind,'transfer')
 let open
 for(let seed=0;seed<100&&!open;seed++){
  const c={...base(seed,'cruzeiro'),phase:7,year:7,age:23,earlyForeignDecision:'declined',squadRole:'titular',fame:90,
   stats:{talento:78,mental:78,fisico:78,familia:65,disciplina:78,reputacao:80}}
  c.seasonHistory=[preview(c)]
  if(rivalWindowFor(c))open=c
 }
 assert.ok(open)
 const actual=resolveRivalWindow(open,'accept')
 assert.equal(actual.pendingNews.clubArrival.club,actual.club)
 assert.equal(actual.pendingNews.clubArrival.from,open.club)
 assert.equal(resolveRivalWindow(open,'decline').pendingNews.clubArrival,undefined)
 assert.equal(resolveRivalWindow(open,'counter').pendingNews?.clubArrival,undefined)
})

test('o modo Profissional leva só a chegada recém confirmada para o resultado persistido',()=>{
 const root=createProfessionalCareer(base())
 const c=acknowledgeNews(resolveRoleDecision({...root.career,pendingRoleDecision:true},'disputar'))
 const save={...root,career:atMarket({...c,phase:4,year:3,age:19,earlyForeignDecision:'declined'})}
 const decision=professionalDecision(save)
 const target=save.career.pendingMarket.offers.find(offer=>offer.kind==='transfer')
 const signed=applyProfessionalChoice(save,decision.choices.find(offer=>offer.id.endsWith(':'+target.id)).id)
 assert.equal(signed.career.pendingNews,undefined)
 assert.equal(signed.lastOutcome.clubArrival.club,target.club)
 assert.equal(signed.lastOutcome.clubArrival.salary,target.salary)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(signed))))
 const next=applyProfessionalChoice(signed,professionalDecision(signed).choices[0].id)
 assert.equal(next.lastOutcome.clubArrival,undefined)
 assert.ok(next.career.newsArchive.some(item=>item.clubArrival))
 const stayed=applyProfessionalChoice(save,decision.choices.find(offer=>offer.id.endsWith(':stay')).id)
 assert.equal(stayed.lastOutcome.clubArrival,undefined)
})


test('a apresentação usa a identidade do clube e distingue contratação, empréstimo e retorno',()=>{
 const lille=clubArrivalArt('Lille')
 assert.equal(lille.clubColor,'#cd1c32')
 assert.equal(lille.kit.primary,'#cd1c32')
 const palmeiras=clubArrivalArt('Palmeiras')
 assert.equal(palmeiras.clubColor,'#185e38')
 const gremio=clubArrivalArt('Grêmio')
 assert.equal(gremio.kit.secondary,'#172136')
 assert.equal(gremio.kit.pattern,'vertical')
 assert.match(clubArrivalPresentation.transfer.headline,/reforço/i)
 assert.match(clubArrivalPresentation.loan.contract,/empréstimo/i)
 assert.match(clubArrivalPresentation.return.contract,/retorno/i)
 assert.doesNotMatch(clubArrivalPresentation.return.message,/novo contrato/i)
})
