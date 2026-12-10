import { withoutContractAmounts } from './career-copy'
import { ArrowRight, ChevronDown, HeartPulse, Megaphone, Newspaper, ShieldCheck, TrendingDown, TrendingUp, Trophy, Flag } from 'lucide-react'
import { EDITION_LABELS } from './career-headlines'
import { mediaReaction, type Career, type NewsOutcome, type Stat } from './engine'
import { CraqueCrest } from './CareerHub'
import { DecisionPhoto } from './DecisionCards'
import { newsPhoto } from './career-visuals'
import OverallProgress from './OverallProgress'
import './consequence-news.css'

const names:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}
export default function ConsequenceNews({career,news,onContinue,onOpenJournal}:{career:Career;news:NewsOutcome;onContinue:()=>void;onOpenJournal?:()=>void}){
 const edition=news.edition
 const queued=career.newsQueue?.length??0
 const Icon=edition==='premio'?Trophy:edition==='selecao'?Flag:Newspaper
 return <section className={'vc-breaking-news vc-news-'+news.tone+(edition?' vc-news-special vc-edition-'+edition:'')} aria-label="Notícia: consequência da sua escolha" aria-live="polite">
  <div className="vc-focus-club"><CraqueCrest name={career.club} size={30}/><div><strong>{career.club}</strong><small>{career.age} anos</small></div>{onOpenJournal&&<button type="button" className="vc-console-journal-link" onClick={onOpenJournal}><Newspaper size={16} aria-hidden="true"/> Jornal</button>}</div>
  {!edition&&<OverallProgress career={career} result/>}
  {edition?<article className="vc-edition-paper" aria-label={'Edição especial: '+EDITION_LABELS[edition]}>
   <header className="vc-edition-mast"><span>JORNAL DO CRAQUE</span><b>EDIÇÃO ESPECIAL</b></header>
   <div className="vc-edition-body">
    <p className="vc-edition-kicker"><Icon size={15} aria-hidden="true"/>{EDITION_LABELS[edition]} · {news.age} anos</p>
    <h2>{news.headline}</h2>
    <div className="vc-edition-media" aria-hidden="true"><DecisionPhoto scene={newsPhoto(news)}/></div>
    <p className="vc-edition-copy">{withoutContractAmounts(news.summary)}</p>
    {!!news.editionItems?.length&&<ul className="vc-edition-awards" aria-label="Prêmios da temporada">{news.editionItems.map(item=><li key={item}><Trophy size={14} aria-hidden="true"/>{item}</li>)}</ul>}
   </div>
  </article>:<article className="vc-result-story">
   <div className="vc-focus-story">
    <div className="vc-news-photo"><DecisionPhoto scene={newsPhoto(news)}/></div>
    <div><p className="vc-focus-kicker"><span aria-hidden="true"/> Manchete do craque</p><h2>{news.headline}</h2></div>
   </div>
   <p className="vc-news-summary">{withoutContractAmounts(news.summary)}</p>
   <div className="vc-media-reaction"><Megaphone size={16} aria-hidden="true"/><p><strong>Na mídia</strong> {mediaReaction(news)}</p></div>
  </article>}
  <button type="button" className="vc-news-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={19} aria-hidden="true"/></button>
  {queued>0&&<p className="vc-news-queued">{queued} {queued===1?'manchete a seguir':'manchetes a seguir'}</p>}
  <details className="vc-news-details">
   <summary>Ver todos os impactos <ChevronDown size={15} aria-hidden="true"/></summary>
   {edition&&<OverallProgress career={career} result/>}
   <div className="vc-news-impact" aria-label="Efeitos da escolha">
    {news.impacts.map(x=><span key={x.stat} className={'vc-impact '+(x.direction==='up'?'positive':'negative')}>
     {x.direction==='up'?<TrendingUp size={13} aria-hidden="true"/>:<TrendingDown size={13} aria-hidden="true"/>}
     {x.direction==='up'?'Melhora ':'Prejudica '}{names[x.stat].toLocaleLowerCase('pt-BR')}
    </span>)}
    {!news.impacts.length&&<span className="vc-impact neutral"><ShieldCheck size={13} aria-hidden="true"/> Sem alteração imediata nos atributos</span>}
   </div>
   <div className="vc-news-future"><HeartPulse size={17} aria-hidden="true"/><p><strong>E daqui para frente?</strong>{news.future}</p></div>
  </details>
 </section>
}
