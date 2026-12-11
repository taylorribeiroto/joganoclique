import { acknowledgeNews, type Career, type NewsOutcome } from './engine.ts'
import { currentEditorialStory,opensEditorialStoryAutomatically,queuedImportantHeadline } from './press-pacing.ts'

const personalResult=(c:Career,news:NewsOutcome)=>
 c.mode==='rapido'&&c.rapidPersonalSeason===c.year+1&&news.id.startsWith(c.seed+'-diario-')&&
 (news.id===c.seed+'-diario-'+(-100-c.year)||c.year<=1&&news.id===c.seed+'-diario--1')

export function enableRapidPacing(c:Career):Career{
 return c.mode==='rapido'&&c.decisionLimit===17&&!c.completed&&c.rapidPacingVersion!==1?{...c,rapidPacingVersion:1}:c
}

function inlineCompactReceipt(c:Career,news:NewsOutcome){
 const story=currentEditorialStory(c,news)
 const material=story&&opensEditorialStoryAutomatically(story)
 return !material&&!news.injury&&news.edition!=='polemica'&&!news.clubArrival&&!queuedImportantHeadline(c,news)&&
  !c.decisionPresentation?.teamTitles?.length&&
  !/^(conduta-antidoping-|boletim-medico-|rapido-dispensa)/.test(news.eventId)
}

/** Fold the ordinary personal confirmation into the next screen without replaying a turn. */
export function inlineRapidPersonalResult(before:Career,after:Career):Career{
 const news=after.pendingNews
 const opening=after.year>before.year?enableRapidPacing(after):after
 if(!news||news.id===before.pendingNews?.id||
  after.newsQueue?.length||after.pendingFixture||after.pendingGoalMoment||after.pendingPostMatchPress)return opening
 if(before.rapidPacingVersion===1&&inlineCompactReceipt(after,news))return acknowledgeNews(opening)
 if(before.rapidPersonalSeason===after.rapidPersonalSeason||!personalResult(after,news)||after.pendingMarket||
  news.injury||news.edition==='polemica'||news.clubArrival||queuedImportantHeadline(after,news)||
  after.decisionPresentation?.storyKey)return opening
 return acknowledgeNews(opening)
}

export function rapidPersonalReceipt(c:Career):NewsOutcome|undefined{
 if(c.pendingNews||c.completed||!c.decisionPresentation?.resultId)return
 const news=c.newsArchive?.find(n=>n.id===c.decisionPresentation?.resultId)
 return news&&(personalResult(c,news)||c.rapidPacingVersion===1&&inlineCompactReceipt(c,news))?news:undefined
}


export function rapidRoutineExamReceipt(c:Career):NewsOutcome|undefined{
 if(c.completed||c.rapidPacingVersion!==1)return
 const prefix=c.seed+'-controle-negativo-'
 return c.newsArchive?.find(n=>n.id===prefix+(c.year+1))??c.newsArchive?.find(n=>n.id===prefix+c.year)
}
