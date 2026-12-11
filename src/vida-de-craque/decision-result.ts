import {isPrivateSocialDecision} from './private-social-event.ts'
import type {Career} from './engine.ts'
import {acknowledgeKeepingClubArrivals} from './club-arrival.ts'
import {queuedImportantHeadline} from './press-pacing.ts'

/** The same transition can produce both a consequence and several newspaper editions. */
export function isSecondaryEdition(career:Career):boolean{
 const result=career.decisionPresentation?.resultId
 return !!result&&!!career.pendingNews&&!isPrivateSocialDecision(career.pendingNews.eventId)&&result!==career.pendingNews.id
}

export function finishDecisionResult(career:Career):Career{
 const advanced=acknowledgeKeepingClubArrivals(career,edition=>queuedImportantHeadline(career,edition))
 if(!advanced.pendingNews||!career.pendingNews||advanced===career||career.decisionPresentation?.resultId)return advanced
 // Saves from before the presentation ledger can still have secondary editions after the result.
 const previous=career.decisionPresentation
 return {...advanced,decisionPresentation:{at:previous?.at??1,lastAt:previous?.lastAt??-2,
  impacts:previous?.impacts??[],resultId:career.pendingNews.id}}
}

export function professionalResultKey(career:Career,atDecision:number,outcome=''):string{
 // Automatic rounds can add a real medical/match outcome without consuming a decision.
 let hash=2166136261
 for(const ch of outcome)hash=Math.imul(hash^ch.charCodeAt(0),16777619)
 return 'resultado:'+career.seed+':'+atDecision+':'+(hash>>>0).toString(36)
}
