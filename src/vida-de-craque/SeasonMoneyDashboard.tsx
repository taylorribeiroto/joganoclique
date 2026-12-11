import { useId } from 'react'
import { ArrowRight, Coins } from 'lucide-react'
import {fameRating,type Career} from './engine'
import {seasonMoney} from './season-money'
import {transferMoney} from './transfer-currency'
import './season-money.css'

const money=(n:number|undefined)=>n===undefined?'Não registrado':transferMoney(n)
const followers=new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1})
const signedMoney=(n:number)=>n>0?'+'+money(n):money(n)

export function SeasonMoneyDashboard({career,onSponsors}:{career:Career;onSponsors?:()=>void}){
 const id=useId(),x=seasonMoney(career)
 const roster=x.contracts.filter(a=>a.monthly>0)
 return <section className="vc-season-money" aria-labelledby={id} data-season={x.season}>
  <header><span><Coins size={18} aria-hidden="true"/> {career.completed?'Balanço da carreira':'Orçamento da temporada'}</span>
   <h3 id={id}>Dinheiro, fama e patrimônio</h3>
   <p>Fama {fameRating(career)}/10{career.publicLife&&' · '+followers.format(career.publicLife.followers)+' seguidores'}. Fama ajuda a atrair marcas; só contratos assinados entram na previsão.</p>
  </header>
  <dl className="vc-season-money-totals">
   <div><dt>Caixa hoje</dt><dd>{money(x.cash)}</dd></div>
   <div><dt>Patrimônio líquido</dt><dd>{money(x.worth)}</dd></div>
   {!career.completed&&<>
    <div><dt>Salário bruto do clube / mês</dt><dd>{money(x.salary)}</dd></div>
    <div><dt>Patrocínios contratados / mês</dt><dd>{money(x.monthlyCommercial)}</dd></div>
   </>}
  </dl>
  {!career.completed&&<details>
   <summary>Previsão e valores recebidos</summary>
   <dl className="vc-season-money-lines">
    <div><dt>Renda mensal bruta recorrente</dt><dd>{x.grossMonthly===undefined?'Salário não registrado':money(x.grossMonthly)}</dd></div>
    <div><dt>Parcelas de publicidade a vencer na temporada</dt><dd>{money(x.remainingCommercial)}</dd></div>
    {x.estimatedTax!==undefined&&<div><dt>Imposto mensal estimado</dt><dd>{money(x.estimatedTax)}</dd></div>}
    {x.previousCost!==undefined&&<div><dt>Custo básico de vida e família / mês (última folha)</dt><dd>{money(x.previousCost)}</dd></div>}
    {x.currentTeam>0&&<div><dt>Equipe contratada / mês</dt><dd>{money(x.currentTeam)}</dd></div>}
    {x.currentWealthEstimate>0&&<div><dt>Manutenção dos bens e estilo escolhido / mês (estimado)</dt><dd>{money(x.currentWealthEstimate)}</dd></div>}
    {x.cashDelta!==undefined&&<div><dt>Saldo mensal estimado antes de compras e dívidas</dt><dd className={x.cashDelta<0?'is-shortage':undefined}>{signedMoney(x.cashDelta)}</dd></div>}
    <div><dt>Publicidade fixa já recebida na temporada</dt><dd>{money(x.fromLedger.fixed)}</dd></div>
    <div><dt>Bônus comerciais já recebidos na temporada</dt><dd>{money(x.fromLedger.bonuses)}</dd></div>
    {x.fromLedger.fees>0&&<div><dt>Multas de patrocínio já pagas</dt><dd>{money(x.fromLedger.fees)}</dd></div>}
   </dl>
   <p>A previsão não inclui bônus futuros, novas propostas, investimentos ou compras. A folha é liquidada pelo calendário do modo.</p>
   {!!roster.length&&<ul className="vc-season-money-contracts" aria-label="Parcelas de publicidade por marca">{roster.map(a=><li key={a.id}><b>{a.brand}</b> · {a.remaining} {a.remaining===1?'parcela restante':'parcelas restantes'}</li>)}</ul>}
  </details>}
  <details>
   <summary>Último fechamento e composição do patrimônio</summary>
   <dl className="vc-season-money-lines">
    <div><dt>Aplicações financeiras</dt><dd>{money(x.invested)}</dd></div>
    <div><dt>Bens</dt><dd>{money(x.assets)}</dd></div>
    <div><dt>Dívidas</dt><dd>{money(x.debt)}</dd></div>
   </dl>
   <p>O valor do passe não conta como patrimônio.</p>
   {x.historical?<><p>Temporada {x.historical.season} · {x.historical.club}</p>
    <dl className="vc-season-money-lines">
     <div><dt>Salário recebido e publicidade (brutos)</dt><dd>{money(x.historical.income)}</dd></div>
     <div><dt>Desse total, publicidade e chuteiras</dt><dd>{money(x.historical.commercial)}</dd></div>
     <div><dt>Impostos pagos</dt><dd>{money(x.historical.taxes)}</dd></div>
     <div><dt>Custo de vida, família e equipe</dt><dd>{money(x.historical.costs)}</dd></div>
     <div><dt>Caixa no fechamento</dt><dd>{money(x.historical.endCash)}</dd></div>
     {x.historical.worth!==undefined&&<div><dt>Patrimônio no fechamento</dt><dd>{money(x.historical.worth)}</dd></div>}
    </dl></>:<p>O primeiro balanço aparece ao fim da temporada.</p>}
  </details>
  {!career.completed&&onSponsors&&<button className="vc-life-action" type="button" onClick={onSponsors}>Abrir Patrocínios <ArrowRight size={16} aria-hidden="true"/></button>}
 </section>
}
