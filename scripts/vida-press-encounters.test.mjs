import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {pressFactForNews,publishablePressNews} from '../src/vida-de-craque/press-facts.ts'
import {archiveHeadline,restoreHeadline,validHeadlineArchive} from '../src/vida-de-craque/headline-archive.ts'
import {collectCareerHeadlines,currentEditorialStory,stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
import {publishedEncounter} from '../src/vida-de-craque/press-encounters.ts'
import {PRESS_BRANDS,pressBrandById} from '../src/vida-de-craque/press-brands.ts'
import {localizedPressStory,pressLocaleForBrand} from '../src/vida-de-craque/press-locales.ts'
import {SOCIAL_INVITE,SOCIAL_PUBLIC_RUMOR,SOCIAL_RESPONSE} from '../src/vida-de-craque/private-social-event.ts'

const career=()=>createCareer('Taylor','Centroavante','rapido',73,'TAYLOR','Direita',19,'toulouse','Brasil',16)
const encounter={
 id:'rumor-teste',eventId:SOCIAL_PUBLIC_RUMOR,choice:'Registro de repercussão pública',headline:'Uma menção sobre Taylor circula fora de campo',
 summary:'Uma publicação citou a presença do atleta em um local público. Não há confirmação do contexto do encontro.',
 future:'Os demais detalhes permanecem em particular.',visual:'social',club:'Toulouse',age:22,injury:false,editorial:'polemica',
 edition:'polemica',tone:'mista',impacts:[],press:{season:7,phase:7,country:'França'},
}
test('a TV e o Site podem ilustrar o encontro publicado sem transformar menção em romance ou campanha política',()=>{
 const c=career()
 const fact=pressFactForNews(c,encounter)
 assert.equal(publishedEncounter(fact),'reported')
 const fr=pressBrandById('fr')
 const copy=localizedPressStory(fact,fr,c.name)
 assert.match(copy.headline,/rencontre hors du terrain/)
 assert.match(copy.deck,/n’est pas confirmé/)
 assert.doesNotMatch(copy.headline+copy.deck,/campagne|couple|relation amoureuse/i)
 for(const brand of PRESS_BRANDS){
  const words=localizedPressStory(fact,brand,c.name)
  assert.match(words.headline,/Taylor/)
  assert.ok(words.deck.length>20)
  if(pressLocaleForBrand(brand).group!=='pt-BR')assert.notEqual(words.deck,encounter.summary)
 }
 const archived=JSON.parse(JSON.stringify(archiveHeadline(fact)))
 assert.ok(validHeadlineArchive([archived]))
 assert.equal(publishedEncounter(restoreHeadline(archived,0)),'reported')
 delete archived[12].details
 assert.equal(publishedEncounter(restoreHeadline(archived,0)),'reported','cópia antiga conserva ilustração só pelo registro público exato')
})

test('convites privados e outros acontecimentos não herdam fotografia de encontro',()=>{
 const c=career()
 for(const n of [
  {...encounter,eventId:SOCIAL_INVITE},
  {...encounter,eventId:SOCIAL_RESPONSE},
  {...encounter,eventId:'celebridade-mensagem-depois'},
  {...encounter,eventId:'celebridade-flagra-confirmado'},
  {...encounter,eventId:'aba-politica',editorial:'politica'},
 ]){
  const f=pressFactForNews(c,n)
  assert.equal(publishedEncounter(f),undefined)
  if(n.eventId===SOCIAL_INVITE||n.eventId===SOCIAL_RESPONSE)assert.equal(publishablePressNews(c,n),false)
 }
 const published={id:'flagra-confirmado-6',age:encounter.age,season:7,choice:'Dar contexto',kind:'polemica',published:true}
 const leak={...encounter,eventId:'celebridade-flagra-confirmado',choice:published.choice}
 assert.equal(publishedEncounter(pressFactForNews({...c,publicLife:{stories:[published]}},leak)),'confirmed')
 assert.equal(publishedEncounter(pressFactForNews({...c,publicLife:{stories:[{...published,published:false}]}},leak)),undefined)
})

test('repercussão do encontro não abre uma matéria política anterior e preserva o intervalo',()=>{
 const political={...encounter,id:'politica-anterior',eventId:'politica-apoio',editorial:'politica',choice:'Apoiar a campanha'}
 const pending={...encounter,id:'diario-teste',eventId:SOCIAL_RESPONSE,choice:'Deixar o assunto esfriar',editorial:undefined}
 const c={...career(),newsArchive:[political]}
 const settled=stampDecisionPresentation(c,{...c,pendingNews:pending,newsArchive:[political,encounter]})
 assert.equal(publishedEncounter(currentEditorialStory(settled,pending)), 'reported')
 const immediate={...c,decisionPresentation:{at:8,lastAt:8,lastKind:'controversy',impacts:[]}}
 const spaced=stampDecisionPresentation(immediate,{...immediate,pendingNews:pending,newsArchive:[political,encounter]})
 assert.equal(currentEditorialStory(spaced,pending),undefined)
 assert.ok(collectCareerHeadlines(spaced).some(f=>publishedEncounter(f)==='reported'))
})
