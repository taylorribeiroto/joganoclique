import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/vida-de-craque/engine.ts'
import {readCareerChallenge} from '../src/vida-de-craque/challenge.ts'
import {needsFullCareerOnArrival} from '../src/vida-de-craque/career-entry-state.ts'
import {careerDuelHref,careerDuelInviteText,readCareerDuel,DUEL_PLAYER} from '../src/vida-de-craque/career-duel.ts'
import {duelResult,matchesCareerDuel,startCareerDuel} from '../src/vida-de-craque/career-duel-game.ts'
import {localCareerSaveKeys,readDuelSaveRevision,readLocalCareerSaves,writeDuelSaveIfCurrent,writeLocalCareerSave} from '../src/vida-de-craque/local-career-save.ts'
import {rapidSeasonPersonal} from '../src/vida-de-craque/rapid-season.ts'
import {finishDecisionResult} from '../src/vida-de-craque/decision-result.ts'

const storage=()=>{
 const disk=new Map()
 return {getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
}

test('convite v1 carrega só a semente, rejeita adulterações e conserva desafios de overall',()=>{
 for(const seed of [0,25,12345,0xffffffff]){
  const link=new URL(careerDuelHref(seed))
  assert.equal(link.pathname,'/vida-de-craque/')
  assert.deepEqual([...link.searchParams.keys()],['duelo'])
  assert.equal(readCareerDuel(link.search),seed)
  assert.equal(needsFullCareerOnArrival(link.search,storage()),true)
  assert.match(careerDuelInviteText(seed),/Caio da Serra.*Criciúma.*Rápido/)
 }
 for(const invalid of ['?duelo=v1-','?duelo=v1-00','?duelo=v1-zzzzzzz','?duelo=v1-ABC','?duelo=v2-1','?duelo=v1-8&duelo=v1-8','?modo=express&duelo=v1-8','?duelo=v1-1%0A'])
  assert.equal(readCareerDuel(invalid),undefined,invalid)
 assert.equal(readCareerDuel('?desafio=87'),undefined)
 assert.equal(readCareerChallenge('?desafio=87'),87)
 assert.equal(needsFullCareerOnArrival('?desafio=87',storage()),false)
})

test('dois jogadores partem de atletas, elenco e sorteio iguais e podem tomar decisões diferentes',()=>{
 const a=startCareerDuel(12345),b=startCareerDuel(readCareerDuel(new URL(careerDuelHref(a.seed)).search))
 assert.deepEqual(a,b)
 assert.deepEqual([a.name,a.club,a.position,a.age,a.mode],[DUEL_PLAYER.name,'Criciúma','Centroavante',16,'rapido'])
 assert.equal(a.rapidPacingVersion,1)
 assert.equal(a.firstSeasonGuide,1)
 assert.equal(a.year,0)
 assert.ok(a.pendingRoleDecision)
 assert.ok(E.validCareer(JSON.parse(JSON.stringify(a))))
 const one=E.resolveRoleDecision(a,'reserva'),two=E.resolveRoleDecision(b,'disputar')
 assert.notDeepEqual(one.stats,two.stats)
 assert.equal(one.seed,two.seed)
 assert.equal(one.year,two.year)
 assert.equal(duelResult(one,a.seed),undefined)
})

function play(seed){
 let c=startCareerDuel(seed)
 for(let i=0;i<560&&!c.completed;i++){
  if(c.pendingNews){c=finishDecisionResult(c);continue}
  if(c.pendingFixture){c=E.finishAutomaticMatch(c);continue}
  if(c.pendingRoleDecision){c=E.resolveRoleDecision(c,'disputar');continue}
  if(c.pendingMarket){const offers=E.eligibleMarketOffers(c);c=E.resolveMarket(c,(offers.find(o=>o.isStay)??offers[0]).id);continue}
  if(E.earlyForeignOfferFor(c)){c=E.resolveEarlyForeignOffer(c,'decline');continue}
  if(E.rivalWindowFor(c)){c=E.resolveRivalWindow(c,'decline');continue}
  if(rapidSeasonPersonal(c)){c=E.resolveRapidSeasonPersonal(c,0);continue}
  if(E.rapidSeasonOffice(c)){c=E.resolveRapidSeasonOffice(c,0);continue}
  const m=E.rapidSeasonMatch(c)
  assert.ok(m,'sem jogo em '+c.year)
  c=m.kind==='automatic'?E.advanceAbsentRapidMatch(c):E.resolveRapidSeasonMatch(c,m.options[0].id)
 }
 assert.equal(c.completed,true)
 return c
}

test('legado real de 24 temporadas, compartilha somente seu save e preserva o jogo normal e outro duelo',()=>{
 const disk=storage(),normal=E.createCareer('Antigo','Goleiro','lenda',222)
 const other=startCareerDuel(61),seed=21,duel=startCareerDuel(seed)
 writeLocalCareerSave(disk,normal)
 const initial=disk.getItem(E.SAVE_KEY)
 writeLocalCareerSave(disk,other,null,true,other.seed)
 writeLocalCareerSave(disk,duel,null,true,seed)
 writeLocalCareerSave(disk,normal,null,true,seed) // Não coloca uma carreira alheia dentro do desafio.
 assert.deepEqual(readLocalCareerSaves(disk,seed).active,JSON.parse(JSON.stringify(duel)))
 assert.deepEqual(readLocalCareerSaves(disk,61).active,JSON.parse(JSON.stringify(other)))

 const result=play(seed)
 const checked=JSON.parse(JSON.stringify(result))
 assert.equal(result.age,40)
 assert.equal(result.seasonHistory.length,24)
 assert.ok(E.validCareer(checked))
 assert.ok(matchesCareerDuel({...checked,nationality:'Portugal',position:'Meia central'},seed))
 writeLocalCareerSave(disk,result,null,true,seed)
 const resumed=readLocalCareerSaves(disk,seed)
 assert.equal(resumed.active,null)
 assert.deepEqual(resumed.legacy,checked)
 assert.equal(disk.getItem(E.SAVE_KEY),initial)
 assert.equal(readLocalCareerSaves(disk).legacy,null)
 assert.equal(readLocalCareerSaves(disk,61).active.seed,other.seed)
 assert.equal(disk.getItem(localCareerSaveKeys(seed).active),null)
 const shared=duelResult(resumed.legacy,seed)
 assert.equal(shared.details.goals,result.goals)
 assert.equal(shared.details.titles,result.trophies)
 assert.equal(shared.details.seasons,24)
 assert.ok(shared.text.includes(careerDuelHref(seed)))
 assert.ok(!shared.text.includes(normal.name))
 assert.equal(duelResult(checked,seed+1),undefined)
})

test('abas com o mesmo convite não sobrescrevem uma escolha diferente na mesma temporada',()=>{
 const disk=storage(),seed=106,base=startCareerDuel(seed),other=startCareerDuel(seed+1)
 const solo=E.createCareer('Solo','Zagueiro','rapido',seed)
 writeLocalCareerSave(disk,solo)
 writeLocalCareerSave(disk,other,null,true,other.seed)
 writeLocalCareerSave(disk,base,null,true,seed)
 const revA=readDuelSaveRevision(disk,seed),revB=readDuelSaveRevision(disk,seed)
 const careerA=E.resolveRoleDecision(base,'disputar'),careerB=E.resolveRoleDecision(base,'reserva')
 assert.equal(careerA.year,careerB.year)
 assert.equal(careerA.phase,careerB.phase)
 assert.ok(writeDuelSaveIfCurrent(disk,seed,revA,careerA,null,true))
 assert.equal(writeDuelSaveIfCurrent(disk,seed,revB,careerB,null,true),null)
 const latest=readDuelSaveRevision(disk,seed)
 const resumed=readLocalCareerSaves(disk,seed,latest).active
 assert.equal(resumed.squadRole,careerA.squadRole)
 assert.ok(writeDuelSaveIfCurrent(disk,seed,latest,finishDecisionResult(resumed),null,true))
 assert.equal(readLocalCareerSaves(disk,seed).active.pendingRoleDecision,false)
 assert.equal(readLocalCareerSaves(disk,seed+1).active.seed,other.seed)
 assert.equal(readLocalCareerSaves(disk).active.name,solo.name)
})

test('aba desatualizada não recria nem arquiva o mesmo convite após o encerramento em outra aba',()=>{
 const disk=storage(),seed=107,base=startCareerDuel(seed),done=play(seed)
 const emptyA=readDuelSaveRevision(disk,seed),emptyB=readDuelSaveRevision(disk,seed)
 const activeRev=writeDuelSaveIfCurrent(disk,seed,emptyA,base,null,true)
 assert.ok(activeRev)
 assert.equal(writeDuelSaveIfCurrent(disk,seed,emptyB,base,null,true),null)
 const archived=writeDuelSaveIfCurrent(disk,seed,activeRev,done,null,true)
 assert.ok(archived)
 assert.equal(writeDuelSaveIfCurrent(disk,seed,activeRev,base,null,true),null)
 assert.equal(writeDuelSaveIfCurrent(disk,seed,activeRev,{...done,goals:done.goals+99},null,true),null)
 assert.equal(readLocalCareerSaves(disk,seed).active,null)
 assert.equal(readLocalCareerSaves(disk,seed).legacy.goals,done.goals)
})
