import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, canRetireCareer, createCareer, decideVeteran, playerOverall, resolveMarket, resolveRoleDecision,
 retireCareer, totalSteps, validCareer, veteranEvent } from '../src/vida-de-craque/engine.ts'
import { clubById } from '../src/vida-de-craque/clubs.ts'

function gulfVeteran(seed=45){
 const club=clubById('uae-al-ain')
 const starter=createCareer('Craque veterano','Meia ofensivo','carreira',seed)
 return {...starter,age:34,year:18,phase:totalSteps(starter),clubId:club.id,club:club.name,level:club.tier,
  monthlySalary:club.salary,contractUntilSeason:20,clubPath:['Bahia',club.name],
  stats:{talento:84,fisico:82,mental:85,reputacao:87,familia:75,disciplina:79},
  prestigePoints:100,fame:150,peakOverall:83,coachTrust:81,squadRole:'titular',pendingRoleDecision:false}
}
test('veterano no Al Ain: save recarregado tem o mesmo dilema e decisão muda o calendário',()=>{
 const career=gulfVeteran()
 assert.ok(validCareer(career))
 assert.equal(playerOverall(career),83)
 const event=veteranEvent(career)
 assert.ok(event)
 assert.match(event.id,/^ctx-golfo-/)
 assert.equal(veteranEvent(JSON.parse(JSON.stringify(career))).id,event.id)
 assert.ok(event.choices.length>=2)
 const [a,b]=[0,1].map(index=>decideVeteran(career,index))
 assert.equal(a.age,35)
 assert.equal(a.year,19)
 assert.equal(a.phase,career.phase)
 assert.equal(a.seasonHistory.length,1)
 assert.equal(a.seasonHistory[0].age,34)
 assert.equal(a.seasonHistory[0].club,'Al Ain')
 assert.equal(a.pendingNews.choice,event.choices[0].label)
 assert.equal(a.pendingNews.eventId,event.id)
 assert.notDeepEqual(a.stats,b.stats)
 assert.notDeepEqual([a.seasonHistory[0].readiness,a.seasonHistory[0].footballPlan,a.seasonHistory[0].minutes,a.coachTrust],
  [b.seasonHistory[0].readiness,b.seasonHistory[0].footballPlan,b.seasonHistory[0].minutes,b.coachTrust])
 assert.ok(a.history.some(item=>item.title===event.title&&item.choice===event.choices[0].label))
 assert.ok(validCareer(JSON.parse(JSON.stringify(a))))
 assert.equal(veteranEvent(a),undefined,'manchete deve ser concluída antes de outra decisão')
 assert.throws(()=>decideVeteran(a,0),/pendência/)
})

test('veterano toma uma decisão por temporada até 40, sem repetir perguntas na trajetória',()=>{
 const base=gulfVeteran(72)
 let career={...base,age:32,year:17,startAge:undefined,decisionLimit:undefined,veteranExtension:undefined}
 career.phase=totalSteps(career)
 const seen=new Set()
 let count=0
 while(!career.completed){
  if(career.pendingMarket){
   assert.equal(veteranEvent(career),undefined,'janela de transferências vem antes da nova temporada')
   career=resolveMarket(career,'stay')
  }
  if(career.pendingRoleDecision)career=resolveRoleDecision(acknowledgeNews(career),'disputar')
  career=acknowledgeNews(career)
  assert.equal(canRetireCareer(career),career.age>=34)
  if(career.age<34)assert.throws(()=>retireCareer(career),/34 anos/)
  const scene=veteranEvent(career)
  assert.ok(scene,'cada temporada tem uma escolha')
  assert.ok(!seen.has(scene.id),'cena não deve se repetir neste save')
  seen.add(scene.id)
  career=decideVeteran(career,0)
  assert.ok(validCareer(JSON.parse(JSON.stringify(career))))
  count++
  assert.ok(count<=8)
 }
 assert.equal(count,8)
 assert.equal(career.age,40)
 assert.equal(career.retirementReason,'Limite de idade')
 assert.equal(career.pendingMarket,undefined)
 assert.match(career.pendingNews.headline,/Fim de carreira aos 40 anos/)
 assert.equal(career.seasonHistory.at(-1).age,39)
 assert.equal(veteranEvent(career),undefined)
 assert.ok(career.newsArchive.some(news=>news.eventId!=='veterano-temporada'&&news.id.endsWith('-decisao')))
})

test('veterano não pode escolher uma alternativa inexistente ou antes do fim da fase principal',()=>{
 const c=gulfVeteran()
 assert.throws(()=>decideVeteran(c,999),/inválida/)
 assert.throws(()=>decideVeteran({...c,phase:c.phase-1},0),/inválida/)
 assert.ok(validCareer({...c,completed:true,age:32}),'fim de carreira antigo ainda pode ser consultado')
})
