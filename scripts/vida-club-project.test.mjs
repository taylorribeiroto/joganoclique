import assert from 'node:assert/strict'
import test from 'node:test'
import { acknowledgeNews,createCareer,resolveMarket,validCareer } from '../src/vida-de-craque/engine.ts'
import { clubProjectPreview,clubProjectStatus,discussClubProject } from '../src/vida-de-craque/club-project.ts'

const offer={id:'cruzeiro',club:'Cruzeiro',country:'Brasil',league:'Brasileirão',level:4,isStay:false,kind:'transfer',
 seasons:3,salary:22_000,bonus:35_000,fee:720_000,projectedRole:'Para o time titular'}
const summary={club:'Flamengo',age:20,season:5,matches:24,goals:7,assists:4,champion:false,salary:260_000}
const draft={...createCareer('Atleta','Meia central','lenda',4,'','Direita',19,'flamengo','Brasil',16),
 age:21,phase:5,year:5,contractUntilSeason:8,pendingRoleDecision:false,coachTrust:90,marketValue:24e6,
 pendingMarket:{season:5,summary,offers:[offer]}}
const sign=()=>acknowledgeNews(resolveMarket(draft,offer.id))
const row={...summary,club:'Cruzeiro',season:6,clubMatches:28,gamesMissed:4,suspensionGames:0,minutes:850}
const close=(reports)=>({...sign(),year:6,phase:6,age:22,seasonHistory:reports})
test('a proposta exibe disputa, estilo e meta auditável; a assinatura não herda o projeto anterior',()=>{
 const preview=clubProjectPreview(draft,offer)
 assert.equal(preview.season,6)
 assert.equal(preview.promisedShare,60)
 assert.match(preview.competition,/na frente/)
 assert.ok(preview.style&&preview.demand)
 assert.equal(clubProjectPreview({...draft,pendingMarket:{season:6}},offer).season,7)
 assert.equal(sign().clubProject.season,6)
 assert.ok(validCareer(JSON.parse(JSON.stringify(sign()))))
 assert.equal(clubProjectStatus(sign()).state,'em-avaliacao')
})
test('a conversa sobre minutagem só ocorre com amostra do mesmo clube e uma vez',()=>{
 const prior=close([row])
 assert.deepEqual(clubProjectStatus(prior),{state:'abaixo',season:6,targetShare:60,achieved:39})
 const updated=discussClubProject(prior)
 assert.notEqual(updated,prior)
 assert.equal(updated.year,prior.year)
 assert.equal(updated.money,prior.money)
 assert.equal(updated.coachTrust,Math.min(100,prior.coachTrust+4))
 assert.equal(clubProjectStatus(updated).state,'revisado')
 assert.equal(discussClubProject(updated),updated)
 assert.ok(validCareer(JSON.parse(JSON.stringify(updated))))
 for(const input of [[{...row,club:'Flamengo'}],[{...row,minutes:1850}],[{...row,gamesMissed:22}]]){
  const unusable=close(input)
  assert.equal(discussClubProject(unusable),unusable)
 }
 assert.equal(clubProjectStatus({...prior,pendingMarket:{...draft.pendingMarket,voluntaryRelease:{}}}),undefined)
})
