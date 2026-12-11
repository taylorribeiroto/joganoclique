import {useState} from 'react'
import {CarFront,UsersRound} from 'lucide-react'
import type {Career} from './engine'
import {quoteWealthOrder,wealthSummary,type WealthOrder} from './life-wealth'
import type {TeamAction} from './personal-team'
import WealthLifestyleDesk from './WealthLifestyleDesk'
import PersonalTeamDesk from './PersonalTeamDesk'
import {financeLiquidity} from './life-finance'
import {transferMoney} from './transfer-currency'

export default function FinanceManagement({career,busy,elapsed,onWealth,onTeam}:{
 career:Career;busy:boolean;elapsed?:number;onWealth:(order:WealthOrder)=>void;
 onTeam:(action:TeamAction)=>boolean|void|Promise<boolean|void>
}){
 const [view,setView]=useState<'bens'|'equipe'>()
 const [recoveryOrder,setRecoveryOrder]=useState<WealthOrder>()
 const liquidity=financeLiquidity(career)
 const recoveryChoices=[
  {title:'Cortar o custo do estilo de vida',order:{action:'estilo',id:'economico'}},
  {title:'Trocar por uma casa mais barata',order:{action:'trocar-moradia',id:'casa'}},
  {title:'Trocar por um apartamento',order:{action:'trocar-moradia',id:'apartamento'}},
  {title:'Vender o carro',order:{action:'vender',slot:'car'}},
  {title:'Vender o imóvel',order:{action:'vender',slot:'home'}},
 ] as const
 const alternatives=recoveryChoices.map(row=>({...row,quote:quoteWealthOrder(career,row.order)})).filter(row=>!row.quote.reason)
 const selected=recoveryOrder&&alternatives.find(row=>JSON.stringify(row.order)===JSON.stringify(recoveryOrder))
 if(career.completed)return null
 return <section className="vc-life-box" aria-label="Gerir a vida financeira">
  <h3>Gerir a vida financeira</h3>
  {liquidity.low&&<section className="vc-life-preview" aria-label="Plano para aliviar o caixa">
   <strong>Caixa apertado: escolha o que preservar</strong>
   <p>Caixa de {transferMoney(career.money)} · reserva estimada de {transferMoney(liquidity.reserve)}. Você pode continuar jogando e recebendo salário.</p>
   <div className="vc-life-training-grid">{alternatives.map(row=><button key={row.title} type="button" className="vc-life-action"
    aria-pressed={row===selected} onClick={()=>setRecoveryOrder(row.order)} disabled={busy}>{row.title}</button>)}</div>
   {selected&&<div aria-live="polite">
    <p>{selected.order.action==='estilo'?'Custo extra de estilo estimado: '+transferMoney(wealthSummary(career).styleCost)+' → R$ 0; gastos básicos continuam.':
     transferMoney(selected.quote.amount)+' líquidos no caixa; '+(selected.order.action==='vender'?'o bem deixa o patrimônio.':
      'a manutenção do novo imóvel fica em '+transferMoney(selected.quote.cost)+' por temporada.')}</p>
    <button type="button" className="vc-life-action is-primary" disabled={busy}
     onClick={()=>{onWealth(selected.order);setRecoveryOrder(undefined)}}>Confirmar medida</button>
   </div>}
   {!alternatives.length&&<p>Não há corte ou venda disponível agora. Reveja a folha da equipe ou os investimentos abaixo.</p>}
   {liquidity.debt>0&&<p>Se houver dívida pessoal, veja a renegociação em Opções de investimento. Ela reduz juros, não apaga o saldo.</p>}
  </section>}
  <div className="vc-life-training-grid">
   <button type="button" className="vc-life-action" aria-expanded={view==='bens'} onClick={()=>setView(v=>v==='bens'?undefined:'bens')}>
    <CarFront size={17} aria-hidden="true"/> Carros, casas e estilo de vida
   </button>
   <button type="button" className="vc-life-action" aria-expanded={view==='equipe'} onClick={()=>setView(v=>v==='equipe'?undefined:'equipe')}>
    <UsersRound size={17} aria-hidden="true"/> Equipe e empresário
   </button>
  </div>
  {view==='bens'&&<WealthLifestyleDesk career={career} busy={busy} onOrder={onWealth}/>}
  {view==='equipe'&&<PersonalTeamDesk career={career} busy={busy} elapsed={elapsed} onAction={onTeam}/>}
 </section>
}
