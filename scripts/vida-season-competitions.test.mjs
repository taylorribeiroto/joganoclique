import assert from 'node:assert/strict'
import test from 'node:test'
import { CLUBS,clubById } from '../src/vida-de-craque/clubs.ts'
import { createCareer, acknowledgeNews,rapidSeasonOffice,resolveRapidSeasonOffice,rapidSeasonMatch,resolveRapidSeasonMatch,resolveRapidSeasonPersonal,resolveRoleDecision,validCareer } from '../src/vida-de-craque/engine.ts'
import { createSeasonReport } from '../src/vida-de-craque/progression.ts'
import { leagueStandings,saveLeagueSnapshot,validLeagueSnapshot } from '../src/vida-de-craque/league-standings.ts'
import { eligibleForSeniorCall,simulateNationalCampaign,validNationalCampaign } from '../src/vida-de-craque/national-competitions.ts'
import { nationalCallNews } from '../src/vida-de-craque/national-teams.ts'
import { rapidSeasonPersonal } from '../src/vida-de-craque/rapid-season.ts'

test('liga inteira respeita classificação e totais de partidas, inclusive com cadastros de tamanho ímpar',()=>{
 for(const id of ['flamengo','benfica','bayern','mls-vancouver','kor-seoul']){
  const team=clubById(id)
  assert.ok(team,id)
  const roster=CLUBS.filter(x=>x.league===team.league)
  for(const outcome of ['Campeão','Permaneceu','Rebaixado'])for(let seed=1;seed<=90;seed++){
   const featured={opponent:roster.find(x=>x.id!==id).name,we:seed%3,they:(seed+1)%3,round:5}
   const table=saveLeagueSnapshot({league:team.league,season:7,seed,team,roster,rounds:38,outcome,relegation:true,featured})
   assert.ok(validLeagueSnapshot(table))
   assert.deepEqual(table.featured,featured)
   const rows=leagueStandings(table)
   const place=rows.findIndex(x=>x.club===team.name)+1
   assert.equal(rows.length,roster.length)
   assert.ok(outcome==='Campeão'?place===1:outcome==='Rebaixado'?place>rows.length-table.relegationPlaces:place>1&&place<=rows.length-table.relegationPlaces,[id,seed,outcome,place])
   const total=(key)=>rows.reduce((sum,x)=>sum+x[key],0)
   assert.equal(total('goals'),total('conceded'))
   assert.equal(total('win'),total('loss'))
   assert.equal(total('draw')%2,0)
   assert.ok(rows.every(x=>x.played===38&&x.win+x.draw+x.loss===x.played&&x.points===3*x.win+x.draw))
   assert.ok(rows.slice(1).every((x,i)=>x.points<=rows[i].points))
   if(seed===1)assert.deepEqual(leagueStandings(JSON.parse(JSON.stringify(table))),rows)
  }
 }
})

test('o Rápido grava uma tabela com o mesmo placar da rodada e sem alterar o total de épocas',()=>{
 let c=createCareer('Taylor','Centroavante','rapido',4,'Taylor','Direita',9,'flamengo','Brasil',16)
 c=acknowledgeNews(resolveRoleDecision(c,'disputar'))
 const life=rapidSeasonPersonal(c)
 if(life)c=acknowledgeNews(resolveRapidSeasonPersonal(c,0))
 const office=rapidSeasonOffice(c)
 if(office)c=acknowledgeNews(resolveRapidSeasonOffice(c,0))
 const fixture=rapidSeasonMatch(c)
 assert.ok(fixture)
 const closed=resolveRapidSeasonMatch(c,fixture.options[0]?.id??'automatico')
 assert.equal(closed.year,c.year+1)
 const report=closed.seasonReports.at(-1)
 const spot=closed.pressMatches.at(-1)
 assert.ok(validCareer(JSON.parse(JSON.stringify(closed))))
 assert.ok(validLeagueSnapshot(report.leagueTable))
 assert.deepEqual(report.leagueTable.featured,{opponent:spot.opponent,we:spot.scoreUs,they:spot.scoreThem,round:spot.round,contributions:Math.min(spot.scoreUs,spot.playerGoals+spot.playerAssists)})
 assert.equal(leagueStandings(report.leagueTable).find(row=>row.club===report.club).played,closed.seasonHistory.at(-1).calendar.league)
})

const summary={season:5,age:20,club:'Benfica',matches:29,goals:14,assists:6,minutes:2150,champion:false,salary:0}
test('seleção combina geral, minutos, produção e fama; torneio não é disputado todo ano',()=>{
 const c=createCareer('Taylor','Centroavante','rapido',31,'Taylor','Direita',9,'benfica','Brasil',16)
 assert.equal(eligibleForSeniorCall(c,summary,'Brasil',55,8,0),false)
 assert.equal(eligibleForSeniorCall(c,{...summary,minutes:170},'Brasil',95,9.5,0),false)
 assert.equal(eligibleForSeniorCall(c,summary,'Brasil',73,7,.5),false)
 assert.equal(eligibleForSeniorCall({...c,fame:150},summary,'Brasil',73,7,.5),true)
 const cup=simulateNationalCampaign(c,summary,'Brasil',86)
 assert.ok(validNationalCampaign(cup))
 assert.equal(cup.tournament,'Copa do Mundo')
 assert.ok(cup.matches.every(m=>!m.scored||m.we>0&&m.played))
 assert.equal(cup.country,'Brasil')
 assert.equal(cup.matches.filter(m=>m.stage==='Fase de grupos').length,3)
 assert.equal(simulateNationalCampaign(c,{...summary,season:7},'Portugal',86).tournament,'Eurocopa')
 assert.equal(simulateNationalCampaign(c,{...summary,season:7},'Brasil',86).tournament,'Copa América')
 assert.equal(simulateNationalCampaign(c,{...summary,season:8},'Brasil',86),undefined)
})

test('relatório usa seleção de origem mesmo jogando fora e registra copas sem alterar artilharia ou troféus do clube',()=>{
 const c=createCareer('Taylor','Centroavante','rapido',31,'Taylor','Direita',9,'benfica','Brasil',16)
 const stats=Object.fromEntries(Object.keys(c.stats).map(stat=>[stat,93]))
 const report=createSeasonReport({...c,stats,fame:120},summary)
 assert.equal(report.calledUp,true)
 assert.equal(report.nationalTeam,'Brasil')
 assert.ok(validNationalCampaign(report.nationalCampaign))
 assert.ok(!report.competitions.some(t=>t.name==='Copa do Mundo'))
 assert.match(nationalCallNews(c,report).summary,/Copa do Mundo/)
 const academy=createSeasonReport(c,{...summary,age:18,squadTrack:'academy',calendar:{league:28,cup:4,continental:0}})
 const senior=createSeasonReport(c,{...summary,age:18,squadTrack:'senior',calendar:{league:34,cup:4,continental:2}})
 assert.equal(academy.stage,'Sub-20')
 assert.ok(academy.competitions.some(t=>t.name==='Copa Sub-20'))
 assert.equal(senior.stage,'Profissional')
 assert.ok(!senior.competitions.some(t=>t.name.endsWith('Sub-20')))
 assert.equal(senior.competitions[0].name,'Liga Portugal')
})

test('classificação incorpora gols em placares preservados e estima a força pela produção pelo clube',async()=>{
 const {recordedLeaguePoints}=await import('../src/vida-de-craque/league-standings.ts')
 const team=clubById('flamengo')
 const roster=CLUBS.filter(x=>x.league===team.league)
 const [a,b]=roster.filter(x=>x.id!==team.id)
 const base={league:team.league,season:3,team,roster,rounds:38,outcome:'Permaneceu',relegation:true,
  featured:{opponent:a.name,we:2,they:1,round:5,contributions:1},
  scoringMatch:{opponent:b.name,we:2,they:2,round:8,contributions:2}}
 assert.equal(recordedLeaguePoints(base.featured),2)
 assert.equal(recordedLeaguePoints(base.scoringMatch),1)
 let helped=0
 for(let seed=1;seed<=20;seed++){
  const low=saveLeagueSnapshot({...base,seed,athlete:{goals:0,assists:0,minutes:10}})
  const high=saveLeagueSnapshot({...base,seed,athlete:{goals:28,assists:12,minutes:2530}})
  const row=s=>leagueStandings(s).find(x=>x.club===team.name)
  assert.ok(high.athlete.edge>low.athlete.edge)
  assert.deepEqual(high.scoringMatch,base.scoringMatch)
  assert.equal(row(high).played,38)
  if(row(high).points>row(low).points)helped++
 }
 assert.ok(helped>=10,'a produção tem influência, mas não determina a classificação sozinha')
})
