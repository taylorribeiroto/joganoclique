import ClubProjectFields from './ClubProjectFields'
import type {Career} from './engine'
import { localMoneyReference,transferMoney } from './transfer-currency'
import { useEffect,useRef,useState } from 'react'
import { ArrowDownRight,ArrowLeft,ArrowRight,ArrowUpRight,CalendarDays,Check,CircleMinus,FileSignature,HandCoins,Plane,Shield,ShieldCheck,UserRound,UsersRound } from 'lucide-react'
import { CraqueCrest } from './CareerHub'
import CountryFlag from './CountryFlag'
import { clubByName } from './clubs'
import type { EarlyForeignAction,EarlyForeignOffer } from './early-foreign-offer'
import './early-foreign-offer.css'

const percent=new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1})

type ClubTile={name:string;country?:string;league?:string;salary:number;destination?:boolean}
function ForeignClub({name,country,league,salary,destination}:ClubTile){
 return <div className="vc-intl-club" data-destination={destination||undefined}>
  <div className="vc-intl-club-label">{destination?'Clube que fez a proposta':'Seu clube atual'}</div>
  <div className="vc-intl-club-id">
   <span className="vc-intl-crest"><CraqueCrest name={name} size={56}/></span>
   <div><strong>{name}</strong>
    {(country||league)&&<p className="vc-intl-hometown">
     {country&&<span><CountryFlag country={country}/>{country}</span>}
     {league&&<small>{league}</small>}
    </p>}
   </div>
  </div>
  <div className="vc-intl-wage"><span>Salário {destination?'oferecido':'atual'}</span>
   <strong>{transferMoney(salary)}</strong><small> por mês</small>
   {localMoneyReference(salary,country)&&<small>{localMoneyReference(salary,country)} na moeda do clube</small>}
  </div>
 </div>
}

export default function EarlyForeignOfferCard({proposal,onResolve,career}:{
 proposal:EarlyForeignOffer;career?:Career;onResolve:(action:EarlyForeignAction)=>void
}){
 const {fromClub,currentSalary,offer,agentLabel,commission}=proposal
 const [review,setReview]=useState<EarlyForeignAction>()
 const focus=useRef<HTMLHeadingElement>(null)
 const accept=useRef<HTMLButtonElement>(null)
 const decline=useRef<HTMLButtonElement>(null)
 const lastAction=useRef<EarlyForeignAction|undefined>(undefined)
 const guard=useRef(false)
 const origin=clubByName(fromClub)
 const salaryDelta=offer.salary-currentSalary
 const trend=salaryDelta>0?'up':salaryDelta<0?'down':'even'
 const Trend=trend==='up'?ArrowUpRight:trend==='down'?ArrowDownRight:CircleMinus
 const relative=salaryDelta!==0&&currentSalary>0?percent.format(Math.abs(salaryDelta/currentSalary)):undefined
 useEffect(()=>{
  if(review)focus.current?.focus()
  else if(lastAction.current)(lastAction.current==='accept'?accept:decline).current?.focus()
 },[review])
 function choose(action:EarlyForeignAction){
  lastAction.current=action
  setReview(action)
 }
 function submit(){
  if(!review||guard.current)return
  guard.current=true
  onResolve(review)
 }
 return <section className="vc-intl-offer" aria-label="Primeira proposta no exterior">
  <header className="vc-intl-hero">
   <p className="vc-intl-kicker"><Plane size={17} aria-hidden="true"/> MERCADO INTERNACIONAL</p>
   <h2>Uma proposta para jogar no exterior</h2>
   <p>O <strong>{offer.club}</strong> quer levar você para <strong>{offer.country}</strong>. Compare o que muda antes de responder.</p>
  </header>
  <div className="vc-intl-body">
   <div className="vc-intl-compare" role="group" aria-label="Comparação entre os clubes">
    <ForeignClub name={fromClub} country={origin?.country} league={origin?.league} salary={currentSalary}/>
    <span className="vc-intl-route" aria-hidden="true"><ArrowRight size={17}/></span>
    <ForeignClub name={offer.club} country={offer.country} league={offer.league} salary={offer.salary} destination/>
   </div>
   <div className="vc-intl-delta" data-trend={trend}>
    <Trend size={21} aria-hidden="true"/>
    <strong>{salaryDelta===0?'Mesmo salário mensal':transferMoney(Math.abs(salaryDelta))+(salaryDelta>0?' a mais':' a menos')+' por mês'}</strong>
    {relative&&<span>{salaryDelta>0?'+':'−'}{relative} <small>vs. atual</small></span>}
   </div>
   <div className="vc-intl-terms-head"><h3>Termos do acordo</h3><span>Câmbio fixo do jogo</span></div>
   <dl className="vc-intl-terms" aria-label="Termos da proposta internacional">
    {offer.seasons!==undefined&&<div><CalendarDays size={18} aria-hidden="true"/><dt>Duração</dt><dd>{offer.seasons} {offer.seasons===1?'temporada':'temporadas'}</dd></div>}
    {offer.projectedRole&&<div><UsersRound size={18} aria-hidden="true"/><dt>Papel previsto</dt><dd>{offer.projectedRole}</dd><small>Sem vaga garantida</small></div>}
    {career&&<ClubProjectFields career={career} offer={offer}/>}
    <div><HandCoins size={18} aria-hidden="true"/><dt>Luvas líquidas</dt><dd>{transferMoney(offer.bonus-commission)}</dd><small>Comissão: {transferMoney(commission)}, já descontada</small></div>
    <div><UserRound size={18} aria-hidden="true"/><dt>Novo representante</dt><dd>{agentLabel}</dd></div>
   </dl>
   <p className="vc-intl-note"><ShieldCheck size={18} aria-hidden="true"/><span>Seu histórico fica no diário. Se ficar, você mantém seu clube, contrato e empresário.</span></p>
   {review?<section className="vc-intl-review" aria-label="Revisão da proposta internacional">
    <h3 ref={focus} tabIndex={-1}>{review==='accept'?'Confirmar novo clube e empresário?':'Confirmar que vai ficar?'}</h3>
    <p>{review==='accept'?'Você troca de representante e passa a defender o '+offer.club+' já na próxima rodada simulada.':
     'Você recusa a proposta do '+offer.club+' e continua com seu clube e empresário atuais.'}</p>
    <div className="vc-intl-actions">
     <button type="button" className="is-primary" onClick={submit}><Check size={19} aria-hidden="true"/>{review==='accept'?'Confirmar transferência':'Confirmar permanência'}</button>
     <button type="button" onClick={()=>setReview(undefined)}><ArrowLeft size={17} aria-hidden="true"/> Voltar à proposta</button>
    </div>
   </section>:<div className="vc-intl-actions" role="group" aria-label="Escolher como responder à proposta">
    <button ref={accept} type="button" className="is-primary" onClick={()=>choose('accept')}><FileSignature size={18} aria-hidden="true"/> Revisar e aceitar <ArrowRight className="vc-intl-cta-arrow" size={18} aria-hidden="true"/></button>
    <button ref={decline} type="button" onClick={()=>choose('decline')}><Shield size={18} aria-hidden="true"/> Recusar e ficar</button>
   </div>}
   <p className="vc-intl-disclaimer">Nada muda antes de você confirmar.</p>
  </div>
 </section>
}
