import {rapidSeasonMatch,resolveRapidSeasonMatch,rapidSeasonOffice,resolveRapidSeasonOffice} from '../src/vida-de-craque/engine.ts'
import {takePersonalTeamAction} from '../src/vida-de-craque/personal-team.ts'
import {takeWealthOrder} from '../src/vida-de-craque/life-wealth.ts'
import {WEALTH_BUYS} from '../src/vida-de-craque/wealth-life-model.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {acknowledgeNews,createCareer,currentEvent,resolveRoleDecision,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {financeNetWorth} from '../src/vida-de-craque/life-finance.ts'
import {collectPressFacts} from '../src/vida-de-craque/press-facts.ts'
import {applyProfessionalChoice,createProfessionalCareer,professionalDecision,validProfessionalSave,PROFESSIONAL_SEASON_TARGET} from '../src/vida-de-craque/professional-career.ts'
import {activateSeasonFinance,resolveSeasonFinanceReview,seasonFinanceReview,SEASON_FINANCE_REVIEW} from '../src/vida-de-craque/season-finance-review.ts'

const base=()=>createCareer('Caio','Meia Central','carreira',35,'CAIO','Direita',19,'avai','Brasil',17)
const loaded=x=>JSON.parse(JSON.stringify(x))
const wealthy=()=>({...activateSeasonFinance(activateCareerLife(acknowledgeNews(resolveRoleDecision(base(),'disputar')))),money:90_000,monthlySalary:8_000})
const worth=c=>financeNetWorth(c.finance,c.money,c.rapidLuxuryDebt)

test('Plano opcional no motor legado, anual no modo novo, salva, não avança futebol nem vai para jornal',()=>{
 const c=wealthy()
 assert.ok(currentEvent(c))
 assert.equal(seasonFinanceReview(base()),undefined)
 const scene=seasonFinanceReview(c)
 assert.equal(scene.id,SEASON_FINANCE_REVIEW)
 const idx=scene.choices.findIndex(x=>x.plan==='guardar')
 assert.ok(idx>=0)
 const changed=resolveSeasonFinanceReview(c,idx)
 assert.ok(changed.money<c.money)
 assert.equal(worth(changed),worth(c))
 assert.equal(changed.year,c.year);assert.equal(changed.phase,c.phase)
 assert.equal(changed.finance.movements.at(-1).amount,changed.money-c.money)
 assert.equal(collectPressFacts(changed).some(x=>x.source===SEASON_FINANCE_REVIEW||x.headline==='Plano financeiro registrado'),false)
 assert.ok(validCareer(loaded(changed)))
 const resume=acknowledgeNews(loaded(changed))
 assert.equal(seasonFinanceReview(resume),undefined)
 assert.equal(resolveSeasonFinanceReview(resume,idx),resume)
 assert.ok(seasonFinanceReview({...resume,year:1,age:18}))
})
test('Amortização preserva patrimônio, separa principal e registra uma única saída',()=>{
 const init=wealthy()
 const c={...init,mode:'rapido',rapidLuxuryDebt:35_000,finance:{version:1,assets:42_000,personalDebt:2000,
   portfolio:0,familySupport:0,lastDecisionSeason:-1,history:[]}}
 const i=seasonFinanceReview(c).choices.findIndex(x=>x.plan==='amortizar')
 const after=resolveSeasonFinanceReview(c,i)
 assert.equal(after.finance.personalDebt,undefined)
 assert.ok(after.rapidLuxuryDebt<c.rapidLuxuryDebt)
 assert.equal(worth(after),worth(c))
 assert.ok(validCareer(loaded(after)))
})
test('Sem renda não promete investimento ou limite inexistente',()=>{
 const c={...wealthy(),money:0,monthlySalary:0}
 assert.deepEqual(seasonFinanceReview(c).choices.map(x=>x.plan),['manter'])
 assert.equal(resolveSeasonFinanceReview(c,0).money,0)
})
test('Profissional: uma rotina monetária no calendário, sem adiantar a temporada nem reabrir após salvar',()=>{
 let s=createProfessionalCareer(base(),true,true)
 let decision
 for(let i=0;i<19;i++){
  decision=professionalDecision(s)
  if(decision?.id.includes(SEASON_FINANCE_REVIEW))break
  assert.ok(decision?.choices[0])
  s=applyProfessionalChoice(s,decision.choices[0].id,true)
 }
 assert.ok(decision?.id.includes(SEASON_FINANCE_REVIEW))
 const after=applyProfessionalChoice(s,decision.choices[0].id,true)
 assert.equal(after.career.year,s.career.year)
 assert.equal(after.career.phase,s.career.phase)
 assert.equal(after.career.financeReviewSeason,s.career.year+1)
 assert.equal(after.decisionCount,s.decisionCount+1)
 assert.ok(after.seasonProgress>=s.seasonProgress+1&&after.seasonProgress<=PROFESSIONAL_SEASON_TARGET)
 const planMovements=c=>(c.finance?.movements??[]).filter(m=>m.label.startsWith('Plano da temporada · '))
 assert.deepEqual(planMovements(after.career),planMovements(resolveSeasonFinanceReview(s.career,0)))
 assert.ok(validProfessionalSave(loaded(after)))
 assert.ok(!professionalDecision(loaded(after)).id.includes(SEASON_FINANCE_REVIEW))
})

test('a folha da equipe e os custos dos bens passam pelo fechamento real, não pela prévia do lance',()=>{
 const seed=createCareer('Caio','Centroavante','rapido',88,'','Direita',19,'avai','Brasil',17)
 let c={...activateCareerLife(seed),age:21,year:4,phase:4,money:230_000,monthlySalary:8400,
  rapidPersonalSeason:5,pendingRoleDecision:false,professionalContractSeason:undefined}
 c=takeWealthOrder(c,{action:'comprar',id:'carro-usado'})
 // The selected catalogue entry may cost more than this test athlete chooses to spend.
 if(!c.finance?.wealth?.car){
  const alternative=Object.keys(WEALTH_BUYS).find(id=>WEALTH_BUYS[id].slot==='car')
  c=takeWealthOrder(c,{action:'comprar',id:alternative})
 }
 c=takePersonalTeamAction(c,{kind:'hire',role:'prep'})
 assert.ok(c.personalTeam?.staff.prep)
 assert.ok(c.finance?.wealth?.car)
 while(rapidSeasonOffice(c))c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
 const m=rapidSeasonMatch(c)
 assert.ok(m)
 assert.equal(c.finance.movements.filter(x=>x.label.startsWith('Folha da equipe')).length,0)
 const next=resolveRapidSeasonMatch(c,m.kind==='automatic'?'automatico':m.options[0].id)
 assert.equal(next.year,5)
 const ledger=next.finance.movements.filter(x=>x.label.startsWith('Folha da equipe'))
 assert.equal(ledger.length,1)
 assert.equal(ledger[0].amount,-11*c.personalTeam.staff.prep.monthly)
 const annual=next.finance.history.at(-1)
 assert.ok(annual.wealthReceipt.car>0)
 assert.equal(annual.closingCash,next.money)
 assert.equal(next.personalTeam.season,6)
 assert.ok(validCareer(loaded(next)))
})

test('Profissional intercala as escolhas reais de orçamento e as pautas públicas no mesmo ano',()=>{
 const start=createProfessionalCareer(base(),true,true)
 let s=start,review=0,extras=0
 for(let step=0;step<43;step++){
  const choice=professionalDecision(s)
  if(!choice||s.career.year!==0)break
  if(choice.id.includes(SEASON_FINANCE_REVIEW))review++
  if(choice.id.includes('vida-extracampo-'))extras++
  if(!choice.choices.length)break
  s=applyProfessionalChoice(s,choice.choices.at(-1).id,true)
 }
 assert.equal(review,1)
 assert.ok(extras>=1&&extras<=2)
 assert.equal(s.career.publicLife?.offPitchSeen?.length,extras)
 assert.ok(validProfessionalSave(loaded(s)))
})
