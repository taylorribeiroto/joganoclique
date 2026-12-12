import {activeClubArrival,type ClubArrival} from './club-arrival.ts'
import {clubByName} from './clubs.ts'
import {commercialWindowCard} from './commercial-window-card.ts'
import {eligibleMarketOffers,type Career} from './engine.ts'
import {familyRelocationView} from './family-relocation.ts'

export const FAMILY_RELOCATION_FOCUS='vc-family-relocation'
export type CareerOpportunity={kind:'market'|'sponsors';label:string}

export function familyRelocationShortcut(career:Career,arrival?:ClubArrival):boolean{
 const plan=familyRelocationView(career)
 if(!plan?.choices.some(choice=>!choice.reason))return false
 if(arrival===undefined)return true
 const confirmed=activeClubArrival(career,arrival)
 if(!confirmed)return false
 const from=clubByName(confirmed.from)?.country,to=clubByName(confirmed.club)?.country
 // An old/different-club article or a domestic transfer must not advertise a move.
 return !!from&&!!to&&from!==to&&to===plan.to
}

export function receiptOpportunity(career:Career,marketIsNext:boolean,paused=false):CareerOpportunity|undefined{
 if(paused||career.completed||career.pendingFixture||career.pendingGoalMoment||career.pendingPostMatchPress||career.pendingRoleDecision)return
 if(marketIsNext&&career.pendingMarket){
  const offers=eligibleMarketOffers(career)
  if(offers.length)return {kind:'market',label:offers.length===1?'Ver proposta de contrato':'Ver propostas de contrato'}
 }
 // Use the real pending offer state. The general panel can forecast future offers;
 // the receipt shortcut only points at a window already opened and not blocked.
 if(career.pendingMarket||career.commercial?.window?.season!==career.year+1)return
 const commercial=commercialWindowCard(career)
 if(commercial?.status==='offers'&&!commercial.paused)
  return {kind:'sponsors',label:commercial.available===1?'Ver proposta de patrocínio':'Ver propostas de patrocínio'}
}
