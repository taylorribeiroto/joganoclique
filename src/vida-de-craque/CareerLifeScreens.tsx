import {professionalTraitExplanation} from './reputation-metrics'
import {familyRelocationView,type FamilyRelocationChoice} from './family-relocation'
import {FAMILY_RELOCATION_FOCUS} from './career-opportunities'
import {careerTraits} from './career-traits'
import GoalkeeperPerformance from './GoalkeeperPerformance'
import {goalkeeperRecord} from './goalkeeper-record'
import {SeasonMoneyDashboard} from './SeasonMoneyDashboard'
import {commercialGiftRows} from './commercial-event-stories'
import {LIFE_CAST} from './life-events'
import {financeDebt,financeDecisionFor,financeInvestments,takeLifeFinance,VENTURE_LABELS,ventureExplanation,type FinanceEntry,type FinanceMovement} from './life-finance'
import FinanceInvestmentDesk from './FinanceInvestmentDesk'
import {investmentProduct,investmentResultCopy,type InvestmentOrder} from './investment-portfolio'
import { useId, useState, type ReactNode } from 'react'
import { Activity, ArrowLeft, ArrowRight, BarChart3, Coins, Dumbbell, Heart, HeartPulse, Home, Shield, UsersRound, type LucideIcon } from 'lucide-react'
import { activeRecovery, injuryLabel, playerOverall, type Career } from './engine'
import { weeksForGames } from './career-evolution'
import { compactTransferMoney, transferMoney } from './transfer-currency'
import { ArenaFinances } from './ArenaNavigation'
import { lifeMatchModifiers, lifeOf, lifeTrainingQuote, type TrainingAction } from './life-career'
import type { LifePerson } from './life-events'
import { financeCareerStatus } from './life-finance'
import { AthleteLifestyle, LifestyleSummary } from './LifestylePicker'
import {familyChildren,familyHome,familyStatus} from './life-career'
import type { Lifestyle } from './lifestyle'
import TrainingProfile from './TrainingProfile'
import './career-life-screens.css'

type ScreenProps={career:Career;season:number;onBack?:()=>void;headingId?:string}
type MetricItem={label:string;value:ReactNode}
type MeterItem={label:string;value?:number}
type SectionProps=Pick<ScreenProps,'season'|'onBack'|'headingId'>&{name:string;kind:string;subtitle:string;Icon:LucideIcon;children:ReactNode}
function Screen({season,onBack,headingId,name,kind,subtitle,Icon,children}:SectionProps){
 const fallbackId=useId()
 const heading=headingId??fallbackId
 return <section className="vc-life-screen" data-screen={kind} aria-labelledby={heading}>
  <header className="vc-life-hero">
   <div className="vc-life-hero-top"><span><Icon size={16} aria-hidden="true"/> Vida de Craque</span><b>Temporada {season}</b></div>
   <h2 id={heading} tabIndex={-1}>{name}</h2>
   <p>{subtitle}</p>
  </header>
  <div className="vc-life-body">{children}</div>
  {onBack&&<div className="vc-life-footer"><button type="button" className="vc-life-action" onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/> Voltar à Central</button></div>}
 </section>
}
function Box({title,children,Icon,headingId}:{title:string;children:ReactNode;Icon?:LucideIcon;headingId?:string}){
 const fallback=useId()
 const id=headingId??fallback
 return <section className="vc-life-box" aria-labelledby={id}>
  <h3 id={id} tabIndex={headingId?-1:undefined}>{Icon&&<Icon size={20} aria-hidden="true"/>}{title}</h3>
  {children}
 </section>
}
const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0})
const decimal=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})
const amount=(value?:number)=>value===undefined?'—':number.format(value)
function Metrics({items}:{items:MetricItem[]}){
 return <dl className="vc-life-metrics">{items.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}
function Meters({items}:{items:MeterItem[]}){
 return <ul className="vc-life-meters">{items.map(({label,value})=><li key={label}>
  <span>{label}</span>{value===undefined?<span>Não registrado</span>:<><progress value={value} max={100} aria-label={label}/><strong>{value}/100</strong></>}
 </li>)}</ul>
}
function PendingChoice({title,onClick}:{title:string;onClick?:()=>void}){
 if(!onClick)return null
 return <button type="button" className="vc-life-action is-primary" onClick={onClick}>{title} <ArrowRight size={17} aria-hidden="true"/></button>
}
const squadStatus=(role:Career['squadRole'])=>role==='titular'?'Titular':role==='disputa'?'Rotação':role==='reserva'?'Reserva':'Não registrado'

const trainings:readonly {id:TrainingAction;name:string}[]=[
 {id:'fisico',name:'Treino físico'},{id:'tecnico',name:'Treino técnico'},{id:'tatico',name:'Treino tático'},{id:'mental',name:'Preparação mental'},
 {id:'descanso',name:'Descanso'},{id:'extra',name:'Treino extra'},{id:'fisioterapia',name:'Fisioterapia'},
 {id:'nutricionista',name:'Nutricionista'},{id:'psicologo',name:'Psicólogo'},
]
const metricLabels:Record<string,string>={mental:'Mental',morale:'Moral',condition:'Condição física',form:'Forma',discipline:'Disciplina',friendships:'Amizades',
 family:'Família',image:'Imagem',adaptation:'Adaptação',coach:'Confiança do técnico',training:'Treino',fans:'Torcida',fame:'Fama'}
type TrainingProps=ScreenProps&{onPendingChoice?:()=>void;onTraining?:(action:TrainingAction)=>boolean|void|Promise<boolean|void>;trainingBusy?:boolean;trainingBlocked?:string}
export function TrainingScreen({career,onPendingChoice,onTraining,trainingBusy=false,trainingBlocked,...screen}:TrainingProps){
 const recovery=activeRecovery(career)
 const {metrics,focus,trainingUsed}=lifeOf(career)
 const match=lifeMatchModifiers(career)
 const [selected,setSelected]=useState<TrainingAction>()
 const [status,setStatus]=useState('')
 const selectedName=trainings.find(item=>item.id===selected)?.name
 const rawQuote=selected===undefined?undefined:lifeTrainingQuote(career,selected)
 const quote=rawQuote&&trainingBlocked?{...rawQuote,available:false,reason:trainingBlocked}:rawQuote
 const confirm=async()=>{
  if(!selected||!quote?.available||!onTraining||trainingBusy)return
  setStatus('')
  const result=await onTraining(selected)
  if(result!==false){setStatus(selectedName+' registrado.');setSelected(undefined)}
 }
 return <Screen {...screen} name="Treino" kind="training" Icon={Dumbbell} subtitle="Acompanhe o preparo e desenvolva o seu estilo em campo.">
  <Box title="Condição do atleta" Icon={Activity}>
   <Meters items={[{label:'Forma',value:metrics.form},{label:'Moral',value:metrics.morale},{label:'Condição física',value:metrics.condition},{label:'Ritmo de treinamento',value:metrics.training}]}/>
   <Metrics items={[{label:'Posição no elenco',value:squadStatus(career.squadRole)},{label:'Confiança do técnico',value:(career.coachTrust??metrics.coach)+'/100'},
    {label:'Foco semanal',value:trainings.find(item=>item.id===focus)?.name??'Não escolhido'},
    {label:'Última preparação',value:trainings.find(item=>item.id===trainingUsed)?.name??'Não registrada'}]}/>
  </Box>
  <Box title="Recuperação" Icon={HeartPulse}>
   {recovery?<p>{injuryLabel(recovery.kind,recovery.severity)} · {recovery.gamesRemaining} {recovery.gamesRemaining===1?'jogo restante':'jogos restantes'} · cerca de {weeksForGames(recovery.gamesRemaining)} sem.</p>:<p>Sem lesão registrada no momento.</p>}
   <PendingChoice title="Abrir treino pendente" onClick={onPendingChoice}/>
  </Box>
  {!career.completed&&onTraining&&<Box title="Preparação do atleta" Icon={Dumbbell}>
   <p>Confira o custo e o efeito previsto antes de confirmar. A preparação não avança a temporada.</p>
   <div className="vc-life-training-grid">{trainings.map(({id,name})=><button key={id} type="button" className="vc-life-action"
    disabled={trainingBusy} aria-pressed={id===selected} onClick={()=>{setStatus('');setSelected(id)}}>{name}</button>)}</div>
   {quote&&<div className="vc-life-preview" aria-live="polite">
    <strong>{selectedName} · {quote.cost===0?'Gratuito':transferMoney(quote.cost)}</strong>
    {quote.reason&&<p>{quote.reason}</p>}
    {quote.available&&quote.support&&<p>{quote.support}</p>}
    {!!Object.keys(quote.effects).length&&<ul>{Object.entries(quote.effects).flatMap(([key,value])=>typeof value==='number'?[<li key={key}>{metricLabels[key]??key}: {value>0?'+':''}{value}</li>]:[])}</ul>}
    <button type="button" className="vc-life-action is-primary" disabled={!quote.available||trainingBusy} onClick={()=>void confirm()}>Confirmar preparação</button>
   </div>}
   <p className="vc-life-status" role="status">{status}</p>
  </Box>}
  <Box title="Como isso chega ao jogo" Icon={Activity}>
   <Metrics items={[{label:'Ajuste na nota projetada',value:(match.rating>=0?'+':'')+decimal.format(match.rating)},
    {label:'Risco relativo de lesão',value:decimal.format(match.injury)+'×'},{label:'Sinal para olheiros',value:(match.offer>=0?'+':'')+match.offer},{label:'Pressão sobre a confiança',value:(match.trust>=0?'+':'')+match.trust}]}/>
   {match.reasons.length?<ul className="vc-life-list">{match.reasons.map(reason=><li key={reason}>{reason}</li>)}</ul>:<p>Nenhum efeito especial de preparação registrado agora.</p>}
  </Box>
  <TrainingProfile career={career}/>
 </Screen>
}

export function FinanceScreen({career,onPendingChoice,onFinance,onInvest,financeBusy=false,onSponsors,management,details,...screen}:ScreenProps&{onPendingChoice?:()=>void;onFinance?:(index:number)=>unknown;onInvest?:(order:InvestmentOrder)=>void;financeBusy?:boolean;onSponsors?:()=>void;management?:ReactNode;details?:ReactNode}){
 const financeActions=onFinance?financeDecisionFor(career):undefined
 const status=financeCareerStatus(career)
 const [seasonFilter,setSeasonFilter]=useState<number>()
 const [receipt,setReceipt]=useState<{season:number;label:string;before:number;after:number;oldInvest:number;invest:number}>()
 const gifts=commercialGiftRows(career)
 const fiscalSeasons=[...new Set([...gifts.map(g=>g.season),...(career.finance?.history.map(e=>e.season)??[]),...(career.finance?.movements?.map(m=>m.season)??[])])].sort((a,b)=>b-a)
 const shown=fiscalSeasons.includes(seasonFilter??-1)?seasonFilter:fiscalSeasons[0]
 const entry=career.finance?.history.find(e=>e.season===shown)
 const movements=career.finance?.movements?.filter(m=>m.season===shown)??[]
 return <Screen {...screen} name="Finanças" kind="finance" Icon={Coins} subtitle="Acompanhe o dinheiro da temporada, tome decisões e veja o que fica no seu patrimônio.">
  {career.mode==='rapido'?<ArenaFinances career={career}/>:<SeasonMoneyDashboard career={career} onSponsors={onSponsors}/>}
  {management}
  <p>Todos os valores pessoais e do extrato são exibidos em reais (R$).</p>
  <Box title="Vínculo atual" Icon={Shield}>
   <Metrics items={[{label:'Clube',value:career.club},{label:'Contrato até',value:career.contractUntilSeason===undefined?'Não registrado':'Temporada '+career.contractUntilSeason},
    {label:'Multa rescisória',value:career.releaseClause===undefined?'Não registrada':compactTransferMoney(career.releaseClause)},
    ...(career.loanUntilSeason===undefined?[]:[{label:'Fim do empréstimo',value:'Temporada '+career.loanUntilSeason}])]}/>
   <PendingChoice title="Voltar à decisão pendente" onClick={onPendingChoice}/>
  </Box>
  <Box title="Patrimônio" Icon={Coins}>
   <Metrics items={[
    {label:'Patrimônio líquido',value:transferMoney(status.worth)},
    {label:'Investimentos',value:transferMoney(financeInvestments(career.finance))},{label:'Bens',value:transferMoney(career.finance?.assets??0)},
    {label:'Ajuda à família',value:transferMoney(career.finance?.familySupport??0)},
    {label:'Saldo devedor',value:transferMoney(financeDebt(career.finance,career.rapidLuxuryDebt))}
   ]}/>
   {status.insolvent?<p className="vc-life-preview"><b>Insolvência na carreira</b> · As dívidas superam o seu dinheiro, aplicações e bens. A carreira continua; abra o plano de recuperação em Opções de investimento.</p>:
    status.billionaire?<p className="vc-life-preview"><b>Patrimônio bilionário</b> · Seu patrimônio líquido simulado chegou a R$ 1 bilhão ou mais. Isso não significa que o dinheiro todo está em caixa.</p>:
    status.recovered!==undefined?<p>Você saiu da insolvência na temporada {status.recovered}.</p>:null}
   <p>O valor de mercado do passe é uma estimativa de transferência, não faz parte do patrimônio do atleta.</p>
  </Box>
  {financeActions&&<Box title="Planejamento do caixa" Icon={Coins}>
   <div className="vc-life-training-grid">{financeActions.choices.map((choice,i)=><button key={choice.label} type="button"
    className="vc-life-action" disabled={financeBusy} onClick={()=>{
     const expected=takeLifeFinance(career,i)
     if(expected===career)return
     setReceipt({season:career.year,label:choice.label,before:career.money,after:expected.money,
      oldInvest:financeInvestments(career.finance),invest:financeInvestments(expected.finance)})
     onFinance?.(i)
    }}><span><b>{choice.label}</b><br/>{choice.description}</span></button>)}</div>
  </Box>}
  {receipt&&receipt.season===career.finance?.lastDecisionSeason&&receipt.after===career.money&&<Box title="Decisão registrada" Icon={Coins}>
   <p role="status">{receipt.label}. Caixa: {transferMoney(receipt.before)} → {transferMoney(receipt.after)}
    {receipt.oldInvest!==receipt.invest&&<>. Investimentos: {transferMoney(receipt.oldInvest)} → {transferMoney(receipt.invest)}</>}.</p>
  </Box>}
  <Box title="Opções de investimento" Icon={Coins}>
   <FinanceInvestmentDesk key={career.seed} career={career} onOrder={onInvest} busy={financeBusy}/>
  </Box>
  <Box title="Extrato por temporada" Icon={Coins}>
   {shown!==undefined?<><label className="vc-life-select">Temporada do extrato
    <select value={shown} onChange={e=>setSeasonFilter(Number(e.currentTarget.value))}>{fiscalSeasons.map(s=>
     <option key={s} value={s}>Temporada {s}{s===career.year+1&&!career.completed?' · em andamento':''}</option>)}</select>
   </label><FinanceStatement entry={entry} movements={movements}/>
   {gifts.some(g=>g.season===shown)&&<><h4 className="vc-life-ledger-heading">Presentes recebidos · não são dinheiro em caixa</h4>
    <ul className="vc-life-ledger-lines">{gifts.filter(g=>g.season===shown).map(g=><li key={g.id}><span>{g.name} · {g.brand}</span>
     <strong>{transferMoney(g.value)}</strong></li>)}</ul></>}</>:
    <p>O extrato começa no primeiro fechamento financeiro registrado. Saves antigos não recebem lançamentos retroativos.</p>}
  </Box>
  {details}
 </Screen>
}

function FinanceStatement({entry,movements}:{entry?:FinanceEntry;movements:FinanceMovement[]}){
 const money=(n:number)=>transferMoney(n)
 const r=entry?.recurring,w=entry?.wealthReceipt
 const items:MetricItem[]=entry?[
  ...(entry.openingCash===undefined?[]:[{label:'Caixa antes do fechamento',value:money(entry.openingCash)}]),
  {label:'Salários brutos',value:money(entry.grossSalary-(entry.appearanceBonus??0))},
  ...(entry.appearanceBonus?[{label:'Bônus bruto por jogos disputados',value:money(entry.appearanceBonus)}]:[]),{label:'Chuteiras e patrocínios anteriores',value:money(entry.sponsors)},
  ...(entry.commercialGross?[{label:'Receita bruta de patrocínios pessoais · detalhada abaixo',value:money(entry.commercialGross)},
   {label:'Imposto sobre patrocínios pessoais',value:money(-Number(entry.commercialTax??0))}]:[]),
  ...(entry.commercialTaxDebt?[{label:'Imposto comercial a pagar · somado à dívida',value:money(entry.commercialTaxDebt)}]:[]),
  ...(entry.withheldSalary?[{label:'Salário retido',value:money(-entry.withheldSalary)}]:[]),
  ...(entry.recoveredSalary?[{label:'Salário recuperado',value:money(entry.recoveredSalary)}]:[]),
  {label:'Imposto sobre salário e patrocínios (simulado)',value:money(-entry.tax)},
  ...(r?[{label:'Moradia e manutenção',value:money(-r.housing)},{label:'Carros e transporte',value:money(-r.transport)},
   {label:'Serviços gerais da rotina',value:money(-r.staff)},{label:'Viagens e estilo de vida',value:money(-r.travel)},
   ...(r.commission?[{label:'Comissão anual do representante',value:money(-r.commission)}]:[])]:
   [{label:'Custo de vida',value:money(-entry.costs)}]),
  ...(w?.car?[{label:'Manutenção do carro próprio',value:money(-w.car)}]:[]),
  ...(w?.home?[{label:'Manutenção do imóvel próprio',value:money(-w.home)}]:[]),
  ...(w?.lifestyle?[{label:w.style?'Gastos extras do estilo de vida':'Custo extra da rotina de estrela',value:money(-w.lifestyle)}]:[]),
  ...(w?.unpaid?[{label:'Manutenção não paga · acrescentada à dívida',value:money(w.unpaid)}]:[]),
  ...(w?.valuation?[{label:'Variação de valor dos bens · não é caixa',value:money(w.valuation)}]:[]),
  ...(entry.familyCosts?[{label:'Despesas fixas com a família',value:money(-entry.familyCosts)}]:[]),
  ...(entry.debtPaid?[{label:'Parcelas pagas',value:money(-entry.debtPaid)}]:[]),
  ...(entry.personalDebtPaid?[{label:'Dívidas pessoais pagas',value:money(-entry.personalDebtPaid)}]:[]),
  ...(entry.interest?[{label:'Juros acrescentados à dívida',value:money(entry.interest)}]:[]),
  ...(entry.companyDividend?[{label:'Dividendos da empresa própria · recebidos em caixa',value:money(entry.companyDividend)}]:[]),
  ...(entry.investmentGain?[{label:entry.investmentGain<0?'Perda nos investimentos':'Rendimento de investimentos',value:money(entry.investmentGain)}]:[]),
  ...(entry.riskChange!==undefined?[{label:'Parcela volátil · já incluída acima',value:money(entry.riskChange)}]:[]),
  ...(entry.ventureChange!==undefined?[{label:(entry.ventureKind?VENTURE_LABELS[entry.ventureKind]:'Negócio particular')+' · já incluído acima',value:money(entry.ventureChange)}]:[]),
  ...(entry.choiceChange?[{label:'Movimentações no fechamento (detalhes abaixo)',value:money(entry.choiceChange)}]:[]),
  {label:'Caixa no encerramento',value:money(entry.closingCash)},
  ...(entry.netWorth===undefined?[]:[{label:'Patrimônio líquido no encerramento',value:money(entry.netWorth)}])
 ]:[]
 return <>
  {entry?<><p>Folha encerrada · {entry.club}</p><Metrics items={items}/>
   {entry.riskChange!==undefined&&entry.riskChange<0&&<p>A parte variável sofreu queda na cotação no fechamento. Essa perda reduziu o valor investido, não o saldo em dinheiro.</p>}
   {entry.ventureChange!==undefined&&<p>{ventureExplanation(entry.ventureKind,entry.ventureChange)} O resultado já está no total dos investimentos.</p>}
   {!!entry.investments?.length&&<><h4 className="vc-life-ledger-heading">Resultado por investimento</h4>
    <ul className="vc-life-ledger-lines">{entry.investments.map(row=><li key={row.category}>
     <span><b>{investmentProduct(row.category).title}</b><br/>{investmentResultCopy(row)}</span>
     <strong>{money(row.before)} → {money(row.after)}</strong>
    </li>)}</ul></>}</>:<p>Folha ainda não fechada. Veja as movimentações já registradas.</p>}
  {!!movements.length&&<><h4 className="vc-life-ledger-heading">Movimentações da temporada</h4>
   {entry&&<p>Lançamentos anteriores ao fechamento já estão incluídos no caixa de abertura.</p>}
   <ul className="vc-life-ledger-lines">{[...movements].reverse().map((m,i)=><li key={i}>
    <span>{m.label}{m.atClosing&&<small> · No fechamento</small>}</span><strong>{m.amount>0?'+':''}{money(m.amount)}</strong>
   </li>)}</ul></>}
 </>
}

const personLabels:Record<LifePerson,string>={father:'Pai',mother:'Mãe',sibling:'Irmão ou irmã',partner:'Parceiro ou parceira',friend:'Amizade',agent:'Representante',coach:'Treinador',rival:'Rival',journalist:'Jornalista'}
export function RelationshipsScreen({career,name='Relacionamentos',onChooseLifestyle,onPendingChoice,onRelocate,relocationBusy,...screen}:ScreenProps&{name?:string;onChooseLifestyle?:(value:Lifestyle)=>void;onPendingChoice?:()=>void;onRelocate?:(choice:FamilyRelocationChoice)=>void;relocationBusy?:boolean}){
 const life=lifeOf(career)
 const children=familyChildren(career)
 const traits=careerTraits(career)
 const relocation=familyRelocationView(career)
 return <Screen {...screen} name={name} kind="relationships" Icon={UsersRound} subtitle="Veja como suas decisões afetam a família, os amigos e quem divide o campo com você.">
  <Box title="Rede do atleta" Icon={UsersRound}>
   <Meters items={[{label:'Família',value:life.metrics.family},{label:'Amizades',value:life.metrics.friendships},{label:'Entrosamento com o elenco',value:career.lifeState?.lockerRoom},{label:'Torcida',value:life.metrics.fans},{label:'Representante',value:life.people.agent.level}]}/>
  </Box>
  <Box title="Fora de campo" Icon={Heart}>
   <Metrics items={[{label:'Família',value:familyStatus(career)},{label:'Filhos',value:life.family.children},{label:'Moradia',value:familyHome(career)},...(career.lifeState?.car?[{label:'Carro',value:career.lifeState.car==='esportivo'?'Esportivo':'Usado'}]:[])]}/>
   {life.family.residenceCountry&&<p><strong>Onde a família está:</strong> {life.family.residenceCountry}.</p>}
   {life.family.childExpectedSince!==undefined&&<p><strong>Na família:</strong> Vocês estão esperando um bebê.</p>}
   {life.family.lastFamilyReason&&<p><strong>Última mudança no vínculo familiar: </strong>{life.family.lastFamilyReason}</p>}
   {!onChooseLifestyle&&career.lifestyle&&<LifestyleSummary value={career.lifestyle}/>}
   <PendingChoice title="Abrir decisão de vida pessoal" onClick={onPendingChoice}/>
  </Box>
  {relocation&&<Box title="Planejar a mudança da família" Icon={Home} headingId={FAMILY_RELOCATION_FOCUS}>
   <p>A assinatura foi em {relocation.to}; a família está em {relocation.from}. Faça um plano nesta temporada, sem reabrir o contrato.</p>
   <div className="vc-life-training-grid">{relocation.choices.map(item=><div className="vc-life-preview" key={item.id}>
    <button type="button" className="vc-life-action" disabled={relocationBusy||!onRelocate||!!item.reason}
     onClick={()=>onRelocate?.(item.id)}>{item.label}</button>
    <p>{item.cost?transferMoney(item.cost)+' agora.':'Sem custo imediato.'} {item.details}</p>
    {item.reason&&<small>{item.reason}</small>}
   </div>)}</div>
  </Box>}
  <Box title="Pessoas da carreira" Icon={UsersRound}>
   <div className="vc-life-people">{(Object.entries(life.people) as [LifePerson,{name:string;level:number;last?:string}][]).map(([key,person])=><article key={key}>
    <span>{key==='partner'&&life.family.marital==='separado'?'Ex-parceiro ou ex-parceira':personLabels[key]}</span><h4><span aria-hidden="true">{LIFE_CAST[key].icon} </span>{person.name}</h4>
    <progress aria-label={'Vínculo com '+person.name} value={person.level} max={100}/><strong>{person.level}/100</strong>
    {person.last&&<p>{person.last}</p>}
   </article>)}
   {children.map(child=><article key={child.id}>
    <span>Filho ou filha · chegou na temporada {child.bornSeason+1}</span><h4><span aria-hidden="true">💛 </span>{child.name}</h4>
    <progress aria-label={'Vínculo com '+child.name} value={child.level} max={100}/><strong>{child.level}/100</strong>
    {child.last&&<p>{child.last}</p>}
   </article>)}</div>
  </Box>
  <Box title="Personalidade e imagem" Icon={Activity}>
   <Meters items={[{label:'Mental',value:life.metrics.mental},{label:'Disciplina',value:life.metrics.discipline},{label:'Imagem nas relações',value:life.metrics.image},{label:'Adaptação',value:life.metrics.adaptation},{label:'Fama',value:life.metrics.fame}]}/>
   {traits.length>0&&<ul className="vc-life-chips" aria-label="Traços de personalidade">{traits.map(x=><li key={x}>{x}</li>)}</ul>}
   {traits.includes('Profissional exemplar')&&<p>{professionalTraitExplanation}</p>}
  </Box>
  {life.history.length>0&&<Box title="Escolhas que marcaram a carreira"><ul className="vc-life-history">{[...life.history].reverse().slice(0,15).map((x,i)=><li key={i}><span>T{x.season} · {x.age} anos</span><strong>{x.title}</strong><p>{x.choice}</p></li>)}</ul></Box>}
  {onChooseLifestyle&&<AthleteLifestyle career={career} onChoose={onChooseLifestyle}/>}
 </Screen>
}

export type StatSeason={season:number;age?:number;club:string;matches:number;goals:number;assists:number;minutes?:number;starts?:number;gamesMissed?:number;averageRating?:number;overall?:number;injuries?:number;marketValue?:number;ongoing?:boolean}
export type OverallPoint={season:number;overall:number}
function OverallChart({points}:{points:OverallPoint[]}){
 if(points.length===0)return <p>O gráfico começa quando o primeiro geral é registrado.</p>
 const W=440,H=170,L=33,R=29,T=12,B=29
 const axisMin=Math.max(0,Math.min(50,Math.floor((Math.min(...points.map(p=>p.overall))-4)/10)*10))
 const axisMax=Math.max(axisMin+20,Math.min(100,Math.ceil((Math.max(...points.map(p=>p.overall))+4)/10)*10))
 const y=(v:number)=>H-B-(v-axisMin)/(axisMax-axisMin)*(H-T-B)
 const x=(i:number)=>points.length===1?(W+L-R)/2:L+i*(W-L-R)/Math.max(1,points.length-1)
 const sampled=new Set([0,Math.floor((points.length-1)*.5),points.length-1])
 return <figure className="vc-life-chart">
  <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
   {[axisMin,Math.round((axisMin+axisMax)/2),axisMax].map(g=><g key={g}><path d={`M${L} ${y(g)}H${W-R}`}/><text x={L-7} y={y(g)+4} textAnchor="end">{g}</text></g>)}
   {points.length>1&&<polyline points={points.map((p,i)=>`${x(i)},${y(p.overall)}`).join(' ')}/>}
   {points.map((p,i)=><g key={p.season}><circle cx={x(i)} cy={y(p.overall)} r={i===points.length-1?5:3}/>{sampled.has(i)&&<text x={x(i)} y={H-9} textAnchor="middle">T{p.season}</text>}</g>)}
  </svg>
  <figcaption>Geral registrado por temporada. Não são preenchidos valores ausentes de carreiras antigas.</figcaption>
  <details><summary>Ver dados do gráfico</summary><ul>{points.map(p=><li key={p.season}>Temporada {p.season}: {p.overall} OVR</li>)}</ul></details>
 </figure>
}
export function StatisticsScreen({career,current,overallHistory,...screen}:ScreenProps&{current?:StatSeason;overallHistory?:readonly OverallPoint[]}){
 const ratings=lifeOf(career).seasonRatings
 const reports=new Map((career.seasonReports??[]).map(r=>[r.season,r]))
 const values=new Map((career.valueHistory??[]).map(v=>[v.season,v.value]))
 const rows:StatSeason[]=(career.seasonHistory??[]).map(season=>({...season,averageRating:ratings[season.season]?.rating??reports.get(season.season)?.averageRating,overall:ratings[season.season]?.overall,injuries:ratings[season.season]?.injuries,
  minutes:season.minutes??reports.get(season.season)?.minutes,marketValue:values.get(season.season)??reports.get(season.season)?.marketValue}))
 const counted=rows.some(row=>row.season===current?.season)
 if(current&&!counted)rows.push(current)
 const [selection,setSelection]=useState('all')
 const total=(key:'minutes'|'starts'|'gamesMissed'|'matches')=>rows.every(row=>row[key]!==undefined)?rows.reduce((s,row)=>s+(row[key]??0),0):undefined
 const statRows=[...rows].sort((a,b)=>b.season-a.season)
 const selected=statRows.find(row=>row.season.toString()===selection)
 const aggregate=!selected
 const isKeeper=career.position==='Goleiro'
 const goals=aggregate?career.goals:selected.goals
 const assists=aggregate?career.assists:selected.assists
 const recordedOverall=new Map((overallHistory??rows.flatMap(row=>row.overall===undefined?[]:[{season:row.season,overall:row.overall}])).map(entry=>[entry.season,entry.overall]))
 if(!recordedOverall.size)recordedOverall.set(screen.season,playerOverall(career))
 const series=[...recordedOverall.entries()].sort(([a],[b])=>a-b).map(([season,overall])=>({season,overall}))
 return <Screen {...screen} name="Estatísticas" kind="statistics" Icon={BarChart3} subtitle="Veja os números da carreira ou abra uma temporada para conferir o desempenho e a participação.">
  <Box title="Desempenho" Icon={BarChart3}>
   {statRows.length>0&&<label className="vc-life-select">Período<select value={selection} onChange={event=>setSelection(event.target.value)}>
    <option value="all">Carreira completa</option>{statRows.map(row=><option key={row.season} value={row.season}>Temporada {row.season}{row.ongoing?' · em andamento':''}</option>)}
   </select></label>}
   <Metrics items={[
    {label:'Jogos',value:amount(aggregate?total('matches'):selected.matches)},
    ...(!isKeeper?[{label:'Gols',value:amount(goals)},{label:'Assistências',value:amount(assists)}]:[]),
    {label:'Minutos',value:amount(aggregate?total('minutes'):selected.minutes)},
    {label:'Como titular',value:amount(aggregate?total('starts'):selected.starts)},{label:'Jogos perdidos por lesão',value:amount(aggregate?total('gamesMissed'):selected.gamesMissed)},
    ...(selected?[{label:'Clube',value:selected.club},{label:'Geral',value:amount(selected.overall)},{label:'Lesões',value:amount(selected.injuries)},{label:'Valor de mercado',value:selected.marketValue===undefined?'—':compactTransferMoney(selected.marketValue)},{label:'Nota média',value:selected.averageRating===undefined?'—':decimal.format(selected.averageRating)}]:
     [{label:'Partidas pela seleção',value:amount(career.nationalCaps??0)},{label:'Títulos',value:amount(career.trophies)},{label:'Lesões',value:amount(career.injuries)}]),
    ...(isKeeper&&goals>0?[{label:'Gols',value:amount(goals)}]:[]),
    ...(isKeeper&&assists>0?[{label:'Assistências',value:amount(assists)}]:[]),
   ]}/>
   {isKeeper&&<GoalkeeperPerformance record={goalkeeperRecord(career,selected?.season)}/>}
   {!statRows.length&&<p>Os números detalhados aparecem conforme os jogos e as temporadas são registrados.</p>}
  </Box>
  <Box title="Evolução do geral (OVR)" Icon={Activity}>
   <Metrics items={[{label:'Geral atual',value:playerOverall(career)},{label:'Melhor geral registrado',value:career.peakOverall??playerOverall(career)}]}/>
   <OverallChart points={series}/>
  </Box>
 </Screen>
}
