import assert from 'node:assert/strict'
import test from 'node:test'
import { createCareer, validCareer } from '../src/vida-de-craque/engine.ts'
import { collectCareerHeadlines, preserveCareerHeadlines, stampDecisionPresentation } from '../src/vida-de-craque/press-pacing.ts'
import { validHeadlineArchive } from '../src/vida-de-craque/headline-archive.ts'
import { pressFactForNews } from '../src/vida-de-craque/press-facts.ts'
import { careerHeadlineCopy } from '../src/vida-de-craque/career-news-ui.ts'
import { editionsForFact } from '../src/vida-de-craque/press-coverage.ts'
import { localizedPressStory } from '../src/vida-de-craque/press-locales.ts'

const base=()=>createCareer('Taylor','Centroavante','rapido',73,'TAYLOR','Direita',9,'santos','Brasil',16)
const story=(id,topic,extras={})=>({id,eventId:id,editorial:topic,headline:'Taylor · '+id,
 age:16,club:'Ajax',summary:'Resultado confirmado na carreira.',future:'',choice:'Ação confirmada',
 tone:'boa',impacts:[],injury:topic==='lesao',press:{country:'Países Baixos',season:1,phase:1},...extras})
test('arquiva só as matérias publicadas que envelheceram; o histórico não apaga notícia ao receber outra',()=>{
 const c=base()
 const expired=story('salario-aceito','aumento')
 const privateRoutine=story('terapia-particular',undefined)
 const retained=story('lideranca','capitania')
 const now=story('conquista','camisa10',{press:{season:1,phase:4,country:'Países Baixos'}})
 const before={...c,newsArchive:[expired,privateRoutine,retained]}
 const after=stampDecisionPresentation(before,{...c,newsArchive:[retained,now]})
 const decoded=JSON.parse(JSON.stringify(after))
 assert.ok(validCareer(decoded))
 assert.ok(validHeadlineArchive(decoded.headlineArchive))
 assert.equal(decoded.headlineArchive.length,1)
 assert.deepEqual(collectCareerHeadlines(decoded).map(x=>x.editorial),['camisa10','capitania','aumento'])
 assert.equal(preserveCareerHeadlines(before,after),after,'preservação não duplica uma notícia que saiu da lista recente')
 assert.match(careerHeadlineCopy(decoded,collectCareerHeadlines(decoded).at(-1)).headline,/Salarisverhoging/)
})
test('Radar, manchete principal e jornal usam a edição doméstica preservada no acontecimento',()=>{
 const c={...base(),pressLanguage:'original'}
 const publicStory={id:'sem-fotos-0',kind:'romance',season:1,age:16,star:'cora-belmonte',headline:'Taylor assume romance com Cora Belmonte Luz',
  published:true,choice:'Assumir namoro',detail:'O casal publicou um comunicado em conjunto.',impacts:[]}
 const hidden={...publicStory,id:'mensagem-depois-0',headline:'Convite privado',published:false,choice:'Manter em segredo'}
 const visible=story('sem-fotos','romance',{id:'visible',eventId:'celebridade-sem-fotos',headline:publicStory.headline,
  choice:publicStory.choice,press:{country:'Alemanha',season:1,phase:2}})
 const privateNews=story('mensagem-depois',undefined,{id:'private',eventId:'celebridade-mensagem-depois',choice:hidden.choice})
 const seeded={...c,publicLife:{stories:[publicStory,hidden]},newsArchive:[visible,privateNews]}
 const facts=collectCareerHeadlines(seeded)
 assert.equal(facts.length,1)
 assert.deepEqual(facts[0].radar,['romance','cora-belmonte'])
 const headline=careerHeadlineCopy(seeded,facts[0])
 assert.match(headline.headline,/Liebesleben.*Cora Belmonte Luz/)
 assert.equal(headline.locale.code,'de-DE')
 assert.equal(localizedPressStory(facts[0],headline.brand,c.name).headline,headline.headline)
 const archived=preserveCareerHeadlines(seeded,{...seeded,publicLife:{stories:[]},newsArchive:[]})
 assert.equal(collectCareerHeadlines(archived).length,1)
 assert.equal(careerHeadlineCopy(archived,collectCareerHeadlines(archived)[0]).headline,headline.headline)
})
test('separa notícias públicas de família da conta particular e não trata laudo preliminar como culpa',()=>{
 const c={...base(),pressLanguage:'original'}
 const child=story('familia-chegada','filho',{summary:'Você discutiu documentos privados e pagou R$ 15.000.'})
 const cleared=story('contaminacao','antidopingInocente',{press:{country:'Arábia Saudita',season:1,fame:0}})
 const investigation=story('investigacao','antidopingInvestigacao',{press:{country:'Arábia Saudita',season:1,fame:0}})
 const childFact=pressFactForNews(c,child)
 assert.match(childFact.summary,/nascimento/)
 assert.doesNotMatch(childFact.body,/documentos|15.000/)
 const [a,b]=[cleared,investigation].map(n=>pressFactForNews(c,n))
 assert.equal(editionsForFact(a).length,3)
 assert.equal(editionsForFact(b).length,3)
 assert.match(careerHeadlineCopy(c,a).headline,/تبرئة/)
 assert.match(careerHeadlineCopy(c,b).headline,/تحقيق/)
 assert.notEqual(careerHeadlineCopy(c,a).headline,careerHeadlineCopy(c,b).headline)
})
test('um resultado de clássico já exibido continua no arquivo se o histórico compacto de partidas girar',()=>{
 const c=base()
 const match={season:1,round:2,club:'Santos',opponent:'Corinthians',scoreUs:2,scoreThem:1,points:3,playerGoals:1,playerAssists:0,
  press:{season:1,round:2},featured:true}
 const previous={...c,pressMatches:[match]}
 const saved=preserveCareerHeadlines(previous,{...c,pressMatches:[]})
 assert.equal(saved.headlineArchive.length,1)
 assert.ok(validCareer(JSON.parse(JSON.stringify(saved))))
 const [headline]=collectCareerHeadlines(saved)
 assert.match(headline.headline,/2 x 1/)
 assert.deepEqual(headline.details.score,{home:2,away:1})
 assert.equal(headline.round,2)
})

test('uma notícia de campo confirmada pode acompanhar o resultado privado sem revelar a escolha pessoal',()=>{
 const c=base()
 const off=story('private-noivado',undefined,{eventId:'vida-ligada-familia-noivado-irreconhecivel',choice:'Em particular'})
 const goal=story('goal-da-final','golDecisivo')
 const after=stampDecisionPresentation(c,{...c,newsArchive:[off,goal],pendingNews:off})
 assert.equal(after.decisionPresentation.storyKey,'news-goal-da-final|Ação confirmada')
 assert.ok(!collectCareerHeadlines(after).some(f=>f.news?.id===off.id))
})
