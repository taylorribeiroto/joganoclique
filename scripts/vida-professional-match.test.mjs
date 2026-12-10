import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer, previewFixtureMoment} from '../src/vida-de-craque/engine.ts'
import {applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'
import {previewSeasonChoice, validMatchView} from '../src/vida-de-craque/professional-matches.ts'
import {clubRivals, featuredMatchRivals} from '../src/vida-de-craque/rival-transfers.ts'

const hydrate=s=>JSON.parse(JSON.stringify(s))
const decision=s=>professionalDecision(s)
const choose=(s,id)=>applyProfessionalChoice(s,id,true)
const tactic=(s,name)=>decision(s).choices.find(c=>c.id.endsWith(':'+name))?.id
function toMatch(seed=11,club='brasil-b5',base=false){
 const draft=createCareer('Lara Teste','Meia central','lenda',seed,undefined,undefined,undefined,club)
 let s=createProfessionalCareer(draft,!base)
 for(let i=0;i<60;i++){
  if(decision(s)?.match?.status==='pre')return s
  s=choose(s,decision(s).choices[0].id)
 }
 throw Error('Primeira rodada em destaque não encontrada')
}

test('pré-jogo e lance ao vivo sobrevivem a recarga; placar e manchete usam a mesma rodada cadastrada',()=>{
 let s=toMatch()
 assert.ok(validProfessionalSave(hydrate(s)))
 const open=decision(s).match
 assert.equal(open.derby,'Clássico goiano')
 assert.equal(open.opponent,'Atlético-GO')
 assert.equal(open.scoreUs+open.scoreThem,0)
 assert.equal(s.career.matchHistory.length,0)
 assert.equal(s.career.year,0)
 const prep=previewSeasonChoice(s.career,s.pendingMatch)
 const expected=previewFixtureMoment(prep,prep.pendingFixture,'atacar')
 s=hydrate(choose(s,tactic(s,'atacar')))
 assert.ok(validProfessionalSave(s))
 assert.deepEqual(s.lastOutcome.match.line,expected.line)
 assert.deepEqual([s.lastOutcome.match.scoreUs,s.lastOutcome.match.scoreThem],[expected.scoreUs,expected.scoreThem])
 const live=decision(s)
 assert.equal(live.match.status,'live')
 assert.deepEqual(live.match.line,s.lastOutcome.match.line)
 assert.ok(live.choices.every(c=>!c.id.endsWith(':automatico')))
 assert.throws(()=>choose(s,'p0:partida-1-pre:atacar'),/não está disponível/)
 const expectedDuring=previewFixtureMoment(prep,expected,'segurar')
 s=hydrate(choose(s,tactic(s,'segurar')))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.pendingMatch,undefined)
 assert.equal(s.career.matchHistory.length,1)
 assert.equal(s.career.pressMatches.length,1)
 assert.equal(s.career.seasonReports.length,1)
 assert.equal(s.career.year,1)
 const full=s.lastOutcome.match
 const match=s.career.matchHistory.at(-1)
 const press=s.career.pressMatches.at(-1)
 assert.equal(press.featured,true)
 assert.equal(full.status,'full')
 assert.deepEqual(full.line.slice(0,expectedDuring.line.length),expectedDuring.line)
 assert.deepEqual(full.line,match.line)
 assert.deepEqual([full.scoreUs,full.scoreThem],[press.scoreUs,press.scoreThem])
 assert.ok(s.lastOutcome.summary.includes(expectedDuring.line.some(l=>l.minute===57&&l.kind==='goal')?'gerou gol':'não terminou em gol'))
 assert.equal(full.line.filter(l=>l.kind==='goal').length,full.scoreUs+full.scoreThem)
 assert.equal(s.career.leaguePoints,match.points)
 assert.equal(s.career.goals,s.career.seasonHistory.at(-1).goals,'sem duplicar gols do calendário')
 assert.equal(s.career.assists,s.career.seasonHistory.at(-1).assists,'sem duplicar assistências do calendário')
})

test('escolher tática altera a simulação e golaços não aparecem onde o lance foi sem gol',()=>{
 let tacticsMatter=0,goal=0,noGoal=0,lateGoal=0
 for(let seed=0;seed<22;seed++){
  const pending=toMatch(seed)
  const live=choose(pending,tactic(pending,'equilibrar'))
  const defend=choose(live,tactic(live,'segurar')).lastOutcome.match
  const attack=choose(live,tactic(live,'atacar')).lastOutcome.match
  if(attack.scoreUs!==defend.scoreUs||attack.scoreThem!==defend.scoreThem)tacticsMatter++
  if(attack.line.some(l=>l.minute===57&&l.kind==='goal'))goal++
  else noGoal++
  if(attack.line.some(l=>l.minute>=81&&l.kind==='goal'))lateGoal++
  assert.ok(attack.line.filter(l=>l.minute===81&&l.kind==='goal').every(l=>l.text.includes('lance simulado')),'último lance foi automático')
  assert.equal(validMatchView({...attack,scoreThem:9}),false)
 }
 assert.ok(tacticsMatter>0)
 assert.ok(goal>0&&noGoal>0&&lateGoal>0)
})

test('partida importante ainda existe sem rival elegível; simulação automática é opcional e deixa o placar',()=>{
 const p=toMatch(23,'vila-nova',true)
 assert.equal(featuredMatchRivals({club:'Vila Nova'}).length,0,'Goiás e Vila Nova não estão na mesma divisão no catálogo')
 assert.equal(clubRivals({club:'Goiás'}).length,0,'sem mudar a janela de transferências')
 assert.ok(decision(p).match.opponent)
 assert.equal(decision(p).match.derby,undefined)
 const s=hydrate(choose(p,tactic(p,'automatico')))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.career.year,1)
 assert.equal(s.lastOutcome.match.status,'full')
 assert.ok(s.lastOutcome.summary.includes('simulou'))
 assert.ok(s.lastOutcome.match.line.every(l=>!l.text.includes('após sua decisão')))
 assert.equal(s.career.pressMatches.at(-1).featured,undefined)
 assert.ok(!s.pendingMatch)
})

test('escolhas da rodada também aparecem no calendário veterano',()=>{
 const proto=toMatch(29)
 const c=proto.career
 let s={...proto,pendingMatch:undefined,career:{...c,phase:22,year:18,age:34,pendingRoleDecision:false,veteranPreparationYear:18}}
 assert.ok(validProfessionalSave(s))
 const d=decision(s)
 s=choose(s,d.choices[0].id)
 assert.equal(s.pendingMatch?.stage,'veteran')
 assert.equal(decision(s).match?.season,19)
 s=choose(s,tactic(s,'equilibrar'))
 s=hydrate(choose(s,tactic(s,'atacar')))
 assert.ok(validProfessionalSave(s))
 assert.equal(s.career.year,19)
 assert.equal(s.lastOutcome.match?.status,'full')
})
