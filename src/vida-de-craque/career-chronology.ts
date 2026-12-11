import { CAREER_BALANCE } from './career-balance.ts'
import type { Career, Event, SeasonSummary } from './engine.ts'

export const CHRONOLOGY_BALANCE=CAREER_BALANCE.chronology

export const FIRST_PRO_CONTRACT='primeiro-contrato'
export function activateCareerChronology(c:Career):Career{
 if(c.chronologyVersion===1||c.completed)return c
 // Grandfather real moves, existing senior calendars and a window already visible
 // in an old save. Never create a fake retroactive choice or rewrite a season.
 const signed=c.age>=CHRONOLOGY_BALANCE.legacySeniorAge||c.earlyForeignDecision==='signed'||
  (c.clubPath?.length??0)>1||!!c.pendingMarket||
  c.newsArchive?.some(x=>x.eventId===FIRST_PRO_CONTRACT)||
  c.history.some(h=>h.title==='O primeiro contrato profissional')
 return {...c,chronologyVersion:1,...(signed?{professionalContractSeason:Math.max(1,c.year)}:{})}
}
export const marketOpenForProfessional=(c:Career)=>c.chronologyVersion!==1||c.professionalContractSeason!==undefined
export const firstContractDue=(c:Career)=>c.chronologyVersion===1&&!c.completed&&
 c.professionalContractSeason===undefined&&c.age>=CHRONOLOGY_BALANCE.officialContractAge
export function applyFirstContract(c:Career,eventId:string):Partial<Career>{
 return eventId===FIRST_PRO_CONTRACT&&c.chronologyVersion===1&&c.professionalContractSeason===undefined?
  {professionalContractSeason:c.year+1}: {}
}
export function chronologyStageAllows(c:Career,e:Pick<Event,'id'>){
 if(c.chronologyVersion!==1)return true
 if(e.id===FIRST_PRO_CONTRACT)return firstContractDue(c)
 if(e.id==='sub-20'||e.id.startsWith('base-')||e.id.startsWith('var-base-'))
  return c.professionalContractSeason===undefined&&c.age<CHRONOLOGY_BALANCE.legacySeniorAge
 return true
}
export function seasonSquadTrack(c:Career,season=c.year+1):SeasonSummary['squadTrack']{
 if(c.chronologyVersion!==1)return
 return c.professionalContractSeason!==undefined&&c.professionalContractSeason<=season?'senior':'academy'
}
export function closedSeasonForPhase(c:Pick<Career,'year'|'phase'>,nextPhase:number,steps:number){
 // Only a scheduled season boundary advances age. Never jump a year twice
 // or roll back already closed seasons from an old save.
 const scheduled=Math.floor(nextPhase*CHRONOLOGY_BALANCE.regularSeasons/steps)
 return scheduled>c.year?c.year+1:c.year
}
export function ageAfterSeason(c:Pick<Career,'startAge'|'year'|'age'>,year:number){
 // Preserve the age already stored in older careers. One new closed season
 // adds exactly one year, even when a legacy save deviates from startAge+year.
 return c.age+Math.max(0,year-c.year)
}
export function careerUiSeason(c:Career){
 // The season window may already be prepared for the next year while a
 // consequence, goal celebration or interview still refers to the last one.
 return c.pendingFixture?.season??c.pendingGoalMoment?.season??c.pendingPostMatchPress?.season??
  c.pendingNews?.press?.season??c.pendingMarket?.season??Math.max(1,c.completed?c.year:c.year+1)
}

export function careerUiAge(c:Career){
 if(c.completed)return c.age
 if(c.pendingFixture||c.pendingGoalMoment||c.pendingPostMatchPress||c.pendingNews||c.pendingMarket){
  const season=careerUiSeason(c)
  return c.seasonHistory?.find(s=>s.season===season)?.age??c.age
 }
 return c.age
}
