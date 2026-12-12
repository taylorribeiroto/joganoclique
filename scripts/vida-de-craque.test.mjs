import './vida-career-entry.test.mjs'
import './vida-rapid-compact.test.mjs'
import './vida-commercial-window-card.test.mjs'
import './vida-career-pillars.test.mjs'
import "./vida-social-network.test.mjs"
import "./vida-public-reputation.test.mjs"
import './vida-off-pitch-media.test.mjs'
import './vida-wealth-lifestyle.test.mjs'
import './vida-personal-team.test.mjs'
import './vida-season-finance-review.test.mjs'
import './vida-season-money.test.mjs'
import './vida-private-social.test.mjs'
import './vida-investment-portfolio.test.mjs'
import './vida-romance-legacy.test.mjs'
import './vida-life-legacy.test.mjs'
import './vida-personality-growth.test.mjs'
import './vida-career-headlines.test.mjs'
import './vida-decision-receipt.test.mjs'
import './vida-conduct.test.mjs'
import './vida-field-career.test.mjs'
import './vida-professional-arcs.cases.mjs'
import './vida-health-balance.cases.mjs'
import './vida-recruitment.cases.mjs'
import './vida-contract-negotiation.test.mjs'
import './vida-progression-curve.cases.mjs'
import './vida-chronology.cases.mjs'
import './vida-season-competitions.test.mjs'
import './vida-express-career.test.mjs'
import './vida-bench-conversation.cases.mjs'
import './vida-post-match-press.test.mjs'
import './vida-offline-audit.cases.mjs'
import './vida-market-realism.cases.mjs'
import './vida-veteran-renewal.test.mjs'
import './vida-league-awards.cases.mjs'
import './vida-rapid-dismissal.cases.mjs'
import './vida-rapid-signatures.cases.mjs'
import './vida-rapid-competition.cases.mjs'
import './vida-legacy-shirt.cases.mjs'
import './vida-rapid-season.cases.mjs'
import './vida-rapid-sprint.cases.mjs'
import './vida-rapid-life.cases.mjs'
import './vida-press-language.cases.mjs'
import './vida-transfer-currency.cases.mjs'
import './vida-renowned-agents.test.mjs'
import './vida-press-auto.test.mjs'
import './vida-national-moments.test.mjs'
import './vida-health-stories.cases.mjs'
import './vida-debut-memory.test.mjs'
import './vida-trophy-moment.test.mjs'
import './vida-club-arrival.cases.mjs'
import './vida-story-life.cases.mjs'
import './vida-de-craque-story-market.cases.mjs'
import './vida-story-schedule.cases.mjs'
import './vida-story-football.cases.mjs'
import './vida-club-crests.cases.mjs'
import './vida-starter-balance.cases.mjs'
import './vida-veteran-development.cases.mjs'
import './vida-country-flags.cases.mjs'
import './vida-training-habits.cases.mjs'
import './vida-lifestyle.cases.mjs'
import './vida-de-craque-national.cases.mjs'
import './vida-editorial.test.mjs'
import './vida-career-entry.cases.mjs'
import './vida-sponsorship.test.mjs'
import './vida-de-craque-economy.cases.mjs'
import './vida-de-craque-rival.cases.mjs'
import './vida-contextual.test.mjs'
import './vida-context-flow.cases.mjs'
import './vida-de-craque-veterans.test.mjs'
import './vida-timed-decisions.cases.mjs'
import './vida-de-craque-market.cases.mjs'
import * as legacyFixtureModule from '../src/vida-de-craque/matches.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer as engineCreateCareer, continueVeteran, retireCareer, updateMarketValue, playerOverall, activeRecovery, recoveryOverallLoss, currentEvent, QUICK_EVENTS, decide, acknowledgeNews, totalSteps, EVENTS, MODES, validCareer, outcome, FEET, POSITIONS, positionInfo, shirtLabel, finishAutomaticMatch, resolveFixture, resolveMarket, resolveRoleDecision, roleName, generateMarket, choiceHeadline, AGENT_OPTIONS, agentEvent } from '../src/vida-de-craque/engine.ts'
import { simulateSeason } from "../src/vida-de-craque/season-simulation.ts"
import { FOOTBALL_EVENTS, FOOTBALL_PLANS, eligibleFootballEvents, footballRole } from "../src/vida-de-craque/football-decisions.ts"
import { random, DILEMMAS, activateDilemmas, mediaReaction as reactionText } from "../src/vida-de-craque/engine.ts"
import { buildLegacy, careerChallenge, legacyShareText } from "../src/vida-de-craque/legacy-data.ts"
import { readCareerChallenge } from "../src/vida-de-craque/challenge.ts"
import { fameRating, prestigeRating, careerRoleThresholds, mediaReaction } from "../src/vida-de-craque/engine.ts"
import { VARIED_EVENTS, fitsTrajectory } from "../src/vida-de-craque/varied-events.ts"
import { CLUBS, STARTER_CLUB_IDS, COUNTRIES, leaguesForCountry, clubsForLeague, starterClubs, clubDifficulty, clubById, MIXED_BRAZIL_LEAGUE, starterLeagueForCountry } from '../src/vida-de-craque/clubs.ts'
const rawCareer=(...args)=>({...engineCreateCareer(...args),veteranExtension:false})
const createCareer=(...args)=>resolveRoleDecision(rawCareer(...args),'disputar')
const ready=(c)=>c.pendingRoleDecision?resolveRoleDecision(c,'disputar'):c
// Fixtures que começam em plena carreira carregam o relâmpago já jogado.
const playedQuick={age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'}
test('três modos possuem durações crescentes',()=>{
 assert.deepEqual(MODES.map(m=>m.steps),[17,19,22])
})
test('toda modalidade chega à aposentadoria com escolhas válidas',()=>{
 for(const mode of MODES){
  let c=createCareer('Jogador Teste','Meia',mode.id,123456)
  let turns=0
  while(!c.completed){
   while(c.pendingFixture)c=resolveFixture(c,['atacar','equilibrar','segurar'][c.pendingFixture.moment])
   if(c.pendingMarket) c=resolveMarket(c,c.pendingMarket.offers[turns%c.pendingMarket.offers.length].id)
   c=ready(c)
   const ev=currentEvent(c)
   assert.ok(ev.choices.length>=2)
   c=decide(c,turns%ev.choices.length)
   turns++
   assert.ok(turns<=mode.steps)
   assert.ok(Object.values(c.stats).every(n=>n>=0&&n<=100))
   assert.ok(c.money>=0)
  }
  assert.equal(turns,mode.steps)
  assert.equal(c.age,34)
  assert.ok(c.history.length>=Math.min(120,turns+17) && c.history.length<=120)
  assert.equal(c.matchHistory.length,17)
  assert.equal(c.seasonHistory.length,17)
  assert.ok(c.legacy)
  assert.equal(c.legacy,outcome(c))
  assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 }
})
test('mesma semente e decisões garantem carreira reproduzível',()=>{
 let a=createCareer('Ana','Atacante','rapido',42)
 let b=createCareer('Ana','Atacante','rapido',42)
 for(let i=0;i<18;i++){
   while(a.pendingFixture){const tactic=['atacar','equilibrar','segurar'][a.pendingFixture.moment];a=resolveFixture(a,tactic);b=resolveFixture(b,tactic)}
   if(a.pendingMarket){const offer=a.pendingMarket.offers[i%5].id;a=resolveMarket(a,offer);b=resolveMarket(b,offer)}
   a=ready(a);b=ready(b)
   assert.equal(currentEvent(a).id,currentEvent(b).id)
   a=decide(a,i%currentEvent(a).choices.length)
   b=decide(b,i%currentEvent(b).choices.length)
 }
 assert.deepEqual(a,b)
})
test('escolhas alteram o futuro e decisões inválidas não avançam',()=>{
 const base=createCareer('Bia','Goleiro','rapido',555)
 assert.throws(()=>decide(base,100),/inválida/)
 const a=decide(base,0),b=decide(base,1)
 assert.notDeepEqual(a.stats,b.stats)
 assert.equal(base.phase,0)
 assert.equal(a.phase,1)
})
test('salvamentos malformados são rejeitados',()=>{
 assert.equal(validCareer(null),false)
 assert.equal(validCareer({version:1}),false)
 const c=createCareer('C','Defensor','rapido',1)
 assert.equal(validCareer({...c,stats:{...c.stats,talento:999}}),false)
 assert.equal(validCareer({...c,phase:999}),false)
})

test('posições detalhadas são únicas e possuem perfis de desempenho',()=>{
  assert.equal(new Set(POSITIONS.map(p=>p.name)).size,POSITIONS.length)
  assert.ok(POSITIONS.some(p=>p.name==='Volante'))
  assert.ok(POSITIONS.some(p=>p.name==='Ponta esquerda'))
  assert.ok(POSITIONS.some(p=>p.name==='Ponta direita'))
  assert.ok(POSITIONS.some(p=>p.name==='Centroavante'))
  assert.ok(POSITIONS.every(p=>p.goals>=0&&p.assists>=0))
  assert.equal(positionInfo('Atacante').name,'Centroavante')
  assert.equal(positionInfo('Meia').name,'Meia central')
})
test('camisa, numero e perna dominante persistem no save',()=>{
  for(const foot of FEET){
    const c=createCareer('Gabriel Silva','Ponta esquerda','rapido',77,'G. SILVA',foot,11)
    assert.equal(c.shirtName,'G. SILVA')
    assert.equal(c.dominantFoot,foot)
    assert.equal(c.shirtNumber,11)
    assert.equal(c.position,'Ponta esquerda')
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
    const later=decide(c,0)
    assert.equal(later.shirtName,'G. SILVA')
    assert.equal(later.dominantFoot,foot)
    assert.equal(later.shirtNumber,11)
  }
  assert.equal(shirtLabel('Gabriel','<M>'), 'M')
})
test('posição modifica produção de gols sem destruir compatibilidade',()=>{
  let goal=createCareer('G','Goleiro','rapido',999)
  let center=createCareer('A','Centroavante','rapido',999)
  for(let i=0;i<18;i++){
    while(goal.pendingFixture)goal=resolveFixture(goal,'equilibrar')
    while(center.pendingFixture)center=resolveFixture(center,'equilibrar')
    if(goal.pendingMarket)goal=resolveMarket(goal,'stay')
    if(center.pendingMarket)center=resolveMarket(center,'stay')
    goal=ready(goal);center=ready(center)
    goal=decide(goal,i%currentEvent(goal).choices.length);center=decide(center,i%currentEvent(center).choices.length)
  }
  assert.ok(center.goals>goal.goals)
  const old=createCareer('Legado','Meia','rapido',3)
  delete old.shirtName
  delete old.dominantFoot
  delete old.shirtNumber
  assert.equal(validCareer(old),true)
  assert.doesNotThrow(()=>decide(old,0))
})

test('quatro janelas de transferências reduzem cliques em novas carreiras',()=>{
  for(const mode of MODES){
    let c=createCareer('Lateral','Lateral esquerdo',mode.id,192837)
    let seasons=0,offers=0,transfers=0
    while(!c.completed){
      assert.equal(c.pendingFixture,undefined,'temporada deve ser simulada sem partida manual')
      assert.equal(c.matchHistory.length,seasons,'um resultado automatico por temporada')
      if(c.pendingMarket){
        const market=c.pendingMarket
        assert.equal(market.season,seasons)
        assert.ok([3,4].includes(market.offers.length))
        assert.equal(new Set(market.offers.map(o=>o.club)).size,market.offers.length)
        assert.equal(market.offers[0].id,'stay')
        assert.ok(market.offers.slice(1).every(o=>o.salary>0&&o.bonus>=0))
        assert.equal(decide(c,0),c,'não pode avançar sem escolher oferta')
        assert.throws(()=>resolveMarket(c,'clube-inexistente'),/inválida/)
        c=resolveMarket(c,market.offers[1].id)
        assert.equal(c.club,market.offers[1].club)
        assert.equal(c.monthlySalary,market.offers[1].salary)
        assert.equal(c.pendingMarket,undefined)
        assert.equal(c.pendingRoleDecision,false)
        c=ready(c)
        offers++
        transfers++
      }
      const previousYear=c.year
      c=decide(c,0)
      if(c.year>previousYear)seasons++
      assert.ok(validCareer(c))
    }
    assert.equal(seasons,17)
    assert.equal(offers,4)
    assert.equal(transfers,4)
    assert.equal(c.seasonHistory.length,17)
    assert.equal(c.age,34)
  }
})
test('renovação mantém clube, aumenta salário e evita nomes repetidos',()=>{
  let c=createCareer('Teste','Volante','rapido',101)
  while(!c.pendingMarket){
    if(c.pendingFixture)c=resolveFixture(c,'equilibrar')
    else c=decide(ready(c),0)
  }
  const club=c.club
  const originalSalary=c.monthlySalary
  const offers=c.pendingMarket.offers
  assert.ok(offers.every(o=>o.id==='stay'||o.club!==club))
  c=resolveMarket(c,'stay')
  assert.equal(c.club,club)
  assert.ok(c.monthlySalary>originalSalary)
  assert.ok(c.history.at(-1).title.includes('Mercado de transferências'))
})
test('mercado preserva escolhas reproduzíveis e saves anteriores',()=>{
  let a=createCareer('A','Meia central','carreira',44)
  let b=createCareer('A','Meia central','carreira',44)
  for(let i=0;i<22;i++){
    while(a.pendingFixture){const tactic=['atacar','equilibrar','segurar'][a.pendingFixture.moment];a=resolveFixture(a,tactic);b=resolveFixture(b,tactic)}
    if(a.pendingMarket){
      assert.deepEqual(a.pendingMarket,b.pendingMarket)
      a=resolveMarket(a,a.pendingMarket.offers[2].id)
      b=resolveMarket(b,b.pendingMarket.offers[2].id)
    }
    a=decide(ready(a),i%currentEvent(a).choices.length);b=decide(ready(b),i%currentEvent(b).choices.length)
  }
  assert.deepEqual(a,b)
  const legacy={...a,pendingMarket:undefined,clubId:undefined,monthlySalary:undefined,seasonHistory:undefined}
  assert.equal(validCareer(legacy),true)
})

test('temporada gera automaticamente resultados, liga, resumo e mercado',()=>{
  let c=createCareer('Teste','Volante','rapido',9876)
  while(!c.pendingMarket)c=decide(ready(c),0)
  assert.equal(c.pendingFixture,undefined)
  assert.equal(c.matchHistory.length,3)
  assert.equal(c.seasonHistory.length,3)
  assert.equal(c.pendingMarket.summary.season,3)
  assert.equal(c.matchHistory[0].standings.length,7)
  assert.ok(c.matchHistory[0].standings.some(r=>r.club===c.club&&r.played>0))
  assert.ok(validCareer(c))
  assert.throws(()=>resolveFixture(c,'atacar'),/Não há partida/)
})
test('save antigo em partida pendente é convertido sem exigir cliques',()=>{
  let c=createCareer('Antigo','Meia','rapido',111)
  while(!c.pendingMarket)c=decide(ready(c),0)
  const finished=c.matchHistory[0]
  const { createFixture }=legacyFixtureModule
  const legacy={...c,pendingMarket:undefined,matchHistory:[],leaguePoints:0,
    pendingFixture:createFixture(c.seed,1,c.club,c.level,c.clubId)}
  assert.ok(validCareer(legacy))
  const recovered=finishAutomaticMatch(legacy)
  assert.equal(recovered.pendingFixture,undefined)
  assert.equal(recovered.matchHistory.length,1)
  assert.ok(recovered.pendingMarket)
  assert.deepEqual(finishAutomaticMatch(recovered),recovered)
  assert.ok(finished)
})

test('permite escolher qualquer clube de base e preserva identidade na carreira',()=>{
  assert.ok(STARTER_CLUB_IDS.length>=10)
  assert.equal(new Set(STARTER_CLUB_IDS).size,STARTER_CLUB_IDS.length)
  for(const id of STARTER_CLUB_IDS){
    const club=clubById(id)
    assert.ok(COUNTRIES.includes(club.country))
    const c=createCareer('Jogador Base','Ponta direita','rapido',24,'J. BASE','Esquerda',7,id)
    assert.equal(c.club,club.name)
    assert.equal(c.clubId,id)
    assert.equal(c.level,club.tier)
    assert.equal(c.monthlySalary,club.salary)
    assert.equal(c.age,16)
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
    const next=decide(c,0)
    assert.equal(next.clubId,id)
    assert.equal(next.club,club.name)
  }
})
test('clube inicial inválido utiliza fallback seguro e nenhuma escolha anterior é perdida',()=>{
  const c=createCareer('Base','Volante','rapido',10,'B','Direita',5,'clube-falso')
  assert.ok(STARTER_CLUB_IDS.includes(c.clubId))
  const legacy=createCareer('Antigo','Meia','rapido',42)
  assert.ok(CLUBS.some(cl=>cl.id===legacy.clubId))
  assert.ok(validCareer(legacy))
})

test('a liga automática e a base padrão correspondem à nacionalidade em todo o catálogo',()=>{
  assert.equal(starterLeagueForCountry('Brasil'),MIXED_BRAZIL_LEAGUE)
  assert.equal(starterLeagueForCountry('Itália'),'Serie A')
  assert.equal(starterLeagueForCountry('Canadá'),'MLS')
  assert.equal(starterLeagueForCountry('País sem liga'),undefined)
  for(const country of COUNTRIES){
    const league=starterLeagueForCountry(country)
    const pool=clubsForLeague(country,league)
    const options=starterClubs(country,league,0,73)
    assert.ok(options.length>0,country+' deve ter opções de base')
    assert.ok(options.every(x=>x.country===country&&pool.includes(x)),country)
    for(const starter of [undefined,'clube-falso']){
      const c=rawCareer('Jogador','Volante','rapido',73,'X','Direita',8,starter,country)
      assert.equal(c.nationality,country)
      assert.ok(pool.some(club=>club.id===c.clubId),country)
    }
  }
  const abroad=rawCareer('Jogador','Volante','rapido',73,'X','Direita',8,'roma','Brasil')
  assert.equal(abroad.nationality,'Brasil')
  assert.equal(abroad.clubId,'roma')
})
test('jornada país, liga e até quatro clubes funciona para todas as ligas',()=>{
  assert.ok(COUNTRIES.length>=8)
  for(const country of COUNTRIES){
    const leagues=leaguesForCountry(country)
    assert.ok(leagues.length>=1)
    for(const league of leagues){
      const pool=clubsForLeague(country,league)
      assert.ok(pool.length>=3, country+' '+league+' precisa de pelo menos 3 clubes')
      const options=starterClubs(country,league,0)
      assert.equal(options.length,Math.min(4,pool.length))
      assert.equal(new Set(options.map(x=>x.id)).size,options.length)
      assert.ok(options.every(x=>x.country===country&&(league===MIXED_BRAZIL_LEAGUE?['Brasileirão','Série B'].includes(x.league):x.league===league)))
      for(const team of options){
        const c=rawCareer('Jogador','Volante','rapido',123,'X','Direita',8,team.id)
        assert.equal(c.club,team.name)
        assert.equal(c.clubId,team.id)
        assert.equal(c.pendingRoleDecision,true)
        assert.equal(c.squadRole,'reserva')
        assert.ok(validCareer(c))
      }
    }
  }
  assert.deepEqual(starterClubs('Brasil','Brasileirão',1),starterClubs('Brasil','Brasileirão',1))
  assert.equal(starterClubs('Brasil','Liga inexistente').length,0)
})
test('reserva, disputa e titularidade mudam confiança e minutos',()=>{
  const base=rawCareer('Teste','Ponta direita','rapido',451,'X','Esquerda',11,'flamengo')
  assert.equal(base.squadRole,'reserva')
  assert.equal(base.pendingRoleDecision,true)
  assert.equal(decide(base,0),base)
  const bench=resolveRoleDecision(base,'reserva')
  const battle=resolveRoleDecision(base,'disputar')
  const premature=resolveRoleDecision(base,'titular')
  assert.equal(bench.squadRole,'reserva')
  assert.equal(battle.squadRole,'reserva')
  assert.ok(battle.coachTrust>bench.coachTrust)
  assert.ok(premature.coachTrust<bench.coachTrust)
  assert.equal(roleName(battle.squadRole),'Reserva')
  const trusted=careerRoleThresholds(base).starter-2
  const star=resolveRoleDecision({...base,coachTrust:trusted},'titular')
  assert.equal(star.squadRole,'titular')
  assert.ok(star.coachTrust>trusted)
  assert.equal(star.pendingRoleDecision,false)
  assert.throws(()=>resolveRoleDecision(star,'disputar'),/Nenhuma decisão/)
  assert.ok(validCareer(star))
  // Uma mesma decisão gera números diferentes em função da posição no elenco.
  const earnSeason=c=>{
    let x=c
    while(x.seasonHistory.length===0&& !x.completed)x=decide(x,0)
    return x.seasonHistory.at(-1)
  }
  assert.ok(earnSeason(star).matches>earnSeason(bench).matches)
})
test('transferência reduz confiança, mas não obriga repetição do diálogo',()=>{
  let c=createCareer('R','Meia central','rapido',991,'R','Direita',10,'santos')
  while(!c.pendingMarket){
    if(c.pendingFixture)c=resolveFixture(c,'equilibrar')
    else c=decide(ready(c),0)
  }
  const choice=c.pendingMarket.offers[1]
  c=resolveMarket(c,choice.id)
  assert.equal(c.club,choice.club)
  assert.equal(c.pendingRoleDecision,false)
  assert.equal(c.roleDecisions,1)
  assert.ok(decide(c,0).phase>c.phase)
  assert.ok(validCareer(c))
})

test('resultado automatico nao exige tatica; transfere e segue a carreira',()=>{
  let c=createCareer('Base','Meia central','rapido',432)
  const decisions=[]
  for(let i=0;i<18;i++){
    if(c.pendingMarket)c=resolveMarket(c,c.pendingMarket.offers[i%c.pendingMarket.offers.length].id)
    c=ready(c)
    assert.equal(c.pendingFixture,undefined)
    decisions.push(c.phase)
    c=decide(c,i%currentEvent(c).choices.length)
    assert.equal(c.pendingFixture,undefined)
    assert.ok(validCareer(c))
  }
  assert.equal(c.matchHistory.length,17)
  assert.ok(c.completed)
  assert.equal(decisions.length,18)
})

test('base, sub-20, profissional e veterano têm relatórios de temporada consistentes',()=>{
  for (const mode of MODES){
    let c=rawCareer('Atleta Teste','Volante',mode.id,9090,'CAMISA','Direita',8,'santos','Brasil')
    c=resolveRoleDecision(c,'disputar')
    for (let i=0;i<MODES.find(m=>m.id===mode.id).steps;i++){
      if(c.pendingMarket)c=resolveMarket(c,c.pendingMarket.offers[i%c.pendingMarket.offers.length].id)
      if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
      c=decide(c,i%currentEvent(c).choices.length)
      assert.ok(validCareer(c))
      assert.equal(c.seasonReports?.length,c.seasonHistory?.length)
    }
    assert.equal(c.seasonReports.length,17)
    assert.equal(c.seasonReports[0].stage,'Sub-17')
    assert.ok(c.seasonReports.some(r=>r.stage==='Profissional'))
    assert.ok(c.seasonReports.some(r=>r.stage==='Veterano'))
    assert.ok(c.seasonReports.every(r=>r.averageRating>=5&&r.averageRating<=9.9))
    assert.ok(c.seasonReports.every(r=>r.competitions.length>=2))
    assert.equal(c.nationalCaps,c.seasonReports.filter(r=>r.calledUp).length)
    assert.ok(c.milestones.some(m=>m.title==='Primeira temporada'))
    assert.ok(c.milestones.some(m=>m.title==='Estreia profissional'))
    assert.equal(c.nationality,'Brasil')
    assert.equal(c.completed,true)
  }
})
test('pós-carreira é uma escolha persistente e não pode repetir',async()=>{
  const {choosePostCareer,careerBadges,POST_CAREERS}=await import('../src/vida-de-craque/progression.ts')
  let c=createCareer('A','Centroavante','rapido',77,'A','Esquerda',9,'flamengo')
  for(let i=0;i<18;i++){
    if(c.pendingMarket)c=resolveMarket(c,'stay')
    if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
    c=decide(c,0)
  }
  assert.equal(c.completed,true)
  assert.equal(POST_CAREERS.length,4)
  assert.throws(()=>choosePostCareer(c,'fake'),/inválida/)
  c=choosePostCareer(c,'tecnico')
  assert.equal(c.postCareer,'Tornar-se treinador')
  assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
  assert.throws(()=>choosePostCareer(c,'base'),/indisponível/)
  assert.ok(careerBadges(c).includes('Carreira encerrada'))
})
test('nacionalidade não é necessariamente o país do clube',()=>{
 const c=rawCareer('Jogador','Meia central','rapido',92,'JOG','Direita',10,'porto','Argentina')
 assert.equal(c.nationality,'Argentina')
 assert.equal(c.club,'Porto')
 assert.ok(validCareer(c))
})

test('eventos de vida são variados, válidos e específicos da fase da carreira',()=>{
 assert.ok(EVENTS.length>=30)
 assert.equal(new Set(EVENTS.map(e=>e.id)).size,EVENTS.length)
 for(const event of EVENTS){
   assert.ok(event.title.length>5)
   assert.ok(event.choices.length>=3)
   assert.ok(event.choices.every(x=>x.label&&x.description&&x.effects))
 }
})

test('idade inicial 16 ou 17 acompanha a carreira ate aposentadoria',()=>{
  for(const age of [16,17]){
    let c=rawCareer('Jovem','Volante','rapido',2027,'J','Direita',8,'santos','Brasil',age)
    assert.equal(c.startAge,age)
    assert.equal(c.age,age)
    assert.equal(c.coachTrust,clubDifficulty(clubById('santos')).initialTrust)
    assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
    c=resolveRoleDecision(c,'disputar')
    for(let i=0;i<18;i++){
      if(c.pendingMarket)c=resolveMarket(c,'stay')
      if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
      c=decide(c,i%currentEvent(c).choices.length)
    }
    assert.ok(c.completed)
    assert.equal(c.age,age+18)
    assert.equal(c.seasonHistory.length,17)
  }
})
test('os times iniciais sao aleatorios, sem repeticoes e sempre da liga escolhida',()=>{
  for(const country of COUNTRIES)for(const league of leaguesForCountry(country)){
    for(const seed of [1,12345,913]){
      const options=starterClubs(country,league,0,seed)
      assert.equal(options.length,Math.min(4,clubsForLeague(country,league).length))
      assert.equal(new Set(options.map(c=>c.id)).size,options.length)
      assert.ok(options.every(c=>c.country===country&&(league===MIXED_BRAZIL_LEAGUE?['Brasileirão','Série B'].includes(c.league):c.league===league)))
      assert.deepEqual(options,starterClubs(country,league,0,seed))
    }
  }
  const first=starterClubs('Brasil','Brasileirão',0,12345)
  const second=starterClubs('Brasil','Brasileirão',0,913)
  assert.notDeepEqual(first.map(c=>c.id),second.map(c=>c.id))
  const next=starterClubs('Brasil','Brasileirão',1,12345)
  assert.ok(next.every(c=>!first.some(x=>x.id===c.id)))
})
test('clubes menores oferecem uma oportunidade de titularidade inicial melhor',()=>{
  const easy=clubById('brasil-b'),hard=clubById('cruzeiro')
  assert.equal(clubDifficulty(easy).difficulty,'Fácil')
  assert.equal(clubDifficulty(hard).difficulty,'Difícil')
  const low=rawCareer('J','Ponta direita','rapido',6,'J','Direita',7,easy.id)
  const high=rawCareer('J','Ponta direita','rapido',6,'J','Direita',7,hard.id)
  assert.ok(low.coachTrust>high.coachTrust)
  const eagerLow=resolveRoleDecision(low,'disputar')
  const eagerHigh=resolveRoleDecision(high,'disputar')
  assert.equal(eagerLow.squadRole,'disputa')
  assert.equal(eagerHigh.squadRole,'reserva')
  assert.ok(validCareer(eagerLow)&&validCareer(eagerHigh))
})
test('salvamentos antigos sem idade inicial ainda seguem de onde pararam',()=>{
 const old=rawCareer('Antigo','Volante','rapido',19)
 delete old.startAge
 old.age=15
 delete old.decisionLimit
 old.coachTrust=28
 assert.ok(validCareer(old))
 const next=resolveRoleDecision(old,'disputar')
 assert.equal(decide(next,0).age,15)
})

test('todos os modos têm menos de 30 decisões e mantêm saves antigos',()=>{
  assert.ok(MODES.every(m=>m.steps<30))
  for(const mode of MODES){
    const c=rawCareer('Craque','Volante',mode.id,2026)
    assert.equal(c.decisionLimit,mode.steps)
    assert.equal(totalSteps(c),mode.steps)
    const old={...c}
    delete old.decisionLimit
    assert.equal(totalSteps(old),({rapido:30,carreira:60,lenda:90})[mode.id])
    assert.ok(validCareer(old))
  }
})
test('lesão pode afetar minutos por várias temporadas; patrocínio e estilo de vida persistem',()=>{
 let c={...rawCareer('A','Ponta esquerda','rapido',554,'A','Esquerda',7,'santos'),dilemmaVersion:undefined}
 c=resolveRoleDecision(c,'disputar')
 let sponsor=false,party=false,injury=false
 for(let i=0;i<totalSteps(c);i++){
  if(c.pendingMarket)c=resolveMarket(c,'stay')
  if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
  const ev=currentEvent(c)
  const decision=ev.id==='patrocinio'?0:ev.id==='noitada'?1:ev.id==='lesao'?1:0
  c=decide(c,decision)
  sponsor ||= !!c.sponsor
  party ||= c.nightlife==='farra'
  injury ||= c.injuries>0
  assert.ok(validCareer(c))
 }
 assert.equal(c.completed,true)
 assert.equal(c.seasonHistory.length,17)
 assert.ok(sponsor,'patrocínio deve aparecer na carreira')
 assert.ok(party,'vida de farra deve aparecer na carreira')
 assert.ok(injury,'lesão deve gerar consequência')
 assert.ok(c.history.some(h=>h.title==='A festa antes do jogo'))
 const decisionTitles=c.history.filter(h=>EVENTS.some(e=>e.title===h.title)).map(h=>h.title)
 assert.equal(new Set(decisionTitles).size,decisionTitles.length,'eventos devem variar')
})

test('o modo mais longo exige no máximo 28 escolhas obrigatórias',()=>{
 for(const mode of MODES){
   let c=rawCareer('J','Meia central',mode.id,4455)
   c=resolveRoleDecision(c,'disputar')
   let narrative=0,markets=0,role=1
   while(!c.completed){
     if(c.pendingMarket){markets++;c=resolveMarket(c,'stay')}
     if(c.pendingRoleDecision){role++;c=resolveRoleDecision(c,'disputar')}
     c=decide(c,0);narrative++
   }
   assert.equal(markets,4)
   assert.equal(role,1)
   assert.equal(narrative,mode.steps)
   assert.ok(narrative+markets+role+1<30,'incluindo uma escolha de pós-carreira')
 }
})
test('save antigo continua com mercado anual e diálogo de vestiário',()=>{
 let c=rawCareer('Antigo','Volante','rapido',7878)
 delete c.decisionLimit
 c=resolveRoleDecision(c,'disputar')
 while(!c.pendingMarket)c=decide(c,0)
 assert.equal(c.pendingMarket.season,1)
 c=resolveMarket(c,'stay')
 assert.equal(c.pendingRoleDecision,true)
 assert.equal(totalSteps(c),30)
 assert.ok(validCareer(c))
})

test('mercado veterano inclui equipes de menor nivel e mantém a opcao de ficar',()=>{
 const c=createCareer('V','Volante','rapido',17)
 const old=generateMarket(c,{season:3,age:19,club:c.club,matches:20,goals:1,assists:1,champion:false,salary:100})
 const late=generateMarket(c,{season:15,age:32,club:c.club,matches:20,goals:1,assists:1,champion:false,salary:100})
 assert.ok([3,4].includes(old.offers.length))
 assert.ok([3,4].includes(late.offers.length))
 assert.equal(late.offers[0].id,'stay')
 assert.ok(late.offers.slice(1).some(o=>o.level<=3))
})

test('cada decisao apresenta ganho e custo e gera noticia com imagem mapeavel',()=>{
 for(const mode of MODES){
  let c=createCareer('Craque','Volante',mode.id,343)
  while(!c.completed){
   if(c.pendingMarket)c=resolveMarket(c,'stay')
   c=ready(c)
   const event=currentEvent(c)
   for(const choice of event.choices){
    const effects=Object.values(choice.effects).filter(v=>v!==0)
    assert.ok(effects.some(v=>v>0),event.id+': nenhum ganho')
    assert.ok(effects.some(v=>v<0),event.id+': nenhum custo')
   }
   const next=decide(c,0)
   assert.ok(next.pendingNews)
   assert.equal(next.pendingNews.eventId,event.id)
   assert.equal(next.pendingNews.choice,event.choices[0].label)
   assert.ok(next.pendingNews.headline.length>10)
   assert.ok(next.pendingNews.future.length>15)
   assert.ok(next.pendingNews.impacts.length>=1)
   assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
   c=acknowledgeNews(next)
   assert.equal(c.pendingNews,undefined)
  }
 }
})
test('consequencias carregam impulso persistente para temporada seguinte',()=>{
 const base=createCareer('Teste','Centroavante','rapido',1804)
 const [good,bad]=[decide(base,0),decide(base,1)]
 assert.notDeepEqual(good.pendingNews,bad.pendingNews)
 assert.notDeepEqual(good.stats,bad.stats)
 assert.ok(good.momentum!==undefined && bad.momentum!==undefined)
 assert.ok(validCareer(good)&&validCareer(bad))
 const old={...base};delete old.pendingNews;delete old.momentum
 assert.ok(validCareer(old))
})

test('notícias relâmpago identificam o convite aceito ou recusado',()=>{
 const expected={
  'convite-formula1':[/aparece em festa de piloto/,/recusa convite de piloto/],
  'convite-cinema':[/Flagra/,/evita festa/],
  'convite-modelo':[/aceita convite para encontro/,/recusa encontro/],
  'convite-amigos':[/vai à festa dos amigos/,/fica em casa/],
  'evento-premiacao':[/aparece no tapete vermelho/,/dispensa tapete vermelho/],
 }
 for(const scene of QUICK_EVENTS){
  assert.match(choiceHeadline(scene,scene.choices[0],false),expected[scene.id][0])
  assert.match(choiceHeadline(scene,scene.choices[1],false),expected[scene.id][1])
 }
})
test('o convite de Fórmula 1 troca preparação por fama e permite remarcar',()=>{
 const initial=createCareer('Atleta','Volante','lenda',801)
 const history=[playedQuick]
 let first
 for(let seed=0;seed<800&&!first;seed++){
  for(let phase=8;phase<=10;phase++){
   const year=Math.floor(phase*17/22)
   const nextYear=Math.floor((phase+1)*17/22)
   const candidate={...initial,dilemmaVersion:undefined,agent:undefined,seed,age:16+year,year,phase,history,
    clubId:'flamengo',club:'Flamengo',level:4,fame:121,stats:{...initial.stats,talento:90,mental:90,fisico:90,disciplina:90,reputacao:60}}
   if(nextYear===year&&currentEvent(candidate).id==='convite-formula1'){first=candidate;break}
  }
 }
 assert.ok(first)
 const party=decide(first,0),rest=decide(first,1),later=decide(first,2)
 assert.equal(party.fame-first.fame,12)
 assert.equal(party.nextMatchReadiness,-12)
 assert.equal(rest.nextMatchReadiness,6)
 assert.equal(later.fame-first.fame,4)
 assert.match(party.pendingNews.headline,/festa de piloto/)
 const played=decide(acknowledgeNews(party),0)
 assert.equal(played.seasonHistory.at(-1).readiness,-12)
 assert.equal(played.nextMatchReadiness,undefined)
 assert.ok(validCareer(played))
})
test('casamento exige relacionamento e só é registrado quando o atleta aceita',()=>{
 const initial=createCareer('Atleta','Volante','rapido',88)
 const earlier=['A peneira decisiva','Disputa por uma vaga','Contrato de patrocínio','A festa antes do jogo',
   'Um amigo é flagrado com drogas','Uma dor no joelho','Um encontro fora dos holofotes']
 const history=[playedQuick,...earlier.map(title=>({age:18,title,choice:'decisão anterior',outcome:''}))]
 // A cena de campo anterior satisfaz a cadência profissional sem tomar este turno pessoal.
 let career
 for(let seed=0;seed<4000&&!career;seed++){
  const candidate={...initial,seed,phase:7,year:7,age:23,relationship:'namorando',history,
   newsArchive:[{id:seed+'-6',eventId:'fut-mapa-do-treino',headline:'Treino individual',summary:'Preparação concluída'}]}
  if(currentEvent(candidate).id==='vida-casamento')career=candidate
 }
 assert.ok(career,'nenhuma oportunidade de casamento para atleta em relacionamento')
 assert.equal(currentEvent(career).id,'vida-casamento')
 assert.notEqual(currentEvent({...career,relationship:'solteiro'}).id,'vida-casamento')
 const married=decide(career,0), postponed=decide(career,2), ended=decide(career,3)
 assert.equal(married.relationship,'casado')
 assert.equal(postponed.relationship,'namorando')
 assert.equal(ended.relationship,'solteiro')
 assert.ok(married.stats.familia>postponed.stats.familia)
 assert.match(married.pendingNews.headline,/casamento reservado/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(married))))
})
test('a segunda decisão da base varia entre carreiras novas',()=>{
 const base=createCareer('Atleta','Volante','rapido',10)
 const options=new Set(Array.from({length:20},(_,seed)=>currentEvent({...base,seed,phase:1,year:1,age:17}).id))
 assert.ok(options.size>=7)
})
test('patrocínios fictícios pagam bônus e podem melhorar ou prejudicar a imagem',()=>{
 const initial=resolveRoleDecision(engineCreateCareer('Atleta','Volante','rapido',554),'disputar')
 assert.ok(initial.age<18)
 assert.notEqual(currentEvent(initial).id,'patrocinio')
 const career={...initial,age:18,phase:4,year:2,pendingNews:undefined,history:[playedQuick]}
 const event=currentEvent(career)
 assert.equal(event.id,'patrocinio')
 assert.equal(event.choices.filter(choice=>choice.sponsor).length,4)
 for(const [index,choice] of event.choices.entries()){
  if(!choice.sponsor)continue
  const direction=Math.sign(choice.effects.reputacao??0)
  const next=decide(career,index)
  const decline=decide(career,event.choices.findIndex(x=>!x.sponsor))
  assert.equal(Math.sign(next.stats.reputacao-career.stats.reputacao),direction)
  assert.equal(next.money-decline.money,choice.money)
  assert.equal(next.sponsor,choice.sponsor.name)
  assert.ok(next.pendingNews.headline.includes(choice.sponsor.name))
  assert.equal(next.previousOverall,playerOverall(career))
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
  assert.equal(decline.sponsor,undefined)
 }
 const declineIndex=event.choices.findIndex(x=>!x.sponsor)
 assert.equal(decide({...career,sponsor:'Marca esportiva'},declineIndex).sponsor,'Marca esportiva')
})
test('as ofertas de patrocínio aparecem nos três modos após a maioridade',()=>{
 for(const {id} of MODES){
  for(const seed of [1,2,31,478,554]){
   let career=resolveRoleDecision(engineCreateCareer('Atleta','Volante',id,seed),'disputar')
   let seen=false
   for(let step=0;step<9;step++){
    if(career.pendingMarket)career=resolveMarket(career,'stay')
    career=acknowledgeNews(career)
    if(currentEvent(career).id==='patrocinio'){
     assert.ok(career.age>=18)
     seen=true
     break
    }
    career=decide(career,0)
   }
   assert.ok(seen,`patrocínio indisponível no modo ${id} com seed ${seed}`)
  }
 }
})
test('mercado apresenta sempre tres ou quatro clubes e oferece emprestimo',()=>{
 let loans=0
 const c=rawCareer('V','Volante','rapido',222)
 for(let season=1;season<=16;season++){
  const m=generateMarket(c,{season,age:16+season,club:c.club,matches:20,goals:2,assists:3,champion:false,salary:30000})
  assert.ok([3,4].includes(m.offers.length))
  assert.ok(m.offers.some(x=>x.isStay))
  assert.equal(new Set(m.offers.map(x=>x.club)).size,m.offers.length)
  loans+=m.offers.filter(x=>x.kind==='loan').length
 }
 assert.ok(loans>0)
})
test('termos refletem vínculo ativo e taxa entre clubes não entra no caixa do atleta',()=>{
 const career={...engineCreateCareer('Teste','Meia central','rapido',432,'','Direita',10,'santos'),age:20,year:4,marketValue:400000,contractUntilSeason:6}
 const summary={season:4,age:19,club:career.club,matches:24,goals:8,assists:6,champion:false,salary:20000}
 const market=generateMarket(career,summary)
 const offer=market.offers.find(x=>x.kind==='transfer')
 assert.ok(offer.fee>0&&offer.seasons>=2&&offer.projectedRole)
 const signed=resolveMarket({...career,pendingMarket:market},offer.id)
 assert.equal(signed.contractUntilSeason,market.season+offer.seasons)
 assert.ok(signed.money-career.money<=offer.bonus)
 assert.match(signed.pendingNews.summary,/temporada\(s\) de contrato/)
 assert.doesNotMatch(signed.pendingNews.summary,/R\$|salário/i)
 assert.doesNotMatch(signed.history.at(-1).outcome,/R\$|salário/i)
 const expired=generateMarket({...career,contractUntilSeason:4},summary)
 assert.ok(expired.offers.filter(x=>x.kind==='transfer').every(x=>x.fee===0))
 assert.ok(validCareer(JSON.parse(JSON.stringify(signed))))
})
test('polêmicas publicam a reação escolhida e afetam apoio e imagem de formas distintas',()=>{
 const base=resolveRoleDecision(engineCreateCareer('Atleta','Volante','rapido',1,'','Direita',10,'santos'),'disputar')
 const history=[playedQuick,{age:18,title:'Contrato de patrocínio',choice:'Recusar as propostas',outcome:'Sem novo contrato'}]
 const scenarios=[
  {id:'polemica-drogas',age:20,phase:4,title:'Um amigo é flagrado com drogas'},
  {id:'polemica-apostas',age:24,phase:8,title:'Um amigo é flagrado apostando'},
 ]
 for(const scene of scenarios){
  let career
  for(let seed=1;seed<=20;seed++){
   const candidate={...base,dilemmaVersion:undefined,seed,phase:scene.phase,year:scene.phase,age:scene.age,history:[...history],pendingNews:undefined}
   if(currentEvent(candidate).id===scene.id){career=candidate;break}
  }
  assert.ok(career)
  const defend=decide(career,0)
  const avoid=decide(career,1)
  assert.ok(defend.stats.reputacao<career.stats.reputacao)
  assert.ok(defend.stats.familia>career.stats.familia)
  assert.ok(avoid.stats.familia<career.stats.familia)
  assert.notEqual(defend.pendingNews.headline,avoid.pendingNews.headline)
  assert.equal(avoid.newsArchive.at(-1).choice,'Não se envolver')
  history.push({age:scene.age,title:scene.title,choice:'Não se envolver',outcome:'Sem entrevista'})
 }
})
test('os três tipos de lesão têm previsões distintas e voltar antes pode acelerar ou causar recaída',()=>{
 const initial=resolveRoleDecision(engineCreateCareer('Craque','Volante','rapido',781,'','Direita',10,'santos'),'disputar')
 const history=[playedQuick,...['Contrato de patrocínio','Um amigo é flagrado com drogas'].map(title=>({title,age:18,choice:'',outcome:''}))]
 const cases={muscular:[4,3],ankle:[7,5],knee:[12,7]}
 const seen=new Set(),earlyPaths=new Set()
 for(let seed=1;seed<=80;seed++){
  const career={...initial,dilemmaVersion:undefined,seed,age:21,year:5,phase:5,history,stats:{...initial.stats,talento:75,fisico:75,mental:75,disciplina:75},pendingNews:undefined}
  const event=currentEvent(career)
  const kind=event.injuryKind
  if(event.id!=='lesao')continue
  const [games,loss]=cases[kind]
  const therapy=decide(career,0),early=decide(career,1)
  assert.equal(therapy.injuries,career.injuries+1)
  assert.equal(early.injuries,career.injuries+1)
  assert.equal(therapy.seasonHistory.at(-1).gamesMissed,games)
  const earlyMissed=early.seasonHistory.at(-1).gamesMissed
  assert.ok(earlyMissed===games+4||earlyMissed===games-Math.max(1,Math.round(games*.38)))
  earlyPaths.add(earlyMissed>games?'recaída':'antecipado')
  assert.equal(recoveryOverallLoss(therapy),0)
  assert.equal(recoveryOverallLoss(early),0)
  assert.match(therapy.pendingNews.future,new RegExp(games+' jogos fora'))
  assert.equal(therapy.newsArchive.at(-1).injury,true)
  assert.ok(validCareer(JSON.parse(JSON.stringify(therapy))))
  seen.add(kind)
 }
 assert.equal(seen.size,3)
 assert.equal(earlyPaths.size,2)
})
test('a simulação desconta os jogos previstos e retira o efeito no overall ao fim da recuperação',()=>{
 const initial=resolveRoleDecision(engineCreateCareer('Craque','Volante','rapido',553,'','Direita',10,'santos'),'disputar')
 const ready={...initial,pendingNews:undefined,recovery:{kind:'knee',gamesRemaining:12,overallPenalty:7}}
 const medical=currentEvent(ready)
 const after=decide(ready,Math.max(0,medical.choices.findIndex(choice=>choice.recoveryApproach==='integral')))
 const played=after.seasonHistory.at(-1)
 assert.ok(played.gamesMissed>0)
 assert.equal(activeRecovery(after)?.gamesRemaining??0,12-played.gamesMissed)
 assert.equal(recoveryOverallLoss(after),activeRecovery(after)?Math.min(7,playerOverall({stats:after.stats})-50):0)

 const veteran={...ready,phase:totalSteps(ready),age:35,year:18,recovery:{kind:'muscular',gamesRemaining:2,overallPenalty:3}}
 const healed=continueVeteran(veteran)
 assert.equal(healed.seasonHistory.at(-1).gamesMissed,2)
 assert.equal(activeRecovery(healed),undefined)
 assert.equal(recoveryOverallLoss(healed),0)

 const old={...initial,injurySeasons:1}
 assert.ok(validCareer(old))
 assert.equal(activeRecovery(old).gamesRemaining,4)
})
test('valor de mercado sobe e cai com desempenho e rebaixamento',()=>{
 const c=engineCreateCareer('Atleta','Centroavante','rapido',38)
 const good=updateMarketValue(c,{season:1,age:18,club:c.club,matches:28,goals:20,assists:8,champion:true,salary:30000},'Campeão')
 const low=updateMarketValue({...good,injurySeasons:2,stats:{...good.stats,disciplina:22}}, {season:20,age:36,club:c.club,matches:2,goals:0,assists:0,champion:false,salary:30000},'Rebaixado')
 assert.ok(good.marketValue>c.marketValue)
 assert.ok(low.marketValue<good.marketValue)
 assert.equal(good.valueHistory.at(-1).previousValue,c.marketValue)
 assert.equal(low.valueHistory.at(-1).previousValue,good.marketValue)
 assert.ok(playerOverall({...c,stats:{...c.stats,talento:c.stats.talento+10}})>playerOverall(c))
 assert.ok(playerOverall({...c,stats:{...c.stats,fisico:c.stats.fisico-10}})<playerOverall(c))
 assert.equal(low.valueHistory.length,2)
})
test('jogador decide se aposentar a partir dos 34 e veterano continua ate os 40',()=>{
 let c=resolveRoleDecision(engineCreateCareer('Veterano','Volante','rapido',401),'disputar')
 while(c.phase<totalSteps(c)){
  if(c.pendingMarket)c=resolveMarket(c,'stay')
  c=acknowledgeNews(c)
  c=decide(c,0)
  c=acknowledgeNews(c)
 }
 assert.equal(c.completed,false)
 assert.ok(c.pendingMarket)
 assert.equal(c.seasonHistory.length,17)
 assert.equal(c.age,33)
 assert.throws(()=>retireCareer(c),/34 anos/)
 c=resolveMarket(c,'stay')
 c=acknowledgeNews(c)
 assert.throws(()=>retireCareer(c),/34 anos/)
 c=continueVeteran(c)
 assert.equal(c.age,34)
 assert.equal(c.completed,false)
 const retired=retireCareer(c)
 assert.equal(retired.completed,true)
 assert.equal(retired.age,34)
 assert.equal(retired.retirementReason,'Decisão do jogador')
 assert.equal(retired.seasonHistory.length,18)
 while(!c.completed){
  if(c.pendingMarket)c=resolveMarket(c,'stay')
  c=acknowledgeNews(c)
  c=continueVeteran(c)
  assert.ok(validCareer(c),'save do veterano deve continuar valido')
 }
 assert.equal(c.age,40)
 assert.equal(c.retirementReason,'Limite de idade')
 assert.ok(c.seasonHistory.length>17)
})
test('emprestimo e temporario e jogador volta ao clube de origem',()=>{
 let c=resolveRoleDecision(engineCreateCareer('Emprestado','Meia central','rapido',2727,'','Direita',10,'santos'),'disputar')
 while(!c.pendingMarket){c=acknowledgeNews(c);c=decide(c,0)}
 const market=c.pendingMarket
 const loan=market.offers.find(x=>x.kind==='loan')
 assert.ok(loan)
 const oldClub=c.club
 const parentSalary=c.monthlySalary
 c=resolveMarket(c,loan.id)
 assert.equal(c.loanParentClub,oldClub)
 assert.equal(c.club,loan.club)
 while(c.year<market.season+1 && c.phase<totalSteps(c)){
  c=acknowledgeNews(c)
  c=decide(c,0)
 }
 assert.equal(c.loanParentClub,undefined)
 assert.equal(c.club,oldClub)
 assert.equal(c.monthlySalary,parentSalary)
 assert.ok(c.newsArchive.some(x=>x.headline.includes('após empréstimo')))
 assert.ok(c.history.some(x=>x.title==='Fim do empréstimo'))
})

test('os três representantes disponíveis têm ganhos e custos e ficam salvos',()=>{
 assert.deepEqual(AGENT_OPTIONS.map(x=>x.id),['familia','renomado','independente'])
 for(const option of AGENT_OPTIONS){
  const c=engineCreateCareer('Craque','Centroavante','rapido',987,'Craque','Direita',9,'santos','Brasil',16,option.id)
  assert.equal(c.agent,option.id)
  assert.ok(c.agentTrust>=50)
  assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
  assert.ok(option.benefit.length>5&&option.cost.length>5)
 }
})
test('empresario renomado altera contratos e cobra comissao maior',()=>{
 const args=['Jogador','Meia central','rapido',1234,'JOG','Direita',10,'santos','Brasil',16]
 const father=engineCreateCareer(...args,'familia')
 const star=engineCreateCareer(...args,'renomado')
 const summary={season:3,age:19,club:father.club,matches:23,goals:2,assists:9,champion:false,salary:20000}
 const fm=generateMarket(father,summary),sm=generateMarket(star,summary)
 const fatherOffer=fm.offers.find(o=>!o.isStay&&o.kind==='transfer')
 const starOffer=sm.offers.find(o=>o.id===fatherOffer.id)
 assert.ok(starOffer)
 assert.ok(starOffer.salary>fatherOffer.salary)
 const pf=resolveMarket({...father,pendingMarket:fm},fatherOffer.id)
 const ps=resolveMarket({...star,pendingMarket:sm},starOffer.id)
 assert.equal(pf.agent,'familia')
 assert.equal(ps.agent,'renomado')
 assert.ok(ps.money<starOffer.bonus)
 assert.ok(pf.money<=fatherOffer.bonus)
})
test('decisões do representante afetam confiança e permitem trocar de agente',()=>{
 const base=engineCreateCareer('Teste','Volante','rapido',311,'TEST','Direita',6,'santos','Brasil',16,'mae')
 const phase=Math.floor(totalSteps(base)*.72)
 const c={...base,dilemmaVersion:undefined,phase,age:27,pendingRoleDecision:false,history:[playedQuick]}
 const event=agentEvent(c)
 assert.equal(event.id,'agente-conflito')
 assert.equal(currentEvent(c).id,'agente-conflito')
 const loyal=decide(c,0),switching=decide(c,2)
 assert.equal(loyal.agent,'mae')
 assert.equal(switching.agent,'independente')
 assert.ok(loyal.agentTrust>switching.agentTrust)
 assert.equal(switching.agentConflicts,1)
 assert.match(switching.pendingNews.headline,/troca de empresário/i)
 assert.ok(validCareer(switching))
})
test('pai e mãe legados continuam carregando sem aparecer na seleção e usam o nome genérico',()=>{
 for(const agent of ['pai','mae']){
  const c=engineCreateCareer('Antigo','Meia central','rapido',501,'Antigo','Direita',10,'santos','Brasil',16,agent)
  assert.equal(c.agent,agent)
  assert.equal(c.agentTrust,75)
  const saved=JSON.parse(JSON.stringify(c))
  assert.ok(validCareer(saved))
  assert.equal(saved.agent,agent)
  const phase=Math.floor(totalSteps(saved)*.4)
  assert.match(agentEvent({...saved,dilemmaVersion:undefined,phase}).story,/Empresário da família/)
 }
 assert.equal(validCareer({...engineCreateCareer('Inválido','Goleiro','rapido',501),agent:'outro'}),false)
})
test('salvamentos antigos continuam válidos sem perfil de representante',()=>{
 const c=engineCreateCareer('Antigo','Goleiro','rapido',501)
 delete c.agent
 delete c.agentTrust
 delete c.agentConflicts
 assert.ok(validCareer(c))
 assert.equal(agentEvent(c),null)
})

test('sorteio misto de base inclui dois clubes de Serie B e dois de Serie A',()=>{
 const a=starterClubs('Brasil',MIXED_BRAZIL_LEAGUE,0,478)
 const b=starterClubs('Brasil',MIXED_BRAZIL_LEAGUE,0,478)
 assert.deepEqual(a,b)
 assert.equal(a.length,4)
 assert.equal(new Set(a.map(x=>x.id)).size,4)
 assert.equal(a.filter(x=>x.league==='Série B').length,2)
 assert.equal(a.filter(x=>x.league==='Brasileirão').length,2)
 for(const page of [1,2,3,4,5]){
   const options=starterClubs('Brasil',MIXED_BRAZIL_LEAGUE,page,478)
   assert.equal(options.filter(x=>x.league==='Série B').length,2)
   assert.equal(new Set(options.map(x=>x.id)).size,4)
 }
 const serieB=starterClubs('Brasil','Série B',0,478)
 const next=starterClubs('Brasil','Série B',1,478)
 assert.ok(serieB.every(club=>club.league==='Série B'))
 assert.ok(next.some(club=>!serieB.some(previous=>previous.id===club.id)))
 assert.ok(leaguesForCountry('Brasil').includes('Série B'))
 assert.ok(leaguesForCountry('Brasil').includes(MIXED_BRAZIL_LEAGUE))
 for(const seed of [1,13,267,38509]){
  const draw=starterClubs('Brasil',MIXED_BRAZIL_LEAGUE,0,seed)
  assert.ok(draw.some(club=>club.league==='Série B'&&club.tier===1))
  assert.ok(draw.some(club=>club.league==='Brasileirão'&&club.tier>=3))
 }
})
test('noticias de escolhas e mercado ficam arquivadas mesmo apos continuar',()=>{
 let c=resolveRoleDecision(engineCreateCareer('Jornal','Volante','rapido',3231),'disputar')
 assert.equal(c.newsArchive?.length,1)
 c=acknowledgeNews(c)
 assert.equal(c.pendingNews,undefined)
 const selected=currentEvent(c).choices[0].label
 c=decide(c,0)
 assert.equal(c.newsArchive.length,2)
 assert.equal(c.newsArchive.at(-1).choice,selected)
 const archiveSize=c.newsArchive.length
 c=acknowledgeNews(c)
 assert.equal(c.newsArchive.length,archiveSize)
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
})
test('save antigo sem arquivo de noticias continua valido',()=>{
 const c=engineCreateCareer('Antigo','Goleiro','rapido',35)
 delete c.newsArchive
 assert.ok(validCareer(c))
})

test('polêmicas e titularidade têm arte distinta por opção',async()=>{
 const {choicePhoto,newsPhoto,rolePhoto}=await import('../src/vida-de-craque/career-visuals.ts')
 const cases={
  'polemica-drogas':['press-room','training-drill','private-support'],
  'polemica-apostas':['press-room','training-drill','club-integrity'],
 }
 for(const [id,scenes] of Object.entries(cases)){
  const event=EVENTS.find(e=>e.id===id)
  assert.deepEqual(event.choices.map((choice,i)=>choicePhoto(event,choice,i)),scenes)
  assert.deepEqual(event.choices.map(choice=>newsPhoto({eventId:id,choice:choice.label,headline:event.title})),scenes)
 }
 assert.deepEqual(['reserva','disputar','titular'].map(rolePhoto),['bench','training-drill','coach-talk'])
})

test('84 situações adicionam 252 ações diferentes, com custos e ilustrações',()=>{
 assert.equal(VARIED_EVENTS.length,84)
 assert.equal(new Set(VARIED_EVENTS.map(e=>e.id)).size,84)
 assert.equal(new Set(VARIED_EVENTS.map(e=>e.title)).size,84)
 const choices=VARIED_EVENTS.flatMap(e=>{
  assert.equal(e.choices.length,3)
  assert.equal(new Set(e.choices.map(c=>c.label)).size,3)
  return e.choices
 })
 assert.equal(choices.length,252)
 assert.equal(new Set(choices.map(x=>x.label)).size,252)
 for(const c of choices){
  assert.ok(c.visual&&c.description&&c.headline)
  assert.ok(Object.values(c.effects).some(n=>n>0))
  assert.ok(Object.values(c.effects).some(n=>n<0))
 }
})

test('posição e decisões da carreira liberam cenas diferentes',()=>{
 const base=engineCreateCareer('Jogadora','Goleiro','lenda',17)
 const event=id=>VARIED_EVENTS.find(e=>e.id.endsWith('-'+id))
 assert.equal(fitsTrajectory(event('angulo'),base),true)
 assert.equal(fitsTrajectory(event('angulo'),{...base,position:'Centroavante'}),false)
 assert.equal(fitsTrajectory(event('reserva-final'),{...base,squadRole:'titular'}),false)
 assert.equal(fitsTrajectory(event('aparelho'),base),false)
 assert.equal(fitsTrajectory(event('aparelho'),{...base,recovery:{kind:'ankle',gamesRemaining:7,overallPenalty:5}}),true)
 assert.equal(fitsTrajectory(event('camisa'),base),false)
 assert.equal(fitsTrajectory(event('camisa'),{...base,sponsor:'Campo Norte'}),true)

 assert.equal(fitsTrajectory(event('agenda-casal'),base),false)
 assert.equal(fitsTrajectory(event('agenda-casal'),{...base,relationship:'casado'}),true)
})

test('a mesma carreira não repete as novas cenas; sementes distintas sorteiam mais de 60 delas',()=>{
 const bank=new Map([...VARIED_EVENTS,...DILEMMAS].map(e=>[e.id,e]))
 const distinct=new Set()
 for(let seed=0;seed<100;seed++){
  let c=engineCreateCareer('Atleta',POSITIONS[seed%POSITIONS.length].name,'lenda',seed)
  const used=new Set()
  while(c.phase<totalSteps(c)){
   if(c.pendingMarket)c=resolveMarket(c,c.pendingMarket.offers[seed%c.pendingMarket.offers.length].id)
   c=acknowledgeNews(ready(c))
   const next=currentEvent(c)
   assert.equal(currentEvent(JSON.parse(JSON.stringify(c))).id,next.id)
   const entry=bank.get(next.id)
   if(entry){
    assert.ok(fitsTrajectory(entry,c)&&c.age>=(entry.minAge??0)&&c.age<=(entry.maxAge??99))
    assert.ok(!used.has(next.id))
    used.add(next.id);distinct.add(next.id)
   }
   c=decide(c,(seed+c.phase)%next.choices.length)
  }
 }
 assert.ok(distinct.size>60)
})

test('todo atleta começa em 52; boas escolhas podem levar a 99 nos três modos, sem garantir o máximo',()=>{
 for(const {name} of POSITIONS)for(const foot of FEET)
  assert.equal(playerOverall(engineCreateCareer('Atleta',name,'rapido',1,'',foot)),52)
 const play=(mode,seed,better)=>{
  let c=engineCreateCareer('Atleta','Segundo atacante',mode,seed)
  while(c.phase<totalSteps(c)){
   if(c.pendingMarket)c=resolveMarket(c,'stay')
   c=acknowledgeNews(ready(c))
   const outcomes=currentEvent(c).choices.map((_,i)=>decide(c,i))
   outcomes.sort((a,b)=>(better?1:-1)*(playerOverall(b)-playerOverall(a)))
   const next=outcomes[0]
   assert.equal(next.previousOverall,playerOverall(c))
   assert.ok(playerOverall(next)>=0&&playerOverall(next)<=99)
   c=next
  }
  return playerOverall(c)
 }
 for(const {id:mode} of MODES){
  const peaks=Array.from({length:24},(_,seed)=>play(mode,seed,true))
  assert.ok(peaks.includes(99),mode+' não chega a 99')

  assert.ok(peaks.some(peak=>peak<99),mode+' chega sempre a 99')
  assert.ok(Array.from({length:12},(_,seed)=>seed).some(seed=>play(mode,seed,false)<52),mode+' nunca cai abaixo de 52')
 }
})

test('conversa, transferência, lesão e simulação veterana preservam o geral anterior',()=>{
 const start=engineCreateCareer('Atleta','Zagueiro','rapido',37)
 const role=resolveRoleDecision(start,'titular')
 assert.equal(role.previousOverall,playerOverall(start))
 const career=acknowledgeNews(role)
 const injured={...career,recovery:{kind:'knee',gamesRemaining:12,overallPenalty:7}}
 const healed=continueVeteran({...injured,phase:totalSteps(injured),year:18,age:35,stats:{...injured.stats,fisico:83}})
 assert.equal(healed.previousOverall,playerOverall({...injured,stats:{...injured.stats,fisico:83}}))
 assert.equal(healed.pendingNews.eventId,'veterano-temporada')
 assert.ok(validCareer(JSON.parse(JSON.stringify(healed))))
 const market={...career,pendingMarket:generateMarket(career,{age:18,season:2,club:career.club,matches:24,goals:1,assists:4,champion:false,salary:30000})}
 const contracted=resolveMarket(market,'stay')
 assert.equal(contracted.previousOverall,playerOverall(market))
 assert.equal(playerOverall(contracted),contracted.previousOverall)
})

test('as duas divisões brasileiras refletem os acessos e quedas de 2026 e a Série A exige mais confiança',()=>{
 const ligaB=clubsForLeague('Brasil','Série B')
 const ligaA=clubsForLeague('Brasil','Brasileirão')
 assert.equal(ligaB.length,20)
 assert.equal(ligaA.length,20)
 for(const name of ['Internacional','Botafogo','Remo','Chapecoense','Maringá','Ferroviária','Santa Cruz','Inter de Limeira'])
  assert.ok(ligaB.some(club=>club.name===name),name)
 for(const name of ['Fortaleza','Juventude','Vila Nova','Novorizontino','Cruzeiro'])
  assert.ok(ligaA.some(club=>club.name===name),name)
 const same=(club)=>({...engineCreateCareer('Atleta','Meia esquerda','rapido',42,'','Direita',10,club),coachTrust:66})
 assert.ok(careerRoleThresholds(same('cruzeiro')).starter>careerRoleThresholds(same('brasil-b')).starter)
 assert.equal(resolveRoleDecision(same('brasil-b'),'titular').squadRole,'titular')
 assert.notEqual(resolveRoleDecision(same('cruzeiro'),'titular').squadRole,'titular')
 assert.equal(clubById('amazonas')?.name,'Amazonas')
 assert.ok(!STARTER_CLUB_IDS.includes('amazonas'))
})

test('geral limitado a 50–99, fama e prestígio são independentes de 0 a 10',()=>{
 const c=engineCreateCareer('Teste','Meia direita','rapido',17)
 assert.equal(c.position,'Meia direita')
 assert.ok(POSITIONS.some(p=>p.name==='Ala esquerdo'))
 assert.ok(POSITIONS.some(p=>p.name==='Líbero'))
 assert.equal(playerOverall({...c,stats:{...c.stats,talento:0,fisico:0,mental:0,disciplina:0}}),50)
 const max={...c,stats:{...c.stats,talento:100,fisico:100,mental:100,disciplina:100}}
 assert.equal(playerOverall(max),99)
 assert.deepEqual([fameRating(c),prestigeRating(c)],[0,0])
 assert.deepEqual([fameRating({...max,fame:999}),prestigeRating(max)],[10,0])
 assert.deepEqual([fameRating(max),prestigeRating({...max,prestigePoints:100})],[0,10])
 assert.ok(mediaReaction(resolveRoleDecision(c,'disputar').pendingNews).length>15)
})

test('legado conserva picos, passagens, troféus e texto para WhatsApp',()=>{
 const base=engineCreateCareer('Taylor','Meia esquerda','rapido',31,'','Direita',10,'brasil-b')
 const start=acknowledgeNews(resolveRoleDecision(base,'disputar'))
 const stats={...start.stats,talento:100,fisico:100,mental:100,disciplina:100}
 const best={...start,stats,fame:150,prestigePoints:100,clubPath:['Ceará','Cruzeiro','Ceará'],peakOverall:99,marketValue:31_250_000}
 const report={season:1,competitions:[{name:'Brasileirão',champion:true},{name:'Copa do Brasil',champion:false}],marketValue:3_000_000}
 const final=retireCareer({...best,age:34,stats:start.stats,marketValue:300_000,peakMarketValue:best.marketValue,trophies:2,seasonReports:[report]})
 const summary=buildLegacy(final)
 assert.equal(summary.knownOverall,99)
 assert.equal(summary.bestValue,31_250_000)
 assert.deepEqual(summary.clubs,['Ceará','Cruzeiro','Ceará'])
 assert.equal(summary.trophies[0].name,'Brasileirão')
 assert.equal(summary.totalTitles,2)
 assert.match(legacyShareText(summary),/99\/99/)
 assert.match(legacyShareText(summary),/Ceará → Cruzeiro → Ceará/)
 assert.match(final.newsArchive.at(-1).headline,/aposentadoria/)
 const old={...start,peakOverall:undefined,peakOverallPartial:undefined}
 assert.equal(buildLegacy(old).partialOverall,true)
 assert.equal(buildLegacy(decide(old,0)).partialOverall,true)
})

test('ficar em clube pequeno não torna um jogador uma celebridade mundial só com o passar das temporadas',()=>{
 const score=x=>playerOverall(x)*2+x.prestigePoints*.55+x.fame*.05
 for(let seed=0;seed<8;seed++){
  let c=engineCreateCareer('Atleta','Segundo atacante','lenda',seed,'','Direita',10,'brasil-b')
  while(c.phase<totalSteps(c)){
   if(c.pendingMarket)c=resolveMarket(c,'stay')
   c=acknowledgeNews(ready(c))
   c=currentEvent(c).choices.map((_,i)=>decide(c,i)).sort((a,b)=>score(b)-score(a))[0]
   assert.ok(c.newsArchive.some(n=>n.id===c.pendingNews.id))
  }
  if(c.level<4)assert.ok(fameRating(c)<10,c.seed)
 }
})

test('meta do desafio aceita apenas um geral inteiro entre 50 e 99, sem dados de carreira',()=>{
 for(const value of [50,58,99])assert.equal(readCareerChallenge('?desafio='+value),value)
 assert.equal(careerChallenge(99),"https://joganoclique.top/vida-de-craque/?desafio=99")
 assert.equal(new URL(careerChallenge(58)).searchParams.size,1)
 for(const search of ['','?desafio=49','?desafio=100','?desafio=58.2','?desafio=058','?desafio=%3Cscript%3E','?desafio=texto','?nome=Nome'])assert.equal(readCareerChallenge(search),undefined)
})

test('trajetória organiza temporadas, clubes e escolhas com ganhos e custos, sem duplicar o diário',()=>{
 const c=engineCreateCareer('Rafa','Meia direita','carreira',18,'','Direita',7,'cruzeiro','Brasil')
 const role=resolveRoleDecision(c,'disputar')
 const playing=decide(acknowledgeNews(role),0)
 const summary=buildLegacy(playing)
 assert.equal(summary.nationalityCode,'BR')
 assert.equal(summary.finalClub,playing.club)
 assert.deepEqual(summary.cardStats.map(stat=>stat.value),[playing.stats.talento,playing.stats.fisico,playing.stats.mental,playing.stats.reputacao,playing.stats.familia,playing.stats.disciplina])
 const news=playing.pendingNews
 const decisions=summary.chronology.flatMap(chapter=>chapter.decisions)
 assert.equal(decisions.filter(entry=>entry.id===news.id).length,1)
 assert.equal(decisions.filter(entry=>entry.label===news.choice).length,1)
 assert.ok(decisions.some(entry=>entry.gains.length>0&&entry.costs.length>0))
 const old=buildLegacy({...c,nationality:undefined,history:[{age:16,title:'Treino',choice:'Treinar',outcome:'Aprendeu o básico.'}]})
 assert.equal(old.nationalityCode,undefined)
 assert.equal(old.chronology[0].decisions[0].result,'Aprendeu o básico.')
})

test('temporada aos 38 varia com escalação, calendário, posição e lesões',()=>{
 const model={age:38,role:'titular',quality:.86,fitness:78,discipline:85,clubLeague:'Brasileirão',clubTier:3,trust:85,goalsPer90:.65,assistsPer90:.14}
 const mean=values=>values.reduce((x,y)=>x+y,0)/values.length
 const healthy=[],injured=[],bench=[],young=[],keeper=[],stats=[]
 for(let seed=1;seed<=120;seed++){
  const sim=options=>simulateSeason({...model,...options},random(seed))
  const fit=sim({}),hurt=sim({injuryGames:12}),base=sim({age:17}),reserve=sim({role:'reserva'}),gol=sim({goalsPer90:.002,assistsPer90:.015})
  assert.equal(fit.calendar.league,38)
  assert.ok(fit.clubMatches>=39)
  assert.equal(hurt.gamesMissed,12)
  assert.ok(hurt.matches<=fit.matches&&hurt.goals<=fit.goals&&hurt.assists<=fit.assists)
  assert.ok(hurt.matches<=hurt.clubMatches-12)
  assert.equal(fit.matches,Object.values(fit.appearances).reduce((x,y)=>x+y,0))
  assert.ok(fit.starts<=fit.matches&&fit.minutes<=fit.matches*90)
  assert.ok(base.calendar.league<38&&base.calendar.continental===0)
  healthy.push(fit.matches);injured.push(hurt.matches);bench.push(reserve.matches)
  young.push(base.matches);keeper.push(gol.goals);stats.push(fit.goals)
 }
 assert.ok(mean(healthy)>=24&&mean(healthy)<=38)
 assert.ok(mean(injured)<mean(healthy)-6)
 assert.ok(mean(bench)<mean(healthy)-10)
 assert.ok(mean(keeper)<1&&mean(stats)>7)
 assert.ok(new Set(healthy).size>8)
})

test('carreira inteira usa os totais das temporadas, sem somar a rodada de amostra de novo',()=>{
 let c=engineCreateCareer('Atleta','Meia central','carreira',56,'','Direita',17,'cruzeiro')
 const resolve=()=>{
  if(c.pendingMarket)c=resolveMarket(c,'stay')
  if(c.pendingRoleDecision)c=resolveRoleDecision(c,'disputar')
  c=acknowledgeNews(c)
 }
 while(c.phase<totalSteps(c)){
  resolve()
  const candidate=currentEvent(c)
  const possibilities=candidate.choices.map((_,i)=>decide(c,i))
  possibilities.sort((a,b)=>playerOverall(b)-playerOverall(a))
  c=possibilities[0]
 }
 while(c.age<=38&&!c.completed){resolve();c=continueVeteran(c)}
 const totals=buildLegacy(c)
 assert.equal(c.seasonHistory.at(-1).age,38)
 assert.ok(totals.games>200)
 for(const sum of c.seasonHistory){
  assert.ok(sum.matches<=sum.clubMatches-sum.gamesMissed)
  assert.ok(sum.starts<=sum.matches&&sum.minutes<=90*sum.matches)
  const example=c.matchHistory.find(item=>item.season===sum.season)
  if(example){
   assert.ok(example.playerGoals+example.playerAssists<=example.scoreUs)
   assert.ok(example.playerGoals<=sum.goals&&example.playerAssists<=sum.assists)
  }
 }
 assert.equal(c.goals,c.seasonHistory.reduce((total,row)=>total+row.goals,0))
 assert.equal(c.assists,c.seasonHistory.reduce((total,row)=>total+row.assists,0))
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
})

test('a atualização não inventa números para temporadas concluídas em saves antigos',()=>{
 const start=rawCareer('Legado','Meia central','rapido',17)
 const old={season:1,age:16,club:start.club,matches:3,goals:1,assists:1,champion:false,salary:30000}
 const saved={...start,year:1,phase:1,age:17,pendingRoleDecision:false,seasonHistory:[old],goals:1,assists:1}
 const next=decide(saved,0)
 assert.deepEqual(next.seasonHistory[0],old)
 assert.ok(next.seasonHistory[1].clubMatches>0)
 assert.equal(buildLegacy(next).olderSeasons,1)
 assert.equal(buildLegacy({...saved,completed:true}).games,3)
})

function findDilemma(id){
 const history=[playedQuick,{age:18,title:'Contrato de patrocínio',choice:'Recusar as propostas',outcome:''}]
 for(let seed=0;seed<400;seed++){
  const career={...engineCreateCareer('Atleta','Meia central','rapido',seed,'','Direita',10,'brasil-b'),
   phase:9,year:9,age:25,contractUntilSeason:14,money:100_000,coachTrust:66,squadRole:'titular',pendingRoleDecision:false,history}
  if(currentEvent(career).id===id)return career
 }
 throw Error('Dilema não encontrado: '+id)
}

test('o atraso retém um mês no caixa e a postura muda a cobrança posterior',()=>{
 const c=findDilemma('dil-contrato-salario-atrasado')
 const published=decide(c,0),privateTalk=decide(c,1)
 const owed=c.monthlySalary
 assert.equal(published.money,c.money+11*owed)
 assert.equal(privateTalk.money,published.money)
 assert.equal(published.wageArrears.amount,owed)
 assert.equal(published.wageArrears.stance,'publico')
 assert.equal(privateTalk.wageArrears.stance,'interno')
 assert.ok(privateTalk.coachTrust>published.coachTrust)
 assert.match(reactionText(published.pendingNews),/salários/)
 const twoLater=x=>({...JSON.parse(JSON.stringify(x)),pendingNews:undefined,phase:c.phase+2,year:c.year+2,age:c.age+2})
 const publicCase=twoLater(published),privateCase=twoLater(privateTalk)
 assert.equal(currentEvent(publicCase).id,'dil-contrato-retorno-salario')
 assert.notEqual(currentEvent(publicCase).story,currentEvent(privateCase).story)
 const paid=decide(publicCase,0),partial=decide(publicCase,1)
 assert.equal(paid.money-partial.money,owed-Math.round(owed*.7))
 assert.equal(paid.wageArrears,undefined)
 assert.equal(partial.wageArrears,undefined)
 assert.ok(validCareer(JSON.parse(JSON.stringify(paid))))
})

test('família e vestiário lembram de que lado o jogador ficou',()=>{
 for(const [key,id] of [['familia','dil-familia-critica-clube'],['vestiario','dil-duas-ordens']]){
  const c=findDilemma(id)
  const a=decide(c,0),b=decide(c,1)
  assert.ok(a.storyThreads[key]&&b.storyThreads[key])
  assert.notEqual(a.storyThreads[key].answer,b.storyThreads[key].answer)
  assert.notEqual(a.coachTrust,b.coachTrust)
  const advance=x=>({...x,pendingNews:undefined,phase:c.phase+2,year:c.year+2,age:c.age+2})
  const aa=advance(a),bb=advance(b)
  assert.equal(currentEvent(aa).id,'dil-'+key+'-retorno')
  assert.notEqual(currentEvent(aa).story,currentEvent(bb).story)
  const next=decide(aa,0)
  assert.equal(next.storyThreads[key],undefined)
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
 }
})

test('o novo banco diferencia carreiras sem repetir a mesma pergunta na partida',()=>{
 assert.equal(DILEMMAS.length,45)
 assert.equal(DILEMMAS.flatMap(e=>e.choices).length,131)
 assert.equal(new Set(DILEMMAS.map(x=>x.id)).size,DILEMMAS.length)
 const paths=new Set(),dilemmas=new Set(),topics=new Set()
 for(let seed=1;seed<=60;seed++){
  let c=engineCreateCareer('Atleta',POSITIONS[seed%POSITIONS.length].name,MODES[seed%MODES.length].id,seed)
  const route=[]
  while(c.phase<totalSteps(c)){
   if(c.pendingMarket){
    const eligible=c.pendingMarket.offers
    const offer=eligible.find(o=>o.isStay)??eligible[0]
    assert.ok(offer,'o próximo clube é obrigatório quando não há renovação')
    c=resolveMarket(c,offer.id)
   }
   c=acknowledgeNews(ready(c))
   const event=currentEvent(c)
   assert.equal(currentEvent(JSON.parse(JSON.stringify(c))).id,event.id)
   assert.ok(!route.includes(event.id),event.id)
   if(event.id.startsWith('dil-')){
    dilemmas.add(event.id)
    const entry=DILEMMAS.find(e=>e.id===event.id)
    if(entry)topics.add(entry.theme)
   }
   route.push(event.id)
   c=decide(c,(seed+c.phase)%event.choices.length)
   assert.ok(validCareer(c))
  }
  assert.ok(!c.wageArrears)
  paths.add(route.join(','))
 }
 assert.ok(paths.size>55&&dilemmas.size>=37,JSON.stringify({paths:paths.size,dilemmas:dilemmas.size}))
 assert.equal(topics.size,5)
})

test('ativa novos dilemas em saves em andamento sem reescrever escolhas anteriores',()=>{
 const c=createCareer('Antigo','Goleiro','rapido',177)
 const legacy={...c,dilemmaVersion:undefined}
 const upgraded=activateDilemmas(legacy)
 assert.equal(upgraded.dilemmaVersion,1)
 assert.deepEqual(upgraded.history,legacy.history)
 assert.deepEqual(upgraded.stats,legacy.stats)
 const finished={...legacy,completed:true}
 assert.equal(activateDilemmas(finished),finished)
})

test('decisões de futebol têm caminhos próprios de cada posição e convivem com patrocínios e vida pessoal',()=>{
 assert.equal(FOOTBALL_EVENTS.length,16)
 assert.equal(new Set(FOOTBALL_EVENTS.map(e=>e.id)).size,FOOTBALL_EVENTS.length)
 assert.ok(FOOTBALL_EVENTS.every(e=>e.choices.length===3&&e.choices.every(
   option=>FOOTBALL_PLANS[option.footballPlan]&&!!option.headline&&
   Object.values(option.effects).some(n=>n>0)&&Object.values(option.effects).some(n=>n<0))))
 const roleExamples=[['Goleiro','fut-goleiro-saida'],['Defensor','fut-zaga-altura'],['Ponta direita','fut-lado-corredor'],
  ['Meia central','fut-meio-pressao'],['Centroavante','fut-ataque-movimento']]
 for(const [position,id] of roleExamples){
   const actor=createCareer('Atleta',position,'rapido',50)
   const available=eligibleFootballEvents(actor,()=>true)
   assert.ok(available.some(e=>e.id===id))
   assert.ok(available.every(e=>!e.roles||e.roles.includes(footballRole(actor.position))))
   assert.ok(!available.some(e=>e.id==='fut-ultima-etapa'))
   assert.ok(eligibleFootballEvents({...actor,injurySeasons:1},()=>true).some(e=>e.id==='fut-ultima-etapa'))
 }
 for(const {id:mode} of MODES){
  let totalFootball=0
  for(let seed=0;seed<25;seed++){
   let career=createCareer('Atleta',POSITIONS[seed%POSITIONS.length].name,mode,seed)
   const seen=new Set()
   while(career.phase<totalSteps(career)){
    if(career.pendingMarket)career=resolveMarket(career,'stay')
    career=acknowledgeNews(ready(career))
    const event=currentEvent(career)
    if(event.id.startsWith('fut-')){
     assert.ok(!seen.has(event.id))
     totalFootball++
    }
    seen.add(event.id)
    career=decide(career,(seed+career.phase)%event.choices.length)
   }
   assert.ok(seen.has('patrocinio'))
   assert.ok([...seen].some(id=>!id.startsWith('fut-')&&id!=='patrocinio'))
  }
  assert.ok(totalFootball>=90,mode+' deve trazer pelo menos 3,6 cenas esportivas novas em média')
 }
})

test('um plano escolhido antes da mudança de ano sobrevive ao reload e só entra em um calendário',()=>{
 let career
 for(let seed=0;seed<120;seed++){
   const candidate=createCareer('Atleta','Centroavante','lenda',seed)
   if(currentEvent(candidate).id==='fut-ataque-movimento'){career=candidate;break}
 }
 assert.ok(career)
 const finalization=decide(career,0)
 const creation=decide(career,1)
 const overworked=decide(career,2)
 assert.equal(finalization.footballPlan,'finalizacao')
 assert.equal(creation.footballPlan,'criacao')
 assert.ok(finalization.stats.talento>creation.stats.talento)
 assert.ok(creation.stats.mental>finalization.stats.mental)
 assert.ok(overworked.stats.fisico<finalization.stats.fisico)
 assert.ok(playerOverall(overworked)<playerOverall(finalization))
 assert.match(finalization.pendingNews.future,/ficou salvo/)
 assert.notEqual(finalization.pendingNews.headline,creation.pendingNews.headline)
 let restored=acknowledgeNews(JSON.parse(JSON.stringify(finalization)))
 assert.ok(validCareer(restored))
 assert.equal(validCareer({...restored,footballPlan:'toString'}),false)
 assert.ok(!currentEvent(restored).id.startsWith('fut-'),'não troca um plano antes de o aplicar')
 restored=decide(restored,0)
 assert.equal(restored.seasonHistory.at(-1).footballPlan,'finalizacao')
 assert.equal(restored.footballPlan,undefined)
 restored=decide(acknowledgeNews(restored),0)
 assert.equal(restored.seasonHistory.at(-1).footballPlan,undefined)
})

test('planos mudam os minutos e as chances por 90 sem reembaralhar o calendário',()=>{
 const baseline={age:24,role:'disputa',quality:.68,fitness:67,discipline:71,clubTier:3,
   clubLeague:'Brasileirão',trust:64,goalsPer90:.48,assistsPer90:.33}
 const run=(plan,seed)=>{
   const p=FOOTBALL_PLANS[plan]
   return simulateSeason({...baseline,selectionBoost:p?.selection,minutesAdjustment:p?.minutes,
     goalsPer90:baseline.goalsPer90*(p?.goals??1),assistsPer90:baseline.assistsPer90*(p?.assists??1)},random(seed))
 }
 let goalImproved=0,creationImproved=0
 for(let seed=0;seed<35;seed++){
  const neutral=run(undefined,seed),long=run('ritmo',seed),protectedLoad=run('minutos',seed)
  const assist=run('criacao',seed),finisher=run('finalizacao',seed)
  assert.deepEqual(long.calendar,neutral.calendar)
  assert.ok(long.matches>=neutral.matches)
  assert.ok(long.minutes>neutral.minutes)
  assert.ok(protectedLoad.minutes<neutral.minutes)
  assert.equal(assist.minutes,finisher.minutes)
  assert.ok(finisher.goals>=assist.goals)
  assert.ok(assist.assists>=finisher.assists)
  if(finisher.goals>assist.goals)goalImproved++
  if(assist.assists>finisher.assists)creationImproved++
 }
 assert.ok(goalImproved>20&&creationImproved>18)
})

test('aposentadoria: salva carreira ativa antiga, preserva histórico e só encerra aos 34 ou mais',()=>{
 const initial=acknowledgeNews(ready(engineCreateCareer('Veterano legado','Volante','rapido',312)))
 const newest={...initial,age:32,year:17,startAge:undefined,decisionLimit:undefined,veteranExtension:undefined}
 const veteran={...newest,phase:totalSteps(newest)}
 const finishedOld={...veteran,completed:true,legacy:'Ídolo do futebol'}
 assert.ok(validCareer(finishedOld),'save concluído antes da atualização deve continuar legível')
 assert.equal(finishedOld.age,32)
 let c={...veteran}
 assert.throws(()=>retireCareer(c),/34 anos/)
 for(const expectedAge of [33,34,35,36,37,38,39,40]){
   if(c.pendingMarket)c=resolveMarket(c,'stay')
   c=continueVeteran(acknowledgeNews(ready(c)))
   assert.equal(c.age,expectedAge)
   assert.equal(c.completed,expectedAge===40)
   assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 }
 assert.equal(c.year,25)
 assert.equal(c.seasonHistory.at(-1).age,39)
 assert.equal(c.retirementReason,'Limite de idade')
 assert.ok(c.newsArchive.some(news=>news.eventId==='aposentadoria'&&news.age===40&&news.summary.includes('limite de idade')))
})

test('aposentadoria: formato curto antigo não pode encerrar automaticamente aos 33',()=>{
 let c=acknowledgeNews(ready(engineCreateCareer('Legado antigo','Volante','rapido',313)))
 c={...c,startAge:undefined,veteranExtension:false,age:15}
 assert.throws(()=>retireCareer({...c,age:32}),/34 anos/)
 while(c.phase<totalSteps(c)){
   if(c.pendingMarket)c=resolveMarket(c,'stay')
   c=decide(acknowledgeNews(c),0)
   assert.ok(!c.completed||c.age>=34)
 }
 assert.equal(c.completed,true)
 assert.equal(c.age,34)
 assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
})

import './vida-press-facts.test.mjs'

test('cenas de cobrança da torcida recebem foto contextual, sem reclassificar treinos comuns',async()=>{
  const {choicePhoto,editorialPhotos}=await import('../src/vida-de-craque/career-visuals.ts')
  const {statSync}=await import('node:fs')
  assert.ok(editorialPhotos.includes('torcida-cobranca'))
  for(const event of [
    {id:'torcida',title:'A torcida cobra resultados'},
    {id:'story-vida-publica-organizada',title:'Manifestação da torcida organizada'},
    {id:'exemplo-vila-nova',title:'A torcida cobra sinais de reação'},
  ])assert.equal(choicePhoto(event,{label:'Ouvir e conversar',visual:'career'},0),'torcida-cobranca')
  assert.equal(choicePhoto({id:'treino',title:'Um dia de treino'},{label:'Treinar'},0),'training-drill')
  const image=statSync(new URL('../public/vida-de-craque-media/opcoes/torcida-cobranca.webp',import.meta.url))
  assert.ok(image.size>10_000&&image.size<100_000)
})

test('o histórico guarda só resumos de carreiras concluídas, deduplica e nunca apaga registros antigos para abrir espaço',async()=>{
 const {archivedCareer,decodeCareerHistory,historyWithEntry,CAREER_HISTORY_LIMIT}=await import('../src/vida-de-craque/career-account-history.ts')
 const {createCareer}=await import('../src/vida-de-craque/engine.ts')
 const career=createCareer('Bia','Centroavante','rapido',42)
 assert.equal(archivedCareer(career,60),null)
 const archive=archivedCareer({...career,age:34,completed:true},78,false,1)
 assert.ok(archive)
 assert.equal(archive.peakOverall,78)
 assert.ok(!Object.hasOwn(archive,'money')&&!Object.hasOwn(archive,'history')&&!Object.hasOwn(archive,'stats'))
 const saved=historyWithEntry([],archive)
 assert.equal(historyWithEntry(saved,{...archive,savedAt:2}),saved)
 assert.deepEqual(decodeCareerHistory(JSON.stringify(saved)),saved)
 assert.throws(()=>decodeCareerHistory(JSON.stringify([...saved,...saved])),/history\/invalid/)
 assert.throws(()=>decodeCareerHistory(JSON.stringify([{...archive,email:'não guardar'}])),/history\/invalid/)
 const full=Array.from({length:CAREER_HISTORY_LIMIT},(_,i)=>({...archive,id:'rapido:'+i.toString(36)}))
 assert.throws(()=>historyWithEntry(full,archive),/history\/full/)
 assert.equal(full.length,CAREER_HISTORY_LIMIT)
})

import './vida-life-finance.cases.mjs'
import './vida-linked-simulation.cases.mjs'
import './vida-life-events.test.mjs'

import './vida-celebrity.cases.mjs'

import './vida-career-restart.test.mjs'
import './vida-family-arc.test.mjs'
import './vida-season-arcs.test.mjs'
