import type {Career} from './engine'
import {CareerTraitList} from './CareerTraitNotice'
import {collectCareerHeadlines} from './press-pacing'
import {careerHeadlineCopy} from './career-news-ui'
import {fieldSummary} from './field-career'
import {conductSummary} from './conduct-events'
import {familyHome,familyStatus} from './life-career'
import {publicCareerTotals} from './celebrity-world'
import {careerRomanceHistory,type RomanceRecord} from './romance-history'
import './career-legacy-stories.css'

const n=(value:number)=>value.toLocaleString('pt-BR')
const romanceStages=(r:RomanceRecord)=>{
 const life=r.status==='encerrado'?'Encerrado':r.status==='conhecendo'?'Conhecendo-se':r.status==='noivado'?'Noivado':r.status==='casado'?'Casamento':'Namoro'
 const marks=[r.datingSeason?('Namoro na T'+r.datingSeason):'',r.engagementSeason?('Noivado na T'+r.engagementSeason):'',r.marriageSeason?('Casamento na T'+r.marriageSeason):''].filter(Boolean)
 return [life,...marks].join(' · ')
}

export default function CareerStoryLegacy({career}:{career:Career}){
 if(!career.completed)return null
 const publicHistory=publicCareerTotals(career)
 const romanceRows=careerRomanceHistory(career)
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
   {conduct.suspensions>0&&<div><dt>Sanções antidoping</dt><dd>{n(conduct.suspensions)} ({n(conduct.intentionalCases)} por uso deliberado · {n(conduct.medicineCases)} por medicação sem orientação) · {n(conduct.suspensionGames)} jogos cumpridos{conduct.pendingGames>0?' · '+n(conduct.pendingGames)+' pendentes ao encerrar':''}</dd></div>}
   {conduct.tests>0&&<div><dt>Exames antidoping</dt><dd>{n(conduct.tests)} · {n(conduct.negativeTests)} negativos</dd></div>}
   {conduct.exonerations>0&&<div><dt>Antidoping</dt><dd>Inocentado após análise independente</dd></div>}
   {conduct.political>0&&<div><dt>Envolvimento político</dt><dd>{n(conduct.political)} {conduct.political===1?'participação':'participações'}</dd></div>}
   {field.kicker&&<div><dt>Cobrador oficial</dt><dd>{n(field.penaltiesScored)} pênaltis convertidos · {n(field.penaltiesMissed)} perdidos<br/>{n(field.freeKicksScored)} faltas convertidas · {n(field.freeKicksMissed)} perdidas</dd></div>}
  </dl>
  {!!romanceRows.length&&<details className="vc-legacy-headlines">
   <summary>Histórico de romances e namoros</summary>
   <ul className="vc-life-list">{[...romanceRows].reverse().map(r=><li key={r.id}>
    <small>{r.startSeason?'Temporada '+n(r.startSeason):'Temporada inicial não registrada'}
     {r.endSeason&&r.endSeason!==r.startSeason?' a '+n(r.endSeason):''} · {r.kind==='celebridade'?'Celebridade':'Fora dos holofotes'}</small>
    <strong>{r.name}</strong><span>{romanceStages(r)} · {r.intent==='leve'?'Romance sem compromisso':'Relação séria'}</span>
   </li>)}</ul>
  </details>}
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
