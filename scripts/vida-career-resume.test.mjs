import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer,SAVE_KEY,validCareer} from '../src/vida-de-craque/engine.ts'
import {readLocalCareerSaves,writeLocalCareerSave} from '../src/vida-de-craque/local-career-save.ts'
import {careerResume,shouldShowCareerResume} from '../src/vida-de-craque/career-resume.ts'

const start=()=>createCareer('Caio','Centroavante','lenda',44,'CAIO','Direita',19,'flamengo','Brasil',16)
const active=()=>({...start(),phase:5,year:5,age:21})
const day=86400000
const mem=()=>{const map=new Map;return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}}
test('resumo aparece após dois dias sem jogar ou para save antigo, não ao criar atleta nem no legado',()=>{
 const t=day*100
 assert.equal(shouldShowCareerResume(start(),undefined,0,t),false)
 assert.equal(shouldShowCareerResume(active(),t-day,undefined,t),false)
 assert.equal(shouldShowCareerResume(active(),t-day*2,undefined,t),true)
 assert.equal(shouldShowCareerResume(active(),undefined,undefined,t),true)
 assert.equal(shouldShowCareerResume({...active(),completed:true},undefined,100,t),false)
 assert.equal(shouldShowCareerResume(start(),undefined,1,t),true)
})
test('reabrir um save não atualiza a data de última jogada; metadata ruim não apaga carreira',()=>{
 const storage=mem(), c=active()
 assert.ok(validCareer(c))
 storage.setItem(SAVE_KEY,JSON.stringify(c))
 assert.equal(readLocalCareerSaves(storage).savedAtMs,undefined)
 const stamp=JSON.stringify({seed:c.seed,mode:c.mode,at:Date.now()-4*day})
 storage.setItem(SAVE_KEY+':retomada',stamp)
 writeLocalCareerSave(storage,c,null,false)
 assert.equal(storage.getItem(SAVE_KEY+':retomada'),stamp)
 assert.equal(shouldShowCareerResume(c,readLocalCareerSaves(storage).savedAtMs),true)
 writeLocalCareerSave(storage,{...c,money:c.money+10})
 assert.equal(readLocalCareerSaves(storage).active.money,c.money+10)
 assert.equal(shouldShowCareerResume(c,readLocalCareerSaves(storage).savedAtMs),false)
 storage.setItem(SAVE_KEY+':retomada','{inválido')
 assert.equal(readLocalCareerSaves(storage).active.seed,c.seed)
})
test('oferta verdadeira, recuperação e clássico confirmado entram sem prazo inventado nem lista de liga',()=>{
 const c=active(), offer={id:'fluminense',club:'Fluminense',country:'Brasil',league:'Série A',level:6,salary:23000,bonus:0,isStay:false}
 const a=careerResume({...c,injurySeasons:1,pendingMarket:{season:5,summary:{season:5,age:20,club:c.club,matches:35,goals:2,assists:0,champion:false,salary:5000},offers:[offer]}},
  {match:{opponent:'Fluminense',status:'pre',derby:'Fla-Flu'},decision:'Ganhe a disputa pela vaga'})
 assert.deepEqual(a.facts.map(x=>x.label),['Recuperação','Mercado','Clássico'])
 assert.match(a.facts[0].text,/4 jogos/)
 assert.match(a.facts[1].text,/Fluminense.*aguardando/)
 assert.match(a.facts[2].text,/Fla-Flu.*Fluminense/)
 assert.doesNotMatch(JSON.stringify(a),/domingo|pontos|tabela/)
})
test('placar fechado não é mostrado como jogo pendente; segue a decisão atual',()=>{
 const a=careerResume(active(),{match:{opponent:'Vasco',status:'full'},decision:'Escolha de posicionamento'})
 assert.ok(a.facts.some(x=>x.text==='Escolha de posicionamento'))
 assert.ok(!a.facts.some(x=>/Vasco/.test(x.text)))
})
