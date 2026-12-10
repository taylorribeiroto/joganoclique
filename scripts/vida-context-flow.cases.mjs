import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, currentEvent, decide, generateMarket, resolveMarket, validCareer, captaincyForChoice } from '../src/vida-de-craque/engine.ts'
import { CAPTAIN_CONTEXT_IDS, CONTEXT_EVENTS } from '../src/vida-de-craque/contextual-events.ts'

function established(clubId,seed=100){
 const c=createCareer('Atleta de teste','Volante','lenda',seed,'TESTE','Direita',8,clubId)
 return {...c,pendingRoleDecision:false,age:26,year:10,phase:13,relationship:'solteiro',sponsor:'Campo Norte',
  squadRole:'titular',coachTrust:88,fame:135,prestigePoints:82,stats:Object.fromEntries(Object.keys(c.stats).map(k=>[k,78])),
  newsArchive:[{id:seed+'-12',eventId:'fut-mapa-do-treino',headline:'Treino individual',summary:'Preparação concluída'},{id:seed+'-3',eventId:'relampago-chuteira',headline:'Ajuste de chuteira',summary:'Aquecimento concluído'},{id:seed+'-4',eventId:'patrocinio',headline:'Patrocínio fechado',summary:'Contrato fictício assinado'}]}
}
const summary={season:10,age:26,club:'Flamengo',matches:28,goals:4,assists:8,champion:false,salary:120000}

test('motor dá problemas diferentes por divisão e permite convite famoso só no contexto certo',()=>{
 const clubs={ 'criciuma':'serie-b','bahia':'serie-a','flamengo':'gigante-br','real-madrid':'gigante-eu','uae-al-ain':'golfo' }
 const known=new Map(CONTEXT_EVENTS.map(e=>[e.id,e]))
 for(const [id,context] of Object.entries(clubs)){
  const local=new Set()
  for(let seed=1;seed<=120;seed++){
   const c=established(id,seed), e=currentEvent(c)
   if(known.has(e.id)){
    const event=known.get(e.id)
    assert.ok(!event.contexts||event.contexts.includes(context),e.id+' não pertence a '+context)
    if(event.contexts?.includes(context))local.add(e.id)
   }
   if(!['gigante-br','gigante-eu'].includes(context)){
    assert.ok(!['convite-formula1','convite-modelo','evento-premiacao'].includes(e.id))
    assert.ok(!/piloto de Fórmula 1|atriz de novela/i.test(e.story))
   }
  }
  assert.ok(local.size>=2,id+': '+[...local])
 }
})

test('pedir a braçadeira pode dar certo, aparece no jornal e não acompanha uma transferência',()=>{
 let c, e
 for(let seed=1;seed<=500;seed++){
  c=established('flamengo',seed)
  e=currentEvent(c)
  if(CAPTAIN_CONTEXT_IDS.has(e.id))break
 }
 assert.ok(CAPTAIN_CONTEXT_IDS.has(e.id),'nenhum pedido de braçadeira na amostra')
 const captain=decide(c,0)
 assert.equal(captain.captainClub,c.club)
 assert.match(captain.pendingNews.summary,/virou capitão/)
 assert.ok(validCareer(JSON.parse(JSON.stringify(captain))))
 assert.equal(captaincyForChoice({...c,squadRole:'reserva',coachTrust:30},e.id,0).captainClub,undefined)
 assert.equal(captaincyForChoice(c,e.id,1).captainClub,undefined)
 const active={...captain,pendingMarket:generateMarket(captain,summary)}
 assert.equal(resolveMarket(active,'stay').captainClub,c.club)
 const transfer=active.pendingMarket.offers.find(o=>!o.isStay)
 assert.equal(resolveMarket(active,transfer.id).captainClub,undefined)
})
