import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {pressFactForNews,collectPressFacts} from '../src/vida-de-craque/press-facts.ts'
import {localizedPressStory,pressLocaleForBrand} from '../src/vida-de-craque/press-locales.ts'
import {pressBrandForCountry,PRESS_BRANDS} from '../src/vida-de-craque/press-brands.ts'
import {archiveHeadline,restoreHeadline,validHeadlineArchive} from '../src/vida-de-craque/headline-archive.ts'
const c=createCareer('João','Centroavante','lenda',17,'JOAO','Direita',19,'criciuma','Brasil',16)
const season=(index,club,extra={})=>({season:index,age:15+index,club,matches:30,goals:5,assists:1,champion:false,salary:5000,...extra})
const news={id:'retorno',age:23,eventId:'transferencia',club:'Criciúma',choice:'Assinar com Criciúma',
 headline:'João volta ao Criciúma',summary:'O clube confirmou a chegada.',tone:'boa',impacts:[],future:'',injury:false,
 press:{season:8,country:'Brasil'},clubArrival:{kind:'transfer',club:'Criciúma',from:'Santos'}}
const input={...c,year:8,age:24,seasonHistory:[season(3,'Criciúma'),season(6,'Santos',{clubSpells:[
 {club:'Criciúma',matches:6,minutes:440,goals:1,assists:0},{club:'Santos',matches:24,minutes:1500,goals:4,assists:1}]}),season(8,'Criciúma',{matches:38})],
 debutMemory:{season:3,age:18,club:'Criciúma'}}
test('retorno recupera somente jogos já disputados pelo clube, mesmo com passagem dividida, e estreia documentada',()=>{
 const fact=pressFactForNews(input,news)
 assert.deepEqual(fact.details.memory,{kind:'club-return',season:6,matches:6,debutSeason:3})
 for(const brand of PRESS_BRANDS){
  const story=localizedPressStory(fact,brand,input.name)
  assert.match(story.body,/Criciúma/,pressLocaleForBrand(brand).code)
  assert.ok(story.body.includes((6).toLocaleString(pressLocaleForBrand(brand).code)),story.body)
  assert.ok(!story.body.includes('38'),story.body)
  assert.ok(!story.body.includes('{club}'),story.body)
  if(!pressLocaleForBrand(brand).group.startsWith('pt-'))assert.ok(!story.body.includes('Do arquivo'),story.body)
 }
 assert.match(localizedPressStory(fact,pressBrandForCountry('Brasil'),input.name).body,/estreou como profissional, na temporada 3/)
 const stored=JSON.parse(JSON.stringify(archiveHeadline(fact)))
 assert.equal(validHeadlineArchive([stored]),true)
 assert.deepEqual(restoreHeadline(stored,0).details.memory,fact.details.memory)
 stored[12].details.memory.season=8
 assert.equal(validHeadlineArchive([stored]),false)
})

test('rumor ou anúncio sem confirmação e reestreia na mesma temporada não ganham memória inventada',()=>{
 assert.equal(pressFactForNews(input,{...news,clubArrival:undefined}).details?.memory,undefined)
 assert.equal(pressFactForNews({...input,seasonHistory:input.seasonHistory.slice(-1)},news).details?.memory,undefined)
 assert.equal(pressFactForNews({...input,debutMemory:undefined},news).details?.memory?.debutSeason,undefined)
})

test('balanço de título reconhece apenas conquista anterior na mesma competição',()=>{
 const report=(i,name,champion,club)=>({season:i,age:15+i,club,stage:'Profissional',minutes:500,averageRating:7,
  competitions:[{name,result:champion?'Campeão':'Participação',champion}],awards:[],calledUp:false,headline:'Balanço',squadRole:'disputa'})
 const career={...input,seasonReports:[report(3,'Copa Nacional',true,'Santos'),report(6,'Copa Nacional',false,'Santos'),report(7,'Outra Copa',true,'Santos'),report(8,'Copa Nacional',true,'Criciúma')]}
 const fact=collectPressFacts(career).find(f=>f.id==='season-8')
 assert.deepEqual(fact.details.memory,{kind:'previous-title',season:3,club:'Santos',competition:'Copa Nacional'})
 assert.match(localizedPressStory(fact,pressBrandForCountry('Inglaterra'),input.name).body,/previously won Copa Nacional with Santos in season 3/)
 assert.equal(collectPressFacts(career).find(f=>f.id==='season-3').details.memory,undefined)
})
