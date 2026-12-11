import { acknowledgeNews, type Career, type NewsOutcome } from './engine.ts'
import { queuedImportantHeadline } from './press-pacing.ts'

const personalResult=(c:Career,news:NewsOutcome)=>
 c.mode==='rapido'&&c.rapidPersonalSeason===c.year+1&&news.id.startsWith(c.seed+'-diario-')&&
 (news.id===c.seed+'-diario-'+(-100-c.year)||c.year<=1&&news.id===c.seed+'-diario--1')

/** Fold the ordinary personal confirmation into the next screen without replaying a turn. */
export function inlineRapidPersonalResult(before:Career,after:Career):Career{
 const news=after.pendingNews
 if(before.rapidPersonalSeason===after.rapidPersonalSeason||!news||!personalResult(after,news)||
  after.newsQueue?.length||after.pendingFixture||after.pendingMarket||after.pendingGoalMoment||after.pendingPostMatchPress||
  news.injury||news.edition==='polemica'||news.clubArrival||queuedImportantHeadline(after,news)||
  after.decisionPresentation?.storyKey)return after
 return acknowledgeNews(after)
}

export function rapidPersonalReceipt(c:Career):NewsOutcome|undefined{
 if(c.pendingNews||c.completed||!c.decisionPresentation?.resultId)return
 const news=c.newsArchive?.find(n=>n.id===c.decisionPresentation?.resultId)
 return news&&personalResult(c,news)?news:undefined
}
