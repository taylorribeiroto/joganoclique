import assert from 'node:assert/strict'
import test from 'node:test'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {formerTeammateMatch,knownFormerTeammate,recordFormerTeammateMatch} from '../src/vida-de-craque/former-teammate.ts'

const original={...activateCareerLife(createCareer('Atleta','Centroavante','carreira',12,'','Direita',19,'flamengo','Brasil',16)),age:21,phase:5,year:5}
const fixture={season:5,club:'Flamengo',opponent:'Fluminense',line:[{minute:57,kind:'event',fieldAction:'companheiro-ajudar',text:'Conversa no gramado'}]}
const subsequent={season:6,club:'Fluminense',opponent:'Flamengo',line:[]}
const moving=(c)=>({...c,club:'Fluminense',clubId:'fluminense',age:22,phase:6,year:6})
test('um ex-companheiro só existe após interação real de dois jogadores juntos em campo',()=>{
 const save=recordFormerTeammateMatch(original,fixture,true)
 assert.ok(validCareer(JSON.parse(JSON.stringify(save))))
 assert.equal(recordFormerTeammateMatch(original,fixture,false),original)
 assert.equal(recordFormerTeammateMatch(original,{...fixture,line:[]},true),original)
 assert.equal(knownFormerTeammate(save,'Flamengo',6),undefined)
 assert.equal(knownFormerTeammate(moving(save),'Flamengo',5),undefined)
 assert.equal(knownFormerTeammate(moving(save),'Flamengo',13),undefined)
 assert.equal(knownFormerTeammate(moving(save),'Vasco',6),undefined)
 assert.equal(knownFormerTeammate(moving(save),'Flamengo',6).club,'Flamengo')
})
test('um reencontro confirmado lembra ajuda ou discussão, ajusta moral e não duplica',()=>{
 for(const [action,expected] of [['companheiro-ajudar',3],['companheiro-discutir',-3],['companheiro-foco',0]]){
  const raw=recordFormerTeammateMatch(original,{...fixture,line:[{...fixture.line[0],fieldAction:action}]},true)
  const save=moving(raw)
  assert.equal(formerTeammateMatch(save,subsequent).morale,expected)
  assert.equal(formerTeammateMatch(save,{...subsequent,opponent:'Vasco'}),undefined)
  assert.equal(recordFormerTeammateMatch(save,subsequent,false),save)
  const next=recordFormerTeammateMatch(save,subsequent,true)
  assert.equal(next.life.metrics.morale-save.life.metrics.morale,expected)
  assert.equal(formerTeammateMatch(next,subsequent),undefined)
  assert.equal(recordFormerTeammateMatch(next,subsequent,true),next)
  assert.ok(validCareer(JSON.parse(JSON.stringify(next))))
 }
})
