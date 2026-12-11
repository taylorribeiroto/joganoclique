import test from 'node:test'
import assert from 'node:assert/strict'
import {FICTIONAL_CELEBRITIES,PUBLIC_EVENTS,CONTROVERSY_EVENTS,NEW_ROMANCE_INVITES,NEW_SCANDALS,PUBLIC_CRISIS_FOLLOWUPS,NEW_ROMANCE_FOLLOWUPS} from '../src/vida-de-craque/celebrity-events.ts'
import {activateCelebrityWorld,celebrityEventFor,celebrityScouting,publicOf,publicSponsorRevenue,validCelebrityWorld,publicTraits,publicArcCounts} from '../src/vida-de-craque/celebrity-world.ts'
import {createCareer,acknowledgeNews,applyCareerSideDecision,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {activateCareerEvolution} from '../src/vida-de-craque/career-evolution.ts'
import {capturePressChanges} from '../src/vida-de-craque/press-facts.ts'
import {collectEditorialFacts,stampDecisionPresentation} from '../src/vida-de-craque/press-pacing.ts'
function athlete(){const base=createCareer('Alex Ficto','Centroavante','rapido',19,'','Direita',9,'flamengo','Brasil',16)
 return activateCelebrityWorld(activateCareerLife(activateCareerEvolution({...base,pendingRoleDecision:false,age:27,year:11,money:100000,monthlySalary:9000,fame:105,coachTrust:67})))}
function discover(c,id){
 return Array.from({length:600},(_,i)=>celebrityEventFor(c,'teste-'+i,true)).find(e=>e?.id==='celebridade-'+id)
}
function pick(c,e,option){
 const i=e.choices.findIndex(o=>o.publicSelection.option===option)
 assert.ok(i>=0);const n=stampDecisionPresentation(c,applyCareerSideDecision(c,e,i,-590-c.year))
 assert.ok(validCelebrityWorld(n.publicLife))
 assert.ok(validCareer(JSON.parse(JSON.stringify(n))))
 return n
}
test('elenco e eventos originais têm nomes únicos, escolhas mistas e pelo menos 15 figuras',()=>{
 assert.ok(FICTIONAL_CELEBRITIES.length>=15)
 assert.equal(new Set(FICTIONAL_CELEBRITIES.map(x=>x[1])).size,FICTIONAL_CELEBRITIES.length)
 const corpus=[...PUBLIC_EVENTS,...CONTROVERSY_EVENTS,...NEW_ROMANCE_INVITES,...NEW_SCANDALS,...PUBLIC_CRISIS_FOLLOWUPS,...NEW_ROMANCE_FOLLOWUPS]
 assert.ok(corpus.length>=43)
 assert.equal(new Set(corpus.map(x=>x.id)).size,corpus.length)
 for(const event of corpus){
  assert.ok(event.choices.length>=2&&event.choices.length<=4)
  for(const o of event.choices)assert.ok(Object.values(o.changes).some(x=>x>0)&&Object.values(o.changes).some(x=>x<0),event.id+' '+o.id)
 }
})
test('namoro privado permanece fora do portal e do jornal; o anúncio só existe após confirmar',()=>{
 let c=athlete()
 const p=publicOf(c),star='isadora-vilarte'
 c={...c,publicLife:{...p,contacts:{[star]:{affinity:72,romance:'flertando',last:'Convite',season:11}}}}
 const first=discover(c,'sem-fotos')
 assert.ok(first)
 assert.match(first.story,/Isadora Vilarte/)
 const hidden=pick(c,first,'reservar')
 assert.equal(hidden.publicLife.contacts[star].romance,'privado')
 assert.equal(hidden.publicLife.stories.at(-1).published,false)
 assert.equal(hidden.relationship,'namorando')
 assert.ok(!collectEditorialFacts(hidden).some(s=>s.news?.eventId===first.id))
 const after=acknowledgeNews(hidden),second=discover(after,'album-do-casal')
 const announced=pick(after,second,'compartilhar')
 assert.equal(announced.publicLife.contacts[star].romance,'publico')
 assert.equal(announced.publicLife.stories.at(-1).published,true)
 assert.ok(announced.publicLife.stories.at(-1).headline.includes('Isadora Vilarte'))
 assert.ok(capturePressChanges(after,announced).some(i=>i.key==='followers'))
})
test('repercussão pode aumentar seguidores, cancelar apoio familiar e fechar porta de clube de elite',()=>{
 let c=athlete(),p=publicOf(c)
 c={...c,sponsor:'Base Viva',publicLife:{...p,heat:70,image:41,contacts:{'maia-norvale':{affinity:64,last:'Contato',season:10}},
  deal:{name:'Quintal de Lua',kind:'familia',amount:9000,season:12}}}
 assert.equal(publicSponsorRevenue(c,12),9000)
 const crisis=discover(c,'post-rede');assert.ok(crisis)
 const more=pick(c,crisis,'rebater')
 assert.ok(more.publicLife.followers>c.publicLife.followers)
 assert.ok(more.publicLife.image<c.publicLife.image)
 assert.equal(more.sponsor,undefined)
 assert.equal(publicSponsorRevenue(more,12),0)
 assert.ok(celebrityScouting(more).eliteBlocked)
 assert.ok(more.decisionPresentation.impacts.some(i=>i.key==='publicImage'&&i.after<i.before))
})
test('histórias de celebridades não começam antes dos 18 e não somam uma segunda decisão pessoal no Rápido',()=>{
 const c=athlete()
 assert.equal(celebrityEventFor({...c,age:17},'rapido',true),undefined)
 const e=discover(c,'estreia-das-luzes');assert.ok(e)
 const after=pick(c,e,'ficar')
 assert.equal(after.phase,c.phase)
 assert.equal(after.year,c.year)
 assert.equal(celebrityEventFor(after,'rapido',true),undefined)
})
const advancePublicYear=c=>({...acknowledgeNews(c),year:c.year+1,age:c.age+1})
test('convites locais e polêmica contextual podem aparecer com pouca fama, sem contratar um astro maior',()=>{
 const c={...athlete(),fame:6,publicLife:{...publicOf(athlete()),heat:0}}
 for(let n=0;n<16;n++){
  const inv=celebrityEventFor(c,'local'+n,true,'romance-invite')
  const scandal=celebrityEventFor(c,'local'+n,true,'scandal')
  assert.ok(inv&&scandal)
  const id=inv.choices[0].publicSelection.star
  assert.ok(FICTIONAL_CELEBRITIES.find(x=>x[0]===id)[4]<=22)
 }
})
test('encontro escondido só vai ao Radar se descoberto; o vazamento causa perda real de marca e permite divórcio',()=>{
 let pending
 for(let seed=19;seed<=150&&!pending;seed++){
  const base=athlete(),p=publicOf(base)
  const c={...base,seed,relationship:'casado',sponsor:'Base Viva',
   life:{...base.life,family:{...base.life.family,marital:'casado'}},
   publicLife:{...p,heat:54,deal:{name:'Quintal de Lua',kind:'familia',amount:9000,season:12}}}
  const inv=celebrityEventFor(c,'casado',true,'romance-invite')
  assert.ok(inv)
  const accept=inv.choices.find(x=>x.publicSelection.option==='aceitar'||x.publicSelection.option==='esconder')
  const result=pick(c,inv,accept.publicSelection.option)
  assert.equal(result.publicLife.stories.at(-1).published,false)
  assert.equal(result.relationship,'casado')
  if(result.publicLife.affair)pending=advancePublicYear(result)
 }
 assert.ok(pending)
 assert.equal(publicArcCounts(pending).romanceInvites,1)
 const leak=celebrityEventFor(pending,'descoberta',true,'follow-up')
 assert.equal(leak.id,'celebridade-flagra-confirmado')
 const exposed=pick(pending,leak,'silencio')
 assert.equal(exposed.sponsor,undefined)
 assert.equal(exposed.publicLife.deal,undefined)
 assert.ok(exposed.life.people.partner.level<pending.life.people.partner.level)
 assert.match(exposed.life.people.partner.last,/encontro escondido/)
 assert.equal(exposed.publicLife.stories.at(-1).published,true)
 assert.equal(publicArcCounts(exposed).scandals,1)
 assert.ok(exposed.decisionPresentation.impacts.some(x=>x.key==='familySponsor'&&x.before===1&&x.after===0))
 const conflict=advancePublicYear(exposed),talk=celebrityEventFor(conflict,'relação',true,'follow-up')
 assert.equal(talk.id,'celebridade-conversa-apos-flagra')
 const divorce=pick(conflict,talk,'encerrar')
 assert.equal(divorce.life.family.marital,'separado')
 assert.equal(divorce.relationship,'solteiro')
 assert.equal(divorce.publicLife.crisis,undefined)
 assert.ok(divorce.money<conflict.money)
 assert.ok(divorce.finance.movements.some(x=>x.amount<0))
 const separated={...conflict,relationship:'solteiro',life:{...conflict.life,family:{...conflict.life.family,marital:'separado'}}}
 assert.ok(celebrityEventFor(separated,'outro-capitulo',true,'romance-invite'))
})
test('traços usam relacionamentos públicos distintos e respostas recorrentes; traços também filtram eventos',()=>{
 const c=athlete(),p=publicOf(c),star='isadora-vilarte'
 assert.ok(!publicTraits({...p,publicPartners:[star],tags:{romance:10}}).includes('Galã'))
 assert.ok(publicTraits({...p,publicPartners:[star,'cora-belmonte']}).includes('Galã'))
 assert.ok(publicTraits({...p,publicReplies:3,heat:5,tags:{discretion:3,party:4}}).includes('Polêmico'))
 assert.ok(publicTraits({...p,tags:{discretion:3,party:4}}).includes('Rei da balada'))
 const discrete={...c,publicLife:{...p,tags:{discretion:3}}}
 assert.ok(discover(discrete,'mesa-cantinho'))
 assert.equal(discover(discrete,'som-passagem'),undefined)
 const capped={...c,publicLife:{...p,counts:{scandals:6,romanceInvites:4}}}
 assert.equal(celebrityEventFor(capped,'teto',true,'romance-invite'),undefined)
 assert.equal(celebrityEventFor(capped,'teto',true,'scandal'),undefined)
})
test('dois romances podem ser assumidos numa carreira, sem refazer o anúncio já usado',()=>{
 const base=athlete(),p=publicOf(base),first='isadora-vilarte',second='elis-montelar'
 const c={...base,publicLife:{...p,contacts:{[first]:{affinity:72,romance:'flertando',last:'Convite',season:11}}}}
 const announce=pick(c,discover(c,'sem-fotos'),'assumir')
 const beforeBreak=advancePublicYear(announce)
 const ended=pick(beforeBreak,discover(beforeBreak,'rotinas-diferentes'),'separar')
 const gap=advancePublicYear(ended)
 const c2={...gap,publicLife:{...gap.publicLife,contacts:{...gap.publicLife.contacts,[second]:{affinity:62,romance:'flertando',last:'Outro convite',season:12}}}}
 const announcedAgain=pick(c2,discover(c2,'proximo-do-mesmo-lugar'),'assumir-a-dois')
 assert.equal(announcedAgain.publicLife.contacts[first].romance,'encerrado')
 assert.equal(announcedAgain.publicLife.contacts[second].romance,'publico')
 assert.deepEqual(announcedAgain.publicLife.publicPartners,[first,second])
 assert.ok(publicTraits(announcedAgain.publicLife).includes('Galã'))
})
