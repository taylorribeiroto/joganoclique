import test from 'node:test'
import assert from 'node:assert/strict'
import { acknowledgeNews, createCareer, queueCareerNews, validCareer } from '../src/vida-de-craque/engine.ts'
import { decisionEdition, seasonAwardNews } from '../src/vida-de-craque/career-headlines.ts'
import { newsPhoto } from '../src/vida-de-craque/career-visuals.ts'
import { nationalCallNews } from '../src/vida-de-craque/national-teams.ts'

const c=createCareer('Jogador de teste','Centroavante','carreira',312)
const report={season:8,age:23,club:'Flamengo',calledUp:true,nationalTeam:'Brasil',
 awards:['Artilheiro da temporada','Líder de assistências','Convocação para a seleção']}
const article=(id)=>({id,eventId:'treino',age:23,club:'Flamengo',choice:'Treinar',headline:'Nova preparação',summary:'O treino mudou.',future:'A comissão avalia.',tone:'mista',impacts:[],injury:false})

test('seleção e prêmios são matérias diferentes; cada uma entra uma vez e avança sem simular de novo',()=>{
 const award=seasonAwardNews(c,report),call=nationalCallNews(c,report)
 assert.equal(award.edition,'premio')
 assert.deepEqual(award.editionItems,['Artilheiro da temporada','Líder de assistências'])
 assert.equal(call.edition,'selecao')
 assert.match(call.headline,/Seleção do Brasil/i)
 const pending=article('escolha'), initial={...c,age:23,pendingNews:pending,newsArchive:[pending]}
 const queued=queueCareerNews(initial,[call,award,call])
 assert.deepEqual(queued.newsArchive.map(n=>n.id),[pending.id,call.id,award.id])
 assert.deepEqual(queued.newsQueue.map(n=>n.id),[call.id,award.id])
 const returned=JSON.parse(JSON.stringify(queued))
 assert.ok(validCareer(returned))
 const first=acknowledgeNews(returned,true)
 assert.equal(first.pendingNews.id,call.id)
 const second=acknowledgeNews(first,true)
 assert.equal(second.pendingNews.id,award.id)
 const final=acknowledgeNews(second,true)
 assert.equal(final.pendingNews,undefined)
 assert.equal(final.newsQueue,undefined)
 assert.deepEqual(final.newsArchive,returned.newsArchive)
 assert.equal(final.age,initial.age)
 assert.equal(final.phase,initial.phase)
 assert.deepEqual(queueCareerNews(final,[call,award]),final)
 assert.equal(seasonAwardNews(c,{...report,awards:['Convocação para a seleção']}),undefined)
 assert.equal(nationalCallNews(c,{...report,calledUp:false}),undefined)
})

test('o jornal só noticia flagra com modelo se a escolha realmente for sair com ela',()=>{
 const yes={label:'Aceitar o jantar',description:'Aceitou',effects:{}},no={label:'Não sair',description:'Recusou',effects:{}}
 const e={id:'convite-modelo',title:'Convite',choices:[yes,no]}
 const accepted=decisionEdition(c,e,yes,false)
 assert.equal(accepted.edition,'polemica')
 assert.match(accepted.headline,/flagrado com modelo/)
 assert.deepEqual(decisionEdition(c,e,no,false),{})
 assert.deepEqual(decisionEdition(c,e,yes,true),{edition:'lesao'})
})

test('telejornal usa a foto do acontecimento, não a de uma escolha vizinha',()=>{
 const story={...article('noticia'),visual:'career'}
 assert.equal(newsPhoto({...story,edition:'premio'}),'trophy')
 assert.equal(newsPhoto({...story,edition:'selecao'}),'training')
 assert.equal(newsPhoto({...story,edition:'lesao'}),'health')
 assert.equal(newsPhoto({...story,eventId:'convite-modelo',edition:'polemica'}),'night-social')
 assert.notEqual(newsPhoto({...story,eventId:'convite-modelo',choice:'Recusar o convite'}),'night-social')
 assert.equal(newsPhoto({...story,eventId:'polemica-apostas',edition:'polemica'}),'club-integrity')
 assert.equal(newsPhoto({...story,eventId:'convite-formula1',edition:'polemica'}),'racing')
 assert.equal(newsPhoto({...story,eventId:'patrocinio',edition:'mercado',choice:'Pulso Iso'}),'drink-pulso-iso')
})
