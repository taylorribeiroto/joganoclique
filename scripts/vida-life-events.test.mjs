import assert from 'node:assert/strict'
import test from 'node:test'
import {activateCareerLife, legacyLifeCoachEligibility, lifeEventFor, validCareerLife, recordLifeTransfer} from '../src/vida-de-craque/life-career.ts'
import {applyCareerSideDecision, createCareer} from '../src/vida-de-craque/engine.ts'
import { LIFE_CAST, LIFE_EVENTS, fillLifeNames } from '../src/vida-de-craque/life-events.ts'

const byId=new Map(LIFE_EVENTS.map(event=>[event.id,event]))
const tags=new Set(LIFE_EVENTS.flatMap(event=>event.choices.flatMap(choice=>choice.tags??[])))

test('catálogo original tem eventos pessoais e profissionais, sem duplicatas e com trocas reais',()=>{
 assert.ok(LIFE_EVENTS.length>=32)
 assert.equal(byId.size,LIFE_EVENTS.length)
 for(const kind of ['pessoal','profissional','misto'])assert.ok(LIFE_EVENTS.some(event=>event.kind===kind))
 for(const event of LIFE_EVENTS){
  assert.ok(event.title&&event.description,event.id)
  assert.ok(event.choices.length>=2&&event.choices.length<=4,event.id)
  assert.equal(new Set(event.choices.map(choice=>choice.id)).size,event.choices.length,event.id)
  for(const choice of event.choices){
   const changes=[...Object.values(choice.impacts),choice.relation??0,choice.cashMonths??0]
   assert.ok(changes.every(Number.isFinite))
   assert.ok(changes.some(change=>change>0)&&changes.some(change=>change<0),event.id+'/'+choice.id)
  }
 }
})

test('nove personagens fictícios têm histórias vinculadas e nomes podem vir do save',()=>{
 assert.equal(new Set(LIFE_EVENTS.map(event=>event.person).filter(Boolean)).size,9)
 for(const event of LIFE_EVENTS){
  assert.ok(!fillLifeNames(event.description).includes('{'),event.id)
  assert.ok(Object.hasOwn(LIFE_CAST,event.person),event.id)
  assert.ok(event.description.includes('{'+event.person+'}'),event.id)
 }
 assert.equal(fillLifeNames('{father} e {agent}',{agent:'Joana'}),'Davi e Joana')
})

test('modo de vida e traços habilitam e bloqueiam histórias sem caminhos impossíveis',()=>{
 for(const key of ['religioso','festeiro'])assert.ok(LIFE_EVENTS.some(event=>event.when?.personality?.includes(key)),key)
 for(const key of ['poquer','voluntariado'])assert.ok(LIFE_EVENTS.some(event=>event.when?.hobby?.includes(key)),key)
 assert.ok(LIFE_EVENTS.some(event=>event.when?.traits?.length))
 assert.ok(LIFE_EVENTS.some(event=>event.when?.excludesTraits?.length))
 for(const event of LIFE_EVENTS){
  for(const key of Object.keys(event.when?.tags??{}))assert.ok(tags.has(key),event.id)
  for(const key of [...event.when?.traits??[],...event.when?.excludesTraits??[]])assert.ok(tags.has(key),event.id)
 }
 assert.ok(byId.get('vida-festa-antes-jogo').choices.some(choice=>choice.tags?.includes('party')))
 assert.equal(byId.get('vida-video-de-madrugada').when.tags.party,2)
 assert.ok(byId.get('vida-reuniao-diretoria').when.traits.includes('party'))
 assert.ok(byId.get('vida-capitanear').when.excludesTraits.includes('unstable'))
})

test('filhos dependem de decisão explícita e relacionamentos adultos respeitam a idade',()=>{
 assert.ok(byId.get('vida-planejar-filho').choices.some(choice=>choice.tags?.includes('familyPlanning')))
 assert.ok(byId.get('vida-planejar-filho').choices.some(choice=>!choice.tags?.includes('familyPlanning')))
 assert.equal(byId.get('vida-chegada-filho').when.tags.familyPlanning,1)
 for(const event of LIFE_EVENTS.filter(event=>event.choices.some(choice=>choice.marital||choice.children))){
  assert.ok(event.when?.minAge>=18,event.id)
 }
 const actions=new Set(LIFE_EVENTS.flatMap(event=>event.choices.map(choice=>choice.action).filter(Boolean)))
 assert.deepEqual([...actions].sort(),['acceptCaptaincy','declineCaptaincy','playThroughPain','refuseRenewal','refuseReserve','requestExit','requestLoan','requestRaise','restFromPain'])
})

const athlete=(mode='lenda')=>activateCareerLife({...createCareer('Luca','Atacante',mode,451),age:30,year:14,
 money:240_000,pendingRoleDecision:false,monthlySalary:20_000,squadRole:'titular',coachTrust:76})
function find(c,id,scope='any'){
 for(let i=0;i<240;i++){
  const event=lifeEventFor(c,'tester-'+i,scope)
  if(event?.id==='vida-ligada-'+id)return event
 }
}
const acknowledge=c=>({...c,pendingNews:undefined,pendingMarket:undefined})
const take=(c,id,index,serial=91,scope='any')=>{
 const event=find(c,id,scope)
 assert.ok(event,id)
 return applyCareerSideDecision(acknowledge(c),event,index,serial)
}

test('noivado precisa de decisão real, casamento troca a moradia e separação limpa o noivado',()=>{
 const start=athlete()
 start.life.family.marital='namorando'
 start.life.people.partner.level=64
 assert.equal(find(start,'vida-casar-acordo-viagens','marcos'),undefined)
 const engaged=take(start,'vida-noivado-janela',0,63,'marcos')
 assert.equal(engaged.life.family.engaged,true)
 assert.equal(engaged.life.family.marital,'namorando')
 assert.equal(engaged.year,start.year)
 assert.ok(validCareerLife(engaged.life))
 assert.equal(find(engaged,'vida-casar-acordo-viagens','marcos'),undefined)
 const nextYear={...engaged,year:engaged.year+1,age:engaged.age+1}
 const marriage=find(nextYear,'vida-casar-acordo-viagens','marcos')
 assert.match(marriage.choices[0].description,/Custo: R\$/)
 const married=applyCareerSideDecision(acknowledge(nextYear),marriage,0,64)
 assert.deepEqual([married.life.family.marital,married.life.family.engaged,married.life.family.children,married.life.family.home],['casado',undefined,0,'parceiro'])
 assert.equal(married.money,engaged.money-5000)
 married.life.people.partner.level=45
 const separated=take(married,'vida-divorcio-acordo',0,65,'marcos')
 assert.equal(separated.life.family.marital,'separado')
 assert.equal(separated.life.family.engaged,undefined)
 assert.equal(separated.relationship,'solteiro')
 assert.ok(validCareerLife(JSON.parse(JSON.stringify(separated.life))))
})

test('aperto de mão vem após o conflito e pedido de empréstimo não muda de time sozinho',()=>{
 const start=athlete()
 start.life.people.coach.level=61
 assert.equal(find(start,'vida-treinador-aperto-mao','marcos'),undefined)
 const conflict=take(start,'vida-treinador-atrito',0,31,'marcos')
 assert.ok(conflict.life.people.coach.level<start.life.people.coach.level)
 const truce=take(conflict,'vida-treinador-aperto-mao',0,32,'marcos')
 assert.ok(truce.life.people.coach.level>conflict.life.people.coach.level)
 const reserve={...truce,squadRole:'reserva'}
 const market=find(reserve,'vida-recusa-banco','marcos')
 assert.equal(market.choices[0].contractAction,'pedir-emprestimo')
 const moved=applyCareerSideDecision(acknowledge(reserve),market,0,33)
 assert.equal(moved.club,reserve.club)
})

test('a braçadeira precisa ser aceita; formação de treinador exige quatro condições',()=>{
 const start=athlete()
 start.life.metrics.coach=75
 start.life.metrics.discipline=65
 assert.equal(legacyLifeCoachEligibility(start).eligible,false)
 const declined=take(start,'vida-capitania-decisao',1,79,'marcos')
 assert.equal(declined.captainClub,undefined)
 assert.equal(declined.life.declinedCaptainClub,start.club)
 const accepted=take(start,'vida-capitania-decisao',0,80,'marcos')
 assert.equal(accepted.captainClub,start.club)
 const transferred=recordLifeTransfer(accepted,{...accepted,club:'Cruzeiro',clubId:'cruzeiro',captainClub:undefined})
 assert.equal(transferred.life.hasCaptained,true)
 assert.equal(legacyLifeCoachEligibility(transferred).requirements[2].met,true)
 const trained=take(transferred,'vida-curso-treinador-entrada',0,81,'marcos')
 assert.equal(trained.life.coachCourses,1)
 const graduated=take(trained,'vida-curso-treinador-campo',0,82,'marcos')
 assert.equal(graduated.life.coachCourses,2)
 assert.equal(legacyLifeCoachEligibility(graduated).eligible,true)
 assert.equal(legacyLifeCoachEligibility({...graduated,life:{...graduated.life,metrics:{...graduated.life.metrics,discipline:10}}}).eligible,false)
 assert.ok(validCareerLife(graduated.life))
})

test('reavaliação ligada à lesão é concreta, não repetível nesta temporada e não aparece após cirurgia',()=>{
 const start={...athlete(),recovery:{kind:'ankle',severity:'moderada',gamesRemaining:4,overallPenalty:3,approach:'integral'}}
 const reviewed=take(start,'vida-reavaliacao-lesao',0,17,'marcos')
 assert.notEqual(reviewed.recovery?.gamesRemaining,start.recovery.gamesRemaining)
 assert.equal(reviewed.life.medicalReviewSeason,start.year+1)
 assert.match(reviewed.pendingNews.summary,/previsão/)
 assert.equal(find(reviewed,'vida-fisio-teste-de-campo','marcos'),undefined)
 assert.equal(find({...start,recovery:{...start.recovery,approach:'cirurgia'}},'vida-reavaliacao-lesao','marcos'),undefined)
 const waited=take(start,'vida-reavaliacao-lesao',1,18,'marcos')
 assert.equal(waited.recovery.gamesRemaining,start.recovery.gamesRemaining)
 assert.ok(validCareerLife(waited.life))
})

test('disciplina pessoal pesa sem ultrapassar teto diário de atributo no Profissional',()=>{
 const start=athlete()
 start.life.people.coach.level=61
 const event=find(start,'vida-treinador-atrito','marcos')
 const reconciled=applyCareerSideDecision(start,event,1,101,{disciplina:0})
 assert.equal(reconciled.stats.disciplina,start.stats.disciplina)
 assert.ok(reconciled.life.metrics.discipline>start.life.metrics.discipline)
 const fought=applyCareerSideDecision(start,event,0,102,{disciplina:0})
 assert.ok(fought.stats.disciplina<start.stats.disciplina)
 assert.ok(fought.life.metrics.discipline<start.life.metrics.discipline)
})
