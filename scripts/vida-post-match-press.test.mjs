import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, validCareer } from '../src/vida-de-craque/engine.ts'
import { celebrationOptions, dismissOfflineGoalCelebration, goalMomentStory, queueOfflineGoalMoment, resolveOfflineGoalMoment } from '../src/vida-de-craque/goal-moments.ts'
import { postMatchPressEvent, queuePostMatchPress, validPostMatchPress } from '../src/vida-de-craque/post-match-press.ts'
import { collectEditorialFacts, currentEditorialStory, opensEditorialStoryAutomatically, resolvePostMatchPress } from '../src/vida-de-craque/press-pacing.ts'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, validProfessionalSave } from '../src/vida-de-craque/professional-career.ts'

const career=()=>({...createCareer('Alex de Teste','Centroavante','lenda',10,'TESTE','Direita',9,'santos','Brasil'),pendingRoleDecision:false})
const own=minute=>({minute,kind:'goal',scorer:'athlete',text:'Gol do atleta.'})
const opponent=minute=>({minute,kind:'goal',scorer:'opponent',text:'Gol adversário.'})
const assisted=minute=>({minute,kind:'goal',scorer:'teammate',assisted:true,text:'Gol do time com assistência.'})
const n={id:'10-teste',choice:'Continuar em campo',eventId:'treino',age:16,club:'Santos',headline:'Fim da partida',summary:'Fim da partida.',future:'',injury:false,tone:'mista',impacts:[]}
function result(before,overrides={}){
 const sample={season:1,round:5,club:'Santos',opponent:'Palmeiras',scoreUs:1,scoreThem:0,playerGoals:1,playerAssists:0,points:3,
  featured:true,participated:true,press:{season:1,round:5},line:[own(81)],standings:[],...overrides}
 return {...before,age:17,year:1,phase:2,goals:sample.playerGoals,assists:sample.playerAssists,
  seasonHistory:[{season:1,age:16,club:'Santos',matches:8,goals:sample.playerGoals,assists:sample.playerAssists,champion:false,salary:20000}],
  matchHistory:[sample],pressMatches:[sample],pendingNews:n,newsArchive:[n],
  decisionPresentation:{at:4,lastAt:4,impacts:[],resultId:n.id}}
}

test('gol primeiro comprovado: comemora sem opção de lembrança, depois responde, e só então vê o jornal',()=>{
 const before=career()
 const completed=result(before)
 const next=queuePostMatchPress(before,queueOfflineGoalMoment(before,completed))
 assert.equal(next.pendingGoalMoment?.minute,81)
 assert.equal(next.pendingPostMatchPress?.kind,'goal')
 assert.equal(next.pendingPostMatchPress?.minute,81)
 assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
 assert.ok(celebrationOptions(next.pendingGoalMoment).every(choice=>!/(lembrança|camisa)/i.test(choice.label)))
 assert.ok(!collectEditorialFacts(next).some(f=>f.season===1))
 assert.throws(()=>resolvePostMatchPress(next,0),/indisponível/)
 const celebrated=resolveOfflineGoalMoment(next,'grupo')
 assert.equal(celebrated.pendingGoalMoment,undefined)
 assert.equal(celebrated.pendingPostMatchPress.kind,'goal')
 assert.ok(!collectEditorialFacts(celebrated).some(f=>f.season===1))
 const response=resolvePostMatchPress(JSON.parse(JSON.stringify(celebrated)),1)
 assert.equal(response.career.pendingPostMatchPress,undefined)
 assert.equal(response.career.year,celebrated.year)
 assert.equal(response.career.phase,celebrated.phase)
 assert.deepEqual(response.career.matchHistory,completed.matchHistory)
 assert.equal(response.career.goals,completed.goals)
 assert.equal(response.career.assists,completed.assists)
 assert.match(response.news.summary,/Santos 1 × 0 Palmeiras.*marcou aos 81 minutos/)
 const story=currentEditorialStory(response.career,response.news)
 assert.ok(opensEditorialStoryAutomatically(story))
 assert.equal(story.impacts.find(i=>i.key==='reputation')?.delta,3)
 assert.ok(validCareer(JSON.parse(JSON.stringify(response.career))))
 assert.throws(()=>resolvePostMatchPress(response.career,1),/indisponível/)
})
test('a confirmação do gol preserva o resultado e a manchete da decisão anterior',()=>{
 const before=career()
 const played=result(before,{opponent:'Vasco da Gama',scoreUs:2,scoreThem:2})
 played.decisionPresentation={...played.decisionPresentation,lastKind:'match-win',storyKey:'match-1-2'}
 const pending=queueOfflineGoalMoment(before,played)
 const confirmed=JSON.parse(JSON.stringify(resolveOfflineGoalMoment(pending,'silencio')))
 assert.ok(validCareer(confirmed))
 const receipt=confirmed.pendingNews.goalCelebration
 assert.equal(receipt.choice,'silencio')
 assert.match(receipt.summary,/reorganizar o time/)
 assert.match(goalMomentStory(receipt.moment,false),/81 minutos contra Vasco da Gama.*Santos 2 × 2 Vasco da Gama/)
 assert.doesNotMatch(goalMomentStory(receipt.moment,false),/Como você/)
 const continued=dismissOfflineGoalCelebration(confirmed)
 assert.deepEqual(JSON.parse(JSON.stringify(continued.pendingNews)),played.pendingNews)
 assert.deepEqual(continued.decisionPresentation,{...played.decisionPresentation,storyKey:undefined})
 assert.deepEqual(continued.history,confirmed.history)
 assert.equal(dismissOfflineGoalCelebration(continued),continued)
})

test('derrota importante: opções distintas e nenhum convite a quem não entrou em campo',()=>{
 const before=career()
 const completed=result(before,{scoreUs:0,scoreThem:1,playerGoals:0,points:0,line:[opponent(57)]})
 const c=queuePostMatchPress(before,completed)
 assert.equal(c.pendingPostMatchPress?.kind,'loss')
 assert.equal(postMatchPressEvent(c.pendingPostMatchPress).choices.length,4)
 const results=[0,1,2,3].map(i=>resolvePostMatchPress(c,i))
 for(const {career,news} of results){
  assert.match(news.summary,/^Santos 0 × 1 Palmeiras\./)
  assert.doesNotMatch(news.summary,/você (?:jogou|entrou|marcou)|O atleta marcou/i)
  assert.deepEqual(career.matchHistory,completed.matchHistory)
  assert.equal(career.phase,c.phase)
 }
 assert.ok(results[0].career.fanAffinity>50)
 assert.ok(results[1].career.lifeState.lockerRoom<50)
 assert.ok(results[2].career.coachTrust<c.coachTrust)
 assert.ok(results[3].career.fame>c.fame)
 const ordinary=result(before,{opponent:'Mirassol',scoreUs:0,scoreThem:1,playerGoals:0,points:0,line:[opponent(22)],featured:undefined})
 assert.equal(queuePostMatchPress(before,ordinary).pendingPostMatchPress,undefined)
 const benched=result(before,{scoreUs:0,scoreThem:2,playerGoals:0,points:0,line:[opponent(57),opponent(81)],participated:false})
 assert.equal(queuePostMatchPress(before,benched).pendingPostMatchPress,undefined)
 assert.equal(validPostMatchPress(c.pendingPostMatchPress,{...completed,pressMatches:completed.pressMatches.map(row=>({...row,participated:false}))}),false)
 assert.equal(queuePostMatchPress(completed,{...completed}).pendingPostMatchPress,undefined)
})
test('destaque do jogo só existe em vitória com dois créditos reais; não usa gols agregados ou lances truncados',()=>{
 const before=career()
 const after=result(before,{scoreUs:2,playerAssists:1,line:[assisted(22),own(81)]})
 const m=queuePostMatchPress(before,after).pendingPostMatchPress
 assert.equal(m?.kind,'star')
 assert.equal(m?.credited,2)
 assert.deepEqual(postMatchPressEvent(m).choices.map(c=>c.label),[
  'Dividir o crédito com um companheiro','Reconhecer o próprio trabalho','Elogiar a preparação da comissão','Dar crédito ao clube',
 ])
 assert.equal(validPostMatchPress({...m,scoreUs:3},after),false)
 assert.equal(validPostMatchPress({...m,credited:3},after),false)
 const unconfirmed=result(before,{scoreUs:2,playerAssists:1,line:[assisted(22)]})
 assert.equal(queuePostMatchPress(before,unconfirmed).pendingPostMatchPress,undefined)
 const aggregate={...result(before,{opponent:'Mirassol',playerGoals:0,line:[{minute:22,kind:'goal',scorer:'teammate',text:'Gol do time.'}]}),goals:2}
 aggregate.seasonHistory[0].goals=2
 assert.equal(queuePostMatchPress(before,aggregate).pendingPostMatchPress,undefined)
})
test('no Profissional a fala vem após comemorar e preserva expediente da temporada e placar',()=>{
 let s=createProfessionalCareer(career(),true)
 const base=career()
 const finished=queuePostMatchPress(base,queueOfflineGoalMoment(base,result(base)))
 const {pendingGoalMoment,pendingNews,newsQueue,...committed}=finished
 s={...s,decisionCount:4,seasonProgress:0,career:{...s.career,...committed,storyPackVersion:1,varietyVersion:1},pendingCelebration:pendingGoalMoment,
  lastOutcome:{category:'clube',title:'Placar final',summary:'Santos 1 × 0 Palmeiras',atDecision:4}}
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
 assert.match(professionalDecision(s).id,/comemoracao/)
 s=applyProfessionalChoice(s,professionalDecision(s).choices.find(o=>o.id.endsWith(':grupo')).id,true)
 assert.match(professionalDecision(s).id,/coletiva-pos-jogo$/)
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
 const original=s
 s=applyProfessionalChoice(s,professionalDecision(s).choices[0].id,true)
 assert.equal(s.decisionCount,original.decisionCount+1)
 assert.equal(s.seasonProgress,original.seasonProgress)
 assert.equal(s.career.year,original.career.year)
 assert.equal(s.career.phase,original.career.phase)
 assert.deepEqual(s.career.matchHistory,original.career.matchHistory)
 assert.match(s.lastOutcome.summary,/Santos 1 × 0 Palmeiras/)
 assert.ok(opensEditorialStoryAutomatically(currentEditorialStory(s.career)))
 assert.ok(validProfessionalSave(JSON.parse(JSON.stringify(s))))
})
