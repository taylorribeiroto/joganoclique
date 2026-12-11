import test from 'node:test'
import assert from 'node:assert/strict'
import {
 acknowledgeNews,createCareer,decide,earlyForeignOfferFor,resolveEarlyForeignOffer,
 resolveRoleDecision,ROLE_CHOICES,playerOverall,validCareer,
} from '../src/vida-de-craque/engine.ts'
import { clubById } from '../src/vida-de-craque/clubs.ts'

const setup=(age=16,mode='rapido',agent='pai',club='criciuma',seed=13)=>
 createCareer('Atleta','Meia central',mode,seed,'ATLETA','Direita',8,club,'Brasil',age,agent)

test('seis caminhos iniciais têm resultados distintos, mantendo os três originais',()=>{
 const c=setup()
 assert.deepEqual(ROLE_CHOICES.slice(0,3).map(choice=>choice.id),['reserva','disputar','titular'])
 assert.equal(ROLE_CHOICES.length,6)
 assert.equal(new Set(ROLE_CHOICES.map(choice=>choice.id)).size,6)
 const all=new Map(ROLE_CHOICES.map(({id})=>[id,resolveRoleDecision(c,id)]))
 assert.equal(all.get('reserva').coachTrust,c.coachTrust+7)
 assert.equal(all.get('disputar').coachTrust,c.coachTrust+15)
 assert.equal(all.get('titular').coachTrust,c.coachTrust-11)
 assert.equal(all.get('versatil').footballPlan,'polivalencia')
 assert.ok(all.get('mentoria').stats.disciplina>all.get('reserva').stats.disciplina)
 assert.ok(all.get('mentoria').nextMatchReadiness>0)
 assert.ok(all.get('individual').stats.talento>all.get('disputar').stats.talento)
 assert.ok(all.get('individual').stats.fisico<all.get('disputar').stats.fisico)
 assert.equal(new Set([...all.values()].map(next=>JSON.stringify(next.stats))).size,6)
 for(const [id,next] of all){
  assert.equal(next.phase,0)
  assert.equal(next.previousOverall,playerOverall(c))
  assert.equal(next.pendingRoleDecision,false)
  assert.equal(next.pendingNews.choice,ROLE_CHOICES.find(choice=>choice.id===id).label)
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  assert.throws(()=>resolveRoleDecision(next,id),/Nenhuma decisão/)
 }
})

function grown(startAge,mode,agent='pai',club='criciuma',seed=13){
 let c=acknowledgeNews(resolveRoleDecision(setup(startAge,mode,agent,club,seed),'mentoria'))
 while(c.age<18){
  assert.equal(earlyForeignOfferFor(c),undefined)
  assert.throws(()=>resolveEarlyForeignOffer(c,'accept'),/Nenhuma proposta/)
  c=acknowledgeNews(decide(c,0))
 }
 const reserve={...c,seasonHistory:[],nationalCaps:0}
 assert.equal(earlyForeignOfferFor(reserve),undefined,'Chegar aos 18, sozinho, não abre o mercado internacional')
 return {...c,squadRole:'disputa',coachTrust:65,stats:{...c.stats,talento:65,mental:65,fisico:65,disciplina:65},
  seasonHistory:[{season:Math.max(1,c.year),club:c.club,age:c.age-1,matches:17,minutes:920,goals:5,assists:3,champion:false,salary:50_000}]}
}
test('proposta internacional disponível a jovens adultos com nível e minutos adequados',()=>{
 const destinations=new Set()
 for(const mode of ['rapido','carreira','lenda']){
  for(const age of [16,17]){
   for(let seed=1;seed<=7;seed++){
    const c=grown(age,mode,undefined,'criciuma',seed)
    assert.equal(c.age,18)
    const deal=earlyForeignOfferFor(c)
    assert.ok(deal)
    assert.deepEqual(earlyForeignOfferFor(JSON.parse(JSON.stringify(c))),deal)
    assert.notEqual(deal.agent,c.agent)
    assert.notEqual(deal.offer.country,clubById(c.clubId).country)
    assert.equal(clubById(deal.offer.id).name,deal.offer.club)
    assert.ok(deal.offer.level<=3)
    assert.ok(deal.offer.bonus<=deal.offer.salary*1.65)
    assert.ok(deal.offer.salary>0&&deal.offer.salary<120_001)
    destinations.add(deal.offer.id)
   }
  }
 }
 assert.ok(destinations.size>=5)
})

test('aceitar muda clube, empresário, duração do contrato e caixa sem apagar a carreira',()=>{
 const c=grown(17,'carreira','renomado','por-braga',25)
 const deal=earlyForeignOfferFor(c)
 assert.equal(deal.agent,'independente')
 const signed=resolveEarlyForeignOffer(c,'accept')
 assert.equal(signed.clubId,deal.offer.id)
 assert.equal(signed.agent,deal.agent)
 assert.equal(signed.contractUntilSeason,c.year+2)
 assert.equal(signed.monthlySalary,deal.offer.salary)
 assert.equal(signed.money,c.money+deal.offer.bonus-deal.commission)
 assert.deepEqual(signed.history.slice(0,-1),c.history)
 assert.deepEqual(signed.seasonHistory,c.seasonHistory)
 assert.deepEqual(signed.clubPath,[...c.clubPath,deal.offer.club])
 assert.equal(signed.phase,c.phase)
 assert.equal(signed.age,c.age)
 assert.equal(signed.pendingNews.edition,'mercado')
 assert.equal(signed.pendingNews.eventId,'transferencia-primeiro-exterior')
 assert.ok(signed.pendingNews.headline.startsWith(deal.offer.club))
 assert.equal(signed.newsArchive.length,c.newsArchive.length+1)
 const save=JSON.parse(JSON.stringify(signed))
 assert.ok(validCareer(save))
 assert.equal(earlyForeignOfferFor(acknowledgeNews(save)),undefined)
})

test('recusar mantém os termos atuais e não repete a oferta, inclusive após recarregar',()=>{
 const c=grown(16,'lenda')
 const offer=earlyForeignOfferFor(c)
 assert.ok(offer)
 const decline=resolveEarlyForeignOffer(c,'decline')
 assert.equal(decline.earlyForeignDecision,'declined')
 assert.equal(decline.coachTrust,Math.min(100,c.coachTrust+4))
 assert.match(decline.pendingNews.headline,/recusa proposta/)
 assert.equal(decline.pendingNews.club,c.club)
 for(const key of ['squadRole','agent','agentTrust','monthlySalary','club','clubId','money','contractUntilSeason','phase','year','age'])assert.equal(decline[key],c[key],key)
 assert.deepEqual(decline.clubPath,c.clubPath)
 assert.ok(validCareer(JSON.parse(JSON.stringify(decline))))
 assert.ok(validCareer(c),'saves antigos não precisam do novo campo')
 assert.ok(!validCareer({...c,earlyForeignDecision:'aceitou'}))
 for(const sample of [decline,{...c,age:21},{...c,pendingRoleDecision:true},{...c,pendingNews:{}},{...c,loanParentClub:'X'}]){
  assert.equal(earlyForeignOfferFor(sample),undefined)
 }
 assert.throws(()=>resolveEarlyForeignOffer(acknowledgeNews(decline),'accept'),/Nenhuma proposta/)
})

test('o primeiro contrato aparece na fase inicial, uma vez, sem inventar chance nem aumentar o número de fases',async()=>{
 const { currentEvent,totalSteps,activateCareerVariety }=await import('../src/vida-de-craque/engine.ts')
 for(const mode of ['rapido','carreira','lenda']){
  const initial=activateCareerVariety(acknowledgeNews(resolveRoleDecision(setup(17,mode),'reserva')))
  assert.notEqual(currentEvent(initial).id,'primeiro-contrato')
  let c=initial,seen=0
  for(let i=0;i<8;i++){
   const e=currentEvent(c)
   if(e.id==='primeiro-contrato'){
    seen++
    assert.ok(c.age>=17&&c.age<=21)
    assert.match(e.story,/família/)
    assert.equal(e.choices.length,3)
   }
   c=acknowledgeNews(decide(c,0))
   if(c.pendingMarket)break
  }
  assert.equal(seen,1,mode)
  assert.equal(totalSteps(c),totalSteps(initial))
  const veteran={...c,year:10,age:27,phase:11,pendingMarket:undefined}
  assert.notEqual(currentEvent(veteran).id,'primeiro-contrato')
 }
})
