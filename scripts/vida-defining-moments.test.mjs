import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {careerDefiningMoments} from '../src/vida-de-craque/career-defining-moments.ts'
const career=()=>({...createCareer('João','Centroavante','lenda',17,'JOAO','Direita',19,'criciuma','Brasil',16),completed:true,year:8,age:24})
const season=(index,club,extra={})=>({season:index,age:15+index,club,matches:30,goals:5,assists:1,champion:false,salary:5000,...extra})
const report=(index,club,extra={})=>({season:index,age:15+index,club,stage:'Profissional',minutes:500,
 averageRating:7,competitions:[],awards:[],calledUp:false,headline:'Balanço',squadRole:'disputa',...extra})
const news=(id,amount,extra={})=>({id,age:22,eventId:id,club:'Santos',choice:'Agradecer em campo',headline:'Reação da torcida',summary:'Após a escolha',
 tone:'mista',impacts:[],future:'',injury:false,press:{season:7,scope:'transition',impacts:[
  {key:'fans',label:'Relação com a torcida',before:50,after:50+amount,delta:amount,direction:amount<0?'down':'up',unit:'pts'},
 ]},...extra})

test('três momentos usam apenas dados registrados, sem dar idade de estreia errada ou duplicar ramos',()=>{
 const c={...career(),debutMemory:{club:'Criciúma',age:19,season:4},seasonHistory:[season(7,'Santos',{gamesMissed:8})],
  newsArchive:[news('reacao',-8),news('evento-privado',30),news('sem-recibo',30,{press:undefined})]}
 const moments=careerDefiningMoments(JSON.parse(JSON.stringify(c)))
 assert.deepEqual(moments.map(x=>x.kind),['origem','torcida','reves'])
 assert.deepEqual(moments.map(x=>[x.season,x.club]),[[4,'Criciúma'],[7,'Santos'],[7,'Santos']])
 assert.match(moments[1].why,/caiu de 50 para 42/)
 assert.match(moments[2].fact,/8 jogos/)
 assert.deepEqual(careerDefiningMoments(c),moments)
})

test('legado antigo com apenas uma temporada não ganha estreia, gol, título ou relação inventados',()=>{
 const c={...career(),seasonHistory:[season(3,'Santos',{matches:0})],
  seasonReports:[report(3,'Santos')],newsArchive:[news('clube',25,{press:{season:7,scope:'season',impacts:[]}})]}
 const moments=careerDefiningMoments(c)
 assert.equal(moments.length,1)
 assert.equal(moments[0].title,'Primeira temporada registrada')
 assert.equal(careerDefiningMoments({...c,seasonHistory:undefined}).length,0)
})

test('sem polêmica ou lesão, o título e a seleção ocupam os lugares com dados verificados',()=>{
 const c={...career(),seasonHistory:[season(4,'Santos'),season(6,'Criciúma')],
  seasonReports:[report(4,'Santos'),report(6,'Criciúma',{competitions:[{name:'Copa Nacional',result:'Campeão',champion:true}],calledUp:true})]}
 const moments=careerDefiningMoments(c)
 assert.deepEqual(moments.map(m=>m.kind),['origem','conquista','selecao'])
 assert.match(moments[1].fact,/Copa Nacional/)
})
