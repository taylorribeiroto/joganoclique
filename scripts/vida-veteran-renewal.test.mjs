import test from 'node:test'
import assert from 'node:assert/strict'
import {clubById} from '../src/vida-de-craque/clubs.ts'
import {keepsMarketContract,negotiatedContract} from '../src/vida-de-craque/contract-negotiation.ts'
import {createCareer,eligibleMarketOffers,generateMarket,resolveMarket,totalSteps,validCareer} from '../src/vida-de-craque/engine.ts'
import {quoteRenewalSalary,veteranRenewalStanding} from '../src/vida-de-craque/transfer-markets.ts'

const setup=(age,salary,role='titular',club='mls-san-diego')=>{
 const base=createCareer('Cruzeiro da Serra','Centroavante','carreira',19032711,'','Direita',19,club,'Brasil',16)
 const year=age-16
 return {...base,age,year,phase:totalSteps(base),squadRole:role,coachTrust:role==='titular'?91:42,pendingRoleDecision:false,
  monthlySalary:salary,contractUntilSeason:year,releaseClause:9_000_000,
  stats:{...base.stats,talento:78,fisico:65,mental:72,disciplina:78}}
}
const summary=(c,good=true)=>({season:c.year,club:c.club,age:c.age-1,clubMatches:38,matches:good?31:8,starts:good?29:2,
 minutes:good?2_200:350,goals:good?12:1,assists:good?8:1,champion:false,salary:c.monthlySalary*12})
const open=(c,row=summary(c))=>({...c,pendingMarket:generateMarket(c,row)})
const stay=c=>eligibleMarketOffers(c).find(o=>o.id==='stay')

test('veterano da rotação recebe novo fixo menor e prazo curto; assinatura não altera o passado',()=>{
 const c=setup(39,1_386_525,'reserva')
 const board=open(c,summary(c,false))
 const quote=stay(board)
 assert.equal(quote.seasons,1)
 assert.equal(quote.projectedRole,'Opção de elenco')
 assert.ok(quote.salary>=50_000&&quote.salary<c.monthlySalary)
 assert.match(quote.interest,/menos minutos/)
 assert.equal(board.monthlySalary,c.monthlySalary)
 assert.equal(keepsMarketContract(board,quote),false)
 assert.ok(validCareer(JSON.parse(JSON.stringify(board))))
 const better=negotiatedContract(board,quote,'salario')
 assert.ok(!better||better.salary<c.monthlySalary&&better.seasons===1)
 const signed=resolveMarket(board,'stay')
 assert.equal(signed.monthlySalary,quote.salary)
 assert.equal(signed.contractUntilSeason,c.year+1)
 assert.equal(signed.money,c.money)
 assert.equal(signed.pendingNews.editorial,'renovacao')
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})

test('titular decisivo pode ganhar aumento mesmo sem gols (nota de goleiro)',()=>{
 const club=clubById('flamengo')
 const p={age:35,overall:80,form:8,clubMatches:38,matches:32,starts:32,minutes:2880,averageRating:7.8,
  goals:0,assists:0,trust:90,role:'titular',prestige:2,fame:2,caps:0,nationality:'Brasil'}
 assert.equal(veteranRenewalStanding(p),'destaque')
 assert.ok(quoteRenewalSalary(70_000,club,p,80,()=>.5,true)>70_000)
 const c=setup(35,70_000,'titular','flamengo')
 const quote=stay(open(c))
 assert.equal(quote.projectedRole,'Para o time titular')
 assert.equal(quote.seasons,2)
 assert.ok(quote.salary>c.monthlySalary)
})

test('veterano com bom ano não recebe reajuste se o fixo atual está muito fora da faixa',()=>{
 const c=setup(39,1_386_525)
 const quote=stay(open(c))
 assert.equal(quote.seasons,1)
 assert.ok(quote.salary<c.monthlySalary)
 assert.ok(quote.salary>=c.monthlySalary*.6)
})

test('janela com contrato ativo fica intacta; inclusive oferta pendente em save legado',()=>{
 const c={...setup(36,380_000),contractUntilSeason:22}
 const fresh=open(c)
 const original=stay(fresh)
 assert.equal(original.salary,c.monthlySalary)
 assert.equal(original.seasons,2)
 const historic=JSON.parse(JSON.stringify({...fresh,pendingMarket:{...fresh.pendingMarket,offers:fresh.pendingMarket.offers.map(o=>
  o.isStay?{...o,salary:534_560,seasons:1,releaseClause:32_000_000,bonus:15_000}:o)}}))
 assert.ok(validCareer(historic))
 const actual=stay(historic)
 assert.equal(actual.salary,c.monthlySalary)
 assert.equal(negotiatedContract(historic,actual,'salario'),undefined)
 assert.throws(()=>resolveMarket(historic,'stay','salario'),/Proposta inválida/)
 const stayed=resolveMarket(historic,'stay')
 assert.equal(stayed.contractUntilSeason,c.contractUntilSeason)
 assert.equal(stayed.monthlySalary,c.monthlySalary)
 assert.equal(stayed.releaseClause,c.releaseClause)
 assert.equal(stayed.money,c.money)
 assert.equal(stayed.pendingMarket,undefined)
 assert.match(stayed.pendingNews.summary,/continuam iguais/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(stayed))))
})
