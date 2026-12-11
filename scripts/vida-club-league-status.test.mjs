import assert from 'node:assert/strict'
import test from 'node:test'
import {clubById,CLUBS} from '../src/vida-de-craque/clubs.ts'
import {leagueStandings,saveLeagueSnapshot} from '../src/vida-de-craque/league-standings.ts'
import {clubLeagueStatus} from '../src/vida-de-craque/club-league-status.ts'

const competition=(name='Brasileirão',result='Permaneceu')=>({name,result,champion:result==='Campeão'})
const report=(club,season,others={})=>({club,season,age:21,stage:'Profissional',minutes:1200,averageRating:6.8,
 competitions:[competition()],awards:[],calledUp:false,headline:'Balanço',squadRole:'disputa',leagueStatus:'Permaneceu',...others})
const input=(clubId,rows=[],more={})=>({clubId,club:clubById(clubId).name,year:5,completed:false,seasonReports:rows,...more})
const snapshot=(clubId,season,outcome='Permaneceu')=>{
 const team=clubById(clubId)
 return saveLeagueSnapshot({league:team.league,season,seed:408,team,roster:CLUBS,
  rounds:38,outcome,relegation:team.league==='Brasileirão'})
}

test('sem temporada encerrada no clube atual: mostra liga, não herda posição de outro clube nem prevê a rodada',()=>{
 const view=clubLeagueStatus(input('flamengo',[report('Fluminense',5,{leaguePosition:6}),report('Flamengo',6,{leaguePosition:1})]))
 assert.equal(view.league,'Brasileirão')
 assert.equal(view.season,undefined)
 assert.equal(view.position,undefined)
 assert.equal(view.banner,undefined)
})

test('saves antigos sem posição explícita usam precisamente o snapshot disponível, sem ranking de outros clubes',()=>{
 const table=snapshot('flamengo',4)
 const view=clubLeagueStatus(input('flamengo',[report('Flamengo',4,{leagueTable:table})]))
 const storedRows=leagueStandings(table)
 assert.equal(view.position,storedRows.findIndex(x=>x.club==='Flamengo')+1)
 assert.equal(view.total,storedRows.length)
 assert.equal(view.season,4)
 assert.equal(Object.hasOwn(view,'rows'),false)
})

test('o resultado recente sem posição não ganha colocação antiga com a data errada; posição salva sem total continua legível',()=>{
 const a=report('Flamengo',3,{leagueTable:snapshot('flamengo',3),leaguePosition:5})
 const b=report('Flamengo',5)
 const view=clubLeagueStatus(input('flamengo',[a,b]))
 assert.equal(view.position,undefined)
 assert.equal(view.season,5)
 assert.equal(clubLeagueStatus(input('flamengo',[a,{...b,leaguePosition:7}])).position,7)
})

test('mostra proximidade da zona histórica sem projetar a temporada em andamento',()=>{
 const table=snapshot('flamengo',5)
 const lastSafe=table.clubs.length-table.relegationPlaces
 const near=clubLeagueStatus(input('flamengo',[report('Flamengo',5,{leagueTable:table,leaguePosition:lastSafe})]))
 assert.equal(near.banner.label,'Terminou perto da zona')
 assert.equal(near.banner.tone,'warning')
 assert.match(near.banner.detail,/1 posição acima/)
 const well=clubLeagueStatus(input('flamengo',[report('Flamengo',5,{leagueTable:table,leaguePosition:2})]))
 assert.equal(well.banner.label,'Fora da zona no fechamento')
})

test('liga atual muda, mas a colocação e o resultado permanecem associados à divisão em que foram registrados',()=>{
 const table=snapshot('flamengo',5,'Rebaixado')
 const fallen=clubLeagueStatus(input('flamengo',[report('Flamengo',5,{leagueTable:table,leaguePosition:table.clubs.length,leagueStatus:'Rebaixado',
  divisionMove:{from:'Brasileirão',to:'Série B'}})],{brazilDivisions:{flamengo:'Série B'}}))
 assert.equal(fallen.league,'Série B')
 assert.equal(fallen.reportLeague,'Brasileirão')
 assert.equal(fallen.banner.label,'Rebaixamento confirmado')
 const before=CLUBS.find(c=>c.league==='Série B')
 const second=clubLeagueStatus(input(before.id,[report(before.name,5,{competitions:[competition('Série B')],leaguePosition:2})]))
 assert.equal(second.banner.label,'Brigou pelo acesso')
 const promoted=clubLeagueStatus(input(before.id,[report(before.name,5,{competitions:[competition('Série B','Campeão')],leaguePosition:1,leagueStatus:'Campeão',
  divisionMove:{from:'Série B',to:'Brasileirão'}})],{brazilDivisions:{[before.id]:'Brasileirão'}}))
 assert.equal(promoted.league,'Brasileirão')
 assert.equal(promoted.reportLeague,'Série B')
 assert.equal(promoted.banner.label,'Acesso confirmado')
})

test('participação continental só aparece com competição confirmada no relatório',()=>{
 const close=report('Flamengo',5,{leaguePosition:2})
 assert.equal(clubLeagueStatus(input('flamengo',[close])).continental,undefined)
 const withContinental={...close,competitions:[...close.competitions,competition('Copa Continental Sul-Americana','Participação')]}
 assert.equal(clubLeagueStatus(input('flamengo',[withContinental])).continental.result,'Participação')
 assert.equal(clubLeagueStatus(input('flamengo',[withContinental],{completed:true})).inProgress,false)
})

test('a margem no corte vem exclusivamente do fechamento e não inclui uma tabela',()=>{
 const table=snapshot('flamengo',5,'Rebaixado')
 const rows=leagueStandings(table)
 const safe=rows[rows.length-table.relegationPlaces-1]
 const own=rows.find(x=>x.club==='Flamengo')
 const view=clubLeagueStatus(input('flamengo',[report('Flamengo',5,{leagueTable:table,leagueStatus:'Rebaixado'})]))
 assert.equal(view.margin.type,'below')
 assert.equal(view.margin.points,Math.max(0,safe.points-own.points))
 assert.equal(view.margin.games,own.played)
 assert.equal(view.margin.cutPoints,safe.points)
 assert.equal(view.nextFixture,undefined)
 assert.equal(view.rows,undefined)
})
test('jogo em destaque informa apenas adversário real e competição; não confunde copa com liga',()=>{
 const next={club:'Flamengo',opponent:'Fluminense',season:6,finished:false}
 assert.deepEqual(clubLeagueStatus(input('flamengo',[],{pendingFixture:next})).nextFixture,{opponent:'Fluminense',season:6,kind:'league'})
 assert.equal(clubLeagueStatus(input('flamengo',[],{pendingFixture:{...next,competition:'cup'}})).nextFixture.kind,'cup')
 for(const patch of [{club:'Cruzeiro'},{finished:true},{season:4}]){
  assert.equal(clubLeagueStatus(input('flamengo',[],{pendingFixture:{...next,...patch}})).nextFixture,undefined)
 }
})
