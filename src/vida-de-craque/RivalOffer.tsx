import ClubProjectFields from './ClubProjectFields'
import type {Career} from './engine'
import { localMoneyReference,transferMoney } from './transfer-currency'
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleAlert, FileSignature, Handshake, Shield, Swords } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import { offerDuration } from './engine'
import type { RivalAction, RivalWindow } from './rival-transfers'
import './rival-offer.css'

type Action = RivalAction

export default function RivalOffer({ window, career, onResolve, canCounter = false }: {
 window: RivalWindow
 career?: Career
 onResolve: (action: Action) => void
 canCounter?: boolean
}) {
 const { fromClub, offer, season, currentSalary, rivalry, phaseLabel, revised, firstHalf } = window
 const offerKey = [season, fromClub, offer.id, offer.salary, offer.bonus, revised, canCounter].join('|')
 const [review, setReview] = useState<{ action: Action; key: string } | null>(null)
 const action = review?.key === offerKey ? review.action : undefined
 const sending = useRef('')
 const previouslyFocused = useRef<Action | null>(null)
 const buttonRefs = useRef<Partial<Record<Action, HTMLButtonElement | null>>>({})
 const reviewTitle = useRef<HTMLHeadingElement>(null)
 const reviewId = useId()
 const salaryDelta = currentSalary > 0 ? offer.salary - currentSalary : undefined
 const seasons = offerDuration(offer)

 useEffect(() => { if (action) reviewTitle.current?.focus() }, [action])
 useEffect(() => {
  if (!action && previouslyFocused.current) {
   buttonRefs.current[previouslyFocused.current]?.focus()
   previouslyFocused.current = null
  }
 }, [action])

 function beginReview(next: Action) {
  previouslyFocused.current = next
  setReview({ action: next, key: offerKey })
 }
 function confirm(next: Action) {
  if (sending.current === offerKey) return
  sending.current = offerKey
  previouslyFocused.current = null
  onResolve(next)
 }

 return <section className="vc-rival" aria-label="Proposta de um rival">
  <header className="vc-rival-header">
   <p className="vc-rival-kicker"><Swords size={15} aria-hidden="true"/> Mercado · {phaseLabel ?? 'Meio da temporada'} <span>Temp. {season}</span></p>
   <h2>{revised?'Nova proposta do rival':'O rival fez uma proposta'}</h2>
   <p className="vc-rival-story">{revised?offer.club+' melhorou as condições. Você ainda decide se assina ou se fica no '+fromClub+'.':offer.club+' quer tirar você do '+fromClub+' com a temporada em andamento.'}</p>
   {rivalry&&<span className="vc-rival-tag">{rivalry}</span>}
  </header>

  {firstHalf&&<div className="vc-rival-half">
   <span>Seu 1º turno · {fromClub}</span>
   <dl aria-label="Números do primeiro turno">
    <div><dt>Jogos</dt><dd>{firstHalf.matches}</dd></div>
    <div><dt>Gols</dt><dd>{firstHalf.goals}</dd></div>
    <div><dt>Assistências</dt><dd>{firstHalf.assists}</dd></div>
   </dl>
  </div>}

  <div className="vc-rival-matchup" role="group" aria-label="Comparativo dos dois clubes">
   <div className="vc-rival-club">
    <span className="vc-rival-club-label">Seu clube</span>
    <CraqueCrest name={fromClub} size={45}/>
    <strong>{fromClub}</strong>
    <span className="vc-rival-money">{currentSalary>0?<>{transferMoney(currentSalary)}<small>/mês</small></>:'Salário não registrado'}</span>
   </div>
   <span className="vc-rival-versus" aria-hidden="true"><ArrowRight size={16}/></span>
   <div className="vc-rival-club is-offer">
    <span className="vc-rival-club-label">Clube interessado</span>
    <CraqueCrest name={offer.club} size={45}/>
    <strong>{offer.club}</strong>
    <span className="vc-rival-money">{transferMoney(offer.salary)}<small>/mês</small></span>
    {localMoneyReference(offer.salary,offer.country)&&<small>{localMoneyReference(offer.salary,offer.country)} na moeda do clube</small>}
   </div>
   {salaryDelta!==undefined&&<p className={'vc-rival-delta '+(salaryDelta>0?'is-up':salaryDelta<0?'is-down':'')}>
    {salaryDelta===0?'Mesmo salário mensal':transferMoney(Math.abs(salaryDelta))+(salaryDelta>0?' a mais':' a menos')+' por mês'}
   </p>}
  </div>

  <dl className="vc-rival-terms" aria-label="Termos da proposta">
   <div><dt>Luvas para você</dt><dd>{offer.bonus>0?transferMoney(offer.bonus):'Sem luvas'}</dd>{offer.bonus>0&&<small>Valor bruto, antes da comissão</small>}</div>
   <div><dt>Taxa para seu clube</dt><dd>{(offer.fee??0)>0?transferMoney(offer.fee??0):'Sem taxa'}</dd><small>Não entra no seu caixa</small></div>
   <div><dt>Duração do contrato</dt><dd>{seasons} {seasons===1?'temporada':'temporadas'}</dd></div>
   <div><dt>Papel previsto</dt><dd>{offer.projectedRole??'Disputa por vaga'}</dd></div>
   {career&&<ClubProjectFields career={career} offer={offer} windowSeason={season}/>}
  </dl>
  {window.oldTeammate&&<p className="vc-rival-interest"><strong>Um rosto conhecido:</strong> {window.oldTeammate.name} ainda joga ali. {window.oldTeammate.trust>=65?'A relação de vocês ajuda seu empresário na contraproposta.':window.oldTeammate.trust<40?'O atrito anterior torna a contraproposta mais difícil.':'O reencontro não muda as condições da oferta.'}</p>}
  {offer.interest&&<p className="vc-rival-interest">{offer.interest}</p>}
  <div className="vc-rival-stakes"><CircleAlert size={16} aria-hidden="true"/><div><strong>Como a torcida pode reagir</strong>
   <p>Ir para o rival dá exposição, mas pode desgastar sua imagem com a torcida atual. Ficar reforça seu vínculo com o clube. Não há garantia de titularidade.</p>
  </div></div>

  {action ? <section className="vc-rival-review" aria-labelledby={reviewId}>
   <h3 id={reviewId} tabIndex={-1} ref={reviewTitle}>{action==='accept'?'Confirmar a troca de clube?':action==='decline'?'Confirmar permanência?':'Enviar uma contraproposta?'}</h3>
   <p>{action==='accept'
    ? <>Você deixa o {fromClub} e passa a defender o {offer.club} nesta temporada. O novo salário é {transferMoney(offer.salary)} por mês{offer.bonus>0?` e as luvas brutas são de ${transferMoney(offer.bonus)}`:''}.</>
    : action==='decline'
    ? <>Você segue no {fromClub} com o contrato atual. A proposta do {offer.club} será recusada.</>
    : <>Você pede condições melhores ao {offer.club}. O clube pode não aceitar, e você não muda de time só por negociar.</>}</p>
   <div className="vc-rival-actions">
    <button type="button" className={action==='accept'?'is-primary':'is-secondary'} onClick={()=>confirm(action)}>
     <Check size={16} aria-hidden="true"/>{action==='accept'?'Confirmar transferência':action==='decline'?'Confirmar permanência':'Enviar contraproposta'}
    </button>
    <button type="button" className="is-secondary" onClick={()=>setReview(null)}><ArrowLeft size={15} aria-hidden="true"/> Voltar à proposta</button>
   </div>
  </section>:<div className="vc-rival-actions" role="group" aria-label="Próximo passo da proposta">
   <button type="button" className="is-primary" ref={el=>{buttonRefs.current.accept=el}} onClick={()=>beginReview('accept')}><FileSignature size={16} aria-hidden="true"/> Revisar e aceitar</button>
   <button type="button" className="is-secondary" ref={el=>{buttonRefs.current.decline=el}} onClick={()=>beginReview('decline')}><Shield size={16} aria-hidden="true"/> Continuar no clube atual</button>
   {canCounter&&!revised&&<button type="button" className="is-secondary is-counter" ref={el=>{buttonRefs.current.counter=el}} onClick={()=>beginReview('counter')}><Handshake size={16} aria-hidden="true"/> Negociar proposta</button>}
  </div>}
  <p className="vc-rival-note">Valores na moeda do clube, com câmbio fixo do jogo. Nada muda antes da confirmação.</p>
 </section>
}
