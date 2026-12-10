import { Globe2, ShieldCheck, ArrowRight, Clock3 } from 'lucide-react'
import { FOREIGN_RESIDENCE_SEASONS, nationalTeamName, type NaturalizationAction, type NaturalizationOffer } from './national-teams'
import './naturalization-choice.css'

export default function NaturalizationChoice({offer,onChoose}:{offer:NaturalizationOffer;onChoose:(action:NaturalizationAction)=>void}){
 return <section className="vc-naturalization" aria-label="Decisão de naturalização esportiva">
  <span className="vc-natural-kicker"><Globe2 size={16} aria-hidden="true"/> Seleções · oportunidade internacional</span>
  <h2>Uma nova seleção?</h2>
  <p>Você completou <strong>{offer.seasons} temporadas seguidas em {offer.to}</strong> depois de completar 18 anos e nunca foi convocado. Quer mudar o país que pode defender?</p>
  <div className="vc-natural-options" role="group" aria-label="Escolher a seleção elegível">
   <button type="button" onClick={()=>onChoose('accept')}>
    <Globe2 size={20} aria-hidden="true"/><span><strong>Naturalizar-se em {offer.to}</strong><small>Passa a poder defender a {nationalTeamName(offer.to).replace(/^Seleção/,'seleção')}. A troca é definitiva neste save.</small></span><ArrowRight size={16} aria-hidden="true"/>
   </button>
   <button type="button" onClick={()=>onChoose('decline')}>
    <ShieldCheck size={20} aria-hidden="true"/><span><strong>Manter nacionalidade: {offer.from}</strong><small>Continua elegível pelo país escolhido. Você poderá reconsiderar depois de três temporadas, se ainda se encaixar.</small></span><ArrowRight size={16} aria-hidden="true"/>
   </button>
  </div>
  <p className="vc-natural-disclaimer"><Clock3 size={14} aria-hidden="true"/> Regra simplificada do jogo: {FOREIGN_RESIDENCE_SEASONS} temporadas completas, sem convocação prévia. Nenhuma escolha é uma convocação. As regras reais variam.</p>
 </section>
}
