import test from 'node:test'
import assert from 'node:assert/strict'
import {COMMERCIAL_BRANDS,commercialBrand} from '../src/vida-de-craque/commercial-brands.ts'
import {adjustCommercialRelationship,commercialBrandEligible,commercialConflict,commercialStage,dismissCommercialWelcome,prepareCommercialState,sponsorshipPanelView,
 resolveSponsorAction,settleCommercialSeason,validCommercialState} from '../src/vida-de-craque/commercial-sponsorship.ts'

const c=(seed=1,custom={})=>({seed,name:'Joca Lima',club:'Flamengo',clubId:'flamengo',mode:'rapido',completed:false,
  year:7,age:23,injuries:0,level:5,money:100_000_000,fame:112,nationalCaps:4,trophies:6,marketValue:70_000_000,
  stats:{talento:87,reputacao:85,fisico:86,mental:82,familia:60,disciplina:85},...custom})
function opened(co){
 const commercial=prepareCommercialState(co)
 assert.equal(validCommercialState(JSON.parse(JSON.stringify(commercial))),true)
 return {...co,commercial}
}
function findOffer(pred,make=c){
 for(let seed=1;seed<=180;seed++){
  const pre=opened(make(seed))
  const offer=sponsorshipPanelView(pre).offers.find(pred)
  if(offer)return {pre,offer}
 }
 throw new Error('Proposta não aparece na amostra')
}
function act(c,offer,kind='sign',elapsedMonth){
 const result=resolveSponsorAction(c,{kind,slot:offer.slot,offerId:offer.id},elapsedMonth)
 assert.ok(result)
 assert.equal(validCommercialState(JSON.parse(JSON.stringify(result.state))),true)
 return result
}

test('catálogo fixo com 27 marcas, slogans, valores de referência e setores incompatíveis',()=>{
 assert.equal(COMMERCIAL_BRANDS.length,27)
 assert.equal(new Set(COMMERCIAL_BRANDS.map(x=>x.name)).size,27)
 assert.deepEqual(COMMERCIAL_BRANDS.map(x=>x.annual),[600000,1800000,1200000,3500000,3000000,2500000,2000000,1500000,1800000,3500000,900000,2200000,4000000,5000000,0,6000000,500000,1000000,2500000,800000,4000000,4500000,3500000,7000000,1500000,2000000,8000000])
 assert.equal(commercialBrand('playsphere').slogan,'Jogue sem limites.')
 for(const [x,y] of [['kola-nova','pepzy'],['bmv','volkwagen'],['samtek','pear'],['red-bison','beast-energy'],['betaro','bet360'],['burger-crown','macronalds'],['rovex','patrik-phillipe']]){
  assert.ok(commercialConflict(x,y))
  assert.ok(commercialConflict(y,x))
 }
 assert.equal(commercialConflict('claren-men','nivora'),false)
 assert.equal(commercialConflict('unihope','bmv'),false)
})

test('janela opcional gera 3–4 propostas sem duplicatas e persiste junto do save',()=>{
 const adult=Array.from({length:100},(_,seed)=>opened(c(seed)))
 const sizes=adult.map(p=>sponsorshipPanelView(p).offers.length)
 assert.ok(sizes.includes(0)&&sizes.includes(3)&&sizes.includes(4))
 for(const p of adult){
  const list=sponsorshipPanelView(p).offers
  assert.equal(list.length,new Set(list.map(x=>x.brandId)).size)
  assert.deepEqual(prepareCommercialState(JSON.parse(JSON.stringify(p))),p.commercial)
  assert.deepEqual(sponsorshipPanelView({...p,marketValue:0,age:p.age+1}).offers.map(x=>[x.id,x.terms]),list.map(x=>[x.id,x.terms]))
 }
 let minorCount=0
 for(let seed=1;seed<=100;seed++){
  const p=opened(c(seed,{age:16,year:1,marketValue:90_000,club:'Avaí',clubId:'avai',level:1,fame:0,trophies:0,nationalCaps:0,
   stats:{talento:49,reputacao:22,fisico:52,mental:49,familia:65,disciplina:60}}))
  assert.equal(commercialStage(p),'Iniciante')
  const offers=sponsorshipPanelView(p).offers
  minorCount+=offers.length
  assert.ok(offers.every(x=>!commercialBrand(x.brandId).adult&&commercialBrand(x.brandId).prestige!=='Elite'&&x.terms.annual<200_000))
 }
 assert.ok(minorCount>0)
 for(const id of ['betaro','bet360','heinberg','ambrix']){
  const brand=commercialBrand(id)
  assert.equal(commercialBrandEligible(brand,c(1,{age:17})),false)
  assert.equal(commercialBrandEligible(brand,c()),true)
  assert.equal(commercialBrandEligible(brand,c(1,{club:'Al Hilal',clubId:'al-hilal'})),false)
 }
})

test('negociar não equivale a assinar; recusar tudo, aceitar e rescindir não duplicam caixa',()=>{
 const {pre,offer}=findOffer(x=>x.slot==='principal'&&x.terms.annual>0)
 const proposal=act(pre,offer,'negotiate-money')
 assert.equal(proposal.cashDelta,0)
 assert.equal(proposal.state.principal,undefined)
 const ready={...pre,commercial:proposal.state}
 const updated=sponsorshipPanelView(ready).offers.find(x=>x.id===offer.id)
 assert.ok(updated.negotiated)
 assert.ok(updated.terms.annual>=offer.terms.annual)
 assert.equal(resolveSponsorAction(ready,{kind:'negotiate-time',slot:offer.slot,offerId:offer.id}),undefined)
 const accepted=act(ready,updated)
 assert.ok(accepted.news?.action==='signed')
 assert.equal(accepted.cashDelta,updated.terms.signingBonus)
 const bound={...pre,commercial:accepted.state}
 assert.equal(resolveSponsorAction(bound,{kind:'sign',slot:offer.slot,offerId:offer.id}),undefined)
 assert.equal(resolveSponsorAction({...bound,money:0},{kind:'terminate',slot:'principal'}),undefined)
 const ended=resolveSponsorAction(bound,{kind:'terminate',slot:'principal'})
 assert.ok(ended)
 assert.equal(ended.state.principal,undefined)
 assert.equal(ended.cashDelta,-updated.terms.terminationFee*updated.terms.duration)
 assert.equal(ended.news.action,'ended')
 const second=resolveSponsorAction(pre,{kind:'decline-all',slot:offer.slot})
 assert.ok(second)
 assert.equal(second.cashDelta,0)
 assert.equal(sponsorshipPanelView({...pre,commercial:second.state}).offers.filter(x=>x.slot===offer.slot).length,0)
})

test('contratos simultâneos não podem divulgar marcas rivais, mesmo que as ofertas apareçam juntas',()=>{
 const {pre,offer:x}=findOffer(a=>a.slot==='principal'&&!commercialBrand(a.brandId).adult)
 const {offer:y}=findOffer(a=>a.slot==='secundario')
 // A persisted market can have direct competitors for two currently empty slots.
 const left={...x,brandId:'kola-nova'},right={...y,brandId:'pepzy'}
 const pair={x:left,y:right,pre:{...pre,commercial:{...pre.commercial,window:{season:8,closed:[],offers:[left,right]}}}}
 assert.ok(validCommercialState(pair.pre.commercial))
 const signed=act(pair.pre,pair.x)
 const initial={...pair.pre,commercial:signed.state}
 const blocked=sponsorshipPanelView(initial).offers.find(x=>x.id===pair.y.id)
 assert.match(blocked.blocked,/exclusividade/)
 assert.equal(resolveSponsorAction(initial,{kind:'sign',slot:'secundario',offerId:blocked.id}),undefined)
})

test('parcelas parciais, bônus por meta e vencimento são idempotentes e acumulam receita real no histórico',()=>{
 const {pre,offer}=findOffer(x=>x.slot==='principal'&&x.terms.annual>0&&!x.terms.strict)
 const signed=act(pre,offer)
 let sim={...pre,commercial:signed.state}
 for(const month of [3,6,9]){
  const receipt=settleCommercialSeason(sim,8,undefined,month)
  assert.equal(receipt.cashDelta,offer.terms.monthly*3)
  sim={...sim,commercial:receipt.state}
  assert.equal(settleCommercialSeason(sim,8,undefined,month),undefined)
 }
 const closure=settleCommercialSeason(sim,8,{matches:31,goals:9,assists:4,champion:true})
 assert.equal(closure.cashDelta,offer.terms.monthly*3+offer.terms.performanceBonus)
 assert.equal(closure.state.totalEarned,offer.terms.annual+offer.terms.signingBonus+offer.terms.performanceBonus)
 assert.equal(closure.state.history.find(x=>x.action==='earned').amount,offer.terms.annual)
 assert.equal(validCommercialState(JSON.parse(JSON.stringify(closure.state))),true)
 assert.equal(settleCommercialSeason({...sim,commercial:closure.state},8),undefined)
 assert.ok(closure.state.relationships[offer.brandId]>50)
 const late=act(pre,offer,'sign',9)
 const lateCash=settleCommercialSeason({...pre,commercial:late.state},8,{matches:30,goals:15})
 assert.equal(lateCash.cashDelta,offer.terms.monthly*3)
})

test('UniHope é sem pagamentos e relação crítica pode terminar um acordo sem remover o outro',()=>{
 const {pre,offer}=findOffer(x=>x.brandId==='unihope')
 const signed=act(pre,offer)
 assert.equal(signed.cashDelta,0)
 assert.equal(signed.state[offer.slot].terms.monthly,0)
 const bounded=adjustCommercialRelationship(signed.state,'unihope',-500,8)
 assert.equal(bounded.relationships.unihope,0)
 const result=settleCommercialSeason({...pre,commercial:bounded},8,{matches:0})
 assert.equal(result.news.action,'breach')
 assert.equal(result.state[offer.slot],undefined)
 assert.equal(result.cashDelta,0)
})

test('patrocínio legado ocupa só a temporada pactuada; contratos longos não reaparecem como ofertas',()=>{
 const legacy=opened(c(8,{publicLife:{deal:{season:8,name:'Quintal de Lua'},image:86,followers:125000,heat:0,counts:{scandals:0}}}))
 const v=sponsorshipPanelView(legacy)
 assert.equal(v.legacyPrimary,'Quintal de Lua')
 assert.ok(v.offers.every(o=>o.slot==='secundario'))
 const {pre,offer}=findOffer(o=>o.slot==='principal'&&o.terms.duration>1&&o.terms.annual>0&&!o.terms.strict)
 const chosen=act(pre,offer)
 const pay=settleCommercialSeason({...pre,commercial:chosen.state},8,{matches:32})
 const year2=opened({...pre,commercial:pay.state,year:8})
 const view=sponsorshipPanelView(year2)
 assert.equal(view.contracts[0].brandId,offer.brandId)
 assert.ok(view.offers.every(p=>p.slot==='secundario'))
 const final=settleCommercialSeason(year2,9,{matches:32})
 assert.equal(final.state[offer.slot].endSeason,9)
 assert.ok(final.state.history.some(row=>row.action==='ended'&&row.season===9))
 const next=opened({...year2,year:9,commercial:final.state})
 assert.equal(sponsorshipPanelView(next).contracts.length,0)
 assert.equal(sponsorshipPanelView(next).legacyPrimary,undefined)
})

test('save profissional antigo com janela vazia recebe convite; propostas já recusadas nunca reabrem',()=>{
 const setup={chronologyVersion:1,professionalContractSeason:3}
 const initial=c(31,{...setup,commercial:{version:1,relationships:{},history:[],totalEarned:0,window:{season:8,offers:[],closed:[]}}})
 const repaired=opened(initial)
 const view=sponsorshipPanelView(repaired)
 assert.equal(view.welcomePending,true)
 assert.equal(view.offers.length,2)
 const seen={...repaired,commercial:dismissCommercialWelcome(repaired)}
 assert.equal(sponsorshipPanelView(seen).welcomePending,false)
 assert.deepEqual(sponsorshipPanelView(seen).offers,view.offers)
 const preserved={...initial,commercial:{...initial.commercial,window:{...repaired.commercial.window,offers:view.offers,
  timing:undefined,welcome:undefined,closed:view.offers.map(x=>x.id)}}}
 const restored=opened(preserved)
 assert.equal(sponsorshipPanelView(restored).welcomePending,false)
 assert.equal(sponsorshipPanelView(restored).offers.length,0)
 assert.deepEqual(restored.commercial.window.closed,preserved.commercial.window.closed)
 assert.equal(sponsorshipPanelView({...preserved,commercial:{...preserved.commercial,window:{...preserved.commercial.window,closed:[]}}}).welcomePending,true)
})

test('janelas profissionais posteriores têm temporadas tranquilas, mas não deixam o jogador sem proposta por toda a carreira',()=>{
 for(let seed=1;seed<=30;seed++){
  let last
  const windows=[]
  for(let season=3;season<=15;season++){
   const player=opened(c(seed,{year:season-1,age:season+15,chronologyVersion:1,professionalContractSeason:3,
    commercial:last}))
   last=player.commercial
   const view=sponsorshipPanelView(player)
   if(view.offers.length)windows.push(season)
   assert.equal(view.welcomePending,season===3)
  }
  assert.equal(windows[0],3)
  assert.ok(windows.length>=4&&windows.length<13)
  assert.ok(windows.every((season,i)=>i===0||season-windows[i-1]<=4))
 }
})
