import test from 'node:test'
import assert from 'node:assert/strict'
import { agentEvent, createCareer, currentEvent, decide, earlyForeignOfferFor, generateMarket, representativeCommission,
 representativeLabel, resolveEarlyForeignOffer, resolveMarket, totalSteps, validCareer } from '../src/vida-de-craque/engine.ts'
import { RENOWNED_AGENTS, renownedMarketPreference } from '../src/vida-de-craque/renowned-agents.ts'
import { createProfessionalCareer, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const create=(id,agent='renomado')=>createCareer('Taylor','Centroavante','carreira',317,'TAYLOR','Direita',9,'santos','Brasil',17,agent,undefined,id)
const preview=c=>({season:4,age:20,club:c.club,matches:29,goals:12,assists:6,champion:false,salary:42_000})
const advanced=id=>{
 const c=create(id)
 return {...c,age:21,year:4,phase:5,pendingRoleDecision:false,squadRole:'titular',stats:{...c.stats,talento:83,mental:76,fisico:76,reputacao:75}}
}
test('três perfis nomeados persistem no modo local e no Profissional, sem forçar migração de saves',()=>{
 assert.equal(RENOWNED_AGENTS.length,3)
 assert.equal(new Set(RENOWNED_AGENTS.map(x=>x.name)).size,3)
 for(const profile of RENOWNED_AGENTS){
  const c=create(profile.id)
  const restored=JSON.parse(JSON.stringify(c))
  const pro=JSON.parse(JSON.stringify(createProfessionalCareer(c,true)))
  assert.ok(validCareer(restored)&&validProfessionalSave(pro))
  assert.equal(pro.career.renownedAgentId,profile.id)
  assert.equal(representativeLabel(c.agent,c.renownedAgentId),profile.name)
  assert.equal(representativeCommission(c.agent,c.renownedAgentId),profile.commission/100)
  assert.match(agentEvent({...restored,dilemmaVersion:undefined,phase:Math.floor(totalSteps(c)*.4)}).story,new RegExp(profile.name))
 }
 const old=create()
 assert.ok(validCareer(old))
 assert.equal(representativeCommission(old.agent,old.renownedAgentId),.15)
 assert.equal(representativeLabel(old.agent,old.renownedAgentId),'Empresário renomado')
 assert.equal(create(RENOWNED_AGENTS[0].id,'familia').renownedAgentId,undefined)
 assert.equal(validCareer({...old,renownedAgentId:'agente-inexistente'}),false)
 assert.equal(validCareer({...old,agent:'independente',renownedAgentId:RENOWNED_AGENTS[0].id}),false)
})
test('perfis afetam a ordem, termos e comissão calculada sobre as luvas',()=>{
 const [helena,mauro,livia]=RENOWNED_AGENTS
 assert.ok(renownedMarketPreference(helena.id,{country:'Portugal',tier:3},'Brasil',4)>0)
 assert.ok(renownedMarketPreference(livia.id,{country:'Brasil',tier:3},'Brasil',4)>0)
 assert.equal(renownedMarketPreference(livia.id,{country:'Brasil',tier:5},'Brasil',4),0)
 const intl=advanced(helena.id)
 const internationalMarket=generateMarket(intl,preview(intl))
 assert.ok(internationalMarket.offers.find(x=>!x.isStay).country!=='Brasil')
 assert.ok(generateMarket(intl,preview(intl),{domesticOnly:true}).offers.every(x=>x.country==='Brasil'))
 const plain=advanced(undefined)
 const negotiator=advanced(mauro.id)
 const legacy=generateMarket(plain,preview(plain))
 const market=generateMarket(negotiator,preview(negotiator))
 const oldOffer=legacy.offers.find(x=>!x.isStay&&x.kind==='transfer')
 const offered=market.offers.find(x=>x.id===oldOffer.id)
 assert.ok(offered.salary>=oldOffer.salary&&offered.bonus>=oldOffer.bonus)
 assert.ok(offered.salary>oldOffer.salary||offered.bonus>oldOffer.bonus)
 for(const p of RENOWNED_AGENTS){
  const c=advanced(p.id)
  const signed=resolveMarket({...c,pendingMarket:legacy},oldOffer.id)
  assert.equal(signed.money,c.money+oldOffer.bonus-Math.round(oldOffer.bonus*p.commission/100))
  assert.match(signed.pendingNews.summary,new RegExp(p.name))
  assert.equal(signed.renownedAgentId,p.id)
 }
})
test('trocar de empresário remove o perfil anterior; recusar e permanecer preserva',()=>{
 const raw={...advanced(RENOWNED_AGENTS[0].id),year:3,age:20}
 const c={...raw,seasonHistory:[{...preview(raw),season:3,age:19,minutes:2_100}]}
 assert.ok(earlyForeignOfferFor(c))
 assert.equal(resolveEarlyForeignOffer(c,'decline').renownedAgentId,c.renownedAgentId)
 const accepted=resolveEarlyForeignOffer(c,'accept')
 assert.equal(accepted.agent,'independente')
 assert.equal(accepted.renownedAgentId,undefined)
 assert.ok(validCareer(JSON.parse(JSON.stringify(accepted))))
 const base=createCareer('Teste','Volante','rapido',311,'TEST','Direita',6,'santos','Brasil',16,'renomado',undefined,RENOWNED_AGENTS[0].id)
 const atConflict={...base,dilemmaVersion:undefined,phase:Math.floor(totalSteps(base)*.72),age:27,pendingRoleDecision:false,
  history:[{age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'}]}
 assert.equal(currentEvent(atConflict).id,'agente-conflito')
 assert.equal(decide(atConflict,0).renownedAgentId,base.renownedAgentId)
 const next=decide(atConflict,2)
 assert.equal(next.agent,'independente')
 assert.equal(next.renownedAgentId,undefined)
})
