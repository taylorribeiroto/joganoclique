import test from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews,activateCareerVariety,activateStoryPack,createCareer,rapidSeasonOffice,resolveRapidSeasonOffice,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerChronology} from '../src/vida-de-craque/career-chronology.ts'
import {careerFinanceLabel,enableRapidFinance,rapidFinanceEvent} from '../src/vida-de-craque/rapid-finance-flow.ts'
import {financeInvestments} from '../src/vida-de-craque/life-finance.ts'
const load=(v)=>JSON.parse(JSON.stringify(v))
const ready=(year=1)=>enableRapidFinance({...activateCareerLife(activateCareerChronology(activateCareerVariety(activateStoryPack(
 createCareer('Luca','Meia central','rapido',88,'','Direita',19,'avai','Brasil',17))))),
 year,phase:year,age:17+year,money:58_000,pendingRoleDecision:false,rapidPersonalSeason:year+1,
 monthlySalary:8_200,professionalContractSeason:1})
test('no Rápido a primeira reserva pode ser feita na segunda temporada e aparece no extrato',()=>{
 const c=ready()
 const e=rapidFinanceEvent(c);assert.ok(e)
 assert.equal(rapidSeasonOffice(c)?.id,e.id)
 assert.ok(e.choices.length>=2)
 const i=e.choices.findIndex(a=>a.label.startsWith('Investir'))
 assert.notEqual(i,-1)
 const after=resolveRapidSeasonOffice(c,i)
 assert.equal(after.year,c.year)
 assert.equal(after.phase,c.phase)
 assert.equal(after.rapidFinanceSeason,2)
 assert.equal(after.money,c.money+e.choices[i].money)
 assert.equal(financeInvestments(after.finance),-e.choices[i].money)
 assert.equal(after.finance.movements.at(-1).amount,e.choices[i].money)
 assert.ok(validCareer(load(after)))
 assert.equal(rapidFinanceEvent(acknowledgeNews(load(after))),undefined)
})
test('as escolhas financeiras aparecem em intervalos, não substituem o lance, e mostram dilemas distintos',()=>{
 const current=ready(5)
 const old={...current,rapidFinanceSeason:2}
 assert.equal(rapidFinanceEvent({...old,year:3,age:20}),undefined)
 const target=rapidFinanceEvent(old)
 assert.ok(target)
 assert.notEqual(target.id,rapidFinanceEvent(ready()).id)
 assert.ok(target.choices.some(x=>x.money<0)&&target.choices.some(x=>!x.money))
 assert.equal(rapidFinanceEvent({...old,mode:'lenda'}),undefined)
})
test('resumo financeiro leva saldo, salário e dívida reais; passe milionário não muda patrimônio',()=>{
 const c=ready()
 const found=careerFinanceLabel({...c,money:0,marketValue:200_000_000,monthlySalary:0})
 assert.equal(found.label,'Sem saldo disponível')
 assert.equal(found.wage,0)
 assert.equal(found.worth,0)
 assert.equal(careerFinanceLabel({...c,money:800,rapidLuxuryDebt:120_000}).label,'Patrimônio negativo')
})
