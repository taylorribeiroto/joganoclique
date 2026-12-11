import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceAbsentProfessionalMatch, applyProfessionalChoice, applyProfessionalSponsorship, createProfessionalCareer, professionalDecision, validProfessionalSave, PROFESSIONAL_SEASON_TARGET } from '../src/vida-de-craque/professional-career.ts'
import { createCareer } from '../src/vida-de-craque/engine.ts'
import { enableCareerCommercial, progressCareerCommercial } from '../src/vida-de-craque/career-commercial.ts'
import { sponsorshipPanelView } from '../src/vida-de-craque/commercial-sponsorship.ts'

const setup=seed=>createProfessionalCareer(createCareer('Teste','Centroavante','lenda',seed,'TESTE','Direita',9,'criciuma','Brasil',17),true)
const choices=d=>d.choices.filter(choice=>!choice.id.endsWith(':aposentar'))
const pick=(d,seed,count)=>{const available=choices(d);return available[(seed+count)%available.length]}
const atCap=choice=>choice.description.includes('os valores não mudam')
const substantive=d=>new Set(choices(d).filter(choice=>!atCap(choice)).map(choice=>choice.description)).size
const legacy=({routineQualityVersion,...rest})=>rest

test('um save antigo mantém a decisão já exibida e só melhora o sorteio depois de confirmada',()=>{
 let state=legacy(setup(1))
 while(state.decisionCount<39){
  const d=professionalDecision(state)
  state=legacy(applyProfessionalChoice(state,pick(d,1,state.decisionCount).id,true))
 }
 const old=professionalDecision(state)
 assert.equal(old.title,'Uma pessoa nova sentou ao seu lado')
 assert.equal(substantive(old),0)
 assert.equal(professionalDecision(JSON.parse(JSON.stringify(state))).id,old.id)
 const enhanced={...state,routineQualityVersion:1}
 assert.ok(substantive(professionalDecision(enhanced))>=2)
 assert.notEqual(professionalDecision(enhanced).id,old.id)
 const applied=applyProfessionalChoice(state,old.choices[0].id,true)
 assert.equal(applied.lastOutcome.choice,old.choices[0].label)
 assert.equal(applied.routineQualityVersion,1)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(applied))))
 assert.ok(!validProfessionalSave({...applied,routineQualityVersion:0}))
})

function playCareer(seed,compact){
 let s=setup(seed)
 if(compact)s={...s,cadenceVersion:1}
 const decisionsByTitle=new Map()
 let routine=0,segments=0,jumps=0,slots=[],oldRoutine=0
 const financeSeasons=new Set(),mediaSeasons=new Set(),matchSeasons=new Set()
 while(!s.career.completed&&s.decisionCount<1600&&segments<1900){
  segments++
  if(!compact&&s.cadenceVersion===1){const {cadenceVersion,...state}=s;s=state}
  const d=professionalDecision(s)
  assert.ok(d)
  if(d.id.includes(':vida-balanco-privado'))financeSeasons.add(s.career.year+1)
  if(d.id.includes(':vida-extracampo-'))mediaSeasons.add(s.career.year+1)
  if(d.match)matchSeasons.add(s.career.year+1)
  const next=d.automaticMatch?advanceAbsentProfessionalMatch(s):applyProfessionalChoice(s,pick(d,seed,s.decisionCount).id,true)
  // Os hábitos de treino também usam IDs `rotina-*`, mas pertencem às
  // histórias centrais. Só as rotinas do calendário alteram seasonRoutine.
  if(next.career.year===s.career.year&&next.seasonRoutine.length>s.seasonRoutine.length){
   const scene=d.id.split(':')[1]
   assert.ok(!s.seasonRoutine.includes(scene))
   assert.ok(substantive(d)>=2,d.title)
   decisionsByTitle.set(d.title,(decisionsByTitle.get(d.title)??0)+1)
   routine++
  }
  assert.equal(next.decisionCount,s.decisionCount+Number(!d.automaticMatch))
  if(next.career.year===s.career.year&&next.seasonProgress>s.seasonProgress+1)jumps++
  if(next.career.year!==s.career.year){
   assert.ok(s.seasonProgress>=PROFESSIONAL_SEASON_TARGET,s.seasonProgress)
   slots.push(routine-oldRoutine)
   oldRoutine=routine
   assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(next))))
  }
  s=next
 }
 assert.equal(s.career.completed,true)
 assert.equal(s.career.age,40)
 assert.equal(s.career.year,23)
 assert.equal(s.career.seasonHistory.length,23)
 assert.ok(s.career.seasonHistory.every(s=>s.matches>=0))
 const repeated=Math.max(...decisionsByTitle.values())
 return {decisions:s.decisionCount,routine,repeated,jumps,financeSeasons:financeSeasons.size,mediaSeasons:mediaSeasons.size,matchSeasons:matchSeasons.size,peak:s.career.peakOverall,maxPerSeason:Math.max(...slots)}
}
test('ritmo compacto reduz decisões comuns e repetições sem cortar as temporadas',t=>{
 const results=[]
 for(const seed of [1,2,3,4]){
  const before=playCareer(seed,false)
  const after=playCareer(seed,true)
  assert.ok(after.decisions<=before.decisions*.80,{before,after})
  assert.ok(after.routine<=before.routine*.55,{before,after})
  assert.ok(after.repeated<before.repeated,{before,after})
  assert.ok(after.maxPerSeason<=8,JSON.stringify({seed,before,after}))
  assert.ok(after.jumps>100,{before,after})
  assert.ok(after.matchSeasons>=15,{before,after})
  results.push({seed,before,after})
 }
 t.diagnostic(JSON.stringify(results))
})

test('save sem ritmo compacto preserva a temporada e adota o novo ritmo só depois de fechar',()=>{
 let s=setup(4)
 assert.equal(s.cadenceVersion,undefined)
 while(s.career.year===0){
  const restored=JSON.parse(JSON.stringify(s)),d=professionalDecision(restored)
  assert.equal(professionalDecision(s).id,d.id)
  const next=d.automaticMatch?advanceAbsentProfessionalMatch(restored):applyProfessionalChoice(restored,pick(d,4,restored.decisionCount).id,true)
  if(next.career.year===0){
   assert.equal(next.cadenceVersion,undefined)
   assert.ok(next.seasonProgress<=s.seasonProgress+1)
  }
  s=next
 }
 assert.equal(s.cadenceVersion,1)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
 assert.ok(!validProfessionalSave({...s,cadenceVersion:2}))
})


test('calendário compacto paga os doze meses sem duplicar e conserva decisões de finanças e mídia',()=>{
 let initial,offer
 for(let seed=1;seed<140;seed++){
  const draft=createProfessionalCareer(createCareer('Teste','Centroavante','lenda',seed,'TESTE','Direita',9,'criciuma','Brasil',17),true,true)
  initial={...draft,career:enableCareerCommercial({...draft.career,age:18,year:1,phase:1,professionalContractSeason:2})}
  offer=sponsorshipPanelView(initial.career).offers.find(o=>!o.blocked&&o.terms.annual>0)
  if(offer)break
 }
 assert.ok(offer)
 let s=applyProfessionalSponsorship(initial,{kind:'sign',offerId:offer.id,slot:offer.slot})
 assert.equal(s.cadenceVersion,1)
 assert.equal(s.career.commercial[offer.slot].startMonth,1)
 const payments=state=>(state.career.finance?.movements??[]).filter(row=>row.season===2&&row.label.startsWith('Receita de patrocínio')).reduce((sum,row)=>sum+row.amount,0)
 let sawReview=false,sawPress=false,sawSkip=false
 while(s.career.year===1){
  const d=professionalDecision(s),before=s
  sawReview||=d.id.includes(':vida-balanco-privado')
  sawPress||=d.id.includes(':vida-extracampo-')
  const next=d.automaticMatch?advanceAbsentProfessionalMatch(s):
   applyProfessionalChoice(s,d.choices.find(option=>option.id.endsWith(':stay'))?.id??d.choices[0].id,true)
  s=JSON.parse(JSON.stringify(next))
  assert.ok(validProfessionalSave(s))
  if(s.career.year===1){
   sawSkip||=s.seasonProgress-before.seasonProgress>1
   const month=Math.min(11,Math.floor(s.seasonProgress*12/PROFESSIONAL_SEASON_TARGET))
   assert.equal(payments(s),month*offer.terms.monthly)
   if(month>0)assert.strictEqual(progressCareerCommercial(s.career,2,undefined,month),s.career)
  }
 }
 assert.ok(sawReview)
 assert.ok(sawPress)
 assert.ok(sawSkip)
 assert.equal(payments(s),offer.terms.annual)
 assert.equal(s.career.commercial.paidThrough.month,12)
 assert.ok(s.career.finance.history.some(item=>item.season===2&&item.commercialGross>=offer.terms.annual))
})
