import {useId,useState} from 'react'
import type {Career} from './engine'
import {financeCareerStatus,quoteCareerExpansion,quoteCareerInvestment,takeCareerInvestment} from './life-finance'
import {INVESTMENT_CATEGORIES,investmentProduct,type InvestmentOrder} from './investment-portfolio'
import {transferMoney} from './transfer-currency'

export default function FinanceInvestmentDesk({career,onOrder,busy}:{career:Career;onOrder?:(order:InvestmentOrder)=>void;busy:boolean}){
 const [category,setCategory]=useState(INVESTMENT_CATEGORIES[0])
 const [amount,setAmount]=useState('')
 const [receipt,setReceipt]=useState<{before:number;after:number;holding:number;order:InvestmentOrder;season:number}>()
 const disclosure=useId()
 const quote=quoteCareerInvestment(career,category)
 const growth=quoteCareerExpansion(career)
 const ownGrowth=quoteCareerExpansion(career,'proprio')
 const finances=financeCareerStatus(career)
 const product=investmentProduct(category)
 const limit=Number(amount)
 const canBuy=!!onOrder&&!busy&&Number.isSafeInteger(limit)&&limit>=quote.minimum&&limit<=quote.max
 const send=(action:InvestmentOrder['action'])=>{
  const order:InvestmentOrder={category:action==='expandir'||action==='expandir-proprio'||action==='renegociar'?'empresa-propria':category,action,amount:action==='investir'?limit:0}
  const next=takeCareerInvestment(career,order)
  if(next===career)return
  setReceipt({before:career.money,after:next.money,holding:next.finance?.investments?.[order.category]?.value??0,order,season:career.year+1})
  setAmount('')
  onOrder?.(order)
 }
 const committed=receipt&&receipt.season===career.year+1&&receipt.after===career.money&&
  (receipt.order.action==='renegociar'?career.finance?.refinancedSeason===receipt.season:
   career.finance?.investments?.[receipt.order.category]?.lastOrder===receipt.season&&
   career.finance.investments[receipt.order.category]?.value===receipt.holding)
 return <>
  <p>Carteira da simulação, em reais. Os resultados são apurados no fechamento de cada temporada; ganhos e perdas só viram caixa se você resgatar.</p>
  {finances.insolvent&&!career.completed&&<section className="vc-life-preview" aria-label="Reorganizar as dívidas">
   <strong>Plano de recuperação</strong>
   <p>Novos aportes ficam suspensos. Você ainda pode jogar, receber salário e resgatar posições desbloqueadas.</p>
   {growth.refinanced?<p>Juros da dívida pessoal renegociados. O principal continua em aberto.</p>:growth.canRefinance&&<>
    <p>Renegociar reduz os juros anuais simulados da dívida pessoal. Não apaga o valor devido nem as parcelas em separado.</p>
    <button type="button" className="vc-life-action" disabled={!onOrder||busy} onClick={()=>send('renegociar')}>Renegociar dívida pessoal</button>
   </>}
  </section>}
  <div className="vc-investment-products" role="group" aria-label="Opções de investimento">
   {INVESTMENT_CATEGORIES.map(id=>{
    const p=investmentProduct(id),value=career.finance?.investments?.[id]?.value??0
    return <button type="button" aria-controls={disclosure} aria-pressed={id===category} className="vc-life-action" key={id} onClick={()=>{
     setCategory(id);setAmount('')
    }}><strong>{p.title}</strong><small>Risco {p.risk.toLowerCase()} · {transferMoney(value)}</small></button>
   })}
  </div>
  <section className="vc-life-preview vc-investment-order" id={disclosure} aria-label={product.title}>
   <strong>{product.title} · Risco {product.risk.toLowerCase()}</strong>
   <p>{product.detail}</p>
   <p>Posição: {transferMoney(quote.value)}.
    {quote.locked?' O último aporte fica aplicado até terminar a temporada.':quote.canRedeem&&product.exitFee>0?
     ' Resgate líquido: '+transferMoney(quote.net)+', já com o custo de saída.':''}</p>
   {quote.max>0&&<label>Valor do aporte (R$)
    <input type="number" inputMode="numeric" min={quote.minimum} max={quote.max} step={1} value={amount}
     onChange={e=>setAmount(e.currentTarget.value)} aria-describedby={disclosure+'-limits'}/>
   </label>}
   {quote.max>0&&<p id={disclosure+'-limits'}>De {transferMoney(quote.minimum)} a {transferMoney(quote.max)}, preservando sua reserva.</p>}
   {!quote.eligible&&<p>{career.completed?'Carreira encerrada.':career.age<18?'Disponível a partir dos 18 anos.':
    career.pendingFixture||career.pendingGoalMoment||career.pendingPostMatchPress?'Termine o lance em andamento.':'Se você já fez uma operação neste produto, aguarde a próxima temporada.'}</p>}
   {quote.eligible&&quote.max===0&&!quote.canRedeem&&!quote.locked&&!finances.insolvent&&<p>Caixa disponível abaixo do aporte mínimo após a reserva de despesas.</p>}
   <div className="vc-life-shortcuts">
    <button type="button" className="vc-life-action is-primary" disabled={!canBuy} onClick={()=>send('investir')}>Aplicar</button>
    <button type="button" className="vc-life-action" disabled={!onOrder||busy||!quote.canRedeem}
     onClick={()=>send('resgatar')}>Resgatar posição inteira</button>
   </div>
  </section>
  {category==='empresa-propria'&&!career.completed&&<section className="vc-life-preview" aria-label="Expandir a empresa">
   <strong>Expansão internacional · Risco muito alto</strong>
   <p>Com dois balanços lucrativos, a empresa pode disputar mercados maiores. Se fechar, você perde o capital e continua devendo o crédito. Nada aqui é dinheiro real ou retorno garantido.</p>
   {growth.active?<p>Expansão em andamento. Confira o valor da empresa e as dívidas no próximo extrato.</p>:
    growth.previouslyExpanded?<p>A operação ampliada já foi encerrada.</p>:<>
    {growth.available?<><p>Com crédito: <b>{transferMoney(growth.contribution)}</b> do caixa e <b>{transferMoney(growth.credit)}</b> de dívida.</p>
     <button type="button" className="vc-life-action" disabled={!onOrder||busy} onClick={()=>send('expandir')}>Expandir com financiamento</button></>:
     <p>{growth.reason}</p>}
    {ownGrowth.available&&<><p>Sem crédito: <b>{transferMoney(ownGrowth.contribution)}</b> do caixa. Menor risco de fechamento e menor potencial de crescimento.</p>
     <button type="button" className="vc-life-action" disabled={!onOrder||busy} onClick={()=>send('expandir-proprio')}>Expandir com capital próprio</button></>}
    </>}
  </section>}
  {committed&&<p role="status">{receipt.order.action==='renegociar'?'Dívida pessoal renegociada. O valor devido não foi apagado.':
   <>{receipt.order.action==='investir'?'Aporte registrado':receipt.order.action.startsWith('expandir')?'Expansão registrada':'Resgate registrado'} em {investmentProduct(receipt.order.category).title}.
    Caixa: {transferMoney(receipt.before)} → {transferMoney(receipt.after)}. Posição: {transferMoney(receipt.holding)}.</>}</p>}
 </>
}
