import assert from 'node:assert/strict'
import test from 'node:test'
import {activateStoryPack,createCareer,currentEvent,decide,decideVeteran,validCareer} from '../src/vida-de-craque/engine.ts'
import {stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
import {applyProfessionalChoice,createProfessionalCareer,professionalDecision,PROFESSIONAL_SEASON_TARGET,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {newTeamTitles,rememberTeamTitles,unseenTeamTitles,validTeamTitles} from '../src/vida-de-craque/trophy-moment.ts'

const copy=v=>JSON.parse(JSON.stringify(v))
const strong={talento:90,fisico:90,mental:91,reputacao:82,familia:85,disciplina:90}
const guest=seed=>({...activateStoryPack(createCareer('Atleta teste','Meia central','lenda',seed,'Teste','Direita',10,'brasil-b5')),
 stats:strong,coachTrust:80,squadRole:'titular',pendingRoleDecision:false,earlyForeignDecision:'declined',phase:5,year:3,age:19})
const allWins=c=>c.seasonReports.at(-1).competitions.filter(item=>item.champion).map(item=>item.name)
function guestWin(){
 for(let seed=1;seed<=90;seed++){
  const before=guest(seed)
  const event=currentEvent(before)
  if(!event||event.id.includes('patrocinio'))continue
  const c=decide(before,0)
  if(c.seasonReports?.length&&allWins(c).includes('Série B'))return {before,c}
 }
 throw Error('O simulador não entregou o caso de Série B')
}

test('confirma o título real no resultado atual, sem troféu na prévia da rodada',()=>{
 const {before,c}=guestWin()
 const prep=decide(before,0,{capture:true})
 assert.ok(prep.pendingFixture)
 assert.equal(newTeamTitles(before,prep).length,0)
 const after=copy(stampDecisionPresentation(before,c))
 assert.ok(validCareer(after))
 assert.equal(after.decisionPresentation.resultId,after.pendingNews.id)
 assert.deepEqual(after.decisionPresentation.teamTitles.map(t=>t.competition),allWins(after))
 assert.equal(after.decisionPresentation.teamTitles[0].club,'Goiás')
 assert.equal(after.decisionPresentation.teamTitles[0].season,4)
 assert.equal(after.decisionPresentation.teamTitles[0].kind,'league')
 assert.deepEqual(newTeamTitles(after,after),[])
 assert.deepEqual(newTeamTitles(after,{...after,stats:{...after.stats,familia:60}}),[])
 assert.deepEqual(newTeamTitles(after,{...after,year:5}),[])
})

test('temporada veterana usa a taça real mesmo depois de a carreira regular terminar',()=>{
 for(let seed=1;seed<=60;seed++){
  const before={...guest(seed),age:34,year:18,phase:22,veteranPreparationYear:18,lastRivalSeason:18}
  const next=decideVeteran(before,0)
  if(!next.seasonReports?.length||!allWins(next).length)continue
  const after=copy(stampDecisionPresentation(before,next))
  assert.ok(validCareer(after))
  assert.equal(after.decisionPresentation.resultId,after.pendingNews.id)
  assert.deepEqual(after.decisionPresentation.teamTitles.map(t=>t.competition),allWins(next))
  assert.ok(after.decisionPresentation.teamTitles.every(t=>t.season===19&&t.club==='Goiás'))
  return
 }
 throw Error('O simulador não entregou um título no calendário veterano')
})

test('inclui mais de uma competição e não interpreta prêmios individuais ou nomes no texto',()=>{
 const c=guest(31)
 const report={season:4,club:'Goiás',competitions:[
  {name:'Série B',champion:true},{name:'Copa Nacional',champion:true},{name:'Copa Continental Sul-Americana',champion:false}],
  awards:['Artilheiro da temporada','Melhor jogador'],headline:'Campeão da Copa Continental Sul-Americana!'}
 const after={...c,year:4,seasonReports:[report]}
 assert.deepEqual(newTeamTitles(c,after).map(x=>[x.competition,x.kind]),[['Série B','league'],['Copa Nacional','cup']])
 assert.deepEqual(newTeamTitles(c,{...after,seasonReports:[{...report,competitions:report.competitions.map(t=>({...t,champion:false}))}]}),[])
 assert.deepEqual(newTeamTitles(after,after),[])
 assert.equal(validTeamTitles(after.seasonReports),false)
 assert.equal(validTeamTitles([{season:0,club:'Goiás',competition:'Série B',kind:'league'}]),false)
 assert.equal(validTeamTitles([{season:4,club:'Goiás',competition:' ',kind:'league'}]),false)
})

test('modo Profissional só recebe taça depois do placar final da simulação e conserva o placar no save',()=>{
 for(let seed=1;seed<=100;seed++){
  const base=createProfessionalCareer(guest(seed),true)
  const s={...base,career:{...base.career,stats:strong,coachTrust:80,squadRole:'titular',pendingRoleDecision:false,phase:1},
   decisionCount:PROFESSIONAL_SEASON_TARGET,seasonProgress:PROFESSIONAL_SEASON_TARGET}
  let prep=applyProfessionalChoice(s,professionalDecision(s).choices[0].id,true)
  if(!prep.pendingMatch)continue
  assert.equal(prep.career.decisionPresentation?.teamTitles,undefined)
  const week=professionalDecision(prep)
  if(week.match?.status==='week'){
   prep=applyProfessionalChoice(prep,week.choices[0].id,true)
   assert.equal(prep.career.decisionPresentation?.teamTitles,undefined)
  }
  const attacking=professionalDecision(prep).choices.find(choice=>choice.id.endsWith(':atacar'))
  if(!attacking)continue
  const live=applyProfessionalChoice(prep,attacking.id,true)
  assert.equal(live.lastOutcome.match.status,'live')
  assert.equal(live.career.decisionPresentation?.teamTitles,undefined)
  const midway=professionalDecision(live)
  const second=midway.choices.find(choice=>choice.id.endsWith(':equilibrar'))??midway.choices[0]
  let full=copy(applyProfessionalChoice(live,second.id,true))
  if(full.pendingMatch){
   assert.equal(full.career.decisionPresentation?.teamTitles,undefined)
   const late=professionalDecision(full)
   assert.equal(late.match?.nextMinute,81)
   full=copy(applyProfessionalChoice(full,late.choices[0].id,true))
  }
  if(!full.career.decisionPresentation?.teamTitles)continue
  assert.ok(validProfessionalSave(full))
  assert.equal(full.pendingMatch,undefined)
  assert.equal(full.lastOutcome.match.status,'full')
  assert.deepEqual(full.career.decisionPresentation.teamTitles.map(t=>t.competition),allWins(full.career))
  assert.equal(full.lastOutcome.match.scoreUs,full.career.matchHistory.at(-1).scoreUs)
  return
 }
 throw Error('O simulador não entregou um título no modo Profissional')
})

test('continuar registra o troféu no dispositivo e não oculta outra competição nem mistura modos',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const stored=new Map()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,
  value:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)}})
 const trophy={season:4,club:'Goiás',competition:'Série B',kind:'league'}
 const next={...trophy,season:5}
 try{
  assert.deepEqual(unseenTeamTitles('offline',11,[trophy]),[trophy])
  rememberTeamTitles('offline',11,[trophy])
  assert.deepEqual(unseenTeamTitles('offline',11,[trophy,next]),[next])
  assert.deepEqual(unseenTeamTitles('offline',12,[trophy]),[trophy])
  assert.deepEqual(unseenTeamTitles('professional',11,[trophy]),[trophy])
 }finally{
  if(original)Object.defineProperty(globalThis,'localStorage',original)
  else Reflect.deleteProperty(globalThis,'localStorage')
 }
})
