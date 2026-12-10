import test from 'node:test'
import assert from 'node:assert/strict'
import { clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer, random, validCareer } from '../src/vida-de-craque/engine.ts'
import { createSeasonReport } from '../src/vida-de-craque/progression.ts'
import { leagueProductionAwards, simulatedLeagueLeaders } from '../src/vida-de-craque/season-awards.ts'
import { leagueRounds, simulateSeason } from '../src/vida-de-craque/season-simulation.ts'

const base={season:7,age:23,club:'Flamengo',matches:45,goals:30,assists:21,champion:false,salary:0}
const awards=['Artilheiro da temporada','Líder de assistências']

test('na mesma divisão a liderança não muda por camisa, título ou copa; cada edição tem rivais próprios',()=>{
 const seed=55,flamengo=clubById('flamengo'),vitoria=clubById('vitoria')
 const leaders=simulatedLeagueLeaders(seed,base.season,flamengo.league,base.age)
 const below={...base,leagueProduction:leaders,champion:true}
 assert.deepEqual(leagueProductionAwards(seed,below,flamengo),[])
 const ahead={...base,leagueProduction:{goals:leaders.goals+1,assists:leaders.assists+1}}
 assert.deepEqual(leagueProductionAwards(seed,ahead,flamengo),awards)
 assert.deepEqual(leagueProductionAwards(seed,{...ahead,club:'Vitória'},vitoria),awards)
 assert.deepEqual(leagueProductionAwards(seed,base,flamengo),[])
 const editions=Array.from({length:30},(_,i)=>simulatedLeagueLeaders(seed,i+1,'Brasileirão',23))
 assert.ok(new Set(editions.map(x=>x.goals)).size>3)
 assert.ok(new Set(editions.map(x=>x.assists)).size>3)
 let small=0,elite=0
 for(let i=1;i<=100;i++){
  const sample={...base,season:i,leagueProduction:{goals:19,assists:11}}
  small+=leagueProductionAwards(seed,sample,clubById('criciuma')).length
  elite+=leagueProductionAwards(seed,sample,flamengo).length
 }
 assert.ok(small>elite,{small,elite})
})

test('transferência soma números da mesma liga mas não mistura divisões; prêmio da base é separado',()=>{
 const seed=12
 const top=simulatedLeagueLeaders(seed,base.season,'Brasileirão',base.age)
 const second=simulatedLeagueLeaders(seed,base.season,'Série B',base.age)
 const first={club:'Vitória',matches:15,minutes:1200,goals:top.goals,assists:top.assists,leagueProduction:top}
 const last={club:'Flamengo',matches:17,minutes:1300,goals:1,assists:1,leagueProduction:{goals:1,assists:1}}
 assert.deepEqual(leagueProductionAwards(seed,{...base,clubSpells:[first,last]}),awards)
 assert.deepEqual(leagueProductionAwards(seed,{...base,clubSpells:[{...first,club:'Criciúma',leagueProduction:second},last]}),[])
 const career=createCareer('Gabriel','Centroavante','rapido',seed,'GABI','Direita',9,'flamengo','Brasil',16)
 assert.ok(validCareer(JSON.parse(JSON.stringify(career))))
 const youth={...base,age:16,goals:35,assists:22,leagueProduction:{goals:31,assists:20}}
 const report=createSeasonReport(career,youth)
 assert.ok(report.awards.includes('Artilheiro da base'))
 assert.ok(!report.awards.includes('Artilheiro da temporada'))
})

test('simulação separa produção da liga, copas e continental em todos os segmentos',()=>{
 const input={age:25,role:'titular',quality:.92,fitness:92,discipline:91,clubLeague:'Brasileirão',clubTier:4,trust:90,goalsPer90:.65,assistsPer90:.27}
 let different=0
 for(let seed=1;seed<=100;seed++){
  const full=simulateSeason(input,random(seed))
  const first=simulateSeason({...input,segment:'first'},random(seed))
  const last=simulateSeason({...input,segment:'second'},random(seed))
  assert.equal(full.calendar.league,leagueRounds('Brasileirão',25))
  for(const metric of ['goals','assists']){
   assert.equal(full.leagueProduction[metric],first.leagueProduction[metric]+last.leagueProduction[metric])
   assert.ok(full.leagueProduction[metric]<=full[metric])
  }
  if(full.goals>full.leagueProduction.goals)different++
 }
 assert.ok(different>60,{different})
})

test('os líderes da MLS e da liga saudita têm faixas próprias no calendário de 34 rodadas',()=>{
 for(const [league,min,max] of [['MLS',23,30],['Saudi Pro League',25,35]]){
  const editions=Array.from({length:96},(_,i)=>simulatedLeagueLeaders(77,i+1,league,27))
  assert.ok(Math.min(...editions.map(x=>x.goals))>=min)
  assert.ok(Math.max(...editions.map(x=>x.goals))<=max)
  assert.ok(new Set(editions.map(x=>x.goals)).size>=5)
 }
})
