import {ArrowRight,CalendarDays,Handshake,LockKeyhole} from 'lucide-react'
import type {Career} from './engine'
import type {CommercialScene} from './commercial-event-stories'
import {commercialWindowCard,type CommercialSection} from './commercial-window-card'
import './commercial-window-card.css'

const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
const plain=new Intl.NumberFormat('pt-BR')

export default function CommercialWindowCard({career,campaign,paused,onOpen,onDismiss}:{
 career:Career;campaign?:CommercialScene;paused?:boolean;
 onOpen:(section:CommercialSection)=>void;onDismiss?:()=>void;
}){
 const card=commercialWindowCard(career,campaign,paused)
 if(!card)return null
 const offers=card.status==='offers'
 const prominent=offers||card.status==='campaign'
 const intro=offers&&card.firstInvitation&&!card.paused
 const headline=offers
  ? intro?'Marcas querem patrocinar você':card.available===1?'1 proposta de patrocínio':plain.format(card.available)+' propostas de patrocínio'
  : card.status==='campaign'?'Compromisso com patrocinador'
  : card.status==='restricted'?'Propostas com restrições'
  : card.status==='contract'?'Contrato comercial ativo'
  : card.status==='academy'?'Nenhuma proposta na base':'Sem propostas nesta temporada'
 const section:CommercialSection=offers||card.status==='restricted'?'offers':'overview'
 const action=offers?(card.paused?'Consultar propostas':'Ver propostas')
  :card.status==='restricted'?'Ver condições':card.status==='campaign'?'Abrir agenda':'Ver patrocínios'
 return <aside className="vc-commercial-window" data-state={card.status} data-highlight={prominent||undefined} aria-label="Janela comercial de patrocínios">
  <header>
   <span><Handshake size={17} aria-hidden="true"/> Patrocínios</span>
   <small><CalendarDays size={13} aria-hidden="true"/> Temporada {card.season}{offers?(card.paused?' · Negociação pausada':' · Janela aberta'):''}</small>
  </header>
  <div className="vc-commercial-window-main">
   <div>
    <strong>{headline}</strong>
    {offers?<p>{card.brands.join(' · ')}{card.moreBrands>0?' e mais '+plain.format(card.moreBrands):''}
      {card.brands.length>0?' · ':''}{card.maxAnnual>0?'Até '+money.format(card.maxAnnual)+'/ano':'Sem pagamento'}
      {card.renewals>0?' · Inclui renovação':''}</p>:
     card.campaign?<p>{card.campaign}</p>:
     card.status==='restricted'?<p>Confira as condições e os contratos em vigor.</p>:
     card.contract?<p>{card.contract.brand} · Até a temporada {card.contract.end}</p>:
     card.status==='academy'&&career.mode!=='rapido'?<p>Acompanhe depois do primeiro contrato profissional.</p>:
     card.status==='quiet'&&career.mode!=='rapido'?<p>A janela é reavaliada a cada temporada. Novas propostas não são garantidas.</p>:null}
   </div>
   {prominent&&<button type="button" className="vc-commercial-window-action" onClick={()=>onOpen(section)}>
    {action}<ArrowRight size={16} aria-hidden="true"/>
   </button>}
   {!prominent&&<button type="button" className="vc-commercial-window-link" onClick={()=>onOpen(section)}>
    {action}<ArrowRight size={14} aria-hidden="true"/>
   </button>}
  </div>
  {(prominent||intro)&&<footer>
   {card.paused?<span><LockKeyhole size={13} aria-hidden="true"/> Negociação pausada até concluir a etapa atual.</span>:
    offers?<span>Compare antes de encerrar a temporada.</span>:null}
   {offers&&card.campaign&&<button type="button" className="vc-commercial-window-link" onClick={()=>onOpen('overview')}>Abrir agenda</button>}
   {intro&&onDismiss&&<button type="button" className="vc-commercial-window-link" onClick={onDismiss}>Agora não</button>}
  </footer>}
 </aside>
}
