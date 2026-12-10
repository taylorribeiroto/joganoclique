import type { Career, NewsOutcome } from './engine.ts'
import { capturePressChanges, collectPressFacts, pressFactForNews, type PressFact } from './press-facts.ts'

const transferAccepted=/^(?:assinar com |ir por empréstimo|retornar ao |voltar ao )/i
const firstRoundPublicAffairs=/^(?:polemica-|story-vida-publica-(?:presidencia-pais|presidente-clube|organizada|jornal-inventa|trair-relacao))/i
const pressAction=/^(?:publicar|confirmar|assumir|processar|aparecer|confrontar|revelar|dar entrevista|declarar|falar em público|participar)/i
const pressExposure=(n:NewsOutcome)=>Math.abs(n.press?.impacts?.find(i=>i.key==='exposure')?.delta??0)
const amount=(n?:number)=>Number.isFinite(n)?n!:0
const uniqueNews=(c:Career)=>[...new Map([...(c.newsArchive??[]),...(c.pendingNews?[c.pendingNews]:[]),...(c.newsQueue??[])].map(n=>[n.id,n])).values()]

export function editorialNewsScore(news:NewsOutcome,fact:PressFact):number{
 if(news.eventId==='naturalizacao-esportiva')return /^Naturalizar-se em /i.test(news.choice)?88:0
 if(fact.kind==='retirement')return 100
 if(news.eventId==='veterano-temporada'&&/^Fim de carreira/.test(news.headline))return 100
 if(fact.kind==='selection')return 95
 if(fact.kind==='award')return 90
 // The transfer ID is also used when staying or declining. Do not turn those into signings.
 if(fact.kind==='transfer'&&transferAccepted.test(news.choice))return 92
 if(news.injury)return 84
 if(fact.kind==='sponsor'&&amount(news.sponsorBonus)>=50_000)return 72
 if(news.eventId==='patrocinio'&&amount(news.sponsorBonus)>0&&!/^recusar/i.test(news.choice))return 68
 if(news.eventId.startsWith('podcast-question-')&&pressExposure(news)>=4&&(fact.fame??0)>=45)return 54
 if(firstRoundPublicAffairs.test(news.eventId)&&pressAction.test(news.choice)&&
    (pressExposure(news)>=4||news.tone==='ruim'))return 60
 if(news.edition==='polemica'&&(fact.fame??0)>=60&&pressExposure(news)>=4&&
    !/^(recusar|evitar|proteger|não|ignorar|ficar em casa)/i.test(news.choice))return 59
 // Club arguments, ordinary short interviews, declined invitations and choices of training
 // are still in the consequence and private diary, not in a newspaper.
 return 0
}

function generatedScore(fact:PressFact):number{
 switch(fact.kind){
  case 'retirement':return 100
  case 'selection':return 95
  case 'award':return 90
  case 'relegation':return 89
  case 'title':return 88
  case 'debut':return 83
  case 'match-win':case 'match-draw':case 'match-loss':{
   // A score is no editorial event on its own. Report standout contribution or a blowout.
   const score=fact.details?.score
   return (fact.details?.playerGoals??0)>=2||(score&&Math.abs(score.home-score.away)>=4)?57:0
  }
  case 'market-value':{
   const value=fact.impacts.find(i=>i.key==='market')
   return value&&Math.abs(value.delta)>=250_000&&Math.abs(value.delta)/Math.max(1,value.before)>=.5?53:0
  }
  default:return 0
 }
}
const priority=(fact:PressFact)=>fact.news?editorialNewsScore(fact.news,fact):generatedScore(fact)

/** The newspaper is editorial. The player diary and original simulation history stay complete. */
export function collectEditorialFacts(c:Career):PressFact[]{
 const used=new Set<string>()
 return collectPressFacts(c).filter(fact=>{
  if(!priority(fact))return false
  const key=[fact.kind,fact.season,fact.club,fact.headline.normalize('NFC').trim().toLowerCase()].join('|')
  if(used.has(key))return false
  used.add(key)
  return true
 })
}

function turnCandidates(before:Career,after:Career):PressFact[]{
 const already=new Set(uniqueNews(before).map(n=>n.id))
 const fresh=uniqueNews(after).filter(n=>!already.has(n.id)).map(n=>pressFactForNews(after,n))
 if(after.year===before.year&&!after.completed)return fresh
 // Actual titles/relegations/debut are material even if the original queue has only a choice result.
 const generated=collectPressFacts(after).filter(n=>!n.news&&
  ((n.season===after.year&&['title','relegation','debut'].includes(n.kind))||(n.kind==='retirement'&&!before.completed)))
 return [...fresh,...generated]
}
function best(facts:PressFact[],lastKind?:PressFact['kind']){
 return facts.map(fact=>({fact,score:priority(fact)})).filter(x=>x.score>0)
  .sort((a,b)=>(b.score-(b.fact.kind===lastKind?6:0))-(a.score-(a.fact.kind===lastKind?6:0))||
   a.fact.id.localeCompare(b.fact.id))[0]?.fact
}

export function stampDecisionPresentation(before:Career,after:Career,confirmedProfessional=false):Career{
 if(before===after||before.seed!==after.seed)return after
 const pending=after.pendingNews
 if(!confirmedProfessional&&(!pending||pending.id===before.pendingNews?.id))return after
 const previous=before.decisionPresentation
 const at=(previous?.at??0)+1
 const previousPress=previous?.lastAt??-2
 const candidates=turnCandidates(before,after)
 const story=at-previousPress>=2?best(candidates,previous?.lastKind):undefined
 return {...after,decisionPresentation:{at,lastAt:story?at:previousPress,lastKind:story?.kind??previous?.lastKind,
  resultId:pending?.id,storyKey:story?.id,seasonClosed:after.year>before.year||undefined,impacts:capturePressChanges(before,after)}}
}

export function currentEditorialStory(c:Career,result?:NewsOutcome):PressFact|undefined{
 const state=c.decisionPresentation
 if(state&&result&&state.resultId!==result.id)return
 if(state?.storyKey)return collectEditorialFacts(c).find(f=>f.id===state.storyKey)
 if(state||!result)return
 // Old saves stopped on a result before this release.
 return best([result,...(c.newsQueue??[])].map(n=>pressFactForNews(c,n)))
}
