import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, canRetireCareer, createCareer, decideVeteran, playerOverall, resolveMarket, resolveRoleDecision,
 retireCareer, totalSteps, validCareer, veteranEvent, veteranStage } from '../src/vida-de-craque/engine.ts'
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
 assert.equal(a.age,34)
 assert.equal(a.year,18)
 assert.equal(a.phase,career.phase)
 assert.equal(a.seasonHistory.length,0,'escolha 1 não simula ou acelera o calendário')
 assert.equal(a.pendingNews.choice,event.choices[0].label)
 assert.equal(a.pendingNews.eventId,event.id)
 assert.notDeepEqual(a.stats,b.stats)
 assert.ok(a.history.some(item=>item.title===event.title&&item.choice===event.choices[0].label))
 const saved=JSON.parse(JSON.stringify(acknowledgeNews(a)))
 assert.ok(validCareer(saved))
 assert.equal(veteranStage(saved),2)
 assert.equal(veteranEvent(a),undefined,'manchete deve ser concluída antes de outra decisão')
 assert.throws(()=>decideVeteran(a,0),/pendência/)
 const preparation=veteranEvent(saved)
 assert.ok(preparation)
 assert.notEqual(preparation.id,event.id)
 const pairs=[0,1].map(index=>decideVeteran(saved,index))
 const [next,alternative]=pairs
 assert.equal(next.age,35)
 assert.equal(next.year,19)
 assert.equal(next.seasonHistory.length,1)
 assert.equal(next.seasonHistory[0].age,34)
 assert.equal(next.seasonHistory[0].club,'Al Ain')
 assert.equal(next.pendingNews.eventId,preparation.id)
 assert.equal(veteranStage(next),1)
 if(saved.footballPlan)assert.equal(next.seasonHistory[0].footballPlan,saved.footballPlan)
 assert.notDeepEqual([next.seasonHistory[0].readiness,next.seasonHistory[0].minutes,next.coachTrust],
  [alternative.seasonHistory[0].readiness,alternative.seasonHistory[0].minutes,alternative.coachTrust])
 assert.ok(next.newsArchive.some(news=>news.eventId===event.id))
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
})

test('veterano toma duas decisões por temporada até 40, sem repetir perguntas na trajetória',()=>{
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
  for(const stage of [1,2]){
   const scene=veteranEvent(career)
   assert.equal(veteranStage(career),stage)
   assert.ok(scene,'cada temporada tem duas escolhas')
   assert.ok(!seen.has(scene.id),'cena não deve se repetir neste save')
   seen.add(scene.id)
   career=decideVeteran(career,0)
   assert.ok(validCareer(JSON.parse(JSON.stringify(career))))
   if(stage===1)career=acknowledgeNews(career)
   count++
   assert.ok(count<=16)
  }
 }
 assert.equal(count,16)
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

test('balanço veterano separa a confiança da preparação do resultado da rodada',()=>{
 const ready={...gulfVeteran(),veteranPreparationYear:18}
 const eventOverride={id:'teste-confianca-veterana',title:'Preparação da temporada',
  choices:[{label:'Poupar energia',description:'A comissão avalia a carga.',effects:{},coachTrust:5}]}
 const capped=decideVeteran({...ready,coachTrust:100},0,{eventOverride})
 assert.equal(capped.coachTrust,100)
 assert.ok(validCareer(capped))
 assert.match(capped.pendingNews.summary,/Confiança do treinador: sem mudança \(100\/100\)/)
 assert.doesNotMatch(capped.pendingNews.summary,/favoreceu|desgastou/)
 assert.equal(capped.pendingNews.press.impacts.some(x=>x.key==='coach'),false)
 const result=decideVeteran(ready,0,{eventOverride})
 const impact=result.pendingNews.press.impacts.find(x=>x.key==='coach')
 assert.deepEqual([impact.before,impact.after],[81,86])
 assert.match(result.pendingNews.summary,/Na preparação: Confiança do treinador: 81 → 86\/100/)
 assert.equal(result.coachTrust,90,'a atuação na rodada acrescenta pontos depois da preparação')
})
