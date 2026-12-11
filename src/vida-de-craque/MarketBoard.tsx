import ClubProjectFields from './ClubProjectFields'
import {careerUiAge} from './career-chronology'
import { compactTransferMoney, localMoneyReference, transferCurrency, transferMoney } from './transfer-currency'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, BookOpen, CalendarDays, Check, ChevronRight, Coins, FileText, Goal, Newspaper, Scale, Shield, Star, Trophy, UserRound, Wallet, X } from 'lucide-react'
import { canRetireCareer, careerMarketValue, eligibleMarketOffers, offerDuration, playerOverall, representativeCommission, representativeLabel, roleName, type Career, type Offer } from './engine'
import { clubById, clubByName } from './clubs'
import { CraqueCrest } from './CareerHub'
import CountryFlag from './CountryFlag'
import ProfessionalShirt from './ProfessionalShirt'
import { CoverageImage, editorialArt } from './EditorialFront'
import { newsPhoto } from './career-visuals'
import { dismissalReasonText } from './rapid-dismissal'
import { contractMarketCopy } from './story-market'
import { withoutContractAmounts } from './career-copy'
import './market-board.css'
import './contract-negotiation.css'
import { CONTRACT_BALANCE, CONTRACT_PRIORITIES, contractReleaseClause, keepsMarketContract, loanMotive, loanReturnSeason, negotiatedContract, type ContractPriority, type NegotiationRequest } from './contract-negotiation'

const isLoan=(offer:Offer)=>offer.kind==='loan'||offer.id.startsWith('loan:')
const offerType=(offer:Offer,story=false)=>offer.isStay?(story?'Manter vínculo':'Renovação'):isLoan(offer)?'Empréstimo':'Transferência'
const period=(seasons:number)=>seasons===1?'1 temporada':seasons+' temporadas'
const SORTS={salario:'Maior salário',luvas:'Maiores luvas',duracao:'Maior duração',clube:'Nome do clube',original:'Ordem sugerida'} as const
type Sort=keyof typeof SORTS
type Mode='offer'|'compare'|'diary'

type Props={career:Career;onAccept:(id:string,request?:NegotiationRequest)=>void;onRetire?:()=>void;onAthlete?:()=>void;onJournal?:()=>void;mediaSource?:string;disabled?:boolean}

function Stats({matches,goals,assists,rating,compact=false}:{matches:number;goals:number;assists:number;rating:number|undefined;compact?:boolean}){
 const entries=[{label:'Jogos',value:matches,icon:Goal},{label:'Gols',value:goals,icon:Activity},
  {label:'Assistências',value:assists,icon:ArrowUpRight},{label:'Nota média',value:rating===undefined?'—':rating.toFixed(1).replace('.',','),icon:Star}]
 return <dl aria-label="Estatísticas da última temporada" className={'vc-transfer-stats'+(compact?' is-compact':'')}>
  {entries.map(({label,value,icon:Icon})=><div key={label}>{!compact&&<Icon size={21} aria-hidden="true"/>}
   <dt>{label}</dt><dd>{value}</dd>
  </div>)}
 </dl>
}
function ContractField({label,icon,value}:{label:string;icon:ReactNode;value:string}){
 return <div>{icon}<dt>{label}</dt><dd>{value}</dd></div>
}
function SalaryEquivalent({salary,offerCountry}:{salary:number;offerCountry?:string}){
 const equivalent=localMoneyReference(salary,offerCountry)
 if(!equivalent)return null
 return <small className="vc-transfer-equivalent" title="Referência na moeda do clube, pelo câmbio fixo do jogo">{equivalent}/mês</small>
}
function Terms({offer,currentSalary,career}:{offer:Offer;currentSalary:number|undefined;career:Career}){
 const unchanged=keepsMarketContract(career,offer)
 const rate=representativeCommission(career.agent,career.renownedAgentId)
 const currentCountry=(clubById(career.clubId??'')??clubByName(career.club))?.country
 const destinationCountry=offer.country??clubByName(offer.club)?.country
 const family=career.life?.family
 const familyMove=!!family?.children&&!offer.isStay&&currentCountry&&destinationCountry&&currentCountry!==destinationCountry
 const commission=rate>0&&offer.bonus>0?Math.round(offer.bonus*rate):undefined
 return <dl className="vc-transfer-term-list">
  <div><dt>Salário mensal</dt><dd>{transferMoney(offer.salary)}
   <SalaryEquivalent salary={offer.salary} offerCountry={offer.country}/>
   {currentSalary!==undefined&&offer.salary!==currentSalary&&<small className={offer.salary>currentSalary?'is-higher':'is-lower'}>
    {offer.salary>currentSalary?'+':'−'}{transferMoney(Math.abs(offer.salary-currentSalary))}/mês vs. atual
   </small>}</dd></div>
  {offer.appearanceBonus&&<div><dt>Bônus por jogo disputado</dt><dd>{transferMoney(offer.appearanceBonus)}<small>Só entra no extrato após jogar; não conta ficar no banco sem entrar.</small></dd></div>}
  <div><dt>Luvas na assinatura</dt><dd>{offer.bonus>0?transferMoney(offer.bonus):'Sem luvas'}</dd></div>
  {commission!==undefined&&<><div><dt>Comissão · {representativeLabel(career.agent,career.renownedAgentId)} ({Math.round(rate*100)}%)</dt><dd>{transferMoney(commission)}</dd></div>
   <div><dt>Luvas líquidas</dt><dd>{transferMoney(offer.bonus-commission)}</dd></div></>}
  <div><dt>Duração</dt><dd>{unchanged?'Contrato atual':period(offerDuration(offer))}</dd></div>
  {!!offer.fee&&offer.fee>0&&<div><dt>Valor entre clubes</dt><dd>{transferMoney(offer.fee)}</dd></div>}
  {!offer.isStay&&career.pendingMarket?.storyContract?.action==='rescindir'&&<div><dt>Valor entre clubes</dt><dd>Sem taxa por acordo</dd></div>}
  {(career.pendingMarket?.dismissal||career.pendingMarket?.conductDismissal||career.pendingMarket?.voluntaryRelease)&&<div><dt>Valor entre clubes</dt><dd>Sem taxa · atleta livre</dd></div>}
  {familyMove&&<div><dt>Mudança com a família</dt><dd>Trocar de país muda a escola e a rotina {family.children===1?'do seu filho':'dos seus filhos'}. Isso pesa na saúde mental e na adaptação no começo.</dd></div>}
  <div><dt>Papel previsto</dt><dd>{offer.projectedRole??(offer.isStay&&career.squadRole?roleName(career.squadRole):'Não informado')}</dd></div>
  <ClubProjectFields career={career} offer={offer}/>
  {!isLoan(offer)&&<div><dt>Multa de saída</dt><dd>{unchanged?(career.releaseClause?transferMoney(career.releaseClause):'Não registrada'):transferMoney(contractReleaseClause(offer))}</dd></div>}
  {isLoan(offer)&&<>
   <div><dt>Motivo do empréstimo</dt><dd>{loanMotive(career,offer)}</dd></div>
   <div><dt>Opção de compra</dt><dd>{offer.loanBuyOption?<>
    {transferMoney(offer.loanBuyOption.fee)} entre clubes, com oferta de {transferMoney(offer.loanBuyOption.salary)}/mês por {period(offer.loanBuyOption.seasons)}.
    <small>Se você jogar {Math.round(CONTRACT_BALANCE.loanEligibleMinutesShare*100)}% dos minutos disponíveis ou mais e chegar a {CONTRACT_BALANCE.loanEligibleTrust}/100 de confiança, o clube pode exercer a compra. Você ainda decide se assina.</small>
   </>:'Sem opção de compra nesta proposta.'}</dd></div>
   <div><dt>Volta ao clube de origem</dt><dd>Automática para {career.club} ao fim da temporada {loanReturnSeason(career,offer)}.
    {offer.loanBuyOption&&<small>A compra não é automática. Você só sai em definitivo se assinar a proposta.</small>}
   </dd></div>
  </>}
 </dl>
}

export default function MarketBoard({career,onAccept,onRetire,onAthlete,onJournal,mediaSource,disabled=false}:Props){
 const market=career.pendingMarket
 const [picked,setPicked]=useState<string>()
 const [counter,setCounter]=useState<NegotiationRequest>()
 const [mode,setMode]=useState<Mode>('offer')
 const [sort,setSort]=useState<Sort>('salario')
 const dialog=useRef<HTMLDialogElement>(null)
 const dialogTitle=useId()
 const marketSeason=market?.season
 useEffect(()=>{setPicked(undefined);setCounter(undefined);dialog.current?.close()},[marketSeason])
 if(!market)return null
 const story=market.storyContract
 const endOfLoan=market.loanBuyout===true
 const voluntaryRelease=market.voluntaryRelease
 const dismissal=market.dismissal??market.conductDismissal
 const withoutClub=!!(dismissal||voluntaryRelease)
 const storyCopy=story?contractMarketCopy[story.action]:undefined
 const offerPeriod=(offer:Offer)=>keepsMarketContract(career,offer)?'Contrato atual':period(offerDuration(offer))
 const currentClub=clubById(career.clubId??'')??clubByName(career.club)
 const currentSalary=voluntaryRelease?.previousSalary??market.dismissal?.previousSalary??(market.conductDismissal?undefined:career.monthlySalary)
 const currentTrust=career.coachTrust
 const report=career.seasonReports?.find(x=>x.season===market.season)
 const stats={matches:market.summary.matches,goals:market.summary.goals,assists:market.summary.assists,rating:report?.averageRating}
 const headline=career.newsArchive?.at(-1)
 const selectedStats=careerMarketValue(career)
 const lastValue=career.valueHistory?.filter(x=>x.season===market.season).at(-1)
 const realDelta=lastValue?.value===selectedStats&&lastValue.previousValue!==undefined?lastValue.value-lastValue.previousValue:0
 const contract=voluntaryRelease?'Rescindido a pedido do atleta':dismissal?'Encerrado pelo clube':career.contractUntilSeason===undefined?'Não registrado':career.contractUntilSeason>market.season?'Temporada '+career.contractUntilSeason:'Encerrado'
 const ordered=[...eligibleMarketOffers(career)].sort((a,b)=>{
  if(sort==='salario')return b.salary-a.salary
  if(sort==='luvas')return b.bonus-a.bonus
  if(sort==='duracao')return offerDuration(b)-offerDuration(a)
  if(sort==='clube')return a.club.localeCompare(b.club,'pt-BR')
  return Number(a.isStay)-Number(b.isStay)
 })
 const selected=ordered.find(offer=>offer.id===picked)??ordered[0]
 const counterOffer=selected&&counter?negotiatedContract(career,selected,counter):undefined
 const displayed=counterOffer??selected
 const requests=(selected?(isLoan(selected)?['opcao-compra']:Object.keys(CONTRACT_PRIORITIES)):[]) as NegotiationRequest[]
 const availableCounters=requests.filter(key=>selected&&!!negotiatedContract(career,selected,key))
 const suggested=career.negotiationPriority&&availableCounters.includes(career.negotiationPriority)?career.negotiationPriority:undefined
 const show=(view:Mode,offer?:Offer)=>{
  setCounter(undefined)
  if(offer)setPicked(offer.id)
  setMode(view)
  if(dialog.current&&!dialog.current.open)dialog.current.showModal()
 }
 const accept=(offer:Offer)=>{
  if(disabled)return
  dialog.current?.close()
  onAccept(offer.id,counterOffer?counter:undefined)
 }
 const role=career.squadRole?roleName(career.squadRole):'Não registrado'
 const clubInfo=[currentClub?.league,currentClub?.country].filter(Boolean).join(' · ')
 return <section className="vc-transfer-room" aria-label="Mercado da bola" data-dismissal={withoutClub?true:undefined}>
  <section className="vc-transfer-front" aria-label="Janela e propostas">
   <header className="vc-transfer-hero">
    <div><span className="vc-transfer-kicker">Mercado da bola</span><h2>{voluntaryRelease?<>Você está <em>sem clube</em></>:dismissal?<>Você foi <em>dispensado</em></>:endOfLoan?<em>Opção de compra no fim do empréstimo</em>:storyCopy?<em>{storyCopy.title}</em>:<>Janela de <em>transferências</em></>}</h2>
     <p>{voluntaryRelease?'Seu contrato com '+career.club+' foi rescindido a seu pedido. Escolha outro clube para voltar a receber salário.':dismissal?'O '+career.club+' encerrou seu contrato. Escolha outro clube para continuar a carreira.':
      endOfLoan?'Sua equipe de empréstimo exerceu a opção. Você voltou ao clube de origem e só sai se aceitar o contrato definitivo.':storyCopy?.intro??'Analise as propostas e decida o próximo passo da sua carreira.'}</p>
    </div>
    <span className="vc-transfer-window"><CalendarDays size={19} aria-hidden="true"/><span><b>{withoutClub?'Sem clube':'Janela aberta'}</b><small>{story||voluntaryRelease?'Temporada ':'Fim da temporada '}{market.season}</small></span></span>
    <svg className="vc-transfer-arrows" viewBox="0 0 220 100" fill="none" aria-hidden="true">
     <path d="M20 100c53-26 76-57 78-77H65l43-22 33 53h-25C105 80 78 94 54 100Z" fill="#09a971" stroke="#1b996a"/>
     <path d="M101 100c33-25 49-47 52-70h-26l44-29 31 49h-24c-6 24-16 41-35 50Z" fill="#ba2d4d" stroke="#dc4868"/>
    </svg>
   </header>
   <div className="vc-transfer-board">
    <section className="vc-transfer-player" aria-label={withoutClub?"Atleta e clube anterior":"Atleta e clube atual"}>
     <figure className="vc-transfer-player-art">
      <ProfessionalShirt career={career} variant="market"/>
      <figcaption>Arte ilustrativa</figcaption>
     </figure>
     <div className="vc-transfer-player-card">
      <div className="vc-transfer-card-id">
       <div className="vc-transfer-ovr"><small>Overall</small><strong>{playerOverall(career)}</strong></div>
       <div className="vc-transfer-card-name"><strong>{career.name}</strong><span>{career.position} · {careerUiAge(career)} anos</span></div>
       {career.nationality&&<CountryFlag country={career.nationality}/>}
      </div>
      <div className="vc-transfer-card-club">
       <CraqueCrest name={career.club} size={35}/>
       <div><strong>{career.club}</strong>{clubInfo&&<span>{clubInfo}</span>}<small>{withoutClub?"Clube anterior":role}</small></div>
      </div>
     </div>
    </section>
    <div className="vc-transfer-office">
     <dl className="vc-transfer-finances" aria-label="Situação financeira">
      <ContractField label="Valor de mercado estimado" icon={<Coins size={21} aria-hidden="true"/>} value={compactTransferMoney(selectedStats)}/>
      <ContractField label={withoutClub?"Salário anterior":"Salário atual"} icon={<Wallet size={21} aria-hidden="true"/>} value={currentSalary===undefined?'Não registrado':transferMoney(currentSalary)+'/mês'}/>
      <ContractField label={withoutClub?"Último contrato":"Contrato vigente"} icon={<FileText size={21} aria-hidden="true"/>} value={contract}/>
     </dl>
     {voluntaryRelease&&<p className="vc-transfer-dismissal"><Shield size={18} aria-hidden="true"/>
      <span><strong>Pedido do atleta</strong>{voluntaryRelease.cost?'Custo registrado: '+transferMoney(voluntaryRelease.cost)+'.':'Saída sem multa.'} Não há opção de renovar ou permanecer.</span></p>}
     {dismissal&&<p className="vc-transfer-dismissal"><Shield size={18} aria-hidden="true"/>
      <span><strong>Decisão da diretoria</strong>{market.dismissal?dismissalReasonText[market.dismissal.reason]:'O clube rescindiu o vínculo após a decisão antidoping. A suspensão continua válida.'} Não há opção de renovar ou permanecer.</span></p>}
     <Stats {...stats}/>
     {realDelta!==0&&<p className={'vc-transfer-brief'+(realDelta<0?' is-down':'')}>
      {realDelta>0?<ArrowUpRight size={19} aria-hidden="true"/>:<ArrowDownRight size={19} aria-hidden="true"/>}
      <span>{realDelta>0?'Alta':'Queda'} de <strong>{compactTransferMoney(Math.abs(realDelta))}</strong> no valor de mercado nesta temporada.</span>
     </p>}
     <div className="vc-transfer-offers-head">
      <h3><BarChart3 size={18} aria-hidden="true"/> Propostas recebidas ({ordered.length})</h3>
      <label><span>Ordenar por</span>
       <select value={sort} onChange={event=>setSort(event.currentTarget.value as Sort)}>
        {Object.entries(SORTS).map(([key,label])=><option key={key} value={key}>{label}</option>)}
       </select>
      </label>
     </div>
     <div className="vc-transfer-offers" role="group" aria-label="Propostas de clubes">
      {ordered.map(offer=><button type="button" key={offer.id}
       className={'vc-transfer-offer'+(offer.isStay?' is-stay':isLoan(offer)?' is-loan':'')+(selected?.id===offer.id?' is-selected':'')}
       aria-haspopup="dialog" onClick={()=>show('offer',offer)}>
       <CraqueCrest name={offer.club} size={36}/>
       <span className="vc-transfer-offer-club"><strong>{offer.club}</strong><small>{offer.league} · {offer.country}</small></span>
       <span className="vc-transfer-offer-pay"><small>Salário</small><strong>{transferMoney(offer.salary)}/mês</strong>
        <SalaryEquivalent salary={offer.salary} offerCountry={offer.country}/></span>
       <span className="vc-transfer-offer-duration"><small>Duração</small><strong>{offerPeriod(offer)}</strong></span>
       <span className="vc-transfer-type">{withoutClub?"Sem taxa":offerType(offer,keepsMarketContract(career,offer))}</span><ChevronRight size={16} aria-hidden="true"/>
      </button>)}
      {ordered.length===0&&<p className="vc-transfer-empty">Nenhuma proposta registrada nesta janela.</p>}
     </div>
     <p className="vc-transfer-note">Valor de mercado é estimativa do passe. Salários são mensais e em reais; ≈ indica a referência na moeda do clube.</p>
    </div>
   </div>
   <div className="vc-transfer-actions">
    <button type="button" onClick={()=>show('diary')} aria-haspopup="dialog"><BookOpen size={17} aria-hidden="true"/> Ver diário de carreira</button>
    <button type="button" onClick={()=>show('compare')} aria-haspopup="dialog" disabled={!ordered.length}><Scale size={18} aria-hidden="true"/> Comparar propostas</button>
    <button type="button" className="vc-transfer-decide" onClick={()=>show('offer')} aria-haspopup="dialog" disabled={!selected}>{withoutClub?"Escolher novo clube":"Decidir meu futuro"} <ArrowRight size={18} aria-hidden="true"/></button>
   </div>
   {onRetire&&canRetireCareer(career)&&<button type="button" className="vc-retire-option" onClick={onRetire}>Encerrar a carreira agora · {career.age} anos</button>}
  </section>
  <aside className="vc-transfer-side" aria-label="Situação no clube e notícias da carreira">
   <header className="vc-transfer-side-club"><CraqueCrest name={career.club} size={42}/>
    <div><strong>{career.club}</strong>{clubInfo&&<span>{clubInfo}</span>}</div></header>
   <div className="vc-transfer-side-box">
    <h3><Shield size={15} aria-hidden="true"/> {withoutClub?"Última passagem":"Situação no clube"}</h3>
    {currentTrust===undefined?<p>Confiança do técnico ainda não registrada.</p>:<>
     <div className="vc-transfer-trust-label"><span>Confiança do técnico</span><b>{currentTrust}/100</b></div>
     <progress aria-label="Confiança do técnico" max={100} value={currentTrust}/>
    </>}
    <p>{withoutClub?"Situação: ":"Status no elenco: "}<b>{withoutClub?"Vínculo encerrado":role}</b></p>
   </div>
   <div className="vc-transfer-side-box vc-transfer-side-last">
    <h3><Trophy size={15} aria-hidden="true"/> Última temporada</h3>
    <Stats {...stats} compact/>
   </div>
   <div className="vc-transfer-side-box vc-transfer-media">
    <h3><Newspaper size={15} aria-hidden="true"/> Na mídia</h3>
    {headline?<div className="vc-transfer-story">
     <div className="vc-transfer-story-image"><CoverageImage art={editorialArt(headline)} visual={newsPhoto(headline)}/></div>
     <div><small>{mediaSource??'Jornal da carreira'}</small><strong>{headline.headline}</strong>
      {onJournal&&<button type="button" onClick={onJournal}>Abrir jornal <ArrowRight size={14} aria-hidden="true"/></button>}
     </div>
    </div>:<p>Nenhuma matéria registrada até agora.</p>}
   </div>
   {onAthlete&&<button type="button" className="vc-transfer-athlete-link" onClick={onAthlete}>
    <UserRound size={17} aria-hidden="true"/> Ver ficha completa do atleta <ChevronRight size={17} aria-hidden="true"/>
   </button>}
  </aside>
  <dialog ref={dialog} className="vc-transfer-dialog" aria-labelledby={dialogTitle}>
   <div className="vc-transfer-dialog-inner">
    <header><div><span className="vc-transfer-kicker">Mercado da bola</span><h3 id={dialogTitle}>
     {mode==='diary'?'Diário de carreira':mode==='compare'?'Comparar propostas':(selected?'Termos de '+selected.club:'Proposta')}
    </h3></div><button type="button" aria-label="Fechar" onClick={()=>dialog.current?.close()}><X size={22} aria-hidden="true"/></button></header>
    {mode!=='diary'&&ordered.some(offer=>transferCurrency(offer.country)!=='BRL')&&
     <p className="vc-transfer-note">≈ indica a referência na moeda do clube, pelo câmbio fixo do jogo.</p>}
    {mode==='offer'&&selected&&displayed&&<>
     <div className="vc-transfer-route">
      <CraqueCrest name={career.club} size={34}/><b>{career.club}</b>
      {!selected.isStay&&<><ArrowRight size={18} aria-hidden="true"/><CraqueCrest name={selected.club} size={34}/><b>{selected.club}</b></>}
     </div>
     <p>{isLoan(selected)?'Confira os termos do empréstimo antes de confirmar.':selected.interest??(selected.isStay?'Você mantém o vínculo com o clube.':'Você passa a defender o novo clube.')}</p>
     {availableCounters.length>0&&<details className="vc-contract-negotiation" open={counterOffer?true:undefined}>
      <summary>Negociar com seu representante</summary>
      <p>Peça uma contraproposta a {representativeLabel(career.agent,career.renownedAgentId)||'seu representante'}. Nada muda até você assinar.</p>
      <label>Prioridade da negociação
       <select value={counter??''} onChange={e=>setCounter(e.target.value?(e.target.value as NegotiationRequest):undefined)} disabled={disabled}>
        <option value="">Manter a proposta original</option>
        {availableCounters.map(key=><option key={key} value={key}>{key==='opcao-compra'?'Pedir opção de compra':CONTRACT_PRIORITIES[key].label}</option>)}
       </select>
      </label>
      {suggested&&!counter&&<button type="button" onClick={()=>setCounter(suggested)} disabled={disabled}>Usar prioridade de Seu representante: {CONTRACT_PRIORITIES[suggested as ContractPriority].label}</button>}
      {counterOffer&&counter&&<p role="status">{counter==='opcao-compra'?'A proposta de empréstimo agora inclui os termos de compra abaixo.':CONTRACT_PRIORITIES[counter].detail} Você pode assinar ou voltar à proposta original.</p>}
     </details>}
     {counterOffer?.appearanceBonus&&counter==='jogos'&&<p>Comparado ao fixo da proposta original, o bônus compensa a diferença a partir de {Math.ceil((selected.salary-counterOffer.salary)*12/counterOffer.appearanceBonus)} jogos disputados na temporada.</p>}
     <Terms offer={displayed} currentSalary={currentSalary} career={career}/>
     <button type="button" className="vc-transfer-sign" onClick={()=>accept(selected)} disabled={disabled}>
      <Check size={17} aria-hidden="true"/>{counterOffer?'Assinar contraproposta':selected.isStay?(keepsMarketContract(career,selected)?'Recusar propostas e ficar':'Confirmar renovação'):isLoan(selected)?'Confirmar empréstimo':'Assinar com '+selected.club}
     </button>
    </>}
    {mode==='compare'&&<div className="vc-transfer-comparison">
     {ordered.map(offer=><section key={offer.id} aria-label={'Comparação: '+offer.club}>
      <h4><CraqueCrest name={offer.club} size={30}/> {offer.club} <small>{withoutClub?"Sem taxa":offerType(offer,keepsMarketContract(career,offer))}</small></h4>
      <Terms offer={offer} currentSalary={currentSalary} career={career}/>
      <button type="button" onClick={()=>show('offer',offer)}>Ver condições de {offer.club} <ChevronRight size={15} aria-hidden="true"/></button>
     </section>)}
    </div>}
    {mode==='diary'&&(career.history.length?<ol className="vc-transfer-diary">{[...career.history].reverse().map((entry,i)=><li key={i}>
     <span>{entry.age} anos · {entry.title}</span><b>{entry.choice}</b><p>{withoutContractAmounts(entry.outcome)}</p>
    </li>)}</ol>:<p>O diário ainda não tem decisões registradas.</p>)}
    {mode==='compare'&&ordered.length===0&&<p>Nenhuma proposta registrada nesta janela.</p>}
    {mode==='offer'&&!selected&&<p>Nenhuma proposta selecionada.</p>}
   </div>
  </dialog>
 </section>
}
