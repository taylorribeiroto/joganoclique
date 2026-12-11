import type {Career} from './engine'
import {careerClub} from './brazil-divisions'
import {legacyLifePaths,lifeOf} from './life-career'
import {financeNetWorth} from './life-finance'
import {transferMoney} from './transfer-currency'
import './career-life-screens.css'

export default function CareerLifeLegacy({career,onChoose,busy=false}:{career:Career;onChoose?:(id:string)=>void;busy?:boolean}){
 if(!career.completed||!career.life)return null
 const l=lifeOf(career),country=careerClub(career)?.country,amount=(n:number)=>transferMoney(n,country)
 const close=(value:number)=>value+'/100'
 const names=Object.values(l.people).filter(p=>p.last).sort((a,b)=>b.level-a.level).slice(0,4)
 return <section className="vc-life-box vc-life-legacy" aria-label="Legado além do campo">
  <h3>A vida depois das chuteiras</h3>
  <p>{l.traits.length?l.traits.join(' · '):'Uma carreira sem rótulos'} · {career.trophies} {career.trophies===1?'título':'títulos'}</p>
  <dl className="vc-life-metrics">
   <div><dt>Caixa final</dt><dd>{amount(career.money)}</dd></div>
   <div><dt>Patrimônio líquido</dt><dd>{amount(financeNetWorth(career.finance,career.money,career.rapidLuxuryDebt))}</dd></div>
   <div><dt>Saúde mental / condição</dt><dd>{close(l.metrics.mental)} / {close(l.metrics.condition)}</dd></div>
   <div><dt>Família</dt><dd>{l.family.marital} · {l.family.children} {l.family.children===1?'filho':'filhos'}</dd></div>
  </dl>
  {!!names.length&&<details><summary>Pessoas que marcaram a carreira</summary><ul>{names.map(p=><li key={p.name}><b>{p.name}</b> · {close(p.level)} · {p.last}</li>)}</ul></details>}
  {!!l.history.length&&<details><summary>Escolhas que marcaram a trajetória</summary>
   <ol className="vc-life-list">{l.history.map((h,i)=><li key={i}>Temporada {h.season} · <b>{h.title}</b>: {h.choice}</li>)}</ol>
  </details>}
  {career.postCareer?<p><b>Novo capítulo:</b> {career.postCareer}</p>:<div className="vc-life-training-grid">
   {legacyLifePaths(career).map(p=><button type="button" key={p.id} className="vc-life-action" disabled={!onChoose||!p.eligible||busy}
    onClick={()=>onChoose?.(p.id)}><b>{p.title}</b><br/>{p.eligible?p.text:'Ainda não está disponível. '+p.text}</button>)}
  </div>}
 </section>
}
