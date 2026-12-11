import {useId,useState} from 'react'
import type {Career} from './engine'
import {forecastWealthPurchase,quoteWealthOrder,wealthSummary,type WealthOrder} from './life-wealth'
import {WEALTH_BUYS,WEALTH_STYLES,type WealthAssetId,type WealthStyle,type WealthSlot} from './wealth-life-model'
import {transferMoney} from './transfer-currency'
import './wealth-lifestyle.css'

const options=Object.keys(WEALTH_BUYS) as WealthAssetId[]
const styles=Object.keys(WEALTH_STYLES) as WealthStyle[]
const categories={car:'Carros',home:'Moradia',style:'Estilo de vida'} as const
type Category=keyof typeof categories
export default function WealthLifestyleDesk({career,busy,onOrder}:{career:Career;busy:boolean;onOrder?:(order:WealthOrder)=>void}){
 const id=useId()
 const [tab,setTab]=useState<Category>('car')
 const [index,setIndex]=useState(0)
 const [receipt,setReceipt]=useState<{text:string;season:number;before:number;cash:number;match:WealthOrder}>()
 const {w,commitments,styleCost}=wealthSummary(career)
 const asset=tab==='style'?undefined:w?.[tab]
 const available=tab==='style'?styles:options.filter(x=>WEALTH_BUYS[x].slot===tab)
 const indexNow=Math.min(available.length-1,index)
 const order:WealthOrder=tab==='style'?{action:'estilo',id:styles[indexNow]}:
  asset?{action:'vender',slot:tab as WealthSlot}:{action:'comprar',id:available[indexNow] as WealthAssetId}
 const quote=quoteWealthOrder(career,order)
 const forecast=order.action==='comprar'?forecastWealthPurchase(career,order.id):undefined
 const title=quote.name
 const detail=order.action==='comprar'?WEALTH_BUYS[order.id].detail:order.action==='estilo'?WEALTH_STYLES[order.id].detail:
  'O valor líquido já desconta a taxa de venda. O bem sai do patrimônio e deixa de gerar manutenção.'
 const label=order.action==='comprar'?'Comprar à vista':order.action==='vender'?'Confirmar venda':'Adotar estilo'
 const season=career.year+1
 const confirmed=receipt&&receipt.season===season&&receipt.cash===career.money&&
  (receipt.match.action==='estilo'?w?.style===receipt.match.id:
   receipt.match.action==='comprar'||receipt.match.action==='trocar-moradia'?w?.[WEALTH_BUYS[receipt.match.id].slot]?.id===receipt.match.id:
    !w?.[receipt.match.slot])
 const send=()=>{
  if(!onOrder||busy||quote.reason)return
  setReceipt({text:order.action==='comprar'?'Compra registrada':order.action==='vender'?'Venda registrada':'Estilo atualizado',
   season,before:career.money,cash:career.money+quote.amount,match:order})
  onOrder(order)
 }
 return <section className="vc-life-box vc-wealth-desk" aria-labelledby={id+'-title'}>
  <h3 id={id+'-title'}>Bens e estilo de vida</h3>
  <p>Carro e casa têm manutenção e valor de revenda. A previsão considera fama, salário e parcelas fixas de patrocínio. Bônus não entram na conta.</p>
  <div className="vc-wealth-summary">
   <span>Carro <strong>{w?.car?WEALTH_BUYS[w.car.id].title:'Sem carro no catálogo'}</strong></span>
   <span>Moradia <strong>{w?.home?WEALTH_BUYS[w.home.id].title:'Sem imóvel no catálogo'}</strong></span>
   <span>Estilo <strong>{w?.style?WEALTH_STYLES[w.style].title:'Rotina atual'}</strong></span>
   <span>Previsão extra no fechamento <strong>{transferMoney(commitments)}</strong></span>
  </div>
  <div className="vc-wealth-tabs" role="group" aria-label="Categorias de bens e estilo">
   {(Object.keys(categories) as Category[]).map(k=><button type="button" key={k} aria-pressed={tab===k}
    className="vc-life-action" onClick={()=>{setTab(k);setIndex(0)}}>{categories[k]}</button>)}
  </div>
  <section className="vc-wealth-item vc-life-preview" aria-label={title}>
   {!asset&&<div className="vc-wealth-pager" aria-label="Outras opções">
    <button type="button" className="vc-life-action" disabled={!indexNow} aria-label="Opção anterior" onClick={()=>setIndex(indexNow-1)}>←</button>
    <span>{indexNow+1} de {available.length}</span>
    <button type="button" className="vc-life-action" disabled={indexNow+1>=available.length} aria-label="Próxima opção" onClick={()=>setIndex(indexNow+1)}>→</button>
   </div>}
   <strong>{title}</strong>
   <p>{detail}</p>
   {order.action==='comprar'?<p><b>{transferMoney(-quote.amount)}</b> à vista · manutenção estimada de {transferMoney(quote.cost)} no fechamento.</p>:
    order.action==='vender'&&asset?<p>Avaliação: {transferMoney(asset.value)} · recebe <b>{transferMoney(quote.amount)}</b> na venda.</p>:
    <p>{quote.cost?'Gasto extra previsto no fim da temporada: '+transferMoney(quote.cost)+'. Se o caixa não cobrir o lazer, ele é cancelado.':
     'Sem custo extra no fim da temporada. Os gastos básicos continuam.'}
    {styleCost>0&&' Gasto extra previsto com o estilo atual: '+transferMoney(styleCost)+'.'}</p>}
   {forecast&&<details className="vc-wealth-forecast" open>
    <summary>Se eu comprar: orçamento da próxima temporada</summary>
    <p>Caixa logo após a compra: <b>{transferMoney(Math.max(0,forecast.cashAfter))}</b>{forecast.cashAfter<0?' · não cobre o preço do bem.':'.'}
     {forecast.expiring.length>0&&' Patrocínios sem renovação confirmada: '+forecast.expiring.join(', ')+'.'}</p>
    <dl>
     <div><dt>Com o salário atual{!forecast.salaryKnown?' como referência':''}</dt><dd>{transferMoney(forecast.baseline.endCash)}</dd></div>
     <div><dt>Se o salário cair 30%</dt><dd>{transferMoney(forecast.pressure.endCash)}</dd></div>
    </dl>
    {forecast.cashAfter>=0&&forecast.pressure.lowReserve&&<p><strong>{forecast.pressure.endCash<0?'A renda e o caixa não cobririam as despesas previstas.':'A previsão fica abaixo da sua reserva de emergência.'}</strong></p>}
    <small>Projeção de 12 meses a partir do caixa pós-compra, sem contar os meses que faltam nesta temporada. Mantém despesas de rotina, equipe, impostos e manutenção; não conta bônus, investimentos ou renovação não assinada.</small>
   </details>}
   {quote.reason&&<small>{quote.reason}</small>}
   <button type="button" className="vc-life-action is-primary" disabled={!onOrder||busy||!!quote.reason} onClick={send}>{label}</button>
  </section>
  {confirmed&&<p role="status">{receipt.text}. Caixa: {transferMoney(receipt.before)} → {transferMoney(receipt.cash)}.</p>}
  <small>Você pode fazer uma operação por categoria a cada temporada. Presentes e bens antigos continuam no patrimônio, mas não são vendidos neste catálogo.</small>
 </section>
}
