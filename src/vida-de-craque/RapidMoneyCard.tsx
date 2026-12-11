import {Coins,ArrowUpRight} from 'lucide-react'
import type {Career} from './engine'
import {careerFinanceLabel} from './rapid-finance-flow'
import {compactTransferMoney,transferMoney} from './transfer-currency'
import './rapid-money-card.css'

export default function RapidMoneyCard({career,onFinance}:{career:Career;onFinance:()=>void}){
 const {label,wage,worth}=careerFinanceLabel(career)
 return <section className="vc-rapid-money" aria-label="Resumo financeiro do atleta">
  <header><span><Coins size={16} aria-hidden="true"/> Dinheiro do atleta</span>
   <button type="button" onClick={onFinance}>Ver finanças <ArrowUpRight size={14} aria-hidden="true"/></button></header>
  <dl>
   <div><dt>Caixa disponível</dt><dd title={transferMoney(career.money)}>{compactTransferMoney(career.money)}</dd></div>
   <div><dt>Salário mensal</dt><dd title={transferMoney(wage)}>{wage>0?compactTransferMoney(wage):'Sem salário'}</dd></div>
   <div><dt>Patrimônio líquido</dt><dd title={transferMoney(worth)}>{compactTransferMoney(worth)}</dd></div>
  </dl>
  <p data-debt={worth<0||undefined}>{label} <span>· Passe não conta como patrimônio</span></p>
 </section>
}
