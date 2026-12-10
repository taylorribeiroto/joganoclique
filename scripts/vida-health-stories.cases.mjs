import test from 'node:test'
import assert from 'node:assert/strict'
import {
 acknowledgeNews, activateCareerVariety, createCareer, currentEvent, decide, decideVeteran, resolveRoleDecision, totalSteps, validCareer,
} from '../src/vida-de-craque/engine.ts'
import { medicalReturnEvent, recoveryDecision, RETURN_TO_PLAY_ID } from '../src/vida-de-craque/story-football.ts'
import { LOCKER_MEDICINE_ID, LOCKER_MEDICINE_FOLLOWUP_ID, lockerMedicineEvent } from '../src/vida-de-craque/locker-medicine.ts'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const timed={age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'}
const base=(mode='rapido',seed=84)=>({
 ...resolveRoleDecision(createCareer('Dani','Volante',mode,seed,'DANI','Direita',8,'santos'),'disputar'),
 phase:8,year:8,age:24,history:[timed],pendingNews:undefined,earlyForeignDecision:'declined',
})
const serious={kind:'knee',gamesRemaining:12,overallPenalty:7}
const tired=(mode='rapido')=>{
 const loaded=base(mode)
 return activateCareerVariety({...loaded,stats:{...loaded.stats,fisico:35}})
}

test('lesão grave usa previsão ativa e registro do calendário; salvos antigos não trocam a escolha aberta',()=>{
 const old={...base(),recovery:serious,seasonHistory:[{season:8,age:23,club:'Santos',matches:31,gamesMissed:6,goals:3,assists:2,champion:false,salary:81_600}]}
 assert.equal(medicalReturnEvent(old)?.choices[2].recoveryApproach,'controlada')
 const active=activateCareerVariety(old)
 const event=currentEvent(active)
 assert.equal(event.id,RETURN_TO_PLAY_ID)
 assert.match(event.title,/lesão grave/)
 assert.match(event.story,/6 jogos perdidos/)
 assert.match(event.story,/mais 12 jogos fora/)
 assert.deepEqual(event.choices.map(choice=>choice.recoveryApproach),['integral','adiantada','segunda-opiniao'])
 const priorPlan=currentEvent({...active,footballPlan:'ritmo'})
 assert.equal(priorPlan.choices[2].footballPlan,undefined)
 const keptPlan=decide({...active,footballPlan:'ritmo'},2)
 assert.equal(keptPlan.seasonHistory.at(-1).footballPlan,'ritmo')
 assert.ok(!medicalReturnEvent({...active,recovery:{...serious,approach:'segunda-opiniao'}}))
})

test('plano médico, tentativa de antecipação e segunda avaliação afetam o mesmo calendário, sem contar lesão duas vezes',()=>{
 const c=activateCareerVariety({...base(),recovery:serious,injuries:1})
 const medical=currentEvent(c)
 assert.equal(medical.id,RETURN_TO_PLAY_ID)
 const wait=decide(c,0), second=decide(c,2), early=decide(c,1)
 assert.equal(wait.seasonHistory.at(-1).gamesMissed,12)
 assert.ok([10,12].includes(second.seasonHistory.at(-1).gamesMissed))
 assert.ok(second.seasonHistory.at(-1).gamesMissed<=wait.seasonHistory.at(-1).gamesMissed)
 assert.equal(second.injuries,c.injuries)
 assert.equal(wait.injuries,c.injuries)
 assert.ok([7,16].includes(early.seasonHistory.at(-1).gamesMissed))
 assert.equal(early.injuries,c.injuries+Number(early.seasonHistory.at(-1).gamesMissed===16))
 assert.match(second.pendingNews.summary,/segunda avaliação/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(second))))
 assert.equal(recoveryDecision(serious,'segunda-opiniao',26,50,.15).recovery.gamesRemaining,10)
 assert.equal(recoveryDecision(serious,'segunda-opiniao',26,50,.95).recovery.gamesRemaining,12)
 assert.ok(recoveryDecision(serious,'adiantada',26,50,.15).setback)
 assert.ok(!recoveryDecision(serious,'adiantada',26,50,.95).setback)
})

test('comprimido no vestiário exige fadiga e cada resposta grava consequências e acompanhamento próprios',()=>{
 const c=tired()
 assert.equal(currentEvent(c).id,LOCKER_MEDICINE_ID)
 assert.equal(lockerMedicineEvent({...c,stats:{...c.stats,fisico:95}},0),undefined)
 assert.equal(lockerMedicineEvent({...c,recovery:serious},0),undefined)
 assert.equal(lockerMedicineEvent({...c,age:17},0),undefined)
 const scene=currentEvent(c)
 assert.equal(scene.choices.length,3)
 assert.deepEqual(Object.values(scene.choices[1].effects),[-6,-7,-3])
 const branches=[]
 for(let index=0;index<3;index++){
  const answered=decide(c,index)
  assert.equal(answered.lockerMedicine.stage,'followup')
  assert.match(answered.pendingNews.eventId,/comprimido-vestiario/)
  assert.ok(validCareer(JSON.parse(JSON.stringify(answered))))
  const active=acknowledgeNews({...answered,pendingMarket:undefined})
  const following=currentEvent(active)
  assert.equal(following.id,LOCKER_MEDICINE_FOLLOWUP_ID)
  const reopened=currentEvent(JSON.parse(JSON.stringify(active)))
  assert.deepEqual(following,reopened)
  const closed=decide(active,0)
  assert.equal(closed.lockerMedicine.stage,'done')
  assert.equal(lockerMedicineEvent(closed,0),undefined)
  assert.ok(validCareer(JSON.parse(JSON.stringify(closed))))
  branches.push([answered,following.title,closed.pendingNews.summary])
 }
 assert.deepEqual(branches.map(item=>item[0].lockerMedicine.response),['prescricao','aceitou','avisou'])
 assert.equal(new Set(branches.map(item=>item[1])).size,3)
 assert.equal(new Set(branches.map(item=>item[2])).size,3)
 const harm=branches[1][0]
 assert.ok(harm.stats.fisico<c.stats.fisico)
 assert.ok(harm.stats.disciplina<c.stats.disciplina)
 assert.equal(harm.injuries,c.injuries)
 assert.match(harm.pendingNews.summary,/passou mal/)
})

test('o Profissional aplica avaliação séria e acompanhamento do vestiário sem finalizar a temporada',()=>{
 const starting=createProfessionalCareer(base('lenda'),true)
 const source=activateCareerVariety({...base('lenda'),phase:9,year:6,age:22,storyPackVersion:1,recovery:serious,injuries:1})
 const professional={...starting,career:source,decisionCount:5,seasonProgress:5}
 assert.ok(validProfessionalSave(professional))
 const choice=professionalDecision(professional)
 assert.match(choice.id,/volta-medica/)
 const resolved=applyProfessionalChoice(professional,choice.choices[2].id,true)
 assert.equal(resolved.career.year,source.year)
 assert.equal(resolved.career.phase,source.phase)
 assert.equal(resolved.career.recovery.approach,'segunda-opiniao')
 assert.equal(resolved.seasonProgress,professional.seasonProgress+1)
 assert.match(resolved.lastOutcome.summary,/segunda avaliação/)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(resolved))))
 assert.doesNotMatch(professionalDecision(resolved).id,/volta-medica/)
 const c={...tired('lenda'),phase:9,year:6,age:22,storyPackVersion:1}
 const slate={...starting,career:c,decisionCount:5,seasonProgress:5}
 const locked=professionalDecision(slate)
 assert.match(locked.id,/comprimido-vestiario/)
 const taken=applyProfessionalChoice(slate,locked.choices[1].id,true)
 assert.equal(taken.career.year,c.year)
 assert.equal(taken.career.phase,c.phase)
 assert.match(taken.lastOutcome.summary,/passou mal/)
 assert.ok(taken.career.stats.fisico<c.stats.fisico)
 const follow=professionalDecision(taken)
 assert.match(follow.id,/avaliacao-vestiario/)
 assert.equal(applyProfessionalChoice(taken,follow.choices[0].id,true).career.lockerMedicine.stage,'done')
})

test('cena veterana pode registrar o relato antes de resolver o acompanhamento no mesmo ano',()=>{
 const start=tired()
 const c={...start,year:19,age:35,phase:totalSteps(start)}
 const first=decideVeteran(c,2)
 assert.equal(first.lockerMedicine.response,'avisou')
 assert.equal(first.year,c.year)
 const reviewed=decideVeteran(acknowledgeNews(first),0)
 assert.equal(reviewed.lockerMedicine.stage,'done')
 assert.equal(reviewed.year,c.year+1)
 assert.ok(validCareer(JSON.parse(JSON.stringify(reviewed))))
})
