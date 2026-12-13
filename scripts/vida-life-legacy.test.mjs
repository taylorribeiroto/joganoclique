import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer,applyCareerSideDecision} from '../src/vida-de-craque/engine.ts'
import {activateCelebrityWorld,celebrityPartyInvitation,pendingCelebrityPartyEvent} from '../src/vida-de-craque/celebrity-world.ts'
import {activateCareerLife,validCareerLife} from '../src/vida-de-craque/life-career.ts'
import {recordLifeHistory,uniqueLifeHistory} from '../src/vida-de-craque/life-history.ts'
import {peopleInLegacy} from '../src/vida-de-craque/legacy-people.ts'

const row=(season,title,choice,eventId)=>({age:15+season,season,title,choice,...(eventId?{eventId}:{})})
function career(age=26){
 return activateCelebrityWorld(activateCareerLife({...createCareer('Rafael','Atacante','rapido',419,'RAFA','Direita',19,'criciuma','Brasil',16),
  year:age-16,age,phase:8,money:300000,fame:35,pendingRoleDecision:false,pendingMarket:undefined,pendingNews:undefined,pendingFixture:undefined}))
}

test('histórico antigo deduplica por temporada e título sem apagar eventos diferentes ou repetidos em outra temporada',()=>{
 const entries=[row(4,'Noite de estreia','Ir'),row(4,'Noite de estreia','Ir'),row(4,'Fim do jogo','Agradecer'),
  row(4,'Plano de treino','tecnico'),row(4,'Plano de treino','mental'),row(5,'Noite de estreia','Recusar')]
 assert.deepEqual(uniqueLifeHistory(entries).map(x=>x.entry),[entries[0],...entries.slice(2)])
 const c=career()
 assert.ok(validCareerLife({...c.life,history:entries}))
})
test('identidade do evento vence mudança de título e diferencia eventos homônimos',()=>{
 const entries=[row(4,'A grande conversa','Aceitar','first'),row(4,'A grande conversa','Recusar','second'),row(5,'A grande conversa','Aceitar','first')]
 const result=recordLifeHistory(entries,row(4,'Conversa com o técnico','Aceitar','first'))
 assert.deepEqual(result.map(x=>[x.season,x.eventId,x.title]),[
  [4,'first','Conversa com o técnico'],[4,'second','A grande conversa'],[5,'first','A grande conversa']])
 const migrated=recordLifeHistory([row(4,'A grande conversa','Aceitar')],entries[0])
 assert.deepEqual(migrated,[entries[0]])
 assert.ok(validCareerLife({...career().life,history:result}))
})
test('caminho real da festa grava só uma escolha por evento, incluindo conversa que altera condição',()=>{
 const c=career()
 const invite=celebrityPartyInvitation(c,'duplicate-log')
 assert.ok(invite)
 const i=invite.choices.findIndex(x=>x.publicSelection?.option==='publico')
 assert.ok(i>=0,invite.choices.map(x=>x.label).join(', '))
 const after={...applyCareerSideDecision(c,invite,i,1000),pendingNews:undefined}
 assert.equal(after.life.history.filter(x=>x.title===invite.title).length,1)
 const follow=pendingCelebrityPartyEvent(after)
 assert.ok(follow)
 const index=follow.choices.findIndex(x=>x.publicSelection?.option==='beber')
 assert.ok(index>=0)
 const final=applyCareerSideDecision(after,follow,index,1001)
 assert.equal(final.life.history.filter(x=>x.title===follow.title).length,1)
 assert.equal(final.life.history.find(x=>x.title===follow.title).eventId,follow.id)
})
test('legado usa papéis do elenco, datas de romances e contato público, sem mostrar consequências',()=>{
 const c=career()
 c.life.people.coach={name:'Mauro',level:38,last:'Consequência do evento não deve aparecer'}
 c.life.people.agent={name:'Mauro Serrano',level:76,last:'Consequência financeira não deve aparecer'}
 c.life.romances={version:1,records:[
  {id:'t1',name:'Luna',kind:'comum',intent:'serio',startSeason:3,datingSeason:4,endSeason:6,status:'encerrado'},
  {id:'t2',name:'Elis Montelar',kind:'celebridade',intent:'serio',startSeason:9,datingSeason:9,marriageSeason:10,status:'casado'},
 ]}
 c.publicLife.contacts={
  'elis-montelar':{affinity:90,season:11,last:'Texto de uma notícia',romance:'publico'},
  'joca-verdan':{affinity:65,season:10,last:'Texto de uma decisão'},
 }
 const people=peopleInLegacy(c)
 assert.deepEqual(people.map(x=>[x.name,x.role]),[
  ['Elis Montelar','Esposa · Celebridade'],['Luna','Ex-namorada'],['Mauro Serrano','Representante'],['Mauro','Técnico'],['Joca Verdan','Celebridade · Cantor sertanejo'],
 ])
 assert.match(people[1].relationship,/temporada 3.*temporada 6/)
 assert.match(people[3].relationship,/Vínculo desgastado/)
 assert.doesNotMatch(JSON.stringify(people),/não deve aparecer|Texto de uma/)
})

test('legado mantém reputação esportiva e imagem pública independentes, sem inventar dados antigos',async()=>{
 const {buildLegacy}=await import('../src/vida-de-craque/legacy-data.ts')
 const c=career()
 c.stats.reputacao=100
 c.publicLife.image=2
 const legacy=buildLegacy(c)
 assert.equal(legacy.sportingReputation,100)
 assert.equal(legacy.publicImage,2)
 assert.deepEqual(legacy.cardStats.find(x=>x.abbr==='REP'),{abbr:'REP',label:'Reputação esportiva',value:100})
 assert.equal(legacy.cardStats.some(x=>x.abbr==='IMG'),false)
 assert.equal(buildLegacy({...c,publicLife:{...c.publicLife,image:0}}).publicImage,0)
 const old=buildLegacy({...c,publicLife:undefined})
 assert.equal(old.publicImage,undefined)
 assert.equal(old.sportingReputation,100)
})

test('o legado recupera uma decisão arquivada sem inventar impactos ou duplicar a edição completa',async()=>{
 const {buildLegacy}=await import('../src/vida-de-craque/legacy-data.ts')
 const c=career()
 const news={id:'publico-19',age:19,eventId:'rede',club:'Botafogo',choice:'Rebater em público',
  headline:'Resposta amplia a repercussão',summary:'O jogador rebateu, sem desembolsar R$ 5.000.',
  impacts:[{stat:'reputacao',direction:'down'}],tone:'mista',future:'',injury:false}
 const archived=['news-publico-19|Rebater em público',4,19,'controversy','Polêmicas','Botafogo','Brasil',news.headline,news.summary,'mista','press-room',0,{event:['rede',news.choice,false]}]
 const incomplete=['outro',4,19,'award','Prêmios','Botafogo','Brasil','Um prêmio','Sem escolha registrada','boa','trophy',0]
 const history=[{age:19,title:'Conversa com agente',choice:'Aceitar',outcome:'Ficou com seu representante.'},
  {age:19,title:'Conversa com técnico',choice:'Aceitar',outcome:'Mudou seu plano de treino.'}]
 const coach={...news,id:'coach-19',eventId:'treino',choice:'Aceitar',headline:'Conversa com técnico',summary:history[1].outcome}
 const diary=extra=>buildLegacy({...c,...extra,headlineArchive:[archived,archived,incomplete],history}).chronology.find(s=>s.age===19).decisions
 const restored=diary({newsArchive:[coach]})
 assert.deepEqual(restored.map(x=>x.title),[coach.headline,news.headline,history[0].title])
 assert.deepEqual(restored[1].costs,[])
 assert.match(restored[1].result,/valor negociado/)
 const complete=diary({newsArchive:[coach,news]})
 assert.equal(complete.filter(x=>x.title===news.headline).length,1)
 assert.deepEqual(complete.find(x=>x.title===news.headline).costs,['Reputação esportiva'])
})
