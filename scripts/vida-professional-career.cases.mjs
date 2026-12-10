import './vida-pro-routine-effects.cases.mjs'
import './vida-professional-match.test.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createCareer, generateMarket, playerOverall, resolveRoleDecision, acknowledgeNews } from '../src/vida-de-craque/engine.ts'
import {
 applyProfessionalChoice, createProfessionalCareer, professionalDecision, PROFESSIONAL_SEASON_TARGET, validProfessionalSave,
} from '../src/vida-de-craque/professional-career.ts'
import { PROFESSIONAL_ROUTINES, routineApplies } from '../src/vida-de-craque/professional-routines.ts'

const avatar=(seed=73,age=16,position='Meia central',club='santos',country='Brasil')=>
 createCareer('Taylor',position,'rapido',seed,'TAYLOR','Esquerda',8,club,country,age,'mae')

test('o Profissional cria um save separado sem herdar caixa, idade, OVR e histórico do modo curto',()=>{
 const offline=avatar()
 offline.money=8000000;offline.completed=true;offline.phase=17;offline.age=34
 offline.stats.talento=100
 const previous=structuredClone(offline)
 const save=createProfessionalCareer(offline)
 assert.deepEqual(offline,previous)
 assert.equal(save.career.name,offline.name)
 assert.equal(save.career.clubId,offline.clubId)
 assert.equal(save.career.startAge,offline.startAge)
 assert.equal(save.career.age,16)
 assert.equal(save.career.mode,'lenda')
 assert.equal(save.career.storyPackVersion,1)
 assert.equal(save.career.money,0)
 assert.equal(playerOverall(save.career),52)
 assert.deepEqual(save.career.history,[])
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(save))))
 assert.throws(()=>createProfessionalCareer({name:'Taylor',position:'Volante'}),/inválidos/)
})

test('o Profissional aceita o perfil família e continua abrindo representantes antigos',()=>{
 for(const agent of ['familia','pai','mae']){
  const save=createProfessionalCareer({...avatar(),agent},true)
  assert.equal(save.career.agent,agent)
  assert.equal(save.career.agentTrust,75)
  assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(save))))
 }
})

test('uma escolha determinística não permite replay e cada transição seleciona uma única decisão',()=>{
 const before=createProfessionalCareer(avatar())
 const p=professionalDecision(before)
 assert.equal(p.category,'elenco')
 assert.equal(p.choices.length,6)
 const selected=p.choices.find(choice=>choice.id.endsWith(':disputar'))
 const a=applyProfessionalChoice(before,selected.id)
 const b=applyProfessionalChoice(JSON.parse(JSON.stringify(before)),selected.id)
 assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)))
 assert.equal(a.decisionCount,1)
 assert.equal(a.career.phase,0)
 assert.equal(a.career.pendingRoleDecision,false)
 assert.equal(a.career.pendingNews,undefined)
 assert.ok(a.career.newsArchive.some(x=>x.eventId==='treinador'))
 assert.equal(a.lastOutcome.atDecision,1)
 assert.throws(()=>applyProfessionalChoice(a,selected.id),/não está disponível/)
 const routine=professionalDecision(a)
 assert.match(routine.id,/:rotina-/)
 const next=applyProfessionalChoice(a,routine.choices[0].id)
 assert.equal(next.decisionCount,2)
 assert.equal(next.career.phase,0)
 assert.ok(next.career.coachTrust!==a.career.coachTrust||next.career.nextMatchReadiness!==a.career.nextMatchReadiness)
 assert.ok(!validProfessionalSave({...next,seasonRoutine:['fake']}))
 assert.ok(!validProfessionalSave({...next,routine:{...next.routine,trust:99}}))
 assert.ok(!validProfessionalSave({...next,decisionCount:0}))
 assert.ok(!validProfessionalSave({...next,career:{...next.career,year:8}}))
})

test('o catálogo não repete IDs, mantém escolhas escritas e respeita condição, idade, clube e posição',()=>{
 const catalog=PROFESSIONAL_ROUTINES
 assert.equal(catalog.length,71)
 assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length)
 assert.equal(new Set(catalog.map(x=>x.title)).size,catalog.length)
 assert.ok(catalog.every(x=>x.context.length>=25&&x.options.length===3&&new Set(x.options.map(o=>o[0])).size===3))
 const local=avatar(),foreign=avatar(2,17,'Goleiro','jpn-nagoya')
 const one=id=>catalog.find(x=>x.id===id)
 assert.ok(routineApplies(one('escola-dever'),local,false))
 assert.ok(!routineApplies(one('escola-dever'),{...local,age:23},false))
 assert.ok(!routineApplies(one('passe-terceiro'),local,true))
 assert.ok(routineApplies(one('registro-carga'),local,true))
 assert.ok(routineApplies(one('debate-goleiro'),foreign,false))
 assert.ok(!routineApplies(one('debate-goleiro'),local,false))
 assert.ok(routineApplies(one('jetlag'),foreign,false))
 assert.ok(!routineApplies(one('jetlag'),local,false))
 assert.ok(routineApplies(one('veterano-envio'),{...foreign,age:35},false))
})

test('o mercado mostra os termos e só muda o clube ao confirmar o contrato escolhido',()=>{
 const base=createProfessionalCareer(avatar())
 const first=professionalDecision(base)
 const entered=applyProfessionalChoice(base,first.choices[1].id)
 const c={...entered.career,phase:5,year:3,age:19,earlyForeignDecision:'declined'}
 const recent={season:3,age:18,club:c.club,matches:24,goals:4,assists:7,champion:false,salary:24000}
 const save={...entered,career:{...c,pendingMarket:generateMarket(c,recent)}}
 const p=professionalDecision(save)
 assert.equal(p.category,'mercado')
 assert.ok(p.choices.every(x=>x.description.includes('/mês')))
 const remain=applyProfessionalChoice(save,p.choices.find(x=>x.id.endsWith(':stay')).id)
 assert.equal(remain.career.club,c.club)
 const desired=save.career.pendingMarket.offers.find(x=>!x.isStay)
 const signed=applyProfessionalChoice(save,p.choices.find(x=>x.id.endsWith(':'+desired.id)).id)
 assert.equal(signed.career.club,desired.club)
 assert.equal(signed.career.monthlySalary,desired.salary)
 assert.equal(signed.career.phase,save.career.phase)
 assert.deepEqual(signed.career.seasonHistory,c.seasonHistory)
 assert.equal(save.career.club,c.club,'comparar e escolher não reescreve o estado anterior')
})

test('recuperação do veterano usa o desfecho real e a aposentadoria é uma opção explícita',()=>{
 const old=avatar(12,16,'Meia central')
 const root=createProfessionalCareer(old)
 const c=acknowledgeNews(resolveRoleDecision(root.career,'disputar'))
 const veteran={...c,phase:22,year:19,age:35,veteranPreparationYear:19,
   earlyForeignDecision:'declined',recovery:{kind:'ankle',gamesRemaining:7,overallPenalty:5}}
 const save={...root,career:veteran}
 assert.ok(validProfessionalSave(save))
 const d=professionalDecision(save)
 assert.equal(d.category,'saude')
 assert.match(d.title,/retorno/i)
 const wait=d.choices.find(x=>x.label.includes('100%'))
 const stayed=applyProfessionalChoice(save,wait.id)
 assert.equal(stayed.career.seasonHistory.at(-1).gamesMissed,7)
 assert.equal(stayed.career.age,36)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(stayed))))
 const retirement=d.choices.find(x=>x.id.endsWith(':aposentar'))
 const retired=applyProfessionalChoice(save,retirement.id)
 assert.equal(retired.career.age,35)
 assert.equal(retired.career.completed,true)
 assert.equal(professionalDecision(retired),null)
})

test('dois perfis completos têm mais de mil escolhas reais até os 40, sem repetir cena na mesma temporada',()=>{
 for(const [seed,age,position,club] of [
   [73,16,'Meia central','santos'],
   [1547,17,'Zagueiro','brasil-b'],
  ]){
  let s=createProfessionalCareer(avatar(seed,age,position,club))
  const distinct=new Set(),years=new Set(),windows=[],past=new Set()
  let old=s,lastYearCount=0
  for(let i=0;i<1400;i++){
   const e=professionalDecision(s)
   if(!e)break
   assert.ok(!past.has(e.id));past.add(e.id)
   if(e.id.includes(':rotina-')){
    const title=e.title
    assert.ok(!years.has(title),title)
    years.add(title);distinct.add(title)
   }
   if(e.category==='mercado')windows.push(e.title)
   const options=e.choices.filter(choice=>!choice.id.endsWith(':aposentar'))
   const next=applyProfessionalChoice(s,options[(seed+i)%options.length].id)
   assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(next))),e.id)
   assert.equal(next.decisionCount,s.decisionCount+1)
   assert.ok(next.career.age===s.career.age||next.career.age===s.career.age+1)
   if(next.career.year>s.career.year){
    const n=next.decisionCount-lastYearCount
    assert.ok(n>=PROFESSIONAL_SEASON_TARGET&&n<=49,n)
    lastYearCount=next.decisionCount;years.clear()
    assert.ok(next.career.seasonHistory.at(-1).clubMatches>=20)
   }
   old=s;s=next
  }
  assert.equal(s.career.age,40)
  assert.equal(s.career.completed,true)
  assert.ok(s.decisionCount>=1000&&s.decisionCount<=1300,'duração inteira com marcos opcionais: '+s.decisionCount)
  assert.equal(s.career.seasonHistory.length,40-age)
  assert.ok(s.career.clubPath.length>=6)
  assert.ok(distinct.size>=65&&windows.length>=12)
  assert.equal(old.career.age,39)
  assert.ok(Buffer.byteLength(JSON.stringify(s))<260000)
 }
})

test('a camisa acompanha o clube atual e mantém paletas e padrões distintos',async()=>{
 const {professionalShirtKit}=await import('../src/vida-de-craque/pro-shirt-kit.ts')
 const {CLUBS}=await import('../src/vida-de-craque/clubs.ts')
 assert.equal(professionalShirtKit('Vila Nova').primary,'#cd1c32')
 assert.equal(professionalShirtKit('Cruzeiro').primary,'#1847a0')
 assert.equal(professionalShirtKit('Santos').primary,'#f0f0ea')
 assert.equal(professionalShirtKit('Flamengo').pattern,'hoops')
 assert.equal(professionalShirtKit('Juventus').pattern,'vertical')
 assert.match(professionalShirtKit('Clube de save antigo').primary,/^#[0-9a-f]{6}$/)
 assert.ok(CLUBS.every(c=>/^#[0-9a-f]{6}$/.test(professionalShirtKit(c.name).primary)))
})
