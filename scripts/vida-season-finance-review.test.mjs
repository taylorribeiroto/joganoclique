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
import {activateSeasonFinance,seasonFinanceOutlook,resolveSeasonFinanceReview,seasonFinanceReview,SEASON_FINANCE_REVIEW} from '../src/vida-de-craque/season-finance-review.ts'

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
 const unchanged=resolveSeasonFinanceReview(c,0)
 assert.equal(unchanged.money,0)
 assert.equal(unchanged.pendingNews,undefined)
 assert.equal(unchanged.finance,c.finance)
 assert.equal(seasonFinanceReview(unchanged),undefined)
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

const findReview=(c,condition)=>{
 for(let seed=0;seed<48;seed++){
  const career={...c,seed}
  const event=seasonFinanceReview(career)
  if(event&&condition(event))return [career,event]
 }
 assert.fail('Não encontrou a pauta para o cenário.')
}
const emptyFinance=()=>({version:1,assets:0,portfolio:0,familySupport:0,lastDecisionSeason:-1,history:[]})
const later=(overrides={})=>({...wealthy(),year:7,age:24,phase:10,money:380_000,contractUntilSeason:14,finance:emptyFinance(),...overrides})

test('fim do contrato, bens e queda salarial geram pautas específicas sem inventar cobrança',()=>{
 const c=later({contractUntilSeason:8})
 const due=seasonFinanceReview(c)
 assert.equal(due.title,'Reserva antes do fim do contrato')
 assert.match(due.story,/não pressupõe que haverá renovação/)
 const buyer=takeWealthOrder(c,{action:'comprar',id:'carro-sedan'})
 assert.notEqual(buyer,c)
 const fixed=seasonFinanceReview({...buyer,monthlySalary:7_000,contractUntilSeason:14})
 assert.equal(fixed.title,'Temporada com compromissos fixos')
 assert.match(fixed.story,/manutenção de bens.+no fechamento/)
 assert.ok(!fixed.choices.some(x=>x.plan==='diversificar'))
 const old=buyer.finance
 const less={...c,contractUntilSeason:14,finance:{...old,history:[{season:7,club:c.club,grossSalary:240_000}]}}
 assert.equal(seasonFinanceReview(less).title,'Adaptar o caixa ao salário menor')
})

test('risco é voluntário, cabe na margem e pode voltar para a parte conservadora sem crédito no caixa',()=>{
 const plain=later()
 const [c,e]=findReview(plain,x=>x.title==='Diversificar só a sobra do orçamento')
 const at=e.choices.findIndex(x=>x.plan==='diversificar')
 assert.ok(at>=0)
 const a=resolveSeasonFinanceReview(c,at)
 const paid=c.money-a.money
 assert.ok(paid>0&&paid<=c.monthlySalary*.35)
 assert.equal(a.finance.riskPortfolio,paid)
 assert.equal(a.finance.portfolio,paid)
 assert.equal(worth(c),worth(a))
 assert.ok(validCareer(loaded(a)))
 assert.ok(!seasonFinanceReview(loaded(a))) // consequence pending
 assert.equal(resolveSeasonFinanceReview(acknowledgeNews(loaded(a)),at).money,a.money)
 assert.ok(!seasonFinanceReview({...c,age:20}).choices.some(x=>x.plan==='diversificar'))
 const following={...acknowledgeNews(a),year:c.year+1,age:c.age+1}
 const [next,q]=findReview(following,x=>x.title==='Rever a parcela mais volátil')
 const protect=q.choices.findIndex(x=>x.plan==='proteger')
 const result=resolveSeasonFinanceReview(next,protect)
 assert.equal(result.money,next.money)
 assert.equal(result.finance.portfolio,next.finance.portfolio)
 assert.ok((result.finance.riskPortfolio??0)<next.finance.riskPortfolio)
 assert.equal(result.finance.movements.length,next.finance.movements.length)
 assert.ok(validCareer(loaded(result)))
})

test('só resgata a reserva conservadora e não libera aportes arriscados com pouco caixa',()=>{
 const f={...emptyFinance(),portfolio:14_000,riskPortfolio:13_500,personalDebt:10_000}
 const c=later({money:400,finance:f})
 const q=seasonFinanceReview(c)
 assert.ok(q.choices.some(x=>x.plan==='retirar')&&q.choices.some(x=>x.plan==='amortizar'))
 assert.ok(!q.choices.some(x=>['guardar','diversificar','familia'].includes(x.plan)))
 const after=resolveSeasonFinanceReview(c,q.choices.findIndex(x=>x.plan==='retirar'))
 assert.equal(after.money,900)
 assert.equal(after.finance.portfolio,13_500)
 assert.equal(after.finance.riskPortfolio,13_500)
 assert.equal(worth(c),worth(after))
})

test('as janelas elegíveis alternam sem repetição consecutiva e sem estado novo no save',()=>{
 let c=later({year:4,age:21})
 const subjects=[],bundles=new Set()
 for(let i=0;i<18;i++){
  const event=seasonFinanceReview(c)
  assert.deepEqual(event,seasonFinanceReview(loaded(c)))
  subjects.push(event.title)
  bundles.add(event.choices.map(x=>x.plan).sort().join(','))
  const after=acknowledgeNews(resolveSeasonFinanceReview(c,i%3===1?0:event.choices.length-1))
  assert.ok(validCareer(loaded(after)))
  assert.equal(after.year,c.year)
  c={...after,year:c.year+1,age:c.age+1}
 }
 assert.ok(new Set(subjects).size>=7)
 assert.ok(bundles.size>=4)
 assert.ok(subjects.every((s,i)=>!i||s!==subjects[i-1]))
})

test('revisão estável continua sem mudar caixa, carteira, futebol ou próxima janela',()=>{
 const c=later()
 assert.equal(seasonFinanceOutlook(c).brief,true)
 const event=seasonFinanceReview(c)
 assert.equal(event.choices.at(-1).label,'Manter e continuar')
 const after=resolveSeasonFinanceReview(c,event.choices.length-1)
 assert.equal(after.finance,c.finance);assert.equal(after.money,c.money);assert.equal(after.phase,c.phase)
 assert.equal(after.pendingNews,undefined);assert.equal(seasonFinanceReview(loaded(after)),undefined)
 assert.equal(seasonFinanceOutlook({...c,age:39,year:23}).season,24)
})
test('custo alto oferece venda real, sem crédito duplicado ou renovação prevista',()=>{
 const c=takeWealthOrder(later({money:4_500_000,monthlySalary:12_000,contractUntilSeason:8}),{action:'comprar',id:'supercarro'})
 assert.ok(c.finance.wealth.car)
 const next={...c,year:8,age:25,contractUntilSeason:9}
 const o=seasonFinanceOutlook(next)
 assert.equal(o.brief,false);assert.equal(o.season,10);assert.equal(o.salaryKnown,false)
 assert.equal(o.assetUpkeep,432_000);assert.equal(o.fixedSponsors,0)
 assert.equal(seasonFinanceReview(c).choices.some(x=>x.plan==='vender-carro'),false)
 const event=seasonFinanceReview(next)
 assert.match(event.story,/Previsão da temporada 10/)
 const i=event.choices.findIndex(x=>x.plan==='vender-carro')
 assert.ok(i>=0)
 const sold=resolveSeasonFinanceReview(next,i)
 assert.equal(sold.finance.wealth.car,undefined)
 assert.equal(sold.money-next.money,3_168_000)
 assert.equal(sold.finance.movements.length,next.finance.movements.length+1)
 assert.equal(sold.phase,next.phase);assert.equal(sold.financeReviewSeason,9)
 assert.ok(validCareer(loaded(sold)))
 assert.equal(resolveSeasonFinanceReview(acknowledgeNews(loaded(sold)),i).money,sold.money)
})
test('fim de patrocínio aciona aviso e cortar estilo não vende bens nem credita caixa',()=>{
 const c=later({money:150_000,finance:{...emptyFinance(),wealth:{style:'confortavel',lastStyleOrder:7}},
  commercial:{version:1,relationships:{},history:[{season:7,action:'ended',text:'Contrato encerrado'}],totalEarned:0}})
 assert.match(seasonFinanceOutlook(c).concerns.join(' '),/Patrocínio encerrado/)
 const i=seasonFinanceReview(c).choices.findIndex(x=>x.plan==='estilo-economico')
 assert.ok(i>=0)
 const after=resolveSeasonFinanceReview(c,i)
 assert.equal(after.finance.wealth.style,'economico');assert.equal(after.money,c.money)
 assert.ok(validCareer(loaded(after)))
})

test('Profissional: manter em cenário estável dispensa recibo bloqueante mas registra a decisão',()=>{
 const starting=createProfessionalCareer(base(),true,true)
 let state={...starting,career:{...starting.career,year:7,age:24,phase:10,money:380_000,monthlySalary:8000,contractUntilSeason:14}}
 let review
 for(let i=0;i<38;i++){
  review=professionalDecision(state)
  if(review?.id.includes(SEASON_FINANCE_REVIEW))break
  assert.ok(review?.choices[0])
  state=applyProfessionalChoice(state,review.choices[0].id,true)
 }
 assert.ok(review?.id.includes(SEASON_FINANCE_REVIEW))
 const keep=review.choices.find(o=>o.label==='Manter e continuar')
 assert.ok(keep)
 const after=applyProfessionalChoice(state,keep.id,true)
 assert.equal(after.career.financeReviewSeason,state.career.year+1)
 assert.equal(after.lastOutcome,undefined)
 assert.equal(after.decisionCount,state.decisionCount+1)
 assert.ok(validProfessionalSave(loaded(after)))
})

const keepReview=c=>resolveSeasonFinanceReview(c,seasonFinanceReview(c).choices.length-1)
const nextReview=c=>({...c,year:c.year+1,age:c.age+1})
const costly=()=>takeWealthOrder(later({money:5_300_000,monthlySalary:25_000}),{action:'comprar',id:'supercarro'})
test('manutenção alta conhecida continua visível em revisão curta, preserva opções e não move caixa',()=>{
 const c=nextReview(costly())
 assert.equal(seasonFinanceOutlook(c).variant,'full','save anterior sem referência')
 const saved=loaded(keepReview(c))
 assert.ok(validCareer(saved))
 const repeat=nextReview(saved)
 assert.equal(seasonFinanceOutlook(repeat).variant,'ongoing')
 assert.match(seasonFinanceOutlook(repeat).concerns.join(' '),/pesam no orçamento/)
 const event=seasonFinanceReview(repeat)
 assert.match(event.story,/Previsão/)
 assert.ok(event.choices.some(x=>x.plan==='vender-carro'))
 assert.equal(event.choices.at(-1).label,'Manter e continuar')
 const kept=keepReview(repeat)
 assert.equal(kept.money,repeat.money);assert.equal(kept.finance,repeat.finance);assert.equal(kept.pendingNews,undefined)
 assert.deepEqual(kept.finance.budgetReviewBaseline,saved.finance.budgetReviewBaseline)
 assert.ok(!validCareer({...kept,finance:{...kept.finance,budgetReviewBaseline:{...kept.finance.budgetReviewBaseline,costs:-1}}}))
})
test('piora acumulada, dinheiro insuficiente e nova perda voltam a mostrar detalhes',()=>{
 const c=nextReview(costly())
 const reviewed=loaded(keepReview(c)),a=nextReview(reviewed)
 const higher=(c,i)=>({...c,finance:{...c.finance,wealth:{...c.finance.wealth,car:{...c.finance.wealth.car,value:c.finance.wealth.car.value*i}},
  assets:Math.round(c.finance.assets*i)}})
 assert.equal(seasonFinanceOutlook(higher(a,1.05)).variant,'ongoing')
 const b=nextReview(keepReview(higher(a,1.05)))
 assert.equal(seasonFinanceOutlook(higher(b,1.085)).variant,'full')
 assert.equal(seasonFinanceOutlook({...a,money:100}).variant,'full')
 const end=(season,brandId)=>({season,action:'ended',brandId,slot:'principal',text:'Contrato encerrado'})
 const loss={...c,commercial:{version:1,relationships:{},history:[end(c.year+1,'heinberg')],totalEarned:0}}
 assert.equal(seasonFinanceOutlook(loss).variant,'full')
 const overlap=nextReview(loaded(keepReview(loss)))
 assert.equal(seasonFinanceOutlook(overlap).variant,'ongoing')
 const nextLoss={...overlap,commercial:{...overlap.commercial,history:[...overlap.commercial.history,end(overlap.year+1,'rolex')]}}
 assert.equal(seasonFinanceOutlook(nextLoss).variant,'full')
})
test('decisão explícita de vender continua na revisão curta e credita uma única vez',()=>{
 const c=nextReview(loaded(keepReview(nextReview(costly()))))
 assert.equal(seasonFinanceOutlook(c).variant,'ongoing')
 const q=seasonFinanceReview(c),i=q.choices.findIndex(x=>x.plan==='vender-carro')
 const sold=resolveSeasonFinanceReview(c,i)
 assert.ok(validCareer(loaded(sold)))
 assert.equal(sold.money-c.money,3_168_000)
 assert.equal(sold.finance.movements.length,c.finance.movements.length+1)
 assert.equal(resolveSeasonFinanceReview(acknowledgeNews(loaded(sold)),i).money,sold.money)
})
