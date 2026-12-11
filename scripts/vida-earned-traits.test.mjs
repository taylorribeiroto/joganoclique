import assert from 'node:assert/strict'
import test from 'node:test'
import {careerTraits,gainedTraits} from '../src/vida-de-craque/career-traits.ts'
import {decisiveKeyGoals} from '../src/vida-de-craque/decisive-trait.ts'
import {activateCareerLife} from '../src/vida-de-craque/life-career.ts'
import {createCareer,validCareer} from '../src/vida-de-craque/engine.ts'
import {recordFieldMatch,validFieldCareer} from '../src/vida-de-craque/field-career.ts'

const athlete=()=>activateCareerLife(createCareer('Léo','Centroavante','rapido',111,'LÉO','Direita',19,'flamengo'))
const goal=(scorer,minute=61,assisted=false)=>({scorer,minute,kind:'goal',text:'Gol registrado.',...(assisted?{assisted:true}:{})})
const match=(overrides={})=>({club:'Flamengo',opponent:'Fluminense',season:6,round:21,scoreUs:1,scoreThem:0,
 finished:true,line:[goal('athlete')],...overrides})

test('Decisivo exige dois gols da vitória em clássico ou final, sem somar assistências ou gols comuns',()=>{
 const c=athlete()
 const assist=recordFieldMatch(c,match({line:[goal('teammate',82,true)]}),true).career
 const normal=recordFieldMatch(assist,match({opponent:'Cuiabá'}),true).career
 const contest=recordFieldMatch(normal,match(),true).career
 assert.ok(contest.fieldCareer.decisiveGoals>=2&&contest.fieldCareer.decisiveAssists===1)
 assert.equal(decisiveKeyGoals(contest),1)
 assert.equal(careerTraits(contest).includes('Decisivo'),false)
 const insurance=match({season:7,competition:'cup',scoreUs:2,opponent:'Vasco',line:[goal('teammate',19),goal('athlete',82)]})
 assert.equal(decisiveKeyGoals(recordFieldMatch(contest,insurance,true).career),1)
 const final=match({season:7,competition:'cup',opponent:'Cuiabá',line:[goal('athlete',22)]})
 assert.equal(decisiveKeyGoals(recordFieldMatch(contest,final,false).career),1)
 const won=recordFieldMatch(contest,final,true)
 assert.equal(decisiveKeyGoals(won.career),2)
 assert.deepEqual(gainedTraits(careerTraits(contest),careerTraits(won.career)),['Decisivo'])
 assert.ok(won.stories.some(x=>x.topic==='golDecisivo'))
 assert.ok(validCareer(JSON.parse(JSON.stringify(won.career))))
 assert.ok(!validFieldCareer({...won.career.fieldCareer,keyMatchWinningGoals:-1},7))
})

test('save antigo só recupera gols decisivos verificáveis na linha do tempo, sem duplicar o jogo atual',()=>{
 const first=match()
 const duplicate=match()
 const final=match({season:7,competition:'cup',opponent:'Cuiabá'})
 const previous={...athlete(),fieldCareer:{decisiveGoals:11,decisiveAssists:4},matchHistory:[first,duplicate]}
 assert.equal(decisiveKeyGoals(previous),1)
 const hydrated={...previous,matchHistory:[first,duplicate,final]}
 const after=recordFieldMatch(hydrated,final,true,previous).career
 assert.equal(decisiveKeyGoals(after),2)
 assert.equal(decisiveKeyGoals({...after,matchHistory:[]}),2)
 assert.equal(decisiveKeyGoals(recordFieldMatch(hydrated,final,true).career),2)
 const noFixture={...previous,matchHistory:[]}
 assert.equal(careerTraits(noFixture).includes('Decisivo'),false)
})

test('Manchado pelo doping só aparece após punição confirmada, mesmo sem intenção comprovada',()=>{
 const c=athlete(),baseline={version:1,offers:1,cleanChoices:0,cases:0,acquittals:0,playedSuspended:0,
  politicsInvites:0,political:0,endorsements:0,medicines:1}
 const accused={...c,conduct:{...baseline,pending:{kind:'medicine',season:1,routine:true}}}
 const cleared={...c,conduct:{...baseline,acquittals:1,medicineExonerations:1}}
 const punished={...c,conduct:{...baseline,medicineCases:1,ban:{season:1,games:4}}}
 assert.ok(!careerTraits(accused).includes('Manchado pelo doping'))
 assert.ok(!careerTraits(cleared).includes('Manchado pelo doping'))
 assert.deepEqual(gainedTraits(careerTraits(accused),careerTraits(punished)),['Manchado pelo doping'])
 assert.ok(careerTraits({...punished,conduct:{...punished.conduct,ban:undefined,playedSuspended:4}}).includes('Manchado pelo doping'))
 assert.ok(careerTraits({...c,conduct:{...baseline,cases:1}}).includes('Manchado pelo doping'))
 assert.ok(validCareer(JSON.parse(JSON.stringify(punished))))
})
