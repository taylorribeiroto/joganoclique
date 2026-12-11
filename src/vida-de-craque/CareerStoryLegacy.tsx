import type {Career} from './engine'
import {CareerTraitList} from './CareerTraitNotice'
import {collectCareerHeadlines} from './press-pacing'
import {careerHeadlineCopy} from './career-news-ui'
import {fieldSummary} from './field-career'
import {conductSummary} from './conduct-events'
import {familyHome,familyStatus} from './life-career'
import {publicCareerTotals} from './celebrity-world'
import './career-legacy-stories.css'

const n=(value:number)=>value.toLocaleString('pt-BR')

export default function CareerStoryLegacy({career}:{career:Career}){
 if(!career.completed)return null
 const publicHistory=publicCareerTotals(career)
 const field=fieldSummary(career),conduct=conductSummary(career)
 const controversies=publicHistory.scandals+field.incidents+conduct.suspensions
 const stories=collectCareerHeadlines(career)
 const byImportance=[...stories].sort((a,b)=>Number(b.urgent)-Number(a.urgent)||b.season-a.season||b.seq-a.seq)
 const distinct=new Set<string>()
 const top=byImportance.filter(f=>{
  const topic=f.news?.editorial??f.kind
  if(distinct.has(topic))return false
  distinct.add(topic)
  return true
 }).concat(byImportance).filter((f,i,a)=>a.findIndex(x=>x.id===f.id)===i).slice(0,9)
  .sort((a,b)=>b.season-a.season||b.seq-a.seq)
 return <section className="vc-life-box vc-legacy-stories" aria-label="Biografia da carreira">
  <h3>Uma carreira inteira, dentro e fora de campo</h3>
  <dl className="vc-legacy-event-grid">
   <div><dt>Títulos</dt><dd>{n(career.trophies)}</dd></div>
   <div><dt>Gols na carreira</dt><dd>{n(career.goals)}</dd></div>
   <div><dt>Gols decisivos</dt><dd>{n(field.decisiveGoals)}</dd></div>
   <div><dt>Camisa 10 conquistada</dt><dd>{field.shirtTen?'Sim':'Não'}</dd></div>
   <div><dt>Capitania</dt><dd>{field.captainSeasons?n(field.captainSeasons)+(field.captainSeasons===1?' temporada':' temporadas'):career.life?.hasCaptained?'Capitão':'Não registrada'}</dd></div>
   <div><dt>Família</dt><dd>{familyStatus(career)}</dd></div>
   <div><dt>Moradia</dt><dd>{familyHome(career)}</dd></div>
   <div><dt>Festas</dt><dd>{n(publicHistory.parties)}</dd></div>
   <div><dt>Romances</dt><dd>{n(publicHistory.romances)}</dd></div>
   <div><dt>Polêmicas</dt><dd>{n(controversies)}</dd></div>
   {conduct.suspensions>0&&<div><dt>Sanções por doping</dt><dd>{n(conduct.suspensions)} · {n(conduct.suspensionGames)} jogos cumpridos{conduct.pendingGames>0?' · '+n(conduct.pendingGames)+' pendentes ao encerrar':''}</dd></div>}
   {conduct.exonerations>0&&<div><dt>Antidoping</dt><dd>Inocentado após análise independente</dd></div>}
   {conduct.political>0&&<div><dt>Envolvimento político</dt><dd>{n(conduct.political)} {conduct.political===1?'participação':'participações'}</dd></div>}
   {field.kicker&&<div><dt>Cobrador oficial</dt><dd>{n(field.penaltiesScored)} pênaltis convertidos · {n(field.penaltiesMissed)} perdidos</dd></div>}
  </dl>
  <CareerTraitList career={career}/>
  {top.length>0&&<details className="vc-legacy-headlines"><summary>Principais manchetes</summary>
   <ul className="vc-life-list">{top.map(f=>{
    const copy=careerHeadlineCopy(career,f)
    const {locale}=copy
    return <li key={f.id}><small>Temporada {n(f.season)} · {f.club}</small>
     <bdi lang={locale.code} dir={locale.dir}>{copy.headline}</bdi>
    </li>
   })}</ul>
  </details>}
 </section>
}
