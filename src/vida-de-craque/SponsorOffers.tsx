import {SPORTING_REPUTATION_LABEL} from './reputation-metrics'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Banknote, Check, ClipboardList, FileSignature, Gauge, Info, X } from 'lucide-react'
import type { Choice, Event, Stat } from './engine'
import CareerPhoto from './CareerPhoto'
import { choicePhoto } from './career-visuals'
import { BOOT_SPONSORSHIP_EVENT_ID, bootBrandLabel, bootDuration, bootOfferDetails, type BootContract } from './boot-sponsorship'
import { SPONSOR_PROFILES, sponsorshipByName } from './sponsorship'
import { sponsorSlogan } from './sponsor-slogans'
import { SponsorBootArt, SponsorBrandMark } from './SponsorBrandMark'
import { sponsorIdentity } from './sponsor-showcase'
import './sponsor-offers.css'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const labels: Record<Stat, string> = {
 talento: 'Técnica', fisico: 'Físico', mental: 'Mental', reputacao: SPORTING_REPUTATION_LABEL, familia: 'Família', disciplina: 'Disciplina',
}
const amount = (choice: Choice) => currency.format(choice.money ?? 0)
const delta = (value: number) => value > 0 ? '+' + value : value < 0 ? '−' + Math.abs(value) : '0'
const trend = (value: number) => value > 0 ? 'up' : value < 0 ? 'down' : 'flat'

const duration=(terms:BootContract)=>bootDuration(terms)+(bootDuration(terms)===1?' temporada':' temporadas')
const termLabel=(terms:BootContract)=>(terms.term==='short'?'Curto':'Longo')+' · '+duration(terms)
const knownFanImpact=(choice:Choice|undefined)=>(choice as (Choice&{fanImpact?:number})|undefined)?.fanImpact

export default function SponsorOffers({ event, onSelect }: { event: Event; onSelect: (index: number) => void }) {
 const [selected, setSelected] = useState<number | null>(null)
 const [details, setDetails] = useState(false)
 const dialogRef = useRef<HTMLDialogElement>(null)
 const closeRef = useRef<HTMLButtonElement>(null)
 const opener = useRef<HTMLButtonElement>(null)
 const dialogId = useId()
 const choice = selected === null ? undefined : event.choices[selected]
 const isBoot = event.id === BOOT_SPONSORSHIP_EVENT_ID
 const terms = bootOfferDetails(choice)
 const sponsor = sponsorshipByName(choice?.sponsor?.name)
 const activeProfile = sponsor ? SPONSOR_PROFILES[sponsor.profile] : undefined
 const fanImpact = knownFanImpact(choice)
 const identity = sponsorIdentity(sponsor?.label)
 const reference = terms ? undefined : identity?.reference
 const detailSlogan = sponsorSlogan(terms?.brand ?? choice?.sponsor?.name)

 useLayoutEffect(() => {
  const dialog = dialogRef.current
  if (details && dialog && !dialog.open) {
   dialog.showModal()
   closeRef.current?.focus()
  }
 }, [details])

 function closeOffer() {
  dialogRef.current?.close()
 }
 function restoreAfterClose() {
  setDetails(false)
  opener.current?.focus()
 }
 function confirmChoice() {
  if (selected !== null) onSelect(selected)
 }

 return <div className="vc-sponsor-browser">
  <fieldset className="vc-sponsor-options" aria-describedby={dialogId + '-tip'}>
   <legend className="vc-sponsor-sr">{isBoot?'Propostas de chuteiras':'Propostas de patrocínio'}</legend>
   <p className="vc-sponsor-tip" id={dialogId + '-tip'}><ClipboardList size={15} aria-hidden="true"/> Selecione uma proposta para ver os detalhes ou confirmar.</p>
   <ul className="vc-sponsor-offers" role="list">
    {event.choices.map((offer, index) => {
     const boot = bootOfferDetails(offer)
     const brand = boot?.brand ?? offer.sponsor?.name
     const meta = sponsorshipByName(offer.sponsor?.name)
     const profile = meta ? SPONSOR_PROFILES[meta.profile] : undefined
     const slogan = sponsorSlogan(brand)
     const reference = boot ? undefined : sponsorIdentity(brand)?.reference
     const reputation = offer.effects.reputacao ?? 0
     const showReadiness = boot || (!reputation && !!offer.readiness)
     const impact = showReadiness ? offer.readiness ?? 0 : reputation
     const id = dialogId + '-offer-' + index
     return <li className="vc-sponsor-entry" key={offer.label}>
      <input id={id} name={dialogId + '-offers'} className="vc-sponsor-radio vc-sponsor-sr" type="radio"
       checked={selected===index} aria-labelledby={id + '-name'} aria-describedby={(slogan ? id + '-slogan ' : '') + (reference ? id + '-reference ' : '') + id + '-facts'}
       onChange={() => setSelected(index)}/>
      <label className="vc-sponsor-offer" htmlFor={id}>
       <span className="vc-sponsor-thumb">{boot?<SponsorBootArt brand={boot.brand}/>:<CareerPhoto scene={choicePhoto(event, offer, index)}/>}</span>
       {brand?<SponsorBrandMark name={boot ? bootBrandLabel(boot.brand) : brand} sector={meta?.sector} boot={boot?.brand}/>:<span className="vc-sponsor-mark vc-sponsor-mark-empty" aria-hidden="true"><X size={20}/></span>}
       <span className="vc-sponsor-info">
        <strong id={id + '-name'}>{offer.label}</strong>
        {slogan&&<span id={id + '-slogan'} className="vc-sponsor-slogan">{slogan}</span>}
        {!boot&&<span className="vc-sponsor-category">{offer.sponsor?.category ?? 'Sem contrato'}</span>}
        {reference&&<span id={id + '-reference'} className="vc-sponsor-reference">Referência: {reference} · Marca fictícia</span>}
       </span>
       <span className="vc-sponsor-preview" id={id + '-facts'}>
        <span className="vc-sponsor-price"><Banknote size={14} aria-hidden="true"/>{offer.money ? amount(offer) + ' de bônus' : 'Sem bônus'}</span>
        {boot&&<span><FileSignature size={14} aria-hidden="true"/>{currency.format(boot.seasonBonus)}/temp. · {duration(boot)}</span>}
        <span className={trend(impact)}><Gauge size={14} aria-hidden="true"/>{showReadiness?'Preparação':'Reputação'} {delta(impact)}</span>
        {profile&&<span className={'vc-sponsor-profile '+meta?.profile}>{profile.label}</span>}
       </span>
       <span className="vc-sponsor-check" aria-hidden="true"><Check size={15} strokeWidth={3}/></span>
      </label>
     </li>
    })}
   </ul>
  </fieldset>
  <div className="vc-sponsor-actions">
   <button type="button" className="vc-sponsor-details" ref={opener} aria-haspopup="dialog" aria-controls={dialogId} disabled={!choice} onClick={() => setDetails(true)}>
    <Info size={17} aria-hidden="true"/> Ver detalhes
   </button>
   <button type="button" className="vc-sponsor-confirm" disabled={!choice} onClick={confirmChoice}>
    <Check size={18} aria-hidden="true"/> Confirmar escolha
   </button>
  </div>
  <dialog className="vc-sponsor-dialog" id={dialogId} ref={dialogRef} aria-labelledby={dialogId + '-title'}
   onClose={restoreAfterClose} onClick={e => { if (e.target === e.currentTarget) closeOffer() }}>
   {details && choice && selected !== null && <div className="vc-sponsor-sheet">
    <div className="vc-sponsor-sheet-head">
     <span><FileSignature size={15} aria-hidden="true"/>{terms?'CONTRATO DE CHUTEIRAS':choice.sponsor?'FICHA DA PROPOSTA':'SEM PATROCÍNIO'}</span>
     <button type="button" ref={closeRef} className="vc-sponsor-close" aria-label="Voltar às propostas" onClick={closeOffer}><X size={20} aria-hidden="true"/></button>
    </div>
    <div className="vc-sponsor-art">{terms?<SponsorBootArt brand={terms.brand}/>:<CareerPhoto scene={choicePhoto(event, choice, selected)}/>}</div>
    <p className="vc-sponsor-sheet-category">{terms?termLabel(terms):choice.sponsor?.category ?? 'Sem contrato'}</p>
    <h3 id={dialogId + '-title'}>{choice.label}</h3>
    {detailSlogan&&<p className="vc-sponsor-sheet-slogan">{detailSlogan}</p>}
     {reference&&<p className="vc-sponsor-reference">Inspirada no segmento de {reference}. Sem vínculo com a marca real.</p>}
    <p className="vc-sponsor-description">{choice.description}</p>
    {identity&&<dl className="vc-sponsor-breakdown vc-sponsor-tradeoffs" aria-label="Prós e contras">
     <div><dt>Vantagem</dt><dd className="up">{identity.benefit}</dd></div>
     <div><dt>Em troca</dt><dd className="down">{identity.drawback}</dd></div>
    </dl>}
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
   </div>}
  </dialog>
 </div>
}
