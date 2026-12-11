import {test} from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews, createCareer, playerOverall, representativeCommission, resolveRoleDecision, validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife,lifeMatchModifiers,lifeTrainingQuote,recordLifeTransfer,takeLifeTraining} from '../src/vida-de-craque/life-career.ts'
import {renownedMarketPreference} from '../src/vida-de-craque/renowned-agents.ts'
import {financeNetWorth,settleSeasonFinances,validLifeFinance} from '../src/vida-de-craque/life-finance.ts'
import {personalTeamQuote,retirePersonalTeam,seasonRepresentativeCommission,settlePersonalTeam,takePersonalTeamAction,teamClosingCost,teamMonthlyCost,validPersonalTeam} from '../src/vida-de-craque/personal-team.ts'

const active=(mode='rapido')=>({...acknowledgeNews(resolveRoleDecision(activateCareerLife(createCareer('Alex','Centroavante',mode,27)), 'disputar')),money:75320,monthlySalary:13500})
const clone=c=>JSON.parse(JSON.stringify(c))
const agent=target=>({kind:'agent',target})
const staff=(kind,role='prep')=>({kind,role})
const firstRow=c=>({...c,...(()=>{const result=settleSeasonFinances(c.finance,{season:1,age:18,club:c.club,cash:c.money,grossSalary:120000,sponsors:0});return {money:result.cash,finance:result.finance,year:1}})()})

test('troca de empresário é perfilar, registra acerto e preserva contrato, sequência e atleta',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const c=active(mode)
  const q=personalTeamQuote(c,agent('helena-valverde'))
  const next=takePersonalTeamAction(c,agent('helena-valverde'))
  assert.equal(q.fee,6075)
  assert.equal(next.money,c.money-q.fee)
  assert.equal(next.agent,'renomado')
  assert.equal(next.renownedAgentId,'helena-valverde')
  assert.equal(next.life.people.agent.name,'Helena Valverde')
  assert.equal(representativeCommission(next.agent,next.renownedAgentId),.18)
  assert.equal(next.monthlySalary,c.monthlySalary)
  assert.equal(next.phase,c.phase)
  assert.equal(next.year,c.year)
  assert.equal(next.contractUntilSeason,c.contractUntilSeason)
  assert.equal(next.finance.movements.at(-1).amount,-q.fee)
  assert.equal(takePersonalTeamAction(next,agent('familia')),next)
  const nextYear=takePersonalTeamAction({...next,year:c.year+1},agent('familia'))
  assert.equal(nextYear.agent,'familia')
  assert.equal(nextYear.renownedAgentId,undefined)
  assert.equal(nextYear.agentTrust,75)
  assert.equal(nextYear.money,next.money-Math.round(c.monthlySalary*1.2))
  assert.ok(validCareer(clone(nextYear)))
  assert.ok(validPersonalTeam(clone(nextYear).personalTeam))
 }
})

test('recusa operações inacessíveis, malformadas ou duplicadas, sem criar custo ou vínculos',()=>{
 const c=active()
 const poor={...c,money:0}
 assert.equal(takePersonalTeamAction(poor,agent('mauro-serrano')),poor)
 assert.equal(takePersonalTeamAction(poor,staff('hire')),poor)
 assert.equal(takePersonalTeamAction(c,staff('hire','toString')),c)
 assert.equal(takePersonalTeamAction(c,agent('inexistente')),c)
 assert.equal(takePersonalTeamAction(c,staff('release')),c)
 const pending={...c,pendingMarket:{}}
 assert.equal(takePersonalTeamAction(pending,agent('mauro-serrano')),pending)
 const finished={...c,completed:true}
 assert.equal(takePersonalTeamAction(finished,staff('hire')),finished)
 assert.equal(validPersonalTeam({version:1,season:1,staff:{prep:{monthly:99999999,startMonth:0,prepaid:0}}}),false)
 assert.equal(validPersonalTeam({version:1,season:1,staff:{forged:{monthly:900,startMonth:0,prepaid:900}}}),false)
 assert.equal(validPersonalTeam({version:1,season:1,staff:[],lastAgentChange:2}),false)
})

test('equipe tem efeitos próprios no futebol, sem pontos de overall ou mutações do save',()=>{
 let c=active()
 const original=lifeMatchModifiers(c),overall=playerOverall(c),snapshot=JSON.stringify(c)
 let next=c
 for(const role of ['prep','mental','press'])next=takePersonalTeamAction(next,staff('hire',role),0)
 assert.equal(JSON.stringify(c),snapshot)
 assert.equal(next.year,c.year)
 assert.equal(next.phase,c.phase)
 assert.equal(playerOverall(next),overall)
 const effects=lifeMatchModifiers(next)
 assert.equal(effects.injury,original.injury*.90)
 assert.ok(effects.rating>original.rating)
 assert.ok(effects.offer>original.offer)
 assert.equal(takePersonalTeamAction(next,staff('hire','press')),next)
 assert.equal(teamMonthlyCost(next),2900)
 const released=takePersonalTeamAction(next,staff('release','prep'),2)
 assert.equal(released.money,next.money-1800)
 assert.equal(lifeMatchModifiers(released).injury,original.injury)
 assert.equal(released.finance.movements.at(-1).amount,-1800)
})

test('contratação no meio do ano tem folha proporcional, salva e não cobra em duplicidade',()=>{
 const c=active('lenda')
 const hired=takePersonalTeamAction(c,staff('hire'),6)
 assert.equal(hired.money,c.money-900)
 assert.equal(teamClosingCost(hired),4500)
 const provisional=firstRow(clone(hired))
 const next=settlePersonalTeam(provisional,1)
 assert.equal(next.money,provisional.money-4500)
 assert.equal(next.finance.history.at(-1).closingCash,next.money)
 assert.equal(next.finance.history.at(-1).netWorth,financeNetWorth(next.finance,next.money,next.rapidLuxuryDebt))
 assert.equal(next.finance.movements.at(-1).season,1)
 assert.equal(next.finance.movements.at(-1).atClosing,true)
 assert.equal(next.finance.movements.at(-1).amount,-4500)
 assert.equal(next.personalTeam.staff.prep.prepaid,0)
 assert.equal(teamClosingCost(next),10800)
 const loaded=clone(next)
 assert.equal(settlePersonalTeam(loaded,1),loaded)
 assert.ok(validPersonalTeam(loaded.personalTeam))
 assert.ok(validCareer(loaded))
 assert.ok(validLifeFinance(loaded.finance))
})

test('desligamento opcional preserva serviço até o fechamento; insolvência gera dívida e dispensa',()=>{
 const c=active('carreira')
 const hired=takePersonalTeamAction(c,staff('hire'))
 const noRenew=takePersonalTeamAction(hired,staff('renewal'))
 assert.equal(noRenew.money,hired.money)
 assert.ok(noRenew.personalTeam.staff.prep.noRenew)
 assert.equal(lifeMatchModifiers(noRenew).injury,lifeMatchModifiers(hired).injury)
 const paid=settlePersonalTeam(firstRow(noRenew),1)
 assert.equal(paid.personalTeam.staff.prep,undefined)
 assert.match(paid.history.at(-1).outcome,/sem renovação/)
 const insolvent={...firstRow(hired),money:129}
 const unpaid=settlePersonalTeam(insolvent,1)
 assert.equal(unpaid.money,0)
 assert.equal(unpaid.finance.personalDebt,9900-129)
 assert.equal(unpaid.personalTeam.staff.prep,undefined)
 assert.equal(unpaid.finance.history.at(-1).netWorth,financeNetWorth(unpaid.finance,0,0))
 assert.match(unpaid.history.at(-1).outcome,/a pagar/)
 assert.ok(validCareer(clone(unpaid)))
})

test('aposentar no meio do ano encerra a equipe com acerto proporcional e não reprocessa o saldo',()=>{
 const c=active('lenda')
 const hired=takePersonalTeamAction(c,staff('hire'),2)
 assert.equal(teamClosingCost(hired),8100)
 assert.equal(retirePersonalTeam(hired,8),hired)
 const retired={...hired,completed:true,money:2000}
 const next=retirePersonalTeam(retired,8)
 assert.equal(next.money,0)
 assert.equal(next.finance.personalDebt,3400)
 assert.equal(next.finance.movements.at(-1).amount,-2000)
 assert.equal(teamClosingCost(next),0)
 assert.equal(teamMonthlyCost(next),0)
 assert.equal(retirePersonalTeam(clone(next),8).finance.personalDebt,3400)
 assert.equal(lifeMatchModifiers(next).injury,lifeMatchModifiers(c).injury)
 assert.ok(validLifeFinance(next.finance))
})

test('troca disparada pelo roteiro não deixa no perfil o nome do antigo representante',()=>{
 const c=takePersonalTeamAction(active(),agent('livia-saldanha'))
 assert.equal(c.life.people.agent.name,'Lívia Saldanha')
 const next=recordLifeTransfer(c,{...c,agent:'independente',renownedAgentId:undefined,agentTrust:54})
 assert.notEqual(next.life.people.agent.name,'Lívia Saldanha')
 assert.equal(next.life.people.agent.level,54)
 assert.ok(validCareer(clone(next)))
})

test('troca no meio da temporada preserva a comissão salarial dos meses anteriores',()=>{
 const c=active('lenda')
 const prior=seasonRepresentativeCommission(c)
 const changed=takePersonalTeamAction(c,agent('mauro-serrano'),6)
 assert.equal(prior,.07*.44)
 assert.equal(seasonRepresentativeCommission(changed),(.07*.44+.045)/2)
 assert.equal(seasonRepresentativeCommission({...changed,year:c.year+1}),.045)
 assert.ok(validPersonalTeam(clone(changed).personalTeam))
 assert.equal(validPersonalTeam({...changed.personalTeam,wageTransition:{rate:.22,elapsed:6}}),false)
})

test('preparador dosando carga e psicólogo treinando foco não tornam toda sessão melhor',()=>{
 const initial=active('lenda')
 const prep=takePersonalTeamAction(initial,staff('hire','prep'))
 const mental=takePersonalTeamAction(initial,staff('hire','mental'))
 const press=takePersonalTeamAction(initial,staff('hire','press'))
 assert.equal(lifeTrainingQuote(prep,'fisico').effects.condition,lifeTrainingQuote(initial,'fisico').effects.condition+2)
 assert.equal(lifeTrainingQuote(mental,'mental').effects.mental,lifeTrainingQuote(initial,'mental').effects.mental+2)
 assert.deepEqual(lifeTrainingQuote(prep,'mental').effects,lifeTrainingQuote(initial,'mental').effects)
 assert.deepEqual(lifeTrainingQuote(press,'fisico').effects,lifeTrainingQuote(initial,'fisico').effects)
 assert.equal(lifeTrainingQuote(prep,'fisico').cost,lifeTrainingQuote(initial,'fisico').cost)
 assert.ok(teamClosingCost(prep)>0)
 const control=takeLifeTraining(initial,'fisico'), tuned=takeLifeTraining(prep,'fisico')
 assert.equal(tuned.life.metrics.condition,control.life.metrics.condition+2)
 assert.equal(tuned.year,initial.year)
 assert.ok(validCareer(clone(tuned)))
 const event={...prep,pendingFixture:{}}
 assert.equal(takeLifeTraining(event,'fisico'),event)
 const brazil={country:'Brasil',tier:2}, abroad={country:'Portugal',tier:2}
 assert.ok(renownedMarketPreference('helena-valverde',abroad,'Brasil',2)>renownedMarketPreference('helena-valverde',brazil,'Brasil',2))
 assert.ok(renownedMarketPreference('livia-saldanha',brazil,'Brasil',2)>renownedMarketPreference('livia-saldanha',abroad,'Brasil',2))
})
