import test from 'node:test'
import assert from 'node:assert/strict'
import { CLUBS,clubById } from '../src/vida-de-craque/clubs.ts'
import { quoteTransferTerms } from '../src/vida-de-craque/transfer-markets.ts'
import { transferCurrency,transferMoney,transferSalaryEquivalent } from '../src/vida-de-craque/transfer-currency.ts'

test('moeda de transferência segue o clube e cobre todo o catálogo',()=>{
 const expected=['BRL','GBP','EUR','USD','CAD','ARS','SAR','QAR','AED','JPY','KRW']
 assert.deepEqual([...new Set(CLUBS.map(c=>transferCurrency(c.country)))].sort(),expected.sort())
 const format=(amount,currency)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(amount)
 assert.equal(transferMoney(15900,'Brasil'),format(15900,'BRL'))
 assert.equal(transferMoney(15900,'Países Baixos'),format(2650,'EUR'))
 assert.equal(transferMoney(21000,'Inglaterra'),format(3000,'GBP'))
 assert.equal(transferMoney(6000,'Itália'),transferMoney(6000,'Países Baixos'))
 assert.notEqual(transferCurrency('Canadá'),transferCurrency('Estados Unidos'))
})

test('mercados ajustam salário pelo nível e pela liga, sem confundir luvas com taxa de passe',()=>{
 const player={age:18,overall:56,form:6,matches:16,prestige:1,fame:1,caps:0,nationality:'Brasil'}
 const quote=(id,profile=player,remaining=2)=>quoteTransferTerms({
  club:clubById(id),profile,strength:profile.overall+profile.form,remaining,valuation:5000000,
 },()=>.5)
 const holland=quote('ned-az')
 assert.ok(holland.salary>=150000)
 assert.ok(quote('ned-az',{...player,age:22}).salary>=300000)
 assert.ok(quote('ned-az',{...player,nationality:'Portugal'}).salary<holland.salary)
 assert.ok(quote('mls-dallas').salary>=50000)
 assert.ok(quote('arsenal').salary>quote('flamengo').salary)
 assert.ok(quote('flamengo',{...player,age:25,overall:83}).salary>quote('flamengo',{...player,age:25}).salary)
 assert.ok(holland.fee>0&&holland.bonus>0)
 const free=quote('ned-az',player,0)
 assert.equal(free.fee,0)
 assert.ok(free.bonus>0)
})

test('compara ofertas estrangeiras na moeda do clube atual com o mesmo câmbio do salário',()=>{
 const saudiBrl=665900
 assert.equal(transferMoney(saudiBrl,'Arábia Saudita'),new Intl.NumberFormat('pt-BR',{style:'currency',currency:'SAR',minimumFractionDigits:0,maximumFractionDigits:0}).format(475642.85714285716))
 assert.equal(transferSalaryEquivalent(saudiBrl,'Arábia Saudita','Espanha'),'≈ '+transferMoney(saudiBrl,'Espanha')+'/mês')
 assert.match(transferSalaryEquivalent(saudiBrl,'Arábia Saudita','Espanha'),/110\.983\/mês/u)
 assert.match(transferSalaryEquivalent(280000,'Estados Unidos','Canadá'),/73\.684\/mês/u)
 assert.match(transferSalaryEquivalent(380000,'Canadá','Japão'),/10\.857\.143/u)
 assert.match(transferSalaryEquivalent(24500,'Inglaterra','Brasil'),/24\.500/u)
 assert.equal(transferSalaryEquivalent(saudiBrl,'Itália','Espanha'),undefined)
 assert.equal(transferSalaryEquivalent(saudiBrl,'Brasil','Brasil'),undefined)
})
