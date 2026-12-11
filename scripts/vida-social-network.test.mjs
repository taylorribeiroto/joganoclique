import test from 'node:test'
import assert from 'node:assert/strict'
import {acknowledgeNews,createCareer,resolveRoleDecision,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCelebrityWorld,settlePublicSeason,validCelebrityWorld} from '../src/vida-de-craque/celebrity-world.ts'
import {publishSocialPost,socialNetworkView} from '../src/vida-de-craque/social-network.ts'
import {validSocialNetwork} from '../src/vida-de-craque/social-network-state.ts'
import {collectPressFacts} from '../src/vida-de-craque/press-facts.ts'

const base=(mode='carreira',seed=67)=>{
 const raw=resolveRoleDecision(createCareer('Nina','Meia central',mode,seed),'disputar')
 return activateCelebrityWorld(activateCareerLife(acknowledgeNews(raw)))
}
const copy=x=>JSON.parse(JSON.stringify(x))

test('a rede abre em saves anteriores e cada escolha preserva dinheiro, partidas e fama direta',()=>{
 const c=base()
 assert.ok(validCareer(copy(c)))
 assert.equal(c.publicLife.socialNetwork,undefined)
 const start=socialNetworkView(c)
 assert.equal(start.followers,c.publicLife.followers)
 assert.equal(start.feed.length,0)
 assert.equal(start.remaining,2)
 const after=publishSocialPost(c,'foco')
 assert.equal(after.phase,c.phase)
 assert.equal(after.year,c.year)
 assert.equal(after.money,c.money)
 assert.equal(after.fame,c.fame)
 assert.equal(after.stats,c.stats)
 assert.equal(after.matchHistory,c.matchHistory)
 assert.ok(after.publicLife.followers>c.publicLife.followers)
 assert.ok(after.publicLife.image>c.publicLife.image)
 assert.equal(after.fanAffinity,51)
 assert.equal(after.newsArchive,c.newsArchive)
 assert.deepEqual(collectPressFacts(after).filter(x=>x.kind==='controversy'),[])
 const loaded=copy(after)
 assert.ok(validCareer(loaded))
 assert.deepEqual(socialNetworkView(after),socialNetworkView(loaded))
 const [post]=socialNetworkView(loaded).feed
 assert.deepEqual(post.reactions,after.publicLife.socialNetwork.posts[0].reactions)
 assert.equal(post.effects.followers,after.publicLife.followers-c.publicLife.followers)
})

test('limites conforme o modo, sem reaproveitar post, sem mexer no progresso ou em telas pendentes',()=>{
 const rapid=base('rapido')
 const one=publishSocialPost(rapid,'torcida')
 assert.equal(socialNetworkView(one).remaining,0)
 assert.equal(publishSocialPost(one,'foco'),one)
 const medium=base()
 const first=publishSocialPost(medium,'torcida')
 assert.equal(publishSocialPost(first,'torcida'),first)
 const twice=publishSocialPost(first,'foco')
 assert.equal(publishSocialPost(twice,'comunidade'),twice)
 const pro={depth:'profissional'}
 const three=publishSocialPost(twice,'comunidade',pro)
 assert.equal(socialNetworkView(three,pro).remaining,0)
 assert.equal(publishSocialPost(three,'comunidade',pro),three)
 const nextYear={...one,year:1,age:17}
 assert.notEqual(publishSocialPost(nextYear,'torcida'),nextYear)
 for(const field of ['pendingFixture','pendingGoalMoment','pendingPostMatchPress','pendingMarket','pendingRoleDecision','pendingNews']){
  const blocked={...medium,[field]:true}
  assert.equal(publishSocialPost(blocked,'torcida'),blocked,field)
 }
 const old={...medium,completed:true}
 assert.equal(publishSocialPost(old,'foco'),old)
 assert.equal(publishSocialPost(medium,'undefined'),medium)
})

test('respostas com alcance e risco só surgem diante de pressão ou placar real',()=>{
 const start=base()
 assert.equal(publishSocialPost(start,'resposta'),start)
 for(const seed of [112,113,114,115,116]){
  const c=base('carreira',seed)
  const hot={...c,publicLife:{...c.publicLife,heat:35}}
  const after=publishSocialPost(hot,'resposta')
  assert.ok(after.publicLife.image<hot.publicLife.image)
  assert.ok(after.publicLife.heat>hot.publicLife.heat)
  assert.ok(after.publicLife.engagement>hot.publicLife.engagement)
  assert.ok(socialNetworkView(after).feed[0].reactions.reach>=12)
  assert.equal(after.fame,hot.fame)
  assert.equal(after.money,hot.money)
  assert.deepEqual(copy(after),copy(publishSocialPost(copy(hot),'resposta')))
 }
})

test('linha do tempo usa placar final e parceria confirmada, não vazamento, rumor ou oferta',()=>{
 const c=base()
 const news=(id,extra={})=>({id,eventId:id,age:c.age,club:c.club,choice:'escolha',headline:'SENHA PRIVADA R$ 88',summary:'SENHA PRIVADA R$ 88',tone:'mista',impacts:[],future:'',injury:false,...extra})
 const privateArticle=news('vida-balanco-privado')
 const negotiation=news('proposta-reservada',{sponsorStory:{action:'refused'}})
 const signature=news('assinatura-publica',{sponsorStory:{action:'signed',name:'Gatorix',annual:9000}})
 const move=news('mudanca-confirmada',{clubArrival:{kind:'loan',from:c.club,club:'Outro Clube',salary:50000}})
 const trophy={name:'Copa Nacional',champion:true}
 const last={club:c.club,season:1,round:1,opponent:'Novo Clube',scoreUs:1,scoreThem:2,playerGoals:1,playerAssists:0,points:0,participated:false}
 const feed= socialNetworkView({...c,pressMatches:[last,last],newsArchive:[privateArticle,negotiation,signature,move],seasonReports:[{season:1,club:c.club,competitions:[trophy]}]}).feed
 const body=feed.map(x=>x.text).join(' ')
 assert.match(body,/1 × 2 Novo Clube/)
 assert.match(body,/Gatorix anunciou parceria/)
 assert.doesNotMatch(body,/gol|R\$|SENHA/)
 assert.match(body,/chegou por empréstimo ao Outro Clube/)
 assert.match(body,/conquistou Copa Nacional/)
 assert.doesNotMatch(body,/50000/)
 assert.equal(feed.length,4)
})

test('histórico do post resiste ao fechamento e rejeita recibos adulterados',()=>{
 const c=publishSocialPost(base(),'torcida')
 assert.ok(validCelebrityWorld(copy(c.publicLife)))
 const summary={season:1,age:c.age,club:c.club,matches:3,goals:2,assists:1,champion:false,salary:1200,minutes:180}
 const closed=settlePublicSeason(c,{...c,year:1,age:c.age+1},summary)
 assert.ok(closed.publicLife.followers>c.publicLife.followers)
 assert.deepEqual(closed.publicLife.socialNetwork,c.publicLife.socialNetwork)
 assert.equal(socialNetworkView(closed).remaining,2)
 const fake=copy(c.publicLife.socialNetwork)
 fake.posts[0].reactions.likes=99_999_999
 assert.equal(validSocialNetwork(fake),false)
 fake.posts[0]=c.publicLife.socialNetwork.posts[0]
 fake.posts.push(fake.posts[0])
 assert.equal(validSocialNetwork(fake),false)
})

test('origens em saves antigos não são inferidas; jogo, convocação e publicação registram públicos separados',async()=>{
 const {creditNationalAudience}=await import('../src/vida-de-craque/celebrity-world.ts')
 const start=base('carreira',31),count=start.publicLife.followers
 assert.deepEqual(socialNetworkView(start).audience,{clube:0,selecao:0,entretenimento:0,historico:count})
 assert.equal(publishSocialPost(start,'selecao'),start)
 const summary={season:1,age:16,club:start.club,matches:3,goals:2,assists:1,champion:false,salary:1200,minutes:180}
 const closed=settlePublicSeason(start,{...start,year:1,age:17},summary)
 const club=closed.publicLife.followers-count
 assert.ok(club>0)
 assert.equal(closed.publicLife.audience.clube,club)
 assert.equal(closed.publicLife.audience.selecao,0)
 const passage={...closed,nationalCaps:1,seasonReports:[{season:1,club:start.club,calledUp:true,nationalTeam:'Brasil',competitions:[]}]}
 const called=creditNationalAudience(start,passage)
 assert.ok(called.publicLife.audience.selecao>0)
 assert.equal(called.publicLife.audience.clube,club)
 assert.equal(creditNationalAudience(start,called),called)
 assert.equal(creditNationalAudience(start,{...passage,nationalCaps:0}).publicLife,closed.publicLife)
 const published=publishSocialPost(called,'selecao')
 assert.ok(published.publicLife.audience.selecao>called.publicLife.audience.selecao)
 assert.equal(published.fanAffinity,called.fanAffinity)
 const viral=publishSocialPost({...published,publicLife:{...published.publicLife,heat:40}},'comunidade')
 assert.ok(viral.publicLife.audience.entretenimento>0)
 assert.equal(viral.publicLife.audience.clube,club)
 const view=socialNetworkView(copy(viral))
 assert.match(view.feed.find(row=>row.id.includes('-rede-selecao-')).text,/Seleção do Brasil/)
 assert.match(view.feed.find(row=>row.source==='selecao').text,/confirmou a convocação/)
 assert.ok(view.feed.find(row=>row.id.includes('-rede-selecao-')).responses.some(u=>u.author==='Canal da Seleção'))
 assert.equal(view.audience.historico,count)
 assert.equal(view.audience.historico+view.audience.clube+view.audience.selecao+view.audience.entretenimento,view.followers)
 assert.ok(validCelebrityWorld(copy(viral.publicLife)))
 assert.equal(validCelebrityWorld({...viral.publicLife,audience:{...viral.publicLife.audience,selecao:0}}),false)
})

test('públicos influenciam alcance, sem romper limites se o conteúdo perde seguidores',async()=>{
 const {recordAudience}=await import('../src/vida-de-craque/follower-audience.ts')
 const start=base(),large=600_000
 const club={...start,publicLife:{...start.publicLife,followers:large,audience:{clube:large,selecao:0,entretenimento:0,historico:0}}}
 const show={...start,publicLife:{...start.publicLife,followers:large,audience:{clube:0,selecao:0,entretenimento:large,historico:0}}}
 const same=newRoot=>publishSocialPost(newRoot,'torcida').publicLife.socialNetwork.posts[0].reactions.reach
 assert.ok(same(club)>same(show)*2)
 const gone=recordAudience({...show.publicLife,audience:{clube:2,selecao:8,entretenimento:large-12,historico:2}},large-10,'clube')
 assert.equal(gone.audience.clube,0)
 assert.equal(gone.audience.historico,0)
 assert.equal(gone.audience.selecao,2)
 assert.ok(validCelebrityWorld({...show.publicLife,...gone}))
})

test('atualizar um público sem ganho não sobrescreve os outros fatos salvos',async()=>{
 const {recordAudience}=await import('../src/vida-de-craque/follower-audience.ts')
 const old={followers:120,offPitchWindow:{season:3,early:true}}
 const updated={...old,offPitchWindow:{season:3,early:true,late:true},...recordAudience(old,120,'entretenimento')}
 assert.deepEqual(updated.offPitchWindow,{season:3,early:true,late:true})
 assert.equal(updated.followers,120)
})
