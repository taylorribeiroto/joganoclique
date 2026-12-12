import assert from 'node:assert/strict'
import test from 'node:test'
import { careerRoleThresholds, createCareer, featuredLineupLine, featuredMatchParticipation, finishAutomaticMatch, lineupOverview } from '../src/vida-de-craque/engine.ts'
import { createFixture } from '../src/vida-de-craque/matches.ts'

const create=(mode='rapido')=>createCareer('Iuri','Centroavante',mode,49,'','Direita',10,'flamengo','Brasil',17)
const summary=(c,fields={})=>({club:c.club,season:1,age:c.age,matches:9,goals:2,assists:1,salary:15000,champion:false,...fields})
const factor=(view,label)=>view.factors.find(x=>x.label.startsWith(label))?.text

test('ficha mostra dados atuais, limiar real e orientação nos modos, sem atribuir à forma de outro atleta',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  const original=create(mode)
  const c={...original,pendingRoleDecision:false,coachTrust:18,squadRole:'reserva',recovery:undefined,stats:{...original.stats,fisico:38}}
  const view=lineupOverview(c)
  assert.equal(view.candidateTarget,careerRoleThresholds(c).dispute)
  assert.equal(view.targetLabel,'disputar minutos')
  assert.match(factor(view,'Condição física'),/^38\/100/)
  assert.match(view.nextStep,/descanso ou treino leve/)
  assert.equal(!!factor(view,'Disputa no elenco'),mode==='rapido')
  const ready=lineupOverview({...c,coachTrust:75})
  assert.equal(ready.candidateTarget,careerRoleThresholds(c).starter)
  assert.deepEqual(lineupOverview(JSON.parse(JSON.stringify(c))),view)
 }
})

test('usa condição do motor, registro de suspensão e minutos do clube correto; não presume dados de save antigo',()=>{
 const original=create('lenda')
 const c={...original,pendingRoleDecision:false,year:1,injurySeasons:2,evolution:{...original.evolution,condition:58},
  fieldCareer:{suspension:{season:2,games:1}},seasonHistory:[summary(original,{starts:4,minutes:310})]}
 const view=lineupOverview(c)
 assert.equal(factor(view,'Suspensão'),'1 jogo de punição a cumprir.')
 assert.match(factor(view,'Recuperação'),/8 jogos/)
 assert.equal(factor(view,'Participação'),'9 jogos · 4 como titular · 310 min.')
 assert.match(factor(view,'Condição física'),/^58\/100/)
 assert.match(view.nextStep,/Cumpra a suspensão/)
 const transferred=lineupOverview({...c,club:'Santos',clubId:'santos',coachTrust:undefined})
 assert.equal(factor(transferred,'Participação'),undefined)
 const split=lineupOverview({...c,seasonHistory:[summary(c,{club:'Santos',clubSpells:[
  {club:c.club,matches:2,minutes:90,goals:0,assists:0},{club:'Santos',matches:7,minutes:220,goals:2,assists:1},
 ]})]})
 assert.equal(factor(split,'Participação'),'2 jogos · 90 min.')
})

test('partida informa o mesmo banco, suspensão, recuperação e volta parcial que a simulação executa',()=>{
 const c=create()
 const f={...createFixture(c.seed,1,c.club,c.level,c.clubId),round:2}
 const lineup=fields=>({...c,seasonHistory:[summary(c,{clubMatches:20,...fields})],pendingFixture:f})
 const cases=[
  [{matches:0},'bench',/banco.*0 de 20/],
  [{matches:0,suspensionGames:2},'unavailable',/suspenso.*Cumpra/],
  [{matches:0,gamesMissed:2},'unavailable',/fora da partida pela janela de recuperação/],
  [{matches:5,returnLoad:{initialMissed:1,cameo:{round:2,minutes:11}}},'bench',/11 minutos finais da volta programada/],
  [{matches:20},'on-field',/escalado para jogar neste lance/],
 ]
 for(const [season,expected,copy] of cases){
  const projected=lineup(season)
  assert.equal(featuredMatchParticipation(projected,f),expected)
  const line=featuredLineupLine(projected,f)
  assert.match(line,copy)
  assert.doesNotMatch(line,/perdeu.*treino|titular vem jogando|garant|titularidade certa/i)
  const settled=finishAutomaticMatch(projected)
  assert.ok(settled.history.some(row=>row.outcome.includes(line)))
  if(expected!=='on-field'){
   const played=settled.matchHistory.at(-1)
   assert.equal(played.playerGoals+played.playerAssists,0)
  }
 }
})
