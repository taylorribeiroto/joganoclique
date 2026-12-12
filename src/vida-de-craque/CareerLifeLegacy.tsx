import {professionalTraitExplanation} from './reputation-metrics'
import type {Career} from './engine'
import {savedRetirementProject} from './retirement-projects'
import {careerTraits} from './career-traits'
import {uniqueLifeHistory} from './life-history'
import {peopleInLegacy} from './legacy-people'
import {familyChildren,legacyLifePaths,lifeOf} from './life-career'
import {careerInvestmentLegacy,financeCareerStatus} from './life-finance'
import {transferMoney} from './transfer-currency'
import './career-life-screens.css'

export default function CareerLifeLegacy({career,onChoose,busy=false}:{career:Career;onChoose?:(id:string)=>void;busy?:boolean}){
 if(!career.completed||!career.life)return null
 const l=lifeOf(career),amount=(n:number)=>transferMoney(n)
 const close=(value:number)=>value+'/100'
 const people=peopleInLegacy(career),choices=uniqueLifeHistory(l.history),traits=careerTraits(career)
 const children=familyChildren(career)
 const investments=careerInvestmentLegacy(career), financial=financeCareerStatus(career)
 const project=savedRetirementProject(career)
 return <section className="vc-life-box vc-life-legacy" aria-label="Legado além do campo">
  <h3>A vida depois das chuteiras</h3>
  <p>{traits.length?traits.join(' · '):'Uma carreira sem rótulos'} · {career.trophies} {career.trophies===1?'título':'títulos'}</p>
  {traits.includes('Profissional exemplar')&&<p>{professionalTraitExplanation}</p>}
  <dl className="vc-life-metrics">
   <div><dt>Caixa final</dt><dd>{amount(career.money)}</dd></div>
   <div><dt>Patrimônio líquido</dt><dd>{amount(financial.worth)}</dd></div>
   {(financial.insolvent||financial.firstNegative!==undefined)&&<div><dt>Insolvência financeira</dt><dd>{financial.firstNegative!==undefined?
    'Temporada '+financial.firstNegative+(financial.recovered!==undefined?' · recuperou na temporada '+financial.recovered:''):'Registrada'}</dd></div>}
   {(financial.billionaire||financial.firstBillion!==undefined)&&<div><dt>Patrimônio bilionário</dt><dd>{financial.firstBillion!==undefined?
    'Alcançado na temporada '+financial.firstBillion:'Alcançado'}</dd></div>}
   {(investments.capital>0||investments.net!==0||investments.bankruptcies>0)&&<>
    <div><dt>Saldo da carteira de investimentos</dt><dd>{amount(investments.capital)}</dd></div>
    <div><dt>Resultado acumulado da carteira</dt><dd>{amount(investments.net)}</dd></div>
    {!!investments.bankruptcies&&<div><dt>Investimentos com perda total</dt><dd>{investments.bankruptcies}</dd></div>}
   </>}
   <div><dt>Saúde mental / condição</dt><dd>{close(l.metrics.mental)} / {close(l.metrics.condition)}</dd></div>
   <div><dt>Família</dt><dd>{l.family.engaged?'noivado':l.family.marital} · {l.family.children} {l.family.children===1?'filho':'filhos'}</dd></div>
   {!!children.length&&<div><dt>Filhos na trajetória</dt><dd>{children.map(x=>x.name).join(', ')}</dd></div>}
  </dl>
  {!!people.length&&<details><summary>Pessoas que marcaram a carreira</summary>
   <ul className="vc-life-list vc-legacy-people">{people.map(p=><li key={p.name}>
    <strong>{p.name}</strong><small>{p.role}</small><span>{p.relationship}</span>
   </li>)}</ul>
  </details>}
  {!!choices.length&&<details><summary>Escolhas que marcaram a trajetória</summary>
   <ol className="vc-life-list">{choices.map(({key,entry:h})=><li key={key}>Temporada {h.season} · <b>{h.title}</b>: {h.choice}</li>)}</ol>
  </details>}
  <section aria-label="Último projeto da carreira">
   <h4>O próximo projeto</h4>
   {career.postCareer?<><p><b>Novo capítulo:</b> {career.postCareer}</p>{project&&<p>{project}</p>}</>:
    <><p>É uma escolha só: as opções dependem da trajetória. Os resultados da carreira ficam como estão.</p>
     <div className="vc-life-training-grid vc-life-paths">
      {legacyLifePaths(career).map(p=><article key={p.id} className="vc-life-path">
       <h4>{p.title}</h4><p>{p.text}</p>
       {p.requirements?.length&&<ul aria-label="Requisitos de formação">{p.requirements.map(r=><li key={r.label}>
        {r.met?'Cumprido':'Pendente'} · {r.label}: {r.detail??r.current.toLocaleString('pt-BR')+' / '+r.target.toLocaleString('pt-BR')}
       </li>)}</ul>}
       <button type="button" className="vc-life-action" aria-label={p.eligible?'Escolher '+p.title:p.title+' indisponível'}
        disabled={!onChoose||!p.eligible||busy} onClick={()=>onChoose?.(p.id)}>{p.eligible?'Escolher':'Indisponível'}</button>
      </article>)}
     </div>
    </>}
  </section>
 </section>
}
