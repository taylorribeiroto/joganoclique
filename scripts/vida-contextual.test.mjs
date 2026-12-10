import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, POSITIONS } from '../src/vida-de-craque/engine.ts'
import {
 CAPTAIN_CONTEXT_IDS, CONTEXT_EVENTS, canGetCelebrityInvite, clubContext,
 contextualCandidates, contextualEventTheme, selectContextualEvent,
} from '../src/vida-de-craque/contextual-events.ts'

const sample=(id,seed=10)=>({
 ...createCareer('Atleta','Meia central','carreira',seed,'','Direita',8,id),
 age:27,year:11,phase:12,coachTrust:72,squadRole:'titular',fame:100,
 pendingRoleDecision:false,history:[],newsArchive:[],
 stats:{talento:78,fisico:70,mental:75,reputacao:65,familia:62,disciplina:72},
})
const clubs=[
 ['crb','serie-b'],['brasil-b2','serie-b'],['internacional','serie-b'],['vitoria','serie-a'],['bahia','serie-a'],
 ['flamengo','gigante-br'],['palmeiras','gigante-br'],['roma','europa'],['bayern','gigante-eu'],['real-madrid','gigante-eu'],
 ['river','argentina'],['uae-al-ain','golfo'],['jpn-urawa','asia'],['mls-toronto','mls'],
]
test('contexto lê a equipe atual e protege a divisão antes do tamanho ou da fama',()=>{
 for(const [id,expected] of clubs){
  const c=sample(id)
  assert.equal(clubContext(c),expected,id)
  assert.equal(clubContext({...c,clubId:undefined}),expected,'save antigo sem ID de '+id)
  assert.equal(clubContext({...c,level:6}),expected,'nível dinâmico não troca divisão de '+id)
  assert.ok(contextualCandidates(c).some(event=>event.contexts?.includes(expected)),id)
 }
 assert.equal(clubContext({...sample('crb'),clubId:'inexistente',club:'Clube de backup'}),'outros')
 const moved={...sample('flamengo'),clubId:'botafogo',club:'Botafogo'}
 assert.equal(clubContext(moved),'serie-b','o clube anterior não contamina as escolhas')
})

test('piloto e atriz nunca surgem na Série B, e só entram após sucesso em um gigante',()=>{
 const special=event=>event.topic==='celebridade'
 for(const [id,context] of clubs){
  const c=sample(id)
  const should= ['gigante-br','gigante-eu'].includes(context)
  assert.equal(canGetCelebrityInvite(c),should,id)
  assert.equal(contextualCandidates(c).filter(special).length,should?2:0,id)
  assert.ok(!canGetCelebrityInvite({...c,age:20}))
  assert.ok(!canGetCelebrityInvite({...c,fame:74}))
  assert.ok(!canGetCelebrityInvite({...c,stats:{...c.stats,reputacao:41}}))
 }
})

test('banco tem opções próprias por clube, escolhas com consequências e salvamento sem repetição',()=>{
 assert.ok(CONTEXT_EVENTS.length>=38)
 assert.equal(new Set(CONTEXT_EVENTS.map(event=>event.id)).size,CONTEXT_EVENTS.length)
 assert.equal(new Set(CONTEXT_EVENTS.map(event=>event.title)).size,CONTEXT_EVENTS.length)
 for(const event of CONTEXT_EVENTS){
  assert.equal(event.choices.length,3)
  assert.equal(contextualEventTheme(event.id),event.theme)
  for(const option of event.choices){
   assert.ok(option.headline&&option.description&&option.label,event.id)
   assert.ok(Object.values(option.effects).some(v=>v>0),event.id)
   assert.ok(Object.values(option.effects).some(v=>v<0),event.id)
  }
 }
 for(const [id,context] of clubs){
  const seen=new Set()
  let specific=0
  for(let seed=0;seed<60;seed++){
   const c=sample(id,seed)
   const event=selectContextualEvent(c)
   assert.ok(event)
   assert.equal(selectContextualEvent(JSON.parse(JSON.stringify(c))).id,event.id)
   if(event.contexts?.includes(context))specific++
   seen.add(event.id)
   assert.ok(!contextualCandidates({...c,history:[{title:event.title,age:27,choice:'',outcome:''}]}).some(x=>x.id===event.id))
   assert.ok(!contextualCandidates({...c,newsArchive:[{eventId:event.id}]}).some(x=>x.id===event.id))
  }
  assert.ok(specific>=35,id+' deve sortear majoritariamente o contexto local')
  assert.ok(seen.size>=4,id+' deve variar com a semente')
 }
})

test('liderança, lesão, prontidão e idade filtram situações na carreira',()=>{
 const c=sample('flamengo')
 assert.ok(contextualCandidates(c).some(event=>CAPTAIN_CONTEXT_IDS.has(event.id)))
 for(const career of [
  {...c,age:20},{...c,coachTrust:52},{...c,squadRole:'reserva'},{...c,captainClub:c.club},
 ])assert.ok(!contextualCandidates(career).some(event=>CAPTAIN_CONTEXT_IDS.has(event.id)))
 const injured={...sample('vitoria'),recovery:{gamesRemaining:7,overallPenalty:4,kind:'ankle'}}
 assert.ok(!contextualCandidates(injured).some(event=>event.id==='ctx-a-chegada-repeticao'))
 assert.ok(contextualCandidates({...c,age:34}).some(event=>event.id==='ctx-veterano-proteger'))
 assert.ok(!contextualCandidates({...c,age:30}).some(event=>event.id==='ctx-veterano-proteger'))
 assert.ok(contextualCandidates({...c,footballPlan:'criacao'}).every(event=>event.choices.every(choice=>!choice.footballPlan)))
 assert.deepEqual(contextualCandidates({...c,completed:true}),[])
 for(const {name} of POSITIONS){
  const candidate={...sample('vitoria'),position:name}
  assert.equal(contextualCandidates(candidate).some(event=>event.id==='ctx-a-dupla'),name!=='Goleiro')
 }
})

test('ano, não só fase, muda as escolhas de um veterano',()=>{
 let vet={...sample('uae-al-ain'),phase:19}
 const chosen=new Set()
 for(let i=0;i<5;i++){
  vet={...vet,age:34+i,year:18+i}
  const candidate=selectContextualEvent(vet)
  assert.ok(candidate)
  assert.ok(!chosen.has(candidate.id))
  chosen.add(candidate.id)
  vet.newsArchive=[...vet.newsArchive,{eventId:candidate.id}]
 }
 assert.ok([...chosen].some(id=>id.startsWith('ctx-golfo-')))
})
