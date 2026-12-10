import test from 'node:test'
import assert from 'node:assert/strict'
import {PODCAST_QUESTIONS,podcastInviteFor,podcastReplyFor,applyPodcastChoice,validPodcastState} from '../src/vida-de-craque/variety-podcast.ts'
import {createCareer,activateCareerVariety,activateStoryPack,resolveRoleDecision,acknowledgeNews,resolveMarket,decide,currentEvent,validCareer} from '../src/vida-de-craque/engine.ts'
import {professionalDecision,createProfessionalCareer,applyProfessionalChoice,validProfessionalSave} from '../src/vida-de-craque/professional-career.ts'

const findInvite=(seed)=>Array.from({length:6},(_,i)=>({seed,startAge:16,age:18+i,year:2+i,completed:false}))
 .find(c=>podcastInviteFor(c))

test('formato podcast: 84 pautas autorais e três respostas com efeitos distintos',()=>{
 assert.equal(PODCAST_QUESTIONS.length,84)
 for(const key of ['id','title','story'])assert.equal(new Set(PODCAST_QUESTIONS.map(e=>e[key])).size,84)
 for(const event of PODCAST_QUESTIONS){
  assert.equal(event.choices.length,3)
  assert.equal(new Set(event.choices.map(c=>c.label)).size,3)
  assert.equal(new Set(event.choices.map(c=>JSON.stringify(c.effects))).size,3)
  for(const c of event.choices){
   assert.equal(c.podcast.kind,'answer')
   assert.equal(event.id,'podcast-question-'+c.podcast.questionId)
   assert.ok(c.storyResult.includes(c.label))
   assert.ok(c.headline)
  }
 }
})

test('aceite fixa a pergunta no save; recusa não inventa entrevista nem declaração',()=>{
 const c=findInvite(43),event=podcastInviteFor(c)
 const declined={...c,podcast:applyPodcastChoice(c,event,event.choices[1])}
 assert.ok(validPodcastState(declined.podcast))
 assert.equal(declined.podcast.visits[0].status,'declined')
 assert.equal(podcastReplyFor(declined),undefined)
 assert.equal(podcastInviteFor(declined),undefined)
 assert.match(event.choices[1].storyResult,/Não houve entrevista nem declaração/)
 const accepted={...c,podcast:applyPodcastChoice(c,event,event.choices[0])}
 assert.ok(validPodcastState(accepted.podcast))
 assert.match(event.choices[0].storyResult,/nenhuma declaração/)
 const reply=podcastReplyFor(accepted)
 assert.deepEqual(podcastReplyFor(JSON.parse(JSON.stringify(accepted))),reply)
 const following={...accepted,age:accepted.age+1,year:accepted.year+1}
 assert.deepEqual(podcastReplyFor(following),reply)
 assert.equal(podcastInviteFor(accepted),undefined)
 assert.equal(applyPodcastChoice(accepted,{...reply,id:'falso'},reply.choices[0]),accepted.podcast)
 const played={...accepted,podcast:applyPodcastChoice(accepted,reply,reply.choices[0])}
 assert.ok(validPodcastState(played.podcast))
 assert.equal(played.podcast.visits[0].status,'answered')
 assert.equal(podcastReplyFor(played),undefined)
})

test('sorteio estável em 300 sementes, com no máximo um convite por era',()=>{
 const offered=new Set()
 for(let seed=0;seed<300;seed++){
  let podcast
  const eras=new Set()
  for(let age=16;age<=40;age++){
   const c={seed,startAge:16,age,year:age-16,completed:false,podcast}
   const event=podcastInviteFor(c)
   assert.deepEqual(podcastInviteFor(JSON.parse(JSON.stringify(c))),event)
   if(!event)continue
   assert.ok(age>=18&&age<=37)
   const era=age<24?0:age<30?1:2
   assert.ok(!eras.has(era))
   eras.add(era)
   offered.add(event.id)
   podcast=applyPodcastChoice(c,event,event.choices[1])
   assert.ok(validPodcastState(podcast))
  }
  assert.equal(eras.size,3)
  assert.equal(new Set(podcast.visits.map(v=>v.questionId)).size,3)
 }
 assert.ok(offered.size>=80)
})

const career=(mode='carreira')=>activateCareerVariety(activateStoryPack(createCareer('Atleta Podcast','Meia central',mode,569,'','Direita',8,'santos')))
function resolveOffline(c){
 c=acknowledgeNews(c)
 if(c.pendingMarket)c=acknowledgeNews(resolveMarket(c,c.pendingMarket.offers[0].id))
 if(c.pendingRoleDecision)c=acknowledgeNews(resolveRoleDecision(c,'reserva'))
 return c
}

test('convite e entrevista passam pela carreira offline sem gerar resposta da recusa',()=>{
 for(const mode of ['rapido','carreira','lenda']){
  let c=resolveOffline(career(mode))
  for(let i=0;i<12&&!currentEvent(c).id.startsWith('podcast-invite-');i++)c=resolveOffline(decide(c,0))
  assert.ok(currentEvent(c).id.startsWith('podcast-invite-'))
  const accepted=decide(c,0),declined=decide(c,1)
  assert.ok(validCareer(accepted)&&validCareer(declined))
  assert.match(accepted.pendingNews.summary,/convite foi aceito/)
  assert.match(declined.pendingNews.summary,/convite foi recusado/)
  assert.ok(!currentEvent(resolveOffline(declined)).id.startsWith('podcast-question-'))
  let reply=resolveOffline(accepted)
  for(let i=0;i<2&&!currentEvent(reply).id.startsWith('podcast-question-');i++)reply=resolveOffline(decide(reply,0))
  assert.ok(currentEvent(reply).id.startsWith('podcast-question-'))
  const answered=decide(reply,2)
  assert.equal(answered.podcast.visits.at(-1).status,'answered')
  assert.match(answered.pendingNews.summary,/No podcast, o atleta respondeu/)
 }
})

test('o modo profissional oferece a resposta no save restaurado e arquiva a fala escolhida',()=>{
 let s=createProfessionalCareer(career(),true)
 let invite=professionalDecision(s)
 for(let i=0;i<420&&invite&&!invite.id.includes(':podcast-invite-');i++){
  s=applyProfessionalChoice(s,invite.choices[0].id,true)
  invite=professionalDecision(s)
 }
 assert.ok(invite?.id.includes(':podcast-invite-'))
 const accept=applyProfessionalChoice(s,invite.choices[0].id,true)
 const decline=applyProfessionalChoice(s,invite.choices[1].id,true)
 assert.ok(validProfessionalSave(accept)&&validProfessionalSave(decline))
 assert.ok(!professionalDecision(decline)?.id.includes(':podcast-question-'))
 const restored=JSON.parse(JSON.stringify(accept)),pending=professionalDecision(restored)
 assert.ok(pending?.id.includes(':podcast-question-'))
 const answered=applyProfessionalChoice(restored,pending.choices[2].id,true)
 assert.equal(answered.career.podcast.visits.at(-1).status,'answered')
 assert.ok(validProfessionalSave(answered))
 assert.match(answered.lastOutcome.summary,/No podcast, o atleta respondeu/)
 assert.ok(answered.lastOutcome.summary.includes(pending.choices[2].label))
})
