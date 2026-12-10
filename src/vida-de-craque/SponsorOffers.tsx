import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Banknote, ChevronDown, FileSignature, Image, X } from 'lucide-react'
import type { Choice, Event, Stat } from './engine'
import CareerPhoto from './CareerPhoto'
import { choicePhoto } from './career-visuals'
import { BOOT_SPONSORSHIP_EVENT_ID, bootDuration, bootOfferDetails, type BootContract } from './boot-sponsorship'
import { SPONSOR_PROFILES, sponsorshipByName } from './sponsorship'
import { sponsorSlogan } from './sponsor-slogans'
import './sponsor-offers.css'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const labels: Record<Stat, string> = {
 talento: 'Técnica', fisico: 'Físico', mental: 'Mental', reputacao: 'Imagem pública', familia: 'Família', disciplina: 'Disciplina',
}
const amount = (choice: Choice) => currency.format(choice.money ?? 0)
const delta = (value: number) => value > 0 ? '+' + value : value < 0 ? '−' + Math.abs(value) : '0'
const trend = (value: number) => value > 0 ? 'up' : value < 0 ? 'down' : 'flat'

const duration=(terms:BootContract)=>bootDuration(terms)+(bootDuration(terms)===1?' temporada':' temporadas')
const termLabel=(terms:BootContract)=>(terms.term==='short'?'Curto':'Longo')+' · '+duration(terms)
const knownFanImpact=(choice:Choice|undefined)=>(choice as (Choice&{fanImpact?:number})|undefined)?.fanImpact

export default function SponsorOffers({ event, onSelect }: { event: Event; onSelect: (index: number) => void }) {
 const [selected, setSelected] = useState<number | null>(null)
 const dialogRef = useRef<HTMLDialogElement>(null)
 const closeRef = useRef<HTMLButtonElement>(null)
 const opener = useRef<HTMLButtonElement | null>(null)
 const dialogId = useId()
 const choice = selected === null ? undefined : event.choices[selected]
 const isBoot = event.id === BOOT_SPONSORSHIP_EVENT_ID
 const terms = bootOfferDetails(choice)
 const sponsor = sponsorshipByName(choice?.sponsor?.name)
 const activeProfile = sponsor ? SPONSOR_PROFILES[sponsor.profile] : undefined
 const fanImpact = knownFanImpact(choice)
 const confirming = useRef(false)

 useLayoutEffect(() => {
  const dialog = dialogRef.current
  if (selected !== null && dialog && !dialog.open) {
   dialog.showModal()
   closeRef.current?.focus()
  }
 }, [selected])

 function closeOffer() {
  dialogRef.current?.close()
 }
 function restoreAfterClose() {
  setSelected(null)
  const button = opener.current
  opener.current = null
  if (button?.isConnected) button.focus()
 }
 function confirmChoice() {
  if (selected === null || confirming.current) return
  confirming.current = true
  opener.current = null
  closeOffer()
  onSelect(selected)
 }

 return <div className="vc-sponsor-browser">
  <p className="vc-sponsor-tip"><Image size={14} aria-hidden="true"/> {isBoot?'Compare a duração e quanto cada marca paga.':'Toque para ampliar a foto e comparar os efeitos.'}</p>
  <ul className="vc-sponsor-offers" aria-label={isBoot?'Propostas de chuteiras':'Propostas de patrocínio'}>
   {event.choices.map((offer, index) => {
    const effect = offer.effects.reputacao ?? 0
    const boot = bootOfferDetails(offer)
    const meta = sponsorshipByName(offer.sponsor?.name)
    const profile = meta ? SPONSOR_PROFILES[meta.profile] : undefined
    const slogan = sponsorSlogan(boot?.brand??offer.sponsor?.name)
    return <li key={offer.label}>
     <button type="button" className={boot?'vc-sponsor-offer vc-sponsor-offer-boot':'vc-sponsor-offer'} aria-haspopup="dialog" aria-controls={dialogId}
      onClick={e => { confirming.current = false; opener.current = e.currentTarget; setSelected(index) }}>
      <span className="vc-sponsor-thumb"><CareerPhoto scene={choicePhoto(event, offer, index)}/></span>
      <span className="vc-sponsor-info">
       <strong>{offer.label}</strong>
       {slogan&&<span className="vc-sponsor-slogan">{slogan}</span>}
       <span className="vc-sponsor-category">{boot?termLabel(boot):offer.sponsor?.category ?? 'Sem contrato'}</span>
       <span className="vc-sponsor-preview">
        <span><Banknote size={11} aria-hidden="true"/>{offer.money ? amount(offer) : 'Sem bônus'}</span>
        {boot?<span>{currency.format(boot.seasonBonus)}/temp.</span>:<span className={trend(effect)}>Imagem {delta(effect)}</span>}
        {profile&&<span className={'vc-sponsor-profile '+meta?.profile}>{profile.label}</span>}
       </span>
      </span>
      <ChevronDown className="vc-sponsor-open" size={18} aria-hidden="true"/>
     </button>
    </li>
   })}
  </ul>
  <dialog className="vc-sponsor-dialog" id={dialogId} ref={dialogRef} aria-labelledby={dialogId + '-title'}
   onClose={restoreAfterClose} onClick={e => { if (e.target === e.currentTarget) closeOffer() }}>
   {choice && selected !== null && <div className="vc-sponsor-sheet">
    <div className="vc-sponsor-sheet-head">
     <span><FileSignature size={15} aria-hidden="true"/>{terms?'CONTRATO DE CHUTEIRAS':choice.sponsor?'FICHA DA PROPOSTA':'SEM PATROCÍNIO'}</span>
     <button type="button" ref={closeRef} className="vc-sponsor-close" aria-label="Voltar às propostas" onClick={closeOffer}><X size={20} aria-hidden="true"/></button>
    </div>
    <div className="vc-sponsor-art"><CareerPhoto scene={choicePhoto(event, choice, selected)}/></div>
    <p className="vc-sponsor-sheet-category">{terms?termLabel(terms):choice.sponsor?.category ?? 'Sem contrato'}</p>
    <h3 id={dialogId + '-title'}>{choice.label}</h3>
    <p className="vc-sponsor-description">{choice.description}</p>
    {activeProfile&&<p className={'vc-sponsor-risk '+sponsor?.profile}><strong>{activeProfile.label}</strong> · {activeProfile.note}</p>}
    <dl className="vc-sponsor-breakdown" aria-label="Impactos previstos">
     <div><dt>Bônus na assinatura</dt><dd>{amount(choice)}</dd></div>
     {terms&&<>
      <div><dt>Por temporada concluída</dt><dd>{currency.format(terms.seasonBonus)}</dd></div>
      <div><dt>Duração do contrato</dt><dd>{duration(terms)}</dd></div>
     </>}
     {(Object.entries(choice.effects) as [Stat, number][]).filter(([, value]) => value !== 0).map(([stat, value]) =>
      <div key={stat}><dt>{labels[stat]}</dt><dd className={trend(value)}>{delta(value)} pts</dd></div>)}
     {choice.fame!==undefined&&choice.fame!==0&&<div><dt>Exposição</dt><dd className={trend(choice.fame)}>{delta(choice.fame)} pts</dd></div>}
     {choice.readiness!==undefined&&choice.readiness!==0&&<div><dt>Preparação</dt><dd className={trend(choice.readiness)}>{delta(choice.readiness)} pts</dd></div>}
     {fanImpact!==undefined&&fanImpact!==0&&<div><dt>Apoio da torcida</dt><dd className={trend(fanImpact)}>{delta(fanImpact)} pts</dd></div>}
    </dl>
    <p className="vc-sponsor-note">{isBoot?'Contrato fictício e separado do patrocínio geral.':'Propostas fictícias. Só confirmar muda sua carreira.'}</p>
    <button type="button" className="vc-sponsor-confirm" onClick={confirmChoice}>
     {terms?'Assinar com '+terms.brand:choice.sponsor?'Assinar com '+choice.sponsor.name:'Confirmar recusa'}<ArrowUpRight size={17} aria-hidden="true"/>
    </button>
   </div>}
  </dialog>
 </div>
}
