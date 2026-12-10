import { useEffect,useRef,useState } from 'react'
import { ArrowLeft,ArrowRight,Check,FileSignature,Globe2,Shield } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import type { EarlyForeignAction,EarlyForeignOffer } from './early-foreign-offer'
import './rival-offer.css'
import './career-entry.css'

const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})

export default function EarlyForeignOfferCard({proposal,onResolve}:{
 proposal:EarlyForeignOffer;onResolve:(action:EarlyForeignAction)=>void
}){
 const {fromClub,currentSalary,offer,agentLabel,commission}=proposal
 const [review,setReview]=useState<EarlyForeignAction>()
 const focus=useRef<HTMLHeadingElement>(null)
 const prior=useRef<HTMLButtonElement|null>(null)
 const guard=useRef(false)
 const salaryDelta=offer.salary-currentSalary
 useEffect(()=>{
  if(review)focus.current?.focus()
  else prior.current?.focus()
 },[review])
 function submit(){
  if(!review||guard.current)return
  guard.current=true
  onResolve(review)
 }
 return <section className="vc-rival vc-early-foreign" aria-label="Primeira proposta no exterior">
  <header className="vc-rival-header">
   <p className="vc-rival-kicker"><Globe2 size={15} aria-hidden="true"/> Mercado · Começo de carreira</p>
   <h2>Uma proposta para jogar no exterior</h2>
   <p className="vc-rival-story">Outro empresário procurou você com um contrato do {offer.club}, em {offer.country}. Para assinar, você muda de clube e passa a trabalhar com esse representante.</p>
  </header>
  <div className="vc-rival-matchup" role="group" aria-label="Seu clube e o destino">
   <div className="vc-rival-club">
    <span className="vc-rival-club-label">Seu clube</span><CraqueCrest name={fromClub} size={40}/>
    <strong>{fromClub}</strong><span className="vc-rival-money">{money.format(currentSalary)}<small>/mês</small></span>
   </div>
   <span className="vc-rival-versus" aria-hidden="true"><ArrowRight size={15}/></span>
   <div className="vc-rival-club is-offer">
    <span className="vc-rival-club-label">{offer.country}</span><CraqueCrest name={offer.club} size={40}/>
    <strong>{offer.club}</strong><span className="vc-rival-money">{money.format(offer.salary)}<small>/mês</small></span>
    <small className="vc-early-league">{offer.league}</small>
   </div>
   <p className={'vc-rival-delta '+(salaryDelta>0?'is-up':salaryDelta<0?'is-down':'')}>
    {salaryDelta===0?'Mesmo salário mensal':money.format(Math.abs(salaryDelta))+(salaryDelta>0?' a mais':' a menos')+' por mês'}
   </p>
  </div>
  <dl className="vc-rival-terms" aria-label="Termos da proposta internacional">
   <div><dt>Duração</dt><dd>{offer.seasons} temporadas</dd></div>
   <div><dt>Papel previsto</dt><dd>{offer.projectedRole}</dd><small>Sem titularidade garantida</small></div>
   <div><dt>Luvas líquidas</dt><dd>{money.format(offer.bonus-commission)}</dd><small>Após a comissão</small></div>
   <div><dt>Novo representante</dt><dd>{agentLabel}</dd></div>
  </dl>
  <p className="vc-rival-interest">Seu histórico e os jogos anteriores ficam no diário. Ficar mantém o contrato e o empresário atuais.</p>
  {review?<section className="vc-rival-review" aria-label="Revisão da proposta internacional">
   <h3 ref={focus} tabIndex={-1}>{review==='accept'?'Confirmar novo clube e empresário?':'Confirmar que vai ficar?'}</h3>
   <p>{review==='accept'?'Você troca de representante e passa a defender o '+offer.club+' já na próxima rodada simulada.':
    'Você recusa a proposta do '+offer.club+' e continua com seu clube e empresário atuais.'}</p>
   <div className="vc-rival-actions">
    <button type="button" className="is-primary" onClick={submit}><Check size={16} aria-hidden="true"/>{review==='accept'?'Confirmar transferência':'Confirmar permanência'}</button>
    <button type="button" className="is-secondary" onClick={()=>setReview(undefined)}><ArrowLeft size={15} aria-hidden="true"/> Voltar à proposta</button>
   </div>
  </section>:<div className="vc-rival-actions" role="group" aria-label="Escolher como responder à proposta">
   <button type="button" className="is-primary" onClick={event=>{prior.current=event.currentTarget;setReview('accept')}}><FileSignature size={15} aria-hidden="true"/> Revisar e aceitar</button>
   <button type="button" className="is-secondary" onClick={event=>{prior.current=event.currentTarget;setReview('decline')}}><Shield size={15} aria-hidden="true"/> Recusar e ficar</button>
  </div>}
  <p className="vc-rival-note">Valores fictícios do jogo em reais. Nada muda antes de confirmar.</p>
 </section>
}
