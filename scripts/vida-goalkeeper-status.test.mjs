import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer,resolveFixture,validCareer} from '../src/vida-de-craque/engine.ts'
import {createFixture} from '../src/vida-de-craque/matches.ts'
import {goalkeeperRecord,recordedCareerParticipation} from '../src/vida-de-craque/goalkeeper-record.ts'
import {buildLegacy,legacyPrimaryNumbers,legacyShareText} from '../src/vida-de-craque/legacy-data.ts'
import {professionalSeasonLabel,professionalStatus} from '../src/vida-de-craque/professional-status.ts'

const career=(p='Goleiro')=>createCareer('Nina',p,'lenda',67,'NINA','Direita',19,'avai','Brasil',16)
const match=(season,round,scoreThem,participated,goalkeeping)=>({
 season,round,club:'Avaí',opponent:'Rival '+round,scoreUs:1,scoreThem,points:3,playerGoals:0,playerAssists:0,
 press:{season},participated,goalkeeping,
})

test('legado já sincronizado não volta a mostrar temporada no meio do caminho ou status de gravação enganoso',()=>{
 assert.equal(professionalSeasonLabel(24,1,true),'Carreira encerrada')
 assert.equal(professionalSeasonLabel(24,1,false),'Temporada 24 · Bloco 1/10')
 assert.equal(professionalStatus(true,'ready',false),'Legado salvo na conta')
 assert.equal(professionalStatus(false,'ready',false),'Carreira salva na conta')
 assert.equal(professionalStatus(true,'saving',true),'Salvando na conta…')
 assert.equal(professionalStatus(true,'ready',true),'Sincronizando…')
 assert.equal(professionalStatus(true,'error',false),'Salvamento não confirmado')
 assert.equal(professionalStatus(true,'ready',false,true),'Salvamento não confirmado')
})
test('o fechamento real distingue goleiro em campo, banco e suspensão; defesa coletiva não vira defesa do atleta',()=>{
 const source=career()
 const base=createFixture(source.seed,1,source.club,source.level,source.clubId)
 // The first two moments are already recorded. Only resolving the final moment can add a mark.
 const f={...base,moment:2,line:[{minute:57,text:'O time resiste à pressão.',kind:'save'}]}
 const play=resolveFixture({...source,pendingFixture:f,squadRole:'titular'},'segurar',false)
 assert.equal(play.pressMatches.at(-1).participated,true)
 assert.deepEqual(play.pressMatches.at(-1).goalkeeping,{appeared:true})
 assert.equal(goalkeeperRecord(play).saves,undefined)
 assert.equal(goalkeeperRecord(play).teamShutouts,Number(play.pressMatches.at(-1).scoreThem===0))
 assert.ok(validCareer(JSON.parse(JSON.stringify(play))))
 for(const unavailable of [
  {...source,pendingFixture:f,squadRole:'reserva'},
  {...source,pendingFixture:f,squadRole:'titular',seasonHistory:[{season:1,age:16,club:source.club,matches:10,clubMatches:38,
   calendar:{league:38,cup:0,continental:0},suspensionGames:50,goals:0,assists:0,salary:0,champion:false}]},
 ]){
  const out=resolveFixture(unavailable,'segurar',false)
  assert.equal(out.pressMatches.at(-1).participated,false)
  assert.equal(out.pressMatches.at(-1).goalkeeping,undefined)
  assert.equal(goalkeeperRecord(out),undefined)
 }
 const field=resolveFixture({...career('Centroavante'),pendingFixture:f,squadRole:'titular'},'segurar',false)
 assert.equal(field.pressMatches.at(-1).goalkeeping,undefined)
})
test('amostra conta só linhas individuais válidas, separa defesas explícitas e ignora duplicação e placares antigos',()=>{
 const a=match(1,2,0,true,{appeared:true})
 const b=match(2,1,2,true,{appeared:true,saves:4})
 const old=match(1,1,0,true)
 const bench=match(1,3,0,false)
 const malformed=match(2,3,0,false,{appeared:true,saves:90})
 const source={...career(),pressMatches:[old,a,a,b,bench,malformed]}
 assert.deepEqual(goalkeeperRecord(source),{matches:2,teamShutouts:1,saves:4,matchesWithSaves:1})
 assert.deepEqual(goalkeeperRecord(source,1),{matches:1,teamShutouts:1,saves:undefined,matchesWithSaves:0})
 assert.equal(goalkeeperRecord({...source,pressMatches:[old,bench]}),undefined)
 assert.equal(goalkeeperRecord({...source,position:'Centroavante'}),undefined)
 assert.equal(validCareer({...career(),pressMatches:[malformed]}),false)
})
test('ficha e cartinha de save antigo priorizam jogos e minutos conhecidos, sem chutar um total de defesas',()=>{
 const src={...career(),completed:true,goals:0,assists:0,trophies:1,pressMatches:[match(1,1,0,true)],
  seasonHistory:[{season:1,age:16,club:'Avaí',matches:14,goals:0,assists:0,salary:0,champion:false,minutes:1260},
   {season:2,age:17,club:'Avaí',matches:4,goals:0,assists:0,salary:0,champion:false}]}
 assert.deepEqual(recordedCareerParticipation(src),{games:18,minutes:undefined})
 let summary=buildLegacy(src)
 assert.equal(summary.goalkeeping,undefined)
 assert.deepEqual(legacyPrimaryNumbers(summary),[{label:'Jogos',value:18},{label:'Minutos',value:undefined},{label:'Títulos',value:1}])
 assert.match(legacyShareText(summary),/18 jogos/)
 assert.doesNotMatch(legacyShareText(summary,true),/0 gols|defesas/)
 summary=buildLegacy({...src,seasonHistory:[src.seasonHistory[0]]})
 assert.equal(summary.minutes,1260)
 assert.match(legacyShareText(summary),/1\.260 minutos/)
})

test('goleiro não herda gol ou assistência genérica na liga nem na final; o placar é preservado',()=>{
 const source=career()
 for(const competition of [undefined,'cup']){
  const base=createFixture(source.seed,1,source.club,source.level,source.clubId)
  const f={...base,competition,moment:2,scoreUs:2,scoreThem:0,line:[
   {minute:22,text:'GOOOL! O time aproveita a oportunidade no lance simulado.',kind:'goal'},
   {minute:57,text:'GOOOL! O time aproveita a oportunidade após sua decisão.',kind:'goal'},
  ]}
  const close=p=>resolveFixture({...p,pendingFixture:f,squadRole:'titular'},'segurar',false)
  const keeper=close(source),field=close(career('Centroavante'))
  const out=keeper.matchHistory.at(-1), control=field.matchHistory.at(-1)
  assert.deepEqual([out.scoreUs,out.scoreThem,out.finalWinner],[control.scoreUs,control.scoreThem,control.finalWinner])
  assert.equal(keeper.pressMatches.at(-1).participated,true)
  assert.equal(out.playerGoals,0)
  assert.equal(out.playerAssists,0)
  assert.equal(keeper.goals,0)
  assert.equal(keeper.assists,0)
  assert.ok(out.line.filter(l=>l.kind==='goal'&&l.scorer!=='opponent').every(l=>l.scorer==='teammate'&&!l.assisted))
  assert.equal(control.playerGoals,1)
  assert.equal(control.playerAssists,1)
  assert.ok(validCareer(JSON.parse(JSON.stringify(keeper))))
 }
})

test('o fechamento não apaga uma autoria explícita, e reler um placar antigo não recalcula a carreira',()=>{
 const source=career()
 const base=createFixture(source.seed,1,source.club,source.level,source.clubId)
 const f={...base,moment:2,scoreUs:1,line:[
  {minute:57,text:'GOL! Você acerta a cobrança direta.',kind:'goal',scorer:'athlete',setPiece:'bater-falta'},
 ]}
 const after=resolveFixture({...source,pendingFixture:f,squadRole:'titular'},'segurar',false)
 assert.equal(after.matchHistory.at(-1).playerGoals,1)
 assert.equal(after.matchHistory.at(-1).line[0].scorer,'athlete')
 const old=JSON.parse(JSON.stringify({...after,completed:true}))
 const before=JSON.stringify(old)
 buildLegacy(old)
 assert.equal(JSON.stringify(old),before)
})
