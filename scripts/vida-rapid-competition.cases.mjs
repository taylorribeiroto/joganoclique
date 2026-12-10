import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, careerRoleThresholds, createCareer, playerOverall, previewFixtureMoment,
 rapidSeasonMatch, rapidSeasonOffice, resolveRapidSeasonMatch, resolveRapidSeasonOffice, resolveRoleDecision,
 validCareer } from '../src/vida-de-craque/engine.ts'
import { createFixture } from '../src/vida-de-craque/matches.ts'
import { isRapidPlayAction,rapidPlayOption } from '../src/vida-de-craque/rapid-play-actions.ts'
import { rapidCompetition } from '../src/vida-de-craque/rapid-competition.ts'

const create=(id,seed,mode='rapido')=>createCareer('Gabriel','Centroavante',mode,seed,'GABI','Direita',9,id,'Brasil',17)
const clear=(state)=>{while(state.pendingNews)state=acknowledgeNews(state);return state}
const base=(id,seed,trust=39,boost=false)=>{
 const signed=clear(resolveRoleDecision(create(id,seed),'reserva'))
 const stats=boost?{...signed.stats,talento:65,fisico:65,disciplina:65,mental:65}:signed.stats
 let state={...signed,stats,coachTrust:trust,year:3,phase:3,age:20,rapidPersonalSeason:4,
  nextMatchReadiness:boost?8:0}
 const office=rapidSeasonOffice(state)
 if(office)state=clear(resolveRapidSeasonOffice(state,office.choices.length-1))
 return state
}
const directGoal=(id)=>isRapidPlayAction(id)?rapidPlayOption(id).credit==='gol':
 ['chutar-de-longe','desviar-cruzamento','bater-falta','atacar'].includes(id)
const bestAction=(options)=>options.find(({id})=>directGoal(id))?.id??options[0]?.id

test('na mesma confiança e OVR, o Flamengo é mais exigente para promover; escolhas fortes ganham espaço',()=>{
 const small=base('criciuma',12,50)
 const giant=base('flamengo',12,50)
 assert.equal(playerOverall(small),playerOverall(giant))
 const a=careerRoleThresholds(small), b=careerRoleThresholds(giant)
 assert.ok(b.dispute>a.dispute&&b.starter>a.starter)
 const first=resolveRoleDecision({...giant,pendingRoleDecision:true,coachTrust:b.dispute-15},'disputar')
 const cautious=resolveRoleDecision({...giant,pendingRoleDecision:true,coachTrust:b.dispute-15},'reserva')
 assert.equal(first.squadRole,'disputa')
 assert.equal(cautious.squadRole,'reserva')
 const eliteStarter=resolveRoleDecision({...giant,pendingRoleDecision:true,coachTrust:b.starter},'disputar')
 assert.equal(eliteStarter.squadRole,'titular')
 assert.deepEqual(careerRoleThresholds({...giant,mode:'carreira'}),{dispute:52,starter:80})
 assert.deepEqual(careerRoleThresholds({...giant,age:29}),{dispute:52,starter:80})
 const old=rapidCompetition({...giant,decisionLimit:undefined},.52,50,'reserva')
 assert.deepEqual([old.rotation,old.minutes,old.finishing,old.individualChance],[0,0,1,0])
})

test('em 96 sementes pareadas o jovem reserva joga e marca menos na elite, sem gol pessoal fora de campo',t=>{
 const stats=()=>({appearances:0,minutes:0,starts:0,goals:0,played:0,featuredGoals:0})
 const counts={small:stats(),giant:stats(),prepared:stats()}
 let sameAction=0,pairedPlay=0,bothPlay=0
 for(let seed=1;seed<=96;seed++){
  const entries=[['small','criciuma',39,false],['giant','flamengo',39,false],['prepared','flamengo',76,true]]
   .map(([group,id,trust,trained])=>{const state=base(id,seed,trust,trained);return {group,id,state,match:rapidSeasonMatch(state)}})
  const common=entries[0].match.options.filter(option=>entries[1].match.options.some(other=>other.id===option.id))
  const paired=bestAction(common)
  const tactic={}
  for(const {group,id,state,match} of entries){
   assert.ok(match,[seed,id])
   assert.deepEqual(rapidSeasonMatch(JSON.parse(JSON.stringify(state))),match)
   const action=match.kind==='automatic'?'automatico':match.options.some(option=>option.id===paired)?paired:bestAction(match.options)
   assert.ok(action,[seed,id])
   tactic[group]=action
   const next=resolveRapidSeasonMatch(state,action)
   const record=next.seasonHistory.at(-1), result=next.matchHistory.at(-1)
   const row=counts[group]
   row.appearances+=record.matches;row.minutes+=record.minutes;row.starts+=record.starts;row.goals+=record.goals
   row.featuredGoals+=result.playerGoals
   if(match.kind==='automatic'){
    assert.equal(result.playerGoals+result.playerAssists,0,[seed,group])
    assert.ok(next.coachTrust<=state.coachTrust+1,[seed,group])
    assert.ok(result.line.every(line=>line.scorer!=='athlete'&&!line.assisted),[seed,group])
   }else row.played++
   assert.equal(result.playerGoals,result.line.filter(line=>line.scorer==='athlete').length)
   assert.ok(result.playerGoals<=result.scoreUs&&result.playerGoals<=record.goals)
   assert.ok(result.playerGoals<=record.leagueProduction.goals&&result.playerAssists<=record.leagueProduction.assists)
   assert.ok(record.leagueProduction.goals<=record.goals&&record.leagueProduction.assists<=record.assists)
   assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  }
  if(tactic.small===tactic.giant)sameAction++
  if(tactic.small!=='automatico'&&tactic.giant!=='automatico'){
   bothPlay++
   if(tactic.small===tactic.giant)pairedPlay++
  }
 }
 // Club/score-specific scenes may have no overlap. The separately controlled same-shot
 // test below still compares 256 identical decisions and isolates elite pressure.
 assert.ok(bothPlay>=3&&pairedPlay>=1,JSON.stringify({bothPlay,pairedPlay}))
 for(const key of ['appearances','minutes','starts','goals','played','featuredGoals']){
  assert.ok(counts.small[key]>counts.giant[key]&&counts.prepared[key]>counts.giant[key],JSON.stringify(counts))
 }
 assert.ok(counts.giant.goals>0&&counts.giant.appearances>0,JSON.stringify(counts))
 t.diagnostic(JSON.stringify({counts,sameAction,bothPlay,pairedPlay}))
})

test('o mesmo chute e adversário podem ser mais difíceis na elite, mas ainda dão gol; passe nunca vira gol pessoal',()=>{
 const small=base('criciuma',5),giant=base('flamengo',5)
 const fullSeason={age:20,season:4,clubMatches:38,matches:38,gamesMissed:0}
 let minor=0,major=0
 for(let seed=1;seed<=256;seed++){
  const f={...createFixture(Math.imul(seed,0x9e3779b1),4,'Criciúma',2,'criciuma'),moment:2,distanceScenario:true}
  const result=(state,action)=>previewFixtureMoment({...state,seasonHistory:[fullSeason]},f,action)
  const low=result(small,'chutar-de-longe'),high=result(giant,'chutar-de-longe')
  minor+=Number(low.line[0].scorer==='athlete');major+=Number(high.line[0].scorer==='athlete')
  assert.ok(!high.scoreUs||low.scoreUs)
  const pass=result(giant,'tocar-na-infiltracao').line[0]
  assert.notEqual(pass.scorer,'athlete')
 }
 assert.ok(minor>major&&major>0,{minor,major})
})
