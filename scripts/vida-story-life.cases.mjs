import test from 'node:test'
import assert from 'node:assert/strict'
import {createCareer} from '../src/vida-de-craque/engine.ts'
import {presidentialSide, STORY_LIFE_EVENTS, STORY_LIFE_HIDDEN_EVENT, storyLifeEligible, storyLifeResolveChoice, storyLifeTheme} from '../src/vida-de-craque/story-life.ts'

const id=(value)=>'story-vida-publica-'+value
const adult={
 ...createCareer('Dani Oliva','Meia central','rapido',47,'DANI','Direita',10,'santos'),
 age:33,year:16,fame:140,money:15000,relationship:'namorando',fanAffinity:50,pendingRoleDecision:false
}
const offered=(c,key)=>storyLifeEligible(c).find(e=>e.id===id(key))
const affects=(choice)=>[...Object.values(choice.effects),choice.fame??0,choice.readiness??0,choice.money??0,choice.coachTrust??0]

test('vida pública adiciona os sete cenários solicitados e pelo menos oito histórias distintas',()=>{
 const required=['presidencia-pais','presidente-clube','jornalista-debate','organizada','marca-cuecas','trair-relacao','jornal-inventa']
 assert.ok(STORY_LIFE_EVENTS.length>=required.length+8)
 assert.equal(new Set(STORY_LIFE_EVENTS.map(event=>event.id)).size,STORY_LIFE_EVENTS.length)
 assert.equal(new Set(STORY_LIFE_EVENTS.map(event=>event.title)).size,STORY_LIFE_EVENTS.length)
 for(const key of required)assert.ok(offered(adult,key),key)
 for(const event of storyLifeEligible(adult)){
  assert.ok(event.id.startsWith('story-vida-publica-'))
  assert.ok(storyLifeTheme(event.id))
  assert.ok([2,3].includes(event.choices.length))
  assert.equal(new Set(event.choices.map(choice=>choice.label)).size,event.choices.length)
  for(const choice of event.choices){
   const final=storyLifeResolveChoice(adult,event,choice)
   assert.ok(final.headline&&final.storyResult)
   if(choice.label!=='Confirmar a participação'){
    assert.ok(affects(final).some(v=>v>0))
    assert.ok(affects(final).some(v=>v<0))
   }
   assert.ok(final.storyResult.length<=250)
  }
 }
})

test('convite de candidato fictício à Presidência sorteia esquerda e direita sem favorecer lados e exige projeção',()=>{
 const variants=new Map()
 for(let seed=0;seed<40;seed++){
  const c={...adult,seed}
  const side=presidentialSide(seed)
  const election=offered(c,'presidencia-pais')
  assert.match(election.story,new RegExp('candidato fictício à Presidência, de '+side))
  assert.match(election.story,/não usa partidos ou candidatos reais/)
  assert.match(election.story,/aparecer na campanha/)
  assert.deepEqual(election,offered(JSON.parse(JSON.stringify(c)),'presidencia-pais'))
  variants.set(side,election)
 }
 assert.equal(variants.size,2)
 assert.deepEqual(variants.get('esquerda').choices.map(choice=>choice.label),['Aparecer na campanha','Recusar o convite'])
 assert.deepEqual(variants.get('esquerda').choices,variants.get('direita').choices)
 assert.ok(!offered({...adult,age:17},'presidencia-pais'))
 assert.ok(!offered({...adult,fame:119},'presidencia-pais'))
 assert.ok(offered({...adult,fame:120,age:18},'presidencia-pais'))
 assert.ok(variants.get('esquerda').choices[0].fame>(variants.get('esquerda').choices[1].fame??0))
 assert.ok(variants.get('esquerda').choices[0].readiness<variants.get('esquerda').choices[1].readiness)
})

test('campanha de catálogo e caso de traição nunca aparecem a menores; traição precisa de relação vigente',()=>{
 for(const famous of [0,74,75,170]){
  for(const age of [17,18,33]){
   for(const relationship of [undefined,'solteiro','namorando','casado']){
    const c={...adult,age,fame:famous,relationship}
    const expected=age>=18&&famous>=75
    assert.equal(!!offered(c,'marca-cuecas'),expected)
    const betrayal=offered(c,'trair-relacao')
    const hasPartner=relationship==='namorando'||relationship==='casado'
    assert.equal(!!betrayal,expected&&hasPartner)
    if(betrayal){
     assert.equal(betrayal.choices[0].relationship,'solteiro')
     assert.ok(betrayal.choices[0].effects.familia<0)
     assert.equal(betrayal.choices[1].relationship,undefined)
     assert.ok(betrayal.choices[1].effects.familia>0)
    }
   }
  }
 }
})

test('a fraude não aparece na ficha e só vira consequência após confirmar uma opção',()=>{
 const e=storyLifeEligible(adult).find(item=>item.id===STORY_LIFE_HIDDEN_EVENT)
 assert.ok(e)
 const dry=JSON.stringify(e)
 assert.doesNotMatch(dry,/golpe|fraude|falso|não existia/i)
 assert.ok(e.choices.every(choice=>!choice.storyResult))
 const outcomes=e.choices.map(choice=>storyLifeResolveChoice(adult,e,choice))
 assert.match(outcomes[0].headline,/golpe/)
 assert.equal(outcomes[0].money,-1500)
 assert.ok(outcomes[0].effects.mental<0)
 assert.equal(outcomes[1].money,undefined)
 assert.equal(outcomes[1].agentTrust,5)
 assert.equal(outcomes[2].money,undefined)
 assert.equal(JSON.stringify(e),dry)
 assert.ok(!storyLifeEligible({...adult,money:0}).some(x=>x.id===STORY_LIFE_HIDDEN_EVENT))
})

test('respostas de torcida e imprensa afetam apoio; histórico impede repetir os eventos',()=>{
 const stadium=offered(adult,'organizada')
 assert.deepEqual(stadium.choices.map(choice=>choice.fanImpact),[-7,5,8])
 assert.ok(!offered({...adult,fanAffinity:90},'organizada'))
 const paper=offered(adult,'jornal-inventa')
 assert.equal(paper.choices[2].money,-1200)
 assert.match(paper.choices[2].storyResult,/não declarou vencedor/)
 assert.ok(paper.choices[0].fanImpact>paper.choices[1].fanImpact)
 assert.ok(!offered({...adult,history:[{title:stadium.title}]},'organizada'))
 assert.ok(!offered({...adult,newsArchive:[{eventId:paper.id}]},'jornal-inventa'))
 assert.equal(storyLifeEligible({...adult,completed:true}).length,0)
})
