import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, currentEvent, decide, MODES, validCareer, outcome, FEET, POSITIONS, positionInfo, shirtLabel, resolveFixture, resolveMarket, generateMarket } from '../src/vida-de-craque/engine.ts'
import { CLUBS, STARTER_CLUB_IDS, clubById } from '../src/vida-de-craque/clubs.ts'
test('três modos possuem durações crescentes',()=>{
 assert.deepEqual(MODES.map(m=>m.steps),[30,60,90])
})
test('toda modalidade chega à aposentadoria com escolhas válidas',()=>{
 for(const mode of MODES){
  let c=createCareer('Jogador Teste','Meia',mode.id,123456)
  let turns=0
  while(!c.completed){
   while(c.pendingFixture)c=resolveFixture(c,['atacar','equilibrar','segurar'][c.pendingFixture.moment])
   if(c.pendingMarket) c=resolveMarket(c,c.pendingMarket.offers[turns%4].id)
   const ev=currentEvent(c)
   assert.ok(ev.choices.length>=3)
   c=decide(c,turns%ev.choices.length)
   turns++
   assert.ok(turns<=mode.steps)
   assert.ok(Object.values(c.stats).every(n=>n>=0&&n<=100))
   assert.ok(c.money>=0)
  }
  assert.equal(turns,mode.steps)
  assert.equal(c.age,33)
  assert.equal(c.history.length,Math.min(120,turns+32))
  assert.equal(c.matchHistory.length,16)
  assert.equal(c.seasonHistory.length,17)
  assert.ok(c.legacy)
  assert.equal(c.legacy,outcome(c))
  assert.ok(validCareer(JSON.parse(JSON.stringify(c))))
 }
})
test('mesma semente e decisões garantem carreira reproduzível',()=>{
 let a=createCareer('Ana','Atacante','rapido',42)
 let b=createCareer('Ana','Atacante','rapido',42)
 for(let i=0;i<30;i++){
   while(a.pendingFixture){const tactic=['atacar','equilibrar','segurar'][a.pendingFixture.moment];a=resolveFixture(a,tactic);b=resolveFixture(b,tactic)}
   if(a.pendingMarket){const offer=a.pendingMarket.offers[i%4].id;a=resolveMarket(a,offer);b=resolveMarket(b,offer)}
   assert.equal(currentEvent(a).id,currentEvent(b).id)
   a=decide(a,i%3)
   b=decide(b,i%3)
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
  for(let i=0;i<30;i++){
    while(goal.pendingFixture)goal=resolveFixture(goal,'equilibrar')
    while(center.pendingFixture)center=resolveFixture(center,'equilibrar')
    if(goal.pendingMarket)goal=resolveMarket(goal,'stay')
    if(center.pendingMarket)center=resolveMarket(center,'stay')
    goal=decide(goal,i%3);center=decide(center,i%3)
  }
  assert.ok(center.goals>goal.goals)
  const old=createCareer('Legado','Meia','rapido',3)
  delete old.shirtName
  delete old.dominantFoot
  delete old.shirtNumber
  assert.equal(validCareer(old),true)
  assert.doesNotThrow(()=>decide(old,0))
})

test('a cada temporada existe janela com ficar ou trocar de clube',()=>{
  for(const mode of MODES){
    let c=createCareer('Lateral','Lateral esquerdo',mode.id,192837)
    let seasons=0,offers=0,transfers=0
    while(!c.completed){
      if(c.pendingFixture){
        const previous=c.pendingFixture
        assert.equal(previous.moment,0)
        assert.equal(decide(c,0),c,'não avançar durante partida')
        for(let moment=0;moment<3;moment++){
          c=resolveFixture(c,['atacar','equilibrar','segurar'][moment])
        }
        assert.equal(c.pendingFixture,undefined)
        assert.equal(c.matchHistory.length,seasons)
      }
      if(c.pendingMarket){
        const market=c.pendingMarket
        assert.equal(market.season,seasons)
        assert.equal(market.offers.length,4)
        assert.equal(new Set(market.offers.map(o=>o.club)).size,4)
        assert.equal(market.offers[0].id,'stay')
        assert.ok(market.offers.slice(1).every(o=>o.salary>0&&o.bonus>=0))
        assert.equal(decide(c,0),c,'não pode avançar sem escolher oferta')
        assert.throws(()=>resolveMarket(c,'clube-inexistente'),/inválida/)
        c=resolveMarket(c,market.offers[1].id)
        assert.equal(c.club,market.offers[1].club)
        assert.equal(c.monthlySalary,market.offers[1].salary)
        assert.equal(c.pendingMarket,undefined)
        offers++
        transfers++
      }
      const previousYear=c.year
      c=decide(c,0)
      if(c.year>previousYear)seasons++
      assert.ok(validCareer(c))
    }
    assert.equal(seasons,17)
    assert.equal(offers,16)
    assert.equal(transfers,16)
    assert.equal(c.seasonHistory.length,17)
    assert.equal(c.age,33)
  }
})
test('renovação mantém clube, aumenta salário e evita nomes repetidos',()=>{
  let c=createCareer('Teste','Volante','rapido',101)
  while(!c.pendingMarket){
    if(c.pendingFixture)c=resolveFixture(c,'equilibrar')
    else c=decide(c,0)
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
  for(let i=0;i<60;i++){
    while(a.pendingFixture){const tactic=['atacar','equilibrar','segurar'][a.pendingFixture.moment];a=resolveFixture(a,tactic);b=resolveFixture(b,tactic)}
    if(a.pendingMarket){
      assert.deepEqual(a.pendingMarket,b.pendingMarket)
      a=resolveMarket(a,a.pendingMarket.offers[2].id)
      b=resolveMarket(b,b.pendingMarket.offers[2].id)
    }
    a=decide(a,i%3);b=decide(b,i%3)
  }
  assert.deepEqual(a,b)
  const legacy={...a,pendingMarket:undefined,clubId:undefined,monthlySalary:undefined,seasonHistory:undefined}
  assert.equal(validCareer(legacy),true)
})

test('táticas de partida alteram placar e classificação sem sair do jogo',()=>{
  const base=createCareer('Teste','Volante','rapido',9876)
  let c=base
  while(!c.pendingFixture)c=decide(c,0)
  const initial=JSON.parse(JSON.stringify(c))
  const run=(tactic)=>{
    let x=initial
    for(let i=0;i<3;i++)x=resolveFixture(x,tactic)
    return x
  }
  const aggressive=run('atacar'), defensive=run('segurar')
  assert.equal(aggressive.pendingFixture,undefined)
  assert.ok(aggressive.pendingMarket)
  assert.equal(aggressive.matchHistory.length,1)
  assert.equal(aggressive.matchHistory[0].standings.length,7)
  assert.ok(aggressive.matchHistory[0].standings.some(r=>r.club===aggressive.club&&r.played>0))
  assert.notDeepEqual(aggressive.matchHistory[0].line,defensive.matchHistory[0].line)
  assert.ok(validCareer(aggressive))
  assert.throws(()=>resolveFixture(aggressive,'atacar'),/Não há partida/)
})

test('permite escolher qualquer clube brasileiro de base e preserva identidade na carreira',()=>{
  assert.ok(STARTER_CLUB_IDS.length>=10)
  assert.equal(new Set(STARTER_CLUB_IDS).size,STARTER_CLUB_IDS.length)
  for(const id of STARTER_CLUB_IDS){
    const club=clubById(id)
    assert.equal(club.country,'Brasil')
    const c=createCareer('Jogador Base','Ponta direita','rapido',24,'J. BASE','Esquerda',7,id)
    assert.equal(c.club,club.name)
    assert.equal(c.clubId,id)
    assert.equal(c.level,club.tier)
    assert.equal(c.monthlySalary,club.salary)
    assert.equal(c.age,15)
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
