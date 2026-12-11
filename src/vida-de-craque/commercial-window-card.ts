import {commercialBrand} from './commercial-brands.ts'
import type {CommercialScene} from './commercial-event-stories.ts'
import {sponsorshipPanelView,type CommercialCareer} from './commercial-sponsorship.ts'

export type CommercialSection='overview'|'offers'
export function commercialWindowCard(career:CommercialCareer,campaign?:Pick<CommercialScene,'title'>,paused=false){
 if(career.completed)return
 // A Central lê a mesma janela que o painel usa. Não abre novas propostas nem muda o save.
 const view=sponsorshipPanelView(career)
 const available=view.offers.filter(offer=>!offer.blocked)
 const names=[...new Set(available.flatMap(offer=>commercialBrand(offer.brandId)?.name??[]))]
 const contract=view.contracts.find(row=>row.slot==='principal')??view.contracts[0]
 const brand=contract&&commercialBrand(contract.brandId)?.name
 const academy=career.chronologyVersion===1&&(career.professionalContractSeason??Infinity)>view.season
 return {
  season:view.season,
  status:available.length?'offers':campaign?'campaign':view.offers.length?'restricted':contract?'contract':academy?'academy':'quiet',
  available:available.length,brands:names.slice(0,2),moreBrands:Math.max(0,names.length-2),
  maxAnnual:available.length?Math.max(...available.map(o=>o.terms.annual)):0,
  renewals:available.filter(o=>o.kind==='renovacao').length,
  firstInvitation:view.welcomePending,
  paused:paused||!!view.blocked,
  campaign:campaign?.title,
  contract:contract&&brand?{brand,end:contract.endSeason}:undefined,
 } as const
}
