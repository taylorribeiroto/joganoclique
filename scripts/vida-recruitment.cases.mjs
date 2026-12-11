import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer, generateMarket, resolveMarket, validCareer } from '../src/vida-de-craque/engine.ts'
import { nextCareerValuation } from '../src/vida-de-craque/career-valuation.ts'
import { canRecruitAbroad, clubCanRecruit, earnedFameCeiling, quoteTransferTerms, seasonFameGain } from '../src/vida-de-craque/transfer-markets.ts'
import { compactTransferMoney } from '../src/vida-de-craque/transfer-currency.ts'

const portugal=['benfica','porto','sporting'].map(id=>clubById(id))
const young={age:21,overall:55,potential:95,trust:82,role:'titular',fame:10,caps:0,prestige:7,form:22,matches:30,minutes:2_245,goals:19,assists:12}
test('recrutamento exige nível, amostra e confiança; fama e potencial não substituem histórico',()=>{
 assert.ok(portugal.every(club=>club&&!clubCanRecruit(club,young,2)))
 assert.ok(portugal.every(club=>clubCanRecruit(club,{...young,overall:76},3)))
 assert.ok(portugal.every(club=>!clubCanRecruit(club,{...young,overall:76,minutes:240},3)))
 assert.ok(portugal.every(club=>!clubCanRecruit(club,{...young,overall:80,role:'reserva',trust:34},3)))
 assert.equal(canRecruitAbroad(young),false)
 assert.equal(canRecruitAbroad({...young,overall:63,minutes:0}),false)
 assert.equal(canRecruitAbroad({...young,overall:63}),true)
})
test('dispensa dá alternativas acessíveis sem taxa e a adaptação explica a confiança do novo clube',()=>{
 const original=createCareer('Taylor','Centroavante','rapido',741,'TAYLOR','Direita',9,'benfica','Portugal')
 const c={...original,decisionLimit:17,year:2,age:18,pendingRoleDecision:false,monthlySalary:0,squadRole:'reserva',coachTrust:27}
 const summary={season:2,age:17,club:c.club,matches:12,minutes:345,goals:2,assists:1,champion:false,salary:32_000}
 const result=generateMarket(c,summary,{dismissal:{reason:'sem-espaco',club:c.club},noLoans:true,released:true})
 assert.ok(result.offers.length>0&&result.offers.length<=2)
 assert.ok(result.offers.every(o=>o.level<=c.level&&o.fee===0&&!o.isStay&&o.club!==c.club))
 const signed=resolveMarket({...c,pendingMarket:result},result.offers[0].id)
 assert.match(signed.pendingNews.summary,new RegExp(signed.coachTrust+'/100'))
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})
test('titular consolidado em um grande português tem avaliação em milhões e mercados locais exibem números arredondados',()=>{
 const club=portugal[0]
 const valuation=nextCareerValuation({club,level:4,previous:595_000,age:24,overall:76,potential:84,role:'titular',expectedContribution:.52,goals:17,assists:5,matches:34,minutes:2_812,discipline:75,reputation:62,caps:1})
 assert.ok(valuation>=12_000_000)
 assert.equal(compactTransferMoney(valuation,'Portugal'),'€ 2 mi')
 assert.equal(compactTransferMoney(203_000,'Países Baixos'),'€ 34 mil')
 assert.match(compactTransferMoney(8_400_000,'Inglaterra'),/£.*1,2 mi/)
 const terms=quoteTransferTerms({club,profile:{...young,overall:76},strength:80,remaining:3,valuation,role:'Para o time titular'},()=>.5)
 assert.ok(terms.fee>0&&terms.bonus>0&&terms.salary>0&&terms.releaseClause>terms.fee)
})
test('temporada forte e seleção geram alcance; um overall baixo não sustenta fama mundial',()=>{
 const input={overall:55,level:2,age:25,matches:24,minutes:1_100,goals:0,assists:0,expectedContribution:.43,titles:0,calledUp:false}
 assert.equal(seasonFameGain(input),0)
 const star={...input,overall:87,level:5,goals:21,assists:8,minutes:2_150,titles:2,calledUp:true}
 assert.ok(seasonFameGain(star)>=7)
 assert.equal(earnedFameCeiling(87,5,15),150)
 assert.ok(earnedFameCeiling(55,2,0)<60)
})
