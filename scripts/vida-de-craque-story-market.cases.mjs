import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, createCareer, openContractChoiceMarket, resolveMarket, validCareer } from '../src/vida-de-craque/engine.ts'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { contractDilemma } from '../src/vida-de-craque/story-market.ts'
import { salaryFollowup } from '../src/vida-de-craque/dilemmas-followups.ts'

function base(overrides={}){
 const created=createCareer('Escolha Mercado','Meia central','carreira',742,'Atleta','Direita',10,'roma','Itália')
 const c={...created,phase:6,year:5,age:21,contractUntilSeason:8,pendingRoleDecision:false,
  stats:{talento:67,fisico:68,mental:67,disciplina:67,familia:60,reputacao:55},squadRole:'disputa',
  money:75000,fanAffinity:50,coachTrust:55,earlyForeignDecision:'declined',...overrides}
 return {...c,seasonHistory:[{season:5,age:20,club:c.club,matches:20,minutes:1_475,goals:6,assists:5,champion:false,salary:50_000}]}
}
function open(c,action,event=contractDilemma(c)){
 const option=event?.choices.find(choice=>choice.contractAction===action)
 assert.ok(option)
 const pending={id:c.seed+'-'+c.phase,age:c.age,eventId:event.id,club:c.club,choice:option.label,
  headline:option.headline,summary:option.description,impacts:[],future:'Acompanhamos a decisão.',tone:'mista',injury:false}
 return openContractChoiceMarket({...c,pendingNews:pending,newsArchive:[pending]},event,option)
}

test('pedido de venda cria propostas reais, preserva o clube até confirmar e renunciar não renova',()=>{
 const before=base()
 const next=open(before,'pedir-venda')
 assert.equal(next.club,before.club)
 assert.equal(next.contractUntilSeason,before.contractUntilSeason)
 assert.equal(next.money,before.money)
 assert.equal(next.fanAffinity,45)
 assert.match(next.pendingNews.future,/Nenhuma mudança foi confirmada/)
 assert.equal(next.pendingMarket.storyContract.action,'pedir-venda')
 const reloaded=JSON.parse(JSON.stringify(next))
 assert.ok(validCareer(reloaded))
 const market=acknowledgeNews(reloaded)
 const offers=market.pendingMarket.offers.filter(offer=>!offer.isStay)
 assert.ok(offers.length>=2)
 assert.ok(offers.every(offer=>offer.kind==='transfer'&&clubById(offer.id)?.name===offer.club))
 const decline=resolveMarket(market,'stay')
 for(const key of ['club','monthlySalary','contractUntilSeason','money','coachTrust'])assert.equal(decline[key],before[key])
 assert.equal(decline.pendingMarket,undefined)
 assert.match(decline.pendingNews.summary,/recusou/)
 const sign=resolveMarket(market,offers[0].id)
 assert.equal(sign.clubId,offers[0].id)
 assert.equal(sign.monthlySalary,offers[0].salary)
 assert.notEqual(sign.pendingNews.id,next.pendingNews.id)
 assert.ok(sign.clubPath.includes(before.club)&&sign.clubPath.includes(sign.club))
})

test('pedir ou forçar empréstimo só abre empréstimos locais de um ano e pressão custa mais apoio',()=>{
 const c=base({club:'Vancouver Whitecaps',clubId:'mls-vancouver',nationality:'Canadá'})
 for(const action of ['pedir-emprestimo','forcar-emprestimo']){
  const next=open(c,action)
  const market=acknowledgeNews(next)
  assert.equal(market.club,c.club)
  assert.equal(market.fanAffinity,action==='pedir-emprestimo'?51:41)
  assert.ok(validCareer(JSON.parse(JSON.stringify(market))))
  const offers=market.pendingMarket.offers.filter(offer=>!offer.isStay)
  assert.ok(offers.length>=1)
  assert.ok(offers.every(offer=>offer.country==='Canadá'&&offer.kind==='loan'&&offer.seasons===1&&offer.fee===0))
  const signed=resolveMarket(market,offers[0].id)
  assert.equal(signed.loanParentClubId,c.clubId)
  assert.equal(signed.loanUntilSeason,c.year+1)
  assert.equal(signed.money,c.money)
  assert.equal(contractDilemma(signed),undefined)
 }
})

test('saída por atraso exige proposta assinada, sem taxa, deixa marcas na torcida e não some com o saldo',()=>{
 const before=base({wageArrears:{amount:15500,club:'Roma',readyAt:5,stance:'interno'}})
 const event=salaryFollowup(before)
 assert.ok(event.choices.some(c=>c.contractAction==='rescindir'&&c.wageSettlement===70))
 assert.ok(event.choices.some(c=>c.wageSettlement===100&&!c.contractAction))
 assert.ok(!salaryFollowup({...before,club:'Milan'}).choices.some(c=>c.contractAction==='rescindir'))
 // O motor assenta a parcela antes de montar o mercado; não cobrar/pagar novamente ao assinar.
 const settled={...before,wageArrears:undefined,money:before.money+Math.round(before.wageArrears.amount*.7)}
 const next=acknowledgeNews(open(settled,'rescindir',event))
 const offer=next.pendingMarket.offers.find(offer=>!offer.isStay)
 assert.equal(next.club,before.club)
 assert.equal(next.contractUntilSeason,before.contractUntilSeason)
 assert.equal(offer.fee,0)
 assert.equal(resolveMarket(next,'stay').money,settled.money)
 const signed=resolveMarket(next,offer.id)
 assert.equal(signed.club,offer.club)
 assert.ok(signed.fanAffinity<next.fanAffinity)
 assert.match(signed.pendingNews.summary,/carreira simulada/)
 assert.match(signed.pendingNews.summary,/sem taxa/)
 assert.equal(signed.money,settled.money+offer.bonus-Math.round(offer.bonus*.07))
})
