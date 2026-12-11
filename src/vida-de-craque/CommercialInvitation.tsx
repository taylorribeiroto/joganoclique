import {Handshake} from 'lucide-react'
import type {Career} from './engine'
import {commercialBrand} from './commercial-brands'
import {sponsorshipPanelView} from './commercial-sponsorship'
import './rapid-money-card.css'

export default function CommercialInvitation({career,onOpen,onDismiss,disabled=false}:{
 career:Career;onOpen:()=>void;onDismiss:()=>void;disabled?:boolean
}){
 const view=sponsorshipPanelView(career)
 if(!view.welcomePending||view.blocked||disabled)return null
 const offers=view.offers.filter(offer=>!offer.blocked)
 const brands=offers.slice(0,3).flatMap(offer=>commercialBrand(offer.brandId)?.name??[])
 const more=offers.length-brands.length
 return <aside className="vc-sponsor-invitation" aria-label="Convite de patrocinador">
  <header><strong><Handshake size={18} aria-hidden="true"/> Marcas querem patrocinar você</strong></header>
  <p>{brands.join(' · ')}{more>0?' e mais '+more:''}. Você pode comparar valores e compromissos. Nada é assinado automaticamente.</p>
  <div className="vc-sponsor-invitation-actions"><button type="button" onClick={onOpen}>Ver propostas</button>
   <button type="button" onClick={onDismiss}>Agora não</button></div>
 </aside>
}
