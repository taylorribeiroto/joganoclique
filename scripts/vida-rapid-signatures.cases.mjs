import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,activateCareerVariety,activateStoryPack,createCareer,earlyForeignOfferFor,resolveEarlyForeignOffer,
 resolveRoleDecision,resolveMarket,resolveRivalWindow,rivalWindowFor,rapidSeasonMatch,rapidSeasonOffice,resolveRapidSeasonMatch,
 resolveRapidSeasonOffice,resolveRapidSeasonPersonal,validCareer } from '../src/vida-de-craque/engine.ts'
import { queueOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'
import { RAPID_LUXURY,RAPID_VIP,dueRapidDistance,rapidLuxuryQuote,rapidSignaturePersonal } from '../src/vida-de-craque/rapid-signatures.ts'

const setup=(seed,mode='rapido')=>acknowledgeNews(resolveRoleDecision(activateCareerVariety(activateStoryPack(
 createCareer('Luca','Meia central',mode,seed,'','Direita',10,'mirassol','Brasil',seed%2===0?16:17))),'disputar'))
const clear=c=>{while(c.pendingNews||c.pendingMarket)c=c.pendingNews?acknowledgeNews(c):resolveMarket(c,'stay');return c}
test('marcos pessoais aparecem até a sétima temporada; o chute espera a primeira rodada elegível',()=>{
 const years={luxury:new Set(),vip:new Set(),distance:new Set()}
 for(let seed=0;seed<36;seed++){
  let c=setup(seed)
  for(let season=1;season<=7;season++){
   c=clear(c)
   if(earlyForeignOfferFor(c))c=clear(resolveEarlyForeignOffer(c,'decline'))
   if(rivalWindowFor(c))c=clear(resolveRivalWindow(c,'decline'))
   const personal=rapidSeasonPersonal(c);assert.ok(personal)
   let next=resolveRapidSeasonPersonal(c,0)
   if(personal.id===RAPID_LUXURY){
    years.luxury.add(season)
    const {price,entry,balance}=rapidLuxuryQuote(c)
    assert.equal(next.money,c.money-entry)
    assert.equal(entry+balance,price)
    assert.equal(next.rapidLuxuryDebt??0,balance)
    const no=resolveRapidSeasonPersonal(c,1)
    assert.equal(no.money,c.money)
    assert.equal(no.rapidLuxuryDebt,undefined)
    assert.doesNotMatch(no.pendingNews.summary,/ficou com.*a pagar/)
   }
   if(personal.id===RAPID_VIP){
    years.vip.add(season)
    const no=resolveRapidSeasonPersonal(c,2)
    assert.ok(next.nextMatchReadiness<no.nextMatchReadiness)
    assert.ok(next.fame>no.fame)
    const ready=(state)=>{
     const resolved=clear(state)
     const office=rapidSeasonOffice(resolved)
     return office?clear(resolveRapidSeasonOffice(resolved,office.choices.length-1)):resolved
    }
    assert.ok(rapidSeasonMatch(ready(next)).fixture.readiness<rapidSeasonMatch(ready(no)).fixture.readiness)
    assert.doesNotMatch(no.pendingNews.summary,/Você foi ao evento/)
   }
   next=clear(next)
   const office=rapidSeasonOffice(next)
   if(office)next=clear(resolveRapidSeasonOffice(next,office.choices.length-1))
   const match=rapidSeasonMatch(next);assert.ok(match)
   const action=match.kind==='play'?match.options[seed%match.options.length].id:'automatico'
   if(match.kind==='automatic')assert.equal(match.fixture.distanceScenario,undefined)
   if(match.kind==='play'&&dueRapidDistance(next))assert.equal(match.fixture.distanceScenario,true)
   const finished=resolveRapidSeasonMatch(next,action)
   if(next.rapidLuxuryDebt)assert.ok((finished.rapidLuxuryDebt??0)<=next.rapidLuxuryDebt)
   if(match.fixture.distanceScenario){
    years.distance.add(season)
    assert.ok(match.options.some(o=>o.id==='chutar-de-longe')&&match.options.some(o=>o.id==='tocar-na-infiltracao'))
    assert.equal(finished.matchHistory.at(-1).line.find(l=>l.distanceChance)?.distanceChance,action)
    assert.equal(finished.rapidSignatures.distance,true)
    const row=finished.matchHistory.at(-1)
    const line=row.line.find(l=>l.distanceChance)
    if(line.kind==='goal'&&line.scorer==='athlete')assert.equal(line.distanceChance,'chutar-de-longe')
    if(line.assisted){assert.equal(line.distanceChance,'tocar-na-infiltracao');assert.equal(line.scorer,'teammate')}
    if(!row.line.some(l=>l.scorer==='athlete'))assert.equal(queueOfflineGoalMoment(next,finished).pendingGoalMoment,undefined)
    assert.match(finished.pendingNews.summary,/81|chut|GOL|posse|passe|infiltra/i)
   }
   assert.ok(validCareer(JSON.parse(JSON.stringify(finished))))
   c=finished
  }
  assert.equal(c.rapidSignatures.luxury,true)
  assert.equal(c.rapidSignatures.vip,true)
 }
 for(const options of Object.values(years))assert.ok(options.size>=2)
 const medium={...setup(2,'carreira'),year:5,age:22}
 assert.equal(rapidSeasonPersonal(medium),undefined)
 assert.equal(rapidSeasonMatch(medium),undefined)
})

test('famosa local funciona em clube pequeno, e F1 pode sair apenas na elite',()=>{
 const found=new Set()
 for(let seed=0;seed<24;seed++){
  const c={...setup(seed),year:7,age:24}
  const big={...c,club:'Flamengo',clubId:'flamengo',fame:120,stats:{...c.stats,reputacao:65}}
  const local=rapidSignaturePersonal(c)
  assert.equal(local.id,RAPID_VIP)
  assert.match(local.title,/região/)
  found.add(rapidSignaturePersonal(big).title)
 }
 assert.ok([...found].some(s=>s.includes('Fórmula 1')))
 assert.ok([...found].some(s=>s.includes('atriz')))
})

test('sem reserva, dá para financiar ou recusar sem caixa negativo; escolha não repete após recarregar',()=>{
 const c={...setup(4),year:4,phase:4,age:21,money:0,monthlySalary:2600}
 const event=rapidSeasonPersonal(c)
 assert.equal(event.id,RAPID_LUXURY)
 const accepted=resolveRapidSeasonPersonal(c,0)
 assert.equal(accepted.money,0)
 assert.ok(accepted.rapidLuxuryDebt>0)
 const reopened=clear(JSON.parse(JSON.stringify(accepted)))
 assert.equal(rapidSeasonPersonal(reopened),undefined)
 assert.equal(resolveRapidSeasonPersonal(reopened,0),reopened)
 const refused=resolveRapidSeasonPersonal(c,1)
 assert.equal(refused.rapidLuxuryDebt,undefined)
 assert.equal(refused.money,0)
})
