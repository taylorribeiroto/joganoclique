import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {enableCareerCommercial,hideCareerCommercialWelcome,takeCareerCommercialAction} from '../src/vida-de-craque/career-commercial.ts'
import {sponsorshipPanelView} from '../src/vida-de-craque/commercial-sponsorship.ts'
import {commercialWindowCard} from '../src/vida-de-craque/commercial-window-card.ts'

const source=(mode='lenda')=>activateCareerChronology(createCareer('Nina','Centroavante',mode,29,'','Direita',19,'avai','Brasil',17))
const senior=(mode)=>enableCareerCommercial({...source(mode),professionalContractSeason:1})

test('Central distingue base, temporada silenciosa, campanha, partida e carreira concluída',()=>{
 const academy=source('rapido')
 const card=commercialWindowCard(academy)
 assert.equal(card.status,'academy');assert.equal(card.available,0)
 assert.equal(card.season,1)
 assert.equal(commercialWindowCard({...academy,completed:true}),undefined)
 const quiet={...senior('carreira'),commercial:{...senior('carreira').commercial,window:{timing:'senior',season:1,offers:[],closed:[]}}}
 assert.equal(commercialWindowCard(quiet).status,'quiet')
 assert.equal(commercialWindowCard(quiet,{title:'Sessão de fotos contratada'}).status,'campaign')
 assert.equal(commercialWindowCard(quiet,{title:'Sessão de fotos contratada'}).campaign,'Sessão de fotos contratada')
 assert.equal(commercialWindowCard(quiet,undefined,true).paused,true)
})
test('vitrine reflete as mesmas ofertas vigentes do painel, sem abrir contrato ou alterar caixa',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const player=senior(mode),before=structuredClone(player)
  const offers=sponsorshipPanelView(player).offers.filter(o=>!o.blocked)
  const card=commercialWindowCard(player)
  assert.equal(card.status,'offers')
  assert.equal(card.available,offers.length)
  assert.ok(card.available>0)
  assert.equal(card.maxAnnual,Math.max(...offers.map(o=>o.terms.annual)))
  assert.equal(card.firstInvitation,true)
  assert.deepEqual(player,before)
  const dismissed=commercialWindowCard(hideCareerCommercialWelcome(player))
  assert.equal(dismissed.firstInvitation,false)
  assert.equal(dismissed.available,card.available)
  assert.equal(commercialWindowCard({...player,pendingGoalMoment:{}}).paused,true)
 }
})
test('oferta bloqueada não aparece como disponível nem empresta seu valor à vitrine',()=>{
 const player=senior()
 const window=player.commercial.window
 const first=window.offers[0]
 // Uma proposta histórica de adulto pode permanecer salva após o clube mudar.
 const blocked={...first,brandId:'betaro',terms:{...first.terms,annual:990_000_000}}
 const snapshot={...player,commercial:{...player.commercial,window:{...window,offers:[blocked]}}}
 const card=commercialWindowCard(snapshot)
 assert.equal(card.status,'restricted')
 assert.equal(card.available,0);assert.equal(card.maxAnnual,0)
 assert.deepEqual(card.brands,[])
})
test('contrato firmado exibe prazo correto e não reaproveita a janela encerrada',()=>{
 let player=senior()
 const offer=sponsorshipPanelView(player).offers[0]
 player=takeCareerCommercialAction(player,{kind:'sign',slot:offer.slot,offerId:offer.id})
 const window=player.commercial.window
 player={...player,commercial:{...player.commercial,window:{...window,closed:window.offers.map(o=>o.id)}}}
 const card=commercialWindowCard(player)
 assert.equal(card.available,0)
 assert.equal(card.status,'contract')
 assert.equal(card.contract.end,offer.terms.duration)
 const expired={...player,year:offer.terms.duration,commercial:{...player.commercial,window:{timing:'senior',season:offer.terms.duration+1,closed:[],offers:[]}}}
 assert.equal(commercialWindowCard(expired).contract,undefined)
 assert.equal(commercialWindowCard(expired).season,offer.terms.duration+1)
})
