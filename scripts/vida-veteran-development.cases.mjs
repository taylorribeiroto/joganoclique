import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews, continueVeteran, createCareer, currentEvent, decide, decideVeteran, generateMarket, playerOverall, resolveMarket, totalSteps, validCareer, veteranEvent } from '../src/vida-de-craque/engine.ts'
import { athleticScore, limitVeteranGain, veteranDevelopment } from '../src/vida-de-craque/veteran-development.ts'

const make=(age=33,seed=123)=>({...createCareer('Veterano','Meia central','carreira',seed,'','Direita',10,'fluminense','Brasil'),
 age,year:age-16,phase:19,pendingRoleDecision:false,peakOverall:95,coachTrust:70,squadRole:'titular',
 stats:{talento:78,fisico:72,mental:74,disciplina:69,reputacao:70,familia:50}})
const good={effects:{talento:4,fisico:3,mental:3,disciplina:3},readiness:4}
const bad={effects:{talento:9,fisico:-5,disciplina:-3,reputacao:7},readiness:-5,risk:.16}
const ratings=(c,option)=>Object.fromEntries(Object.entries(c.stats).map(([k,v])=>[k,v+(option.effects[k]??0)]))
const apply=(c,option,injured=false)=>{
 const next=veteranDevelopment(c,ratings(c,option),option,injured)
 return {...c,stats:next.ratings,veteranForm:next.form}
}
const grade=c=>playerOverall({...c,recovery:undefined,injurySeasons:undefined})

test('até 32 anos evolução mantém a regra original; dos 33 em diante um bom dia não basta',()=>{
 const before=make(32),c=make(33)
 assert.deepEqual(apply(before,good).stats,ratings(before,good))
 assert.deepEqual(apply(before,good).veteranForm,undefined)
 const next=apply(c,good)
 assert.equal(grade(next),grade(c))
 assert.equal(athleticScore(next.stats),athleticScore(c.stats))
 assert.equal(next.veteranForm.streak,1)
 assert.ok(validCareer(next)&&validCareer(JSON.parse(JSON.stringify(next))))
})
test('sequência excepcional pode subir até 1; exige intervalo e fica mais difícil aos 36',()=>{
 const c=make()
 const first=apply(c,good), second=apply(first,good)
 assert.equal(grade(second),grade(c)+1)
 assert.equal(second.veteranForm.lastGrowthYear,c.year)
 assert.equal(second.veteranForm.streak,0)
 const cooldown=apply(apply({...second,year:c.year+1,age:34},good),good)
 assert.equal(grade(cooldown),grade(second))
 const later={...cooldown,year:c.year+2,age:35,stats:{...c.stats}}
 const enough=apply(later,good)
 assert.equal(grade(enough),grade(later)+1)
 assert.equal(enough.veteranForm.lastGrowthYear,later.year)
 const old=make(36), two=apply(apply(old,good),good)
 assert.equal(grade(two),grade(old))
 assert.equal(grade(apply(two,good)),grade(old)+1)
})
test('sobrecarga, lesão ou troca de clube não dão ganho disfarçado e não apagam o pico',()=>{
 const warm=apply(make(),good)
 const worn=apply(warm,bad)
 assert.equal(worn.veteranForm.streak,0)
 assert.equal(worn.stats.fisico,warm.stats.fisico-5)
 assert.equal(worn.stats.reputacao,warm.stats.reputacao+7)
 assert.ok(athleticScore(worn.stats)<=athleticScore(warm.stats))
 const injured=apply(warm,good,true)
 assert.equal(grade(injured),grade(warm))
 assert.equal(injured.veteranForm.streak,0)
 const hurt={...warm,recovery:{kind:'ankle',gamesRemaining:1,overallPenalty:3}}
 assert.equal(grade(hurt)-playerOverall(hurt),3)
 assert.throws(()=>resolveMarket(warm,'stay'))
 const record={season:warm.year,age:warm.age,club:warm.club,matches:34,goals:8,assists:7,champion:false,salary:100000}
 const renew=resolveMarket({...warm,pendingMarket:generateMarket(warm,record)},'stay')
 assert.equal(grade(renew),grade(warm))
 assert.equal(renew.peakOverall,95)
 assert.deepEqual(renew.veteranForm,warm.veteranForm)
 assert.equal(renew.stats.familia,warm.stats.familia+3)
 assert.ok(!validCareer({...warm,veteranForm:{streak:8}}))
 assert.ok(!validCareer({...warm,veteranForm:{streak:1,lastGrowthYear:32}}))
})
test('limitar o ganho é seguro mesmo quando as somas batem exatamente com a fronteira do arredondamento',()=>{
 for(let age=33;age<=39;age++)for(let i=0;i<300;i++){
  const c=make(age,i)
  c.stats={...c.stats,talento:30+i%70,fisico:30+(i*7)%70,mental:30+(i*13)%70,disciplina:30+(i*29)%70}
  const candidate={...c.stats,talento:c.stats.talento+1,fisico:c.stats.fisico-2,mental:c.stats.mental+2,disciplina:c.stats.disciplina+1}
  for(const cap of [0,100]){
   const s=limitVeteranGain(c,candidate,cap)
   assert.equal(s.fisico,candidate.fisico)
   assert.ok(grade({...c,stats:s})-grade(c)<=cap/100)
   assert.ok(athleticScore(s)-athleticScore(c.stats)<=cap/100+1e-9)
  }
 }
})
test('o fluxo real dos veteranos permite ganho excepcional, mas a maioria das escolhas não melhora o geral',()=>{
 let goodGrowth=0,total=0,rises=0,drops=0
 for(let seed=0;seed<54;seed++){
  let c=make(33,seed)
  const growthYears=[]
  for(let i=0;i<28&&!c.completed;i++){
   if(c.pendingNews){c=acknowledgeNews(c,true);continue}
   if(c.pendingMarket){c=resolveMarket(c,'stay');continue}
   const e=veteranEvent(c)
   if(!e){c=continueVeteran(c);continue}
   const choices=e.choices.map((_,j)=>decideVeteran(c,j))
   const score=option=>grade(option)*4+(option.veteranForm?.streak??0)*2+(option.nextMatchReadiness??0)*.2
   const next=seed%2===0?choices.sort((a,b)=>score(b)-score(a))[0]:choices[seed%choices.length]
   const delta=grade(next)-grade(c)
   assert.ok(delta<=1)
   if(delta>0){
    rises++;if(seed%2===0)goodGrowth++
    assert.ok(growthYears.length===0||c.year-growthYears.at(-1)>=2)
    growthYears.push(c.year)
   }
   if(delta<0)drops++
   total++; c=next
   assert.ok(validCareer(c))
  }
 }
 assert.ok(goodGrowth>0)
 assert.ok(rises/total<.14,{rises,total})
 assert.ok(drops>rises,{drops,rises})
})
test('o corte também vale em carreiras já existentes com decisões normais aos 33',()=>{
 const c0=make()
 let found
 for(let seed=0;seed<30&&!found;seed++){
  const c={...c0,seed,phase:totalSteps(c0)-1,startAge:17,history:[{age:18,title:'Festa surpresa dos amigos',choice:'Ficar em casa',outcome:'Preservou o descanso.'}]}
  const results=currentEvent(c).choices.map((_,j)=>decide(c,j))
  assert.ok(results.every(x=>grade(x)<=grade(c)))
  if(results.some(x=>x.veteranForm?.streak===1))found=c
 }
 assert.ok(found)
})
