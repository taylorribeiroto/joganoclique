import type { Career, NewsOutcome } from './engine.ts'
import { NEWS_LIMIT } from './engine.ts'
import { applyPostMatchPress, POST_MATCH_PRESS } from './post-match-press.ts'
import { newTeamTitles } from './trophy-moment.ts'
import { isCurrentClubArrival } from './club-arrival.ts'
import { capturePressChanges, collectPressFacts, pressFactForNews, publishablePressNews, type PressFact } from './press-facts.ts'
import { familyChoicePublic } from './family-events.ts'
import { archiveHeadline } from './headline-archive.ts'

const transferAccepted=/^(?:assinar com |ir por empréstimo|retornar ao |voltar ao )/i
const firstRoundPublicAffairs=/^(?:polemica-|story-vida-publica-(?:presidencia-pais|presidente-clube|organizada|jornal-inventa|trair-relacao))/i
const pressAction=/^(?:publicar|confirmar|assumir|processar|aparecer|confrontar|revelar|dar entrevista|declarar|falar em público|participar)/i
const pressExposure=(n:NewsOutcome)=>Math.abs(n.press?.impacts?.find(i=>i.key==='exposure')?.delta??0)
const publicImpact=(f:PressFact)=>f.impacts.some(i=>(
 i.key==='exposure'||i.key==='reputation'||i.key==='coach'||i.key==='fans')&&Math.abs(i.delta)>=4)
const publicInterview=(n:NewsOutcome)=>
 (n.eventId==='midia'&&/^(?:Assumir responsabilidade|Comprar a briga)$/i.test(n.choice))||
 (n.eventId==='story-vida-publica-entrevista-tradutor'&&/^Gravar uma nova explicação em vídeo$/i.test(n.choice))
const amount=(n?:number)=>Number.isFinite(n)?n!:0
const uniqueNews=(c:Career)=>[...new Map([...(c.newsArchive??[]),...(c.pendingNews?[c.pendingNews]:[]),...(c.newsQueue??[])].map(n=>[n.id,n])).values()]

export function editorialNewsScore(news:NewsOutcome,fact:PressFact):number{
 // A published encounter is its own story, not a repeat of the previous political or club edition.
 if(fact.details?.publicEncounter)return 79
 const commercial=fact.details?.sponsorStory
 // The engine records only public commercial events; the diary retains private offers.
 if(commercial)return {signed:70,renewed:63,ended:68,campaign:62,refused:59,crisis:72,renegotiated:63}[commercial.action]
 if(fact.editorial==='doping'||fact.editorial==='antidopingInvestigacao'||fact.editorial==='antidopingMedicacao'||fact.editorial==='expulsao')return 96
 if(fact.editorial==='transferencia')return 92
 if(fact.editorial==='aposentadoria')return 100
 if(fact.editorial==='lesao')return 84
 if(fact.editorial)return 76
 if(fact.radar)return 53
 if(news.eventId.startsWith('vida-ligada-familia-'))return familyChoicePublic(news.eventId,news.choice)?53:0
 if(news.eventId===POST_MATCH_PRESS)return news.press?.scope==='transition'&&news.press.round!==undefined?89:0
 if(news.eventId==='naturalizacao-esportiva')return /^Naturalizar-se em /i.test(news.choice)?88:0
 if(fact.kind==='retirement')return 100
 if(news.eventId==='veterano-temporada'&&/^Fim de carreira/.test(news.headline))return 100
 if(fact.kind==='selection')return 95
 if(fact.kind==='national-match')return 94
 if(fact.kind==='award')return 90
 // The transfer ID is also used when staying or declining. Do not turn those into signings.
 if(fact.kind==='transfer'&&transferAccepted.test(news.choice))return 92
 if(news.injury)return 84
 if(fact.kind==='sponsor'&&amount(news.sponsorBonus)>=50_000)return 72
 if(news.eventId==='patrocinio'&&amount(news.sponsorBonus)>0&&!/^recusar/i.test(news.choice))return 68
 if(news.eventId==='patrocinio-chuteira'&&amount(news.sponsorBonus)>0&&!/^recusar/i.test(news.choice))return 67
 if(news.eventId==='dil-contrato-salario-atrasado'&&/^Cobrar publicamente$/i.test(news.choice)&&publicImpact(fact))return 62
 if(/^rapido-(?:vida|marco)-/.test(news.eventId)&&news.edition==='polemica'&&pressExposure(news)>=3)return 57
 if(publicInterview(news)&&publicImpact(fact))return 57
 const recovery=fact.impacts.find(i=>i.key==='recovery')
 if(fact.kind==='injury'&&recovery&&recovery.before>0&&recovery.after===0)return 65
 if(news.eventId.startsWith('podcast-question-')&&publicImpact(fact)&&(fact.fame??0)>=20)return 54
 if(firstRoundPublicAffairs.test(news.eventId)&&pressAction.test(news.choice)&&
    (pressExposure(news)>=4||news.tone==='ruim'))return 60
 if(news.edition==='polemica'&&(fact.fame??0)>=50&&pressExposure(news)>=4&&
    !/^(recusar|evitar|proteger|não|ignorar|ficar em casa)/i.test(news.choice))return 59
 // Private club arguments, routine interviews, declined invitations and choices of training
 // are still in the consequence and private diary, not in a newspaper.
 return 0
}

function generatedScore(fact:PressFact):number{
 if(fact.editorial==='investimentoQuebra')return 75
 switch(fact.kind){
  case 'retirement':return 100
  case 'selection':return 95
  case 'award':return 90
  case 'relegation':return 89
  case 'title':return 88
  case 'debut':return 83
  case 'first-goal':return 85
  case 'match-win':case 'match-draw':case 'match-loss':{
   // Only concluded matches from the simulator reach this adapter. A named rivalry, a
   // standout player contribution or a clear blowout is material; ordinary 1–0 isn't.
   const score=fact.details?.score
   if(!score)return 0
   if(fact.details?.featured)return 97
   if(fact.details?.rivalry)return 86
   return ((fact.details?.playerGoals??0)+(fact.details?.playerAssists??0))>=2||Math.abs(score.home-score.away)>=3?64:0
  }
  case 'strong-form':case 'weak-form':{
   // Don't turn ordinary seasonal wrap-ups or tiny samples into headlines.
   const data=fact.details
   const note=data?.averageRating
   if(note===undefined||(data?.matches??0)<8||(data?.minutes??0)<360)return 0
   return (fact.kind==='strong-form'&&note>=8)||(fact.kind==='weak-form'&&note<=5.9)?58:0
  }
  case 'market-value':{
   const value=fact.impacts.find(i=>i.key==='market')
   return value&&Math.abs(value.delta)>=250_000&&Math.abs(value.delta)/Math.max(1,value.before)>=.5?53:0
  }
  default:return 0
 }
}
const priority=(fact:PressFact)=>fact.archived?72:fact.news?editorialNewsScore(fact.news,fact):generatedScore(fact)

/** Reserve unsolicited editions for actual milestones and material results, not every archive story. */
export function opensEditorialStoryAutomatically(fact:PressFact):boolean{
 if(!priority(fact))return false
 if(fact.details?.publicEncounter)return true
 if(fact.editorial&&['doping','antidopingInvestigacao','antidopingInocente','antidopingMedicacao','golDecisivo','expulsao','investimentoQuebra'].includes(fact.editorial))return true
 if(fact.news?.eventId===POST_MATCH_PRESS)return true
 if(matchFact(fact))return !!fact.details?.score
 if(fact.kind==='sponsor')return amount(fact.details?.bonus)>=50_000
 if(fact.kind==='injury')return !!fact.news?.injury
 if(fact.kind==='controversy'||fact.kind==='relationship')return !!fact.news&&pressExposure(fact.news)>=7
 return ['title','relegation','debut','first-goal','retirement','transfer','selection','national-match','award','naturalization'].includes(fact.kind)
}
function breaksEditorialSpacing(fact:PressFact):boolean{
 return opensEditorialStoryAutomatically(fact)&&(!matchFact(fact)||!!fact.details?.featured)&&
  !['injury','controversy','relationship'].includes(fact.kind)
}

/** The newspaper is editorial. The player diary and original simulation history stay complete. */
export function collectEditorialFacts(c:Career):PressFact[]{
 const used=new Set<string>()
 return collectPressFacts(c).filter(fact=>{
  // Enquanto o atleta ainda escolhe a comemoração, o jornal não antecipa a rodada recém-jogada.
  const owed=c.pendingPostMatchPress?.season??c.pendingGoalMoment?.season
  if(fact.season===owed&&(matchFact(fact)||fact.news?.eventId.startsWith('campo-marco-')||fact.kind==='first-goal'))return false
  if(!priority(fact))return false
  const key=matchFact(fact)||fact.editorial||fact.radar||fact.details?.sponsorStory?fact.id:[fact.kind,fact.season,fact.club,fact.headline.normalize('NFC').trim().toLowerCase()].join('|')
  if(used.has(key))return false
  used.add(key)
  return true
 })
}


/** Old local/account saves stay compatible. Copy only real public news that fell off
 * a rolling source. Do not duplicate existing full records or increase the save cap. */
export function preserveCareerHeadlines(before:Career,after:Career):Career{
 if(before===after||before.seed!==after.seed)return after
 const present=new Set(uniqueNews(after).map(n=>n.id+'|'+n.choice))
 const newPublic=new Set(after.publicLife?.stories.filter(s=>s.published).map(s=>s.id))
 const newMatches=new Set([...(after.pressMatches??[]),...(after.matchHistory??[])].map(m=>[m.season,m.opponent,m.scoreUs,m.scoreThem,'round' in m?m.round:''].join('|')))
 const missingNews=uniqueNews(before).some(n=>!present.has(n.id+'|'+n.choice)&&publishablePressNews(before,n))
 const missingPublic=before.publicLife?.stories.some(s=>s.published&&!newPublic.has(s.id))
 const missingMatch=[...(before.pressMatches??[]),...(before.matchHistory??[])].some(m=>
  !newMatches.has([m.season,m.opponent,m.scoreUs,m.scoreThem,'round' in m?m.round:''].join('|')))
 if(!missingNews&&!missingPublic&&!missingMatch)return after
 const stored=new Map((after.headlineArchive??before.headlineArchive??[]).map(row=>[row[0],row]))
 const here=new Set(collectPressFacts(after).map(f=>f.id))
 let changed=false
 for(const f of collectEditorialFacts(before)){
  if(!(f.news||matchFact(f))||here.has(f.id)||stored.has(f.id))continue
  stored.set(f.id,archiveHeadline(f));changed=true
 }
 return changed?{...after,headlineArchive:[...stored.values()]}:after
}

/** One timeline for the dashboard, archive and the main Media tab: newest facts first, not loudest. */
export function collectCareerHeadlines(c:Career):PressFact[]{
 return collectEditorialFacts(c).sort((a,b)=>b.season-a.season||b.age-a.age||
  (b.phase??0)-(a.phase??0)||(b.round??0)-(a.round??0)||b.seq-a.seq||a.id.localeCompare(b.id,'pt-BR'))
}

const matchFact=(f:PressFact)=>f.kind==='match-win'||f.kind==='match-draw'||f.kind==='match-loss'
const matchChanged=(before:Career,after:Career)=>before.pressMatches!==after.pressMatches||before.matchHistory!==after.matchHistory

function turnCandidates(before:Career,after:Career):PressFact[]{
 const already=new Set(uniqueNews(before).map(n=>n.id))
 const fresh=uniqueNews(after).filter(n=>!already.has(n.id)&&publishablePressNews(after,n)).map(n=>pressFactForNews(after,n))
 const seasonClosed=after.year>before.year||!!(before.pendingFixture&&!after.pendingFixture&&after.year===before.year&&
  after.seasonReports?.some(r=>r.season===after.year)&&!before.seasonReports?.some(r=>r.season===after.year))
 const newRetirement=after.completed&&!before.completed
 const newMatchRecords=matchChanged(before,after)
 if(!seasonClosed&&!newRetirement&&!newMatchRecords)return fresh
 // Select only newly recorded matches, including a highlighted round that didn't advance
 // the season. Never deduce a score from a preview or re-select an old result.
 const oldMatchIds=newMatchRecords?new Set(collectPressFacts(before).filter(matchFact).map(f=>f.id)):new Set<string>()
 const generated=collectPressFacts(after).filter(n=>!n.news&&(
  (newMatchRecords&&matchFact(n)&&!oldMatchIds.has(n.id))||
  (seasonClosed&&n.season===after.year&&(n.editorial==='investimentoQuebra'||['title','relegation','debut','strong-form','weak-form','market-value','selection','award'].includes(n.kind)||
   (n.kind==='first-goal'&&before.goals===0&&after.goals>0)))||
  (newRetirement&&n.kind==='retirement')))
 return [...fresh,...generated]
}
function best(facts:PressFact[],lastKind?:PressFact['kind']){
 const repeatedPenalty=(fact:PressFact)=>fact.kind===lastKind&&!fact.details?.featured?6:0
 return facts.map(fact=>({fact,score:priority(fact)})).filter(x=>x.score>0)
  .sort((a,b)=>(b.score-repeatedPenalty(b.fact))-(a.score-repeatedPenalty(a.fact))||
   a.fact.id.localeCompare(b.fact.id))[0]?.fact
}

export function stampDecisionPresentation(before:Career,raw:Career,confirmedProfessional=false):Career{
 if(before===raw||before.seed!==raw.seed)return raw
 const after=preserveCareerHeadlines(before,raw)
 const pending=after.pendingNews
 const candidates=turnCandidates(before,after)
 const teamTitles=newTeamTitles(before,after)
 if(!teamTitles.length&&!confirmedProfessional&&(!pending||pending.id===before.pendingNews?.id)&&
  !candidates.some(f=>matchFact(f)||f.editorial==='investimentoQuebra'))return after
 const previous=before.decisionPresentation
 const at=(previous?.at??0)+1
 const previousPress=previous?.lastAt??-2
 const major=candidates.filter(opensEditorialStoryAutomatically)
 const story=at-previousPress>=2?best(major,previous?.lastKind)??best(candidates,previous?.lastKind):
  best(major.filter(breaksEditorialSpacing),previous?.lastKind)
 return {...after,decisionPresentation:{at,lastAt:story?at:previousPress,lastKind:story?.kind??previous?.lastKind,
  resultId:pending?.id,storyKey:story?.id,seasonClosed:after.year>before.year||undefined,teamTitles:teamTitles.length?teamTitles:undefined,impacts:capturePressChanges(before,after)}}
}

export function queuedImportantHeadline(c:Career,news:NewsOutcome):boolean{
 // For secondary real editions, never drop a strong event merely because a different
 // headline won the main slot of that decision. Ordinary entries still stay in the archive.
 if(!publishablePressNews(c,news))return false
 if(news.eventId==='rapido-dispensa'&&c.pendingMarket?.dismissal?.club===news.club)return true
 const fact=pressFactForNews(c,news)
 return (fact.kind!=='transfer'||isCurrentClubArrival(c,news))&&opensEditorialStoryAutomatically(fact)
}

export function currentEditorialStory(c:Career,result?:NewsOutcome):PressFact|undefined{
 const state=c.decisionPresentation
 if(state&&result&&state.resultId!==result.id){
  // A loan return can be promoted to pending only after dismissing the season result.
  if(isCurrentClubArrival(c,result)||queuedImportantHeadline(c,result)){
   const arrival=pressFactForNews(c,result)
   if(opensEditorialStoryAutomatically(arrival))return arrival
  }
  return
 }
 if(state?.storyKey)return collectEditorialFacts(c).find(f=>f.id===state.storyKey)
 if(state||!result||!publishablePressNews(c,result))return
 // Old saves stopped on a result before this release.
 return best([result,...(c.newsQueue??[])].map(n=>pressFactForNews(c,n)))
}

/** Present the player's real quote without replaying a match decision or losing prior major editions. */
export function resolvePostMatchPress(c:Career,index:number,professional=false):{career:Career;news:NewsOutcome}{
 const submitted=applyPostMatchPress(c,index)
 const impacts=capturePressChanges(c,submitted.career)
 const news={...submitted.news,press:{...submitted.news.press!,fame:submitted.career.fame,impacts}}
 const presentation=c.decisionPresentation
 const at=(presentation?.at??0)+(professional||!presentation?1:0)
 const lead=pressFactForNews(submitted.career,news)
 const queue=professional?undefined:[...(c.pendingNews&&queuedImportantHeadline(c,c.pendingNews)?[c.pendingNews]:[]),...(c.newsQueue??[])].slice(0,8)
 return {news,career:preserveCareerHeadlines(c,{...submitted.career,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT),
  pendingNews:professional?undefined:news,newsQueue:queue?.length?queue:undefined,
  decisionPresentation:{at,lastAt:at,lastKind:lead.kind,resultId:professional?undefined:news.id,storyKey:lead.id,
   teamTitles:presentation?.teamTitles,impacts}})}
}
