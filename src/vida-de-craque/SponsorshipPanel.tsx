import {useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {ArrowLeft,ArrowRight,BadgeCheck,BriefcaseBusiness,CalendarDays,ChevronLeft,ChevronRight,Clock3,FileCheck2,FileText,History,Scale,ShieldCheck,Sparkles,X} from 'lucide-react'
import type {Career} from './engine'
import type {CommercialScene} from './commercial-event-stories'
import {commercialBrand} from './commercial-brands'
import {commercialReputationPolicy,sponsorshipPanelView,type CommercialAction} from './commercial-sponsorship'
import {officialSponsorLogo} from './official-sponsor-logos'
import './sponsorship-panel.css'

type View=ReturnType<typeof sponsorshipPanelView>
type Offer=View['offers'][number]
type Contract=View['contracts'][number]
type Terms=Offer['terms']
type Slot=CommercialAction['slot']
type Tab='overview'|'offers'|'history'
type Modal={kind:'offer'|'clauses'|'negotiate'|'compare'|'confirm'|'contract'|'announcement';id?:string;action?:CommercialAction}
type Signed={brandId:Offer['brandId'];slot:Slot;id?:string;endSeason?:number}

const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
const int=new Intl.NumberFormat('pt-BR')
const cash=(amount:number)=>currency.format(amount)
const signed=(value:number)=>value>0?'+'+int.format(value):value<0?'−'+int.format(-value):'0'
const sizeText=(value:number,singular:string,plural=singular+'s')=>int.format(value)+' '+(value===1?singular:plural)
const slotLabel:Record<Slot,string>={principal:'Principal',secundario:'Secundário'}
const sectorName={higiene:'Higiene e cuidado',cervejaria:'Cervejaria · 18+',refrigerante:'Refrigerantes',energetico:'Energéticos',hidratacao:'Hidratação',
 automovel:'Automóveis',moda:'Moda',relogio:'Relojoaria',humanitario:'Ação humanitária',esporte:'Material esportivo',snack:'Lanches',
 games:'Videogames',apostas:'Apostas fictícias · 18+',tecnologia:'Tecnologia',alimentacao:'Alimentação',aviacao:'Aviação'}
const relationName=(n:number)=>n<20?'Relação crítica':n<40?'Insatisfeito':n<60?'Relação regular':n<80?'Satisfeito':'Parceiro estratégico'

function Brand({brandId,large=false,eager=false}:{brandId:Offer['brandId'];large?:boolean;eager?:boolean}){
 const brand=commercialBrand(brandId)
 if(!brand)return <div className="vcs-brand-missing">Identidade indisponível</div>
 const logo=officialSponsorLogo(brand.name)
 return <figure className={'vcs-identity'+(large?' vcs-identity-large':'')} style={{'--vcs-brand':brand.color} as CSSProperties}>
  <div className="vcs-logo">
   {logo?<img src={import.meta.env.BASE_URL+logo.path} width={logo.width} height={logo.height}
    alt={'Logo fictícia: '+brand.name} loading={eager?'eager':'lazy'} decoding="async"/>:
    <span className="vcs-brand-missing">{brand.name}</span>}
  </div>
  <figcaption><strong>{brand.name}</strong><span>{brand.slogan}</span></figcaption>
 </figure>
}
function Relationship({value}:{value:number}){
 const label=relationName(value)
 return <div className="vcs-relationship" data-status={value<40?'alert':value>=80?'partner':'steady'}>
  <div><span>Relacionamento</span><strong>{label} · {value}/100</strong></div>
  <progress max={100} value={value} aria-label={'Relacionamento: '+label+' ('+value+' de 100)'}/>
 </div>
}
function Measurement({label,value,numeric}:{label:string;value:ReactNode;numeric?:number}){
 return <div className="vcs-measure" data-trend={numeric!==undefined?numeric>0?'up':numeric<0?'down':'flat':undefined}>
  <dt>{label}</dt><dd>{value}</dd>
 </div>
}
const termEnd=(season:number)=>'Temporada '+season
const monthsLeft=(c:Contract,season:number,paid:number)=>Math.max(0,(c.endSeason-season)*12)+
 Math.max(0,12-Math.max(paid,c.startSeason===season?c.startMonth-1:0))
const exitFee=(c:Contract,season:number)=>c.terms.terminationFee*Math.max(0,c.endSeason-season+1)
function TermsFields({terms,tight=false}:{terms:Terms;tight?:boolean}){
 return <dl className="vcs-measure-grid" aria-label={tight?'Resumo da proposta':'Valores e condições da proposta'}>
  <Measurement label="Valor anual" value={terms.annual?cash(terms.annual):'Sem pagamento'}/>
  <Measurement label="Por mês" value={cash(terms.monthly)}/>
  <Measurement label="Duração" value={sizeText(terms.duration,'temporada')}/>
  <Measurement label="Horas por mês" value={sizeText(terms.hours,'hora')}/>
  {!tight&&<>
   <Measurement label="Bônus na assinatura" value={cash(terms.signingBonus)}/>
   <Measurement label="Bônus por desempenho" value={cash(terms.performanceBonus)}/>
   <Measurement label="Campanhas previstas" value={sizeText(terms.campaigns,'campanha')}/>
   <Measurement label="Multa-base por temporada restante" value={cash(terms.terminationFee)}/>
  </>}
 </dl>
}
function Potential({terms}:{terms:Terms}){
 return <>
  <dl className="vcs-measure-grid" aria-label="Efeitos possíveis">
   <Measurement label="Seguidores" value={signed(terms.followers)} numeric={terms.followers}/>
   <Measurement label="Reputação" value={signed(terms.reputation)+' pts'} numeric={terms.reputation}/>
   <Measurement label="Fama" value={signed(terms.fame)+' pts'+(terms.international?' · alcance internacional':'')} numeric={terms.fame}/>
   <Measurement label="Desgaste físico" value={signed(-terms.physical)+' pts'} numeric={-terms.physical}/>
   <Measurement label="Desgaste mental" value={signed(-terms.mental)+' pts'} numeric={-terms.mental}/>
  </dl>
  <p className="vcs-note">Estimativas da campanha, não ganhos garantidos. Treino e rendimento mudam conforme descanso, agenda e decisões.</p>
 </>
}
function Clauses({terms,exitQuote,brandId}:{terms:Terms;exitQuote?:number;brandId?:string}){
 const brand=commercialBrand(brandId)
 const policy=brand?commercialReputationPolicy(brand):terms.strict?'rigorosa':'equilibrada'
 const duties=Array.isArray(terms.obligations)?terms.obligations:[terms.obligations]
 return <div className="vcs-clause-content">
  <dl className="vcs-measure-grid">
   <Measurement label="Exclusividade" value={typeof terms.exclusivity==='boolean'?(terms.exclusivity?'Sim, no segmento da marca':'Sem exclusividade de segmento'):terms.exclusivity}/>
   <Measurement label={exitQuote===undefined?'Multa-base por temporada restante':'Multa total para sair agora'} value={cash(exitQuote??terms.terminationFee)}/>
   <Measurement label="Cláusula de conduta" value={policy[0].toUpperCase()+policy.slice(1)}/>
  </dl>
  <h4>Obrigações contratuais</h4>
  <ul>{duties.filter(Boolean).map(label=><li key={label}>{label}</li>)}</ul>
  <p className="vcs-note">O prazo, as obrigações e o valor da multa acompanham a proposta negociada. Contratos concorrentes podem ser incompatíveis. Polêmicas públicas e imagem muito baixa pesam na renovação; o alcance por si só não substitui a confiança.</p>
 </div>
}
function OfferProfile({offer}:{offer:Offer}){
 const brand=commercialBrand(offer.brandId)
 return <div className="vcs-meta">
  {brand&&<><span>{sectorName[brand.sector]}</span><span>Prestígio: {brand.prestige}</span><span>Risco: {brand.risk}</span></>}
  <span>{offer.kind==='renovacao'?'Renovação':'Nova parceria'}</span>
  {offer.negotiation&&<span>{offer.negotiation==='rejected'?'Termos mantidos':'Proposta renegociada'}</span>}
 </div>
}
function ContractCard({contract,onDetails,season,paidMonths,slot,hasOffers,onOffers}:{contract?:Contract;onDetails:()=>void;season:number;paidMonths:number;slot:Slot;hasOffers:boolean;onOffers:()=>void}){
 return <article className="vcs-contract" data-featured={slot==='principal'} aria-label={'Patrocinador '+slot}>
  <div className="vcs-card-top"><span>{slot==='principal'?'Patrocinador principal':'Patrocinador secundário'}</span>
   <small>{contract?'Ativo':'Livre'}</small></div>
  {contract?<>
   <Brand brandId={contract.brandId} large={slot==='principal'} eager={slot==='principal'}/>
   <dl className="vcs-measure-grid">
    <Measurement label="Valor anual" value={contract.terms.annual?cash(contract.terms.annual):'Sem pagamento'}/>
    <Measurement label="Vigência" value={'Até a '+termEnd(contract.endSeason).toLocaleLowerCase('pt-BR')}/>
   </dl>
   <p className="vcs-contract-time"><Clock3 size={15} aria-hidden="true"/>
    {monthsLeft(contract,season,paidMonths)?sizeText(monthsLeft(contract,season,paidMonths),'mês','meses')+' de vigência restante':'Vigência atual no último mês'}</p>
   <Relationship value={contract.relationship}/>
   <button className="vcs-button" type="button" onClick={onDetails}><FileText size={16} aria-hidden="true"/> Ver contrato</button>
  </>:<div className="vcs-vacancy">
   <BriefcaseBusiness size={26} aria-hidden="true"/>
   <p>{slot==='principal'?'Nenhuma marca representa você no momento.':'Seu espaço para uma parceria complementar está livre.'}</p>
   {hasOffers&&<button className="vcs-button" type="button" onClick={onOffers}>Ver propostas <ArrowRight size={16} aria-hidden="true"/></button>}
  </div>}
 </article>
}

export default function SponsorshipPanel({career,onAction,busy=false,onBack,onResumeDecision,campaign,onCampaign,initialTab='overview'}:{
 career:Career;onAction?:(action:CommercialAction)=>void|boolean|Promise<void|boolean>;busy?:boolean;onBack?:()=>void;onResumeDecision?:()=>void;
 campaign?:CommercialScene;onCampaign?:(index:number)=>void|boolean|Promise<void|boolean>;initialTab?:Tab;
}){
 const view=sponsorshipPanelView(career)
 const [tab,setTab]=useState<Tab>(initialTab)
 const [selected,setSelected]=useState<string|undefined>(()=>initialTab==='offers'?view.offers.find(o=>!o.blocked)?.id:undefined)
 const [compareA,setCompareA]=useState<string>()
 const [compareB,setCompareB]=useState<string>()
 const [modal,setModal]=useState<Modal>()
 const [feedback,setFeedback]=useState('')
 const [submitting,setSubmitting]=useState(false)
 const [historyLimit,setHistoryLimit]=useState(6)
 const waiting=useRef<Signed|undefined>(undefined)
 const windowRef=useRef<HTMLDialogElement>(null)
 const opener=useRef<HTMLElement|null>(null)
 const titleId=useId()
 const modalId=useId()
 const tabsId=useId()
 const index=Math.max(0,view.offers.findIndex(offer=>offer.id===selected))
 const current=view.offers[index]
 const offer=modal?.id?view.offers.find(o=>o.id===modal.id):current
 const contract=modal?.id?view.contracts.find(a=>a.id===modal.id):undefined
 const compareLeft=view.offers.find(o=>o.id===compareA)??current
 const compareRight=view.offers.find(o=>o.id===compareB&&o.id!==compareLeft?.id)??
  view.offers.find(o=>o.id!==compareLeft?.id)
 const disabled=busy||submitting||!!view.blocked||!onAction||career.completed
 const blockedText=busy?'Conclua a decisão atual para movimentar seus contratos.':typeof view.blocked==='string'?view.blocked:
  view.blocked?'Os contratos comerciais ainda não estão disponíveis nesta fase da carreira.':undefined
 const mainContract=view.contracts.find(row=>row.slot==='principal')
 const secondary=view.contracts.find(row=>row.slot==='secundario')
 const paidMonths=career.commercial?.paidThrough?.season===view.season?career.commercial.paidThrough.month:0
 const totals=view.contracts.reduce((amount,row)=>amount+row.terms.monthly*monthsLeft(row,view.season,paidMonths),0)
 const changeTab=(value:Tab)=>{setFeedback('');setTab(value)}
 const pickOffer=(direction:number)=>{
  setFeedback('')
  if(view.offers.length)setSelected(view.offers[(index+direction+view.offers.length)%view.offers.length].id)
 }
 function open(mode:Modal){
  if(!windowRef.current?.open&&document.activeElement instanceof HTMLElement)opener.current=document.activeElement
  setFeedback('')
  setModal(mode)
 }
 function closeNow(){
  if(windowRef.current?.open)windowRef.current.close()
  else setModal(undefined)
 }
 useLayoutEffect(()=>{
  if(modal&&windowRef.current&&!windowRef.current.open){
   windowRef.current.showModal()
   windowRef.current.querySelector<HTMLElement>('[data-modal-focus]')?.focus()
  }
 },[modal])

 useEffect(()=>{
  const target=waiting.current
  if(!target)return
  const acquired=view.contracts.find(c=>c.brandId===target.brandId&&c.slot===target.slot&&
   (c.id!==target.id||c.endSeason!==target.endSeason))
  if(acquired){
   waiting.current=undefined
   setFeedback('Contrato registrado com sucesso.')
   if(acquired.slot==='principal'||acquired.terms.annual>=1_000_000)setModal({kind:'announcement',id:acquired.id})
   else{
    if(windowRef.current?.open)windowRef.current.close()
    else setModal(undefined)
   }
  }
 },[view.contracts])

 async function commit(action:CommercialAction){
  if(disabled||!onAction)return
  const target=view.offers.find(o=>o.id===action.offerId)
  const previous=view.contracts.find(row=>row.slot===action.slot)
  if(target&&(action.kind==='sign'||action.kind==='renew'))
   waiting.current={brandId:target.brandId,slot:action.slot,id:previous?.id,endSeason:previous?.endSeason}
  else waiting.current=undefined
  setSubmitting(true)
  setFeedback('')
  try{
   const ok=await onAction(action)
   if(ok===false){
    waiting.current=undefined
    setFeedback(action.kind==='sign'||action.kind==='renew'?'O acordo não foi concluído. Confira a disponibilidade da vaga e as cláusulas de exclusividade.':
     'A negociação não está disponível agora. Confira a proposta e o estado do contrato.')
    return
   }
   if(action.kind==='negotiate-money'||action.kind==='negotiate-time'){
    if(target)setSelected(target.id)
    setFeedback('Pedido registrado. Confira os termos atualizados e a resposta da marca.')
    setModal({kind:'offer',id:target?.id})
   }else if(action.kind!=='sign'&&action.kind!=='renew'){
    closeNow()
    if(action.kind==='decline')setFeedback('Proposta recusada.')
    if(action.kind==='decline-all')setFeedback('As propostas desta vaga foram recusadas.')
    if(action.kind==='terminate')setFeedback('Rescisão registrada. Confira o extrato.')
   }
  }catch{
   waiting.current=undefined
   setFeedback('Não foi possível concluir esta ação. Nenhuma assinatura foi confirmada.')
  }finally{setSubmitting(false)}
 }
 function advanceOffer(button:HTMLButtonElement,value:'sign'|'renew'|'decline',row:Offer){
  if(!windowRef.current?.open)opener.current=button
  open({kind:'confirm',id:row.id,action:{kind:value,slot:row.slot,offerId:row.id}})
 }
 async function answerCampaign(index:number){
  if(!onCampaign||disabled)return
  setSubmitting(true)
  setFeedback('')
  try{
   const ok=await onCampaign(index)
   setFeedback(ok===false?'Este compromisso não está disponível agora.':'Escolha registrada. Sua consequência está no histórico comercial.')
  }catch{
   setFeedback('Não foi possível confirmar a escolha comercial.')
  }finally{setSubmitting(false)}
 }
 const title=modal?.kind==='compare'?'Comparar propostas':modal?.kind==='clauses'?'Cláusulas do acordo':modal?.kind==='negotiate'?'Negociar termos':
  modal?.kind==='contract'?'Contrato ativo':modal?.kind==='confirm'?'Confirmar decisão':modal?.kind==='announcement'?'Anúncio oficial':'Proposta de patrocínio'
 const tabs=[{id:'overview',label:'Painel',icon:BriefcaseBusiness},{id:'offers',label:'Propostas',icon:FileText},{id:'history',label:'Histórico',icon:History}] as const

 return (<section className="vcs-panel" aria-labelledby={titleId}>
  <header className="vcs-header">
   {onBack&&<button className="vcs-back" type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/> Voltar</button>}
   <div><span className="vcs-kicker">Vida de Craque · Comercial</span><h2 id={titleId}>Patrocínios</h2>
    <p>Perfil comercial: <strong>{view.stage}</strong>. Negocie seu tempo e seus direitos de imagem.</p></div>
   <span className="vcs-season"><CalendarDays size={15} aria-hidden="true"/> Temporada {view.season}</span>
  </header>
  <nav className="vcs-tabs" aria-label="Seções de patrocínio" id={tabsId}>
   {tabs.map(({id,label,icon:Icon})=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>changeTab(id)}>
    <Icon size={16} aria-hidden="true"/>{label}{id==='offers'&&view.offers.length>0?<span>{view.offers.length}</span>:null}
   </button>)}
  </nav>
  {view.reviewNotices.length>0&&tab==='overview'&&<section className="vcs-note" aria-label="Recados das marcas">
   {view.reviewNotices.map(row=><p key={row.brandId}><strong>{row.name}:</strong> {row.message}</p>)}
  </section>}
  {blockedText&&<div className="vcs-note vcs-window"><ShieldCheck size={17} aria-hidden="true"/><span>{blockedText}</span>
   {busy&&onResumeDecision&&<button type="button" className="vcs-back" onClick={onResumeDecision}>Voltar à decisão</button>}
  </div>}
  {tab==='overview'&&<div className="vcs-content">
   <dl className="vcs-totals">
    <Measurement label="Receita mensal publicitária" value={cash(view.monthly)}/>
    <Measurement label="Contratos ativos · valor restante" value={cash(totals)}/>
    <Measurement label="Recebido na carreira" value={cash(view.totalEarned)}/>
   </dl>
   <div className="vcs-contracts">
    {([['principal',mainContract],['secundario',secondary]] as const).map(([slot,row])=><ContractCard key={slot} contract={row} slot={slot} season={view.season} paidMonths={paidMonths}
     hasOffers={view.offers.some(o=>o.slot===slot)} onOffers={()=>{
      setSelected(view.offers.find(o=>o.slot===slot)?.id);changeTab('offers')
     }} onDetails={()=>open({kind:'contract',id:row?.id})}/>)}
   </div>
   <section className="vcs-commitments" aria-label="Próximos compromissos">
    <h3><CalendarDays size={17} aria-hidden="true"/> Próximos compromissos</h3>
    {campaign?<div className="vcs-campaign">
     <Brand brandId={campaign.sponsorScene.brand.id}/>
     <strong>{campaign.title}</strong><p>{campaign.story}</p>
     {onCampaign&&<details><summary>Responder ao compromisso</summary>
      <div className="vcs-campaign-options">{campaign.choices.map((choice,i)=><button className="vcs-button" type="button" key={choice.action}
       disabled={disabled} onClick={()=>void answerCampaign(i)}><strong>{choice.label}</strong><span>{choice.description}</span></button>)}</div>
     </details>}
    </div>
     :<p>Nenhuma campanha exige uma decisão agora. A carga prevista dos contratos está detalhada abaixo.</p>}
    {view.contracts.length>0&&<ul>{view.contracts.map(row=><li key={row.id}>
     <strong>{commercialBrand(row.brandId)?.name}</strong><span>{sizeText(row.terms.campaigns,'campanha')} por temporada · {sizeText(row.terms.hours,'hora')}/mês</span>
    </li>)}</ul>}
   </section>
  </div>}
  {tab==='offers'&&<div className="vcs-content">
   {current?<><div className="vcs-offer-nav">
    <button className="vcs-icon-button" type="button" aria-label="Proposta anterior" onClick={()=>pickOffer(-1)} disabled={view.offers.length<2}><ChevronLeft size={21} aria-hidden="true"/></button>
    <span aria-live="polite" aria-atomic="true">Proposta {index+1} de {view.offers.length}</span>
    <button className="vcs-icon-button" type="button" aria-label="Próxima proposta" onClick={()=>pickOffer(1)} disabled={view.offers.length<2}><ChevronRight size={21} aria-hidden="true"/></button>
   </div><article className="vcs-offer-card" aria-label="Proposta selecionada">
    <div className="vcs-card-top"><span>{slotLabel[current.slot]}</span><small>{current.kind==='renovacao'?'Renovação':'Em análise'}</small></div>
    <Brand brandId={current.brandId} large eager/>
    <OfferProfile offer={current}/>
    <TermsFields terms={current.terms} tight/>
    <Relationship value={current.relationship}/>
    {current.blocked&&<p className="vcs-note vcs-offer-blocked"><ShieldCheck size={15} aria-hidden="true"/>{current.blocked}</p>}
    <div className="vcs-button-group">
     <button className="vcs-button vcs-primary" type="button" disabled={disabled||!!current.blocked} onClick={e=>advanceOffer(e.currentTarget,current.kind==='renovacao'?'renew':'sign',current)}>
      <FileCheck2 size={17} aria-hidden="true"/>{current.kind==='renovacao'?'Renovar contrato':'Aceitar contrato'}
     </button>
     <button className="vcs-button" type="button" onClick={()=>open({kind:'offer',id:current.id})}>Ver proposta</button>
     <button className="vcs-button" type="button" disabled={disabled||!!current.negotiation||!!current.blocked} onClick={()=>open({kind:'negotiate',id:current.id})}>Negociar</button>
     <button className="vcs-button" type="button" onClick={()=>open({kind:'clauses',id:current.id})}>Ver cláusulas</button>
     <button className="vcs-button vcs-muted" type="button" disabled={disabled} onClick={e=>advanceOffer(e.currentTarget,'decline',current)}>Recusar</button>
    </div>
   </article>
   <button className="vcs-button vcs-compare-button" type="button" disabled={view.offers.length<2} onClick={()=>{
    setCompareA(current.id);setCompareB(view.offers.find(o=>o.id!==current.id)?.id);open({kind:'compare'})
   }}><Scale size={17} aria-hidden="true"/> Comparar propostas</button>
   {view.offers.filter(o=>o.slot===current.slot).length>1&&<button className="vcs-button vcs-muted vcs-compare-button" type="button" disabled={disabled}
    onClick={()=>open({kind:'confirm',id:current.id,action:{kind:'decline-all',slot:current.slot}})}>
     Recusar todas · {slotLabel[current.slot]}
   </button>}</>:<div className="vcs-empty">
    <FileText size={25} aria-hidden="true"/><h3>Nenhuma proposta disponível</h3>
    <p>Novas ofertas dependem do interesse das marcas. Você pode seguir a carreira sem aceitar um patrocínio.</p>
   </div>}
  </div>}
  {tab==='history'&&<div className="vcs-content">
   <dl className="vcs-totals vcs-history-total"><Measurement label="Total recebido em patrocínios" value={cash(view.totalEarned)}/></dl>
   <CommercialHistory view={view} limit={historyLimit}/>
   {view.history.length>historyLimit&&<button type="button" className="vcs-button" onClick={()=>setHistoryLimit(n=>n+6)}>Ver mais registros</button>}
  </div>}
  {!modal&&feedback&&<p className="vcs-feedback" role="status">{feedback}</p>}
  <p className="vcs-disclaimer">Marcas e contratos do universo fictício Vida de Craque. Nenhuma oferta envolve transações reais.</p>

  <dialog className="vcs-dialog" ref={windowRef} aria-labelledby={modalId}
   onClose={()=>{setModal(undefined);opener.current?.focus()}}
   onClick={e=>{if(e.target===e.currentTarget&&!submitting)closeNow()}}>
   {modal&&<div className="vcs-dialog-inner">
    <div className="vcs-dialog-bar"><div><span className="vcs-kicker">Direitos de imagem</span><h3 id={modalId}>{title}</h3></div>
     <button data-modal-focus className="vcs-icon-button" type="button" disabled={submitting} aria-label="Fechar detalhe de patrocínio" onClick={closeNow}><X size={21} aria-hidden="true"/></button></div>
    {modal.kind==='offer'&&offer&&<>
     <Brand brandId={offer.brandId} large/><OfferProfile offer={offer}/><TermsFields terms={offer.terms}/><Potential terms={offer.terms}/>
     {offer.blocked&&<p className="vcs-note vcs-offer-blocked">{offer.blocked}</p>}
     <div className="vcs-button-group">
      <button className="vcs-button vcs-primary" type="button" disabled={disabled||!!offer.blocked} onClick={e=>advanceOffer(e.currentTarget,offer.kind==='renovacao'?'renew':'sign',offer)}>
       {offer.kind==='renovacao'?'Renovar contrato':'Aceitar contrato'}</button>
      <button className="vcs-button" type="button" onClick={()=>open({kind:'clauses',id:offer.id})}>Ver cláusulas</button>
     </div>
    </>}
    {modal.kind==='clauses'&&offer&&<><Brand brandId={offer.brandId}/><Clauses terms={offer.terms} brandId={offer.brandId}/>
     <button className="vcs-button" type="button" onClick={()=>open({kind:'offer',id:offer.id})}>Voltar à proposta</button>
    </>}
    {modal.kind==='contract'&&contract&&<>
     <Brand brandId={contract.brandId} large/><Relationship value={contract.relationship}/><TermsFields terms={contract.terms}/>
     <Clauses terms={contract.terms} brandId={contract.brandId} exitQuote={exitFee(contract,view.season)}/>
     {career.money<exitFee(contract,view.season)&&<p className="vcs-note">O saldo atual não cobre a multa de saída.</p>}
     <button className="vcs-button vcs-danger" type="button" disabled={disabled||career.money<exitFee(contract,view.season)} onClick={()=>open({kind:'confirm',id:contract.id,action:{kind:'terminate',slot:contract.slot}})}>
      Rescindir contrato</button>
    </>}
    {modal.kind==='negotiate'&&offer&&<>
     <Brand brandId={offer.brandId}/><TermsFields terms={offer.terms} tight/>
     <p className="vcs-note">A marca pode aceitar, oferecer uma contraproposta ou manter os valores atuais. Negociar não assina o contrato.</p>
     <div className="vcs-button-group">
      <button className="vcs-button vcs-primary" type="button" disabled={disabled||!!offer.blocked||offer.terms.annual===0} onClick={()=>void commit({kind:'negotiate-money',slot:offer.slot,offerId:offer.id})}>
       Negociar um aumento
      </button>
      <button className="vcs-button" type="button" disabled={disabled||!!offer.blocked} onClick={()=>void commit({kind:'negotiate-time',slot:offer.slot,offerId:offer.id})}>
       Solicitar menos compromissos
      </button>
     </div>
    </>}
    {modal.kind==='compare'&&compareLeft&&compareRight&&<div className="vcs-compare-grid">
     {([compareLeft,compareRight] as const).map((row,i)=><div key={i}>
      <label className="vcs-control-label">Proposta {i+1}<select value={row.id} onChange={e=>(i===0?setCompareA:setCompareB)(e.target.value)}>
       {view.offers.map(o=><option key={o.id} value={o.id} disabled={(i===0?compareRight:compareLeft).id===o.id}>{commercialBrand(o.brandId)?.name}</option>)}
      </select></label>
      <Brand brandId={row.brandId}/><OfferProfile offer={row}/>
      <dl className="vcs-measure-grid">
       <Measurement label="Valor anual" value={row.terms.annual?cash(row.terms.annual):'Sem pagamento'}/>
       <Measurement label="Bônus na assinatura" value={cash(row.terms.signingBonus)}/>
       <Measurement label="Horas por mês" value={sizeText(row.terms.hours,'hora')}/>
       <Measurement label="Reputação" value={signed(row.terms.reputation)+' pts'} numeric={row.terms.reputation}/>
       <Measurement label="Fama" value={signed(row.terms.fame)+' pts'} numeric={row.terms.fame}/>
       <Measurement label="Risco de imagem" value={commercialBrand(row.brandId)?.risk}/>
       <Measurement label="Multa para sair" value={cash(row.terms.terminationFee)}/>
      </dl>
      <button className="vcs-button" type="button" onClick={()=>open({kind:'offer',id:row.id})}>Ver esta proposta</button>
     </div>)}
    </div>}
    {modal.kind==='confirm'&&modal.action&&(()=>{
     const action=modal.action
     const terms=action.kind==='terminate'?contract?.terms:offer?.terms
     const brandId=action.kind==='terminate'?contract?.brandId:offer?.brandId
     if(!terms||!brandId)return <p className="vcs-note">O acordo mudou. Volte e abra a versão mais recente.</p>
     return <><Brand brandId={brandId}/>
      <p>{action.kind==='terminate'?'Você vai encerrar este contrato. Multa para a saída agora: '+cash(exitFee(contract!,view.season))+'.':
       action.kind==='decline-all'?'As propostas da vaga '+action.slot+' serão recusadas. Nenhum contrato ativo será cancelado.':
       action.kind==='decline'?'Você pode continuar sem esta marca. Esta proposta não será assinada.':
       'Você vai '+(action.kind==='renew'?'renovar':'assinar')+' o contrato '+action.slot+' de '+sizeText(terms.duration,'temporada')+
        ', no valor anual de '+cash(terms.annual)+'.'}</p>
      <div className="vcs-button-group">
       <button className={'vcs-button '+(action.kind==='terminate'||action.kind==='decline'||action.kind==='decline-all'?'vcs-danger':'vcs-primary')} disabled={disabled||(action.kind==='terminate'?career.money<exitFee(contract!,view.season):(action.kind==='sign'||action.kind==='renew')&&!!offer?.blocked)}
        type="button" onClick={()=>void commit(action)}>{action.kind==='terminate'?'Confirmar rescisão':action.kind==='renew'?'Confirmar renovação':
         action.kind==='decline'||action.kind==='decline-all'?'Confirmar recusa':'Confirmar assinatura'}</button>
       <button className="vcs-button" type="button" disabled={submitting} onClick={closeNow}>Voltar</button>
      </div>
     </>
    })()}
    {modal.kind==='announcement'&&contract&&<div className="vcs-announcement">
     <div className="vcs-announcement-banner"><span><BadgeCheck size={18} aria-hidden="true"/> CONTRATO CONFIRMADO</span>
      <Brand brandId={contract.brandId} large/></div>
     <span className="vcs-kicker"><Sparkles size={16} aria-hidden="true"/> Nova parceria no Vida de Craque</span>
     <h4>{career.name} é o novo embaixador da marca</h4>
     <p>Patrocínio {contract.slot} registrado até a temporada {contract.endSeason}.</p>
     <button className="vcs-button vcs-primary" type="button" onClick={closeNow}>Voltar aos patrocínios</button>
    </div>}
    {feedback&&<p className="vcs-feedback" role="status">{feedback}</p>}
   </div>}
  </dialog>
 </section>
 )
}

function CommercialHistory({view,limit}:{view:View;limit:number}){
 if(!view.history.length)return <div className="vcs-empty"><History size={25} aria-hidden="true"/><h3>O histórico ainda está vazio</h3>
  <p>Assinaturas, pagamentos, campanhas e encerramentos aparecem aqui depois de acontecer.</p></div>
 return <ol className="vcs-history-list">{[...view.history].reverse().slice(0,limit).map((entry,i)=><li key={entry.season+'-'+entry.action+'-'+i}>
  <span>Temporada {entry.season}{entry.slot?' · '+slotLabel[entry.slot]:''}</span>
  <strong>{commercialBrand(entry.brandId)?.name??'Movimentação comercial'}</strong>
  <p>{entry.text}</p>
  {entry.amount!==undefined&&entry.amount!==0&&<small>{cash(entry.amount)}</small>}
 </li>)}</ol>
}
