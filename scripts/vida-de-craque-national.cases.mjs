import test from 'node:test'
import assert from 'node:assert/strict'
import { createCareer, acknowledgeNews, queueCareerNews, resolveNaturalization, validCareer } from '../src/vida-de-craque/engine.ts'
import { bindNationalCall, continuousResidence, naturalizationOffer, nationalCallNews, nationalSelection, seasonResidenceCountry } from '../src/vida-de-craque/national-teams.ts'
import { createSeasonReport } from '../src/vida-de-craque/progression.ts'

const fullSeason=(season,age=17+season,club=season%2?'Benfica':'Porto')=>({
 season,age,club,matches:31,goals:7,assists:6,champion:false,salary:90000,
})
function foreignCareer(){
 const c=createCareer('Taylor','Segundo atacante','carreira',7,'Taylor','Direita',11,'benfica','Brasil')
 return {...c,club:'Benfica',clubId:'benfica',pendingRoleDecision:false,age:23,year:5,phase:6,seasonHistory:[1,2,3,4,5].map(n=>fullSeason(n))}
}

test('residência conta cinco temporadas adultas contíguas pelo país, inclusive com troca local de clube',()=>{
 const c=foreignCareer()
 assert.deepEqual(naturalizationOffer(c),{from:'Brasil',to:'Portugal',seasons:5})
 assert.equal(continuousResidence(c,'Portugal'),5)
 assert.equal(naturalizationOffer({...c,seasonHistory:c.seasonHistory.filter(r=>r.season!==3)}),undefined)
 assert.equal(naturalizationOffer({...c,seasonHistory:c.seasonHistory.map(r=>r.season===1?{...r,age:17}:r)}),undefined)
 assert.equal(naturalizationOffer({...c,seasonHistory:c.seasonHistory.map(r=>r.season===2?{...r,club:'Flamengo'}:r)}),undefined)
 assert.equal(naturalizationOffer({...c,seasonHistory:c.seasonHistory.map(r=>r.season===4?{...r,residenceCountry:null}:r)}),undefined)
 assert.equal(naturalizationOffer({...c,seasonHistory:c.seasonHistory.map(r=>r.season===4?{...r,club:'Clube desconhecido'}:r)}),undefined)
 assert.equal(naturalizationOffer({...c,nationality:'Portugal'}),undefined)
 assert.equal(naturalizationOffer({...c,club:'Palmeiras',clubId:'palmeiras'}),undefined)
})

test('metadado de temporada separa ruptura no meio da temporada de mudança dentro da mesma liga',()=>{
 const c=foreignCareer()
 const base={...c,rivalSeason:{club:'Porto',season:6}}
 assert.equal(seasonResidenceCountry(base,6),'Portugal')
 assert.equal(seasonResidenceCountry({...base,rivalSeason:{...base.rivalSeason,club:'Flamengo'}},6),null)
 assert.equal(seasonResidenceCountry({...base,rivalSeason:{...base.rivalSeason,club:'Clube desconhecido'}},6),null)
 assert.equal(seasonResidenceCountry({...base,rivalSeason:{...base.rivalSeason,season:5,club:'Flamengo'}},6),'Portugal')
})

test('nenhuma troca para quem já foi convocado, mesmo em saves anteriores',()=>{
 const c=foreignCareer()
 for(const changes of [{nationalCaps:1},{boundNationalTeam:'Brasil'},{seasonReports:[{calledUp:true}]},
  {newsArchive:[{eventId:'convocacao-selecao'}]},{pendingNews:{eventId:'treinador'}},{completed:true}]){
  assert.equal(naturalizationOffer({...c,...changes}),undefined)
 }
})

test('manter nacionalidade pausa a oportunidade por três temporadas; aceitar muda país e persiste',()=>{
 const c=foreignCareer()
 const declined=resolveNaturalization(c,'decline')
 assert.equal(declined.nationality,'Brasil')
 assert.equal(declined.phase,c.phase)
 assert.equal(declined.naturalizationDeclinedUntil,8)
 assert.equal(declined.pendingNews.eventId,'naturalizacao-esportiva')
 const clean=acknowledgeNews(declined,true)
 const advance=(to)=>({...clean,age:clean.age+to-clean.year,year:to,seasonHistory:[...clean.seasonHistory,...[6,7,8].filter(x=>x<=to).map(n=>fullSeason(n))]})
 assert.equal(naturalizationOffer(advance(7)),undefined)
 assert.ok(naturalizationOffer(advance(8)))
 const selected=resolveNaturalization(c,'accept')
 assert.deepEqual(selected.naturalization,{from:'Brasil',to:'Portugal',year:5})
 assert.equal(selected.nationality,'Portugal')
 assert.equal(nationalSelection(selected),'Portugal')
 assert.equal(selected.nationalCaps,0)
 assert.equal(selected.age,c.age)
 assert.equal(selected.phase,c.phase)
 assert.equal(selected.pendingNews.edition,'selecao')
 assert.match(selected.pendingNews.future,/não é convocação/)
 const reload=acknowledgeNews(JSON.parse(JSON.stringify(selected)),true)
 assert.ok(validCareer(reload))
 assert.ok(validCareer(JSON.parse(JSON.stringify(selected))))
 assert.equal(naturalizationOffer(reload),undefined)
 assert.throws(()=>resolveNaturalization(reload,'accept'),/Não há/)
})

test('somente relatório de convocação publica a seleção correta uma vez',()=>{
 const base=foreignCareer()
 const c=acknowledgeNews(resolveNaturalization(base,'accept'),true)
 const inForm={...c,stats:Object.fromEntries(Object.keys(c.stats).map(stat=>[stat,89]))}
 const summary=fullSeason(6,23,'Benfica')
 let report
 for(let seed=1;seed<=50;seed++){
  const candidate=createSeasonReport({...inForm,seed},summary)
  if(candidate.calledUp){report=candidate;break}
 }
 assert.ok(report)
 assert.equal(report.nationalTeam,'Portugal')
 assert.equal(bindNationalCall(inForm,report),'Portugal')
 // A seleção é a do relatório histórico, não a do clube nem a nacionalidade atual.
 const story=nationalCallNews({...inForm,nationality:'Brasil',club:'Flamengo'},report)
 assert.equal(story.eventId,'convocacao-selecao')
 assert.match(story.headline,/convocado para a seleção de Portugal/)
 assert.match(story.summary,/Benfica/)
 assert.match(story.future,/separados das estatísticas do clube/)
 assert.equal(nationalCallNews(inForm,{...report,calledUp:false}),undefined)
 assert.equal(nationalCallNews(inForm,{...report,nationalTeam:'Seleção imaginária'}),undefined)
 assert.equal(createSeasonReport(inForm,{...summary,matches:0}).calledUp,false)
 const queued=queueCareerNews(inForm,[story,story])
 assert.equal(queued.pendingNews.id,story.id)
 assert.equal(queued.newsArchive.filter(n=>n.id===story.id).length,1)
 assert.equal(queueCareerNews(queued,[story]),queued)
})
