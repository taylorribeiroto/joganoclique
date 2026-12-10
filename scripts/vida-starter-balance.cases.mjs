import assert from 'node:assert/strict'
import test from 'node:test'
import { CLUBS, COUNTRIES, clubsForLeague, leaguesForCountry, clubDifficulty, MIXED_BRAZIL_LEAGUE, starterClubs, roleThresholds } from '../src/vida-de-craque/clubs.ts'
import { createCareer, resolveRoleDecision, validCareer } from '../src/vida-de-craque/engine.ts'

test('as ligas misturam níveis sem misturar países, incluindo em cada novo sorteio',()=>{
 for(const country of COUNTRIES)for(const league of leaguesForCountry(country)){
  const pool=clubsForLeague(country,league)
  const easyCount=pool.filter(c=>clubDifficulty(c).difficulty==='Fácil').length
  const min=Math.min(...pool.map(c=>c.tier)), max=Math.max(...pool.map(c=>c.tier))
  for(const seed of [5,13,198,2027,0xffffffff])for(let page=0;page<8;page++){
   const result=starterClubs(country,league,page,seed)
   assert.equal(result.length,Math.min(4,pool.length))
   assert.equal(new Set(result.map(x=>x.id)).size,result.length)
   assert.ok(result.every(x=>pool.includes(x)))
   assert.deepEqual(result,starterClubs(country,league,page,seed))
   if(league===MIXED_BRAZIL_LEAGUE){
    assert.equal(result.filter(c=>c.league==='Série B').length,2)
    assert.equal(result.filter(c=>c.league==='Brasileirão').length,2)
   }else if(easyCount>0&&easyCount<pool.length){
    assert.ok(result.filter(c=>clubDifficulty(c).difficulty==='Fácil').length>=Math.min(2,easyCount))
    assert.ok(result.some(c=>clubDifficulty(c).difficulty!=='Fácil'))
   }else if(min!==max){assert.ok(result.some(c=>c.tier===min)&&result.some(c=>c.tier!==min))}
  }
 }
})
test('na Premier League, propostas menores variam e conquistar espaço é mais fácil de verdade',()=>{
 const clubIds=new Set(CLUBS.map(c=>c.id))
 assert.equal(clubIds.size,CLUBS.length)
 const smaller=new Set(),stronger=new Set()
 for(let seed=0;seed<64;seed++)for(let page=0;page<5;page++){
  const picks=starterClubs('Inglaterra','Premier League',page,seed)
  const easy=picks.filter(x=>clubDifficulty(x).difficulty==='Fácil')
  const harder=picks.filter(x=>clubDifficulty(x).difficulty!=='Fácil')
  assert.equal(easy.length,2)
  assert.equal(harder.length,2)
  easy.forEach(x=>smaller.add(x.id));harder.forEach(x=>stronger.add(x.id))
 }
 assert.ok(smaller.size>=5&&stronger.size>=5)
 const brentford=CLUBS.find(c=>c.id==='eng-brentford'), city=CLUBS.find(c=>c.id==='man-city')
 assert.ok(roleThresholds(brentford).starter<roleThresholds(city).starter)
 const career=id=>createCareer('Base','Meia central','rapido',12,'','Direita',10,id)
 const lower=career(brentford.id), higher=career(city.id)
 assert.ok(validCareer(lower))
 assert.ok(lower.coachTrust>higher.coachTrust)
 assert.equal(resolveRoleDecision(lower,'disputar').squadRole,'disputa')
 assert.equal(resolveRoleDecision(higher,'disputar').squadRole,'reserva')
})
