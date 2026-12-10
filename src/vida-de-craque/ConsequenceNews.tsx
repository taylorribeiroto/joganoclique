import { withoutContractAmounts } from './career-copy'
import { ArrowRight, ChevronDown, HeartPulse, Megaphone, Newspaper, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react'
import { mediaReaction, type Career, type NewsOutcome } from './engine'
import { CraqueCrest } from './CareerHub'
import { EditorialFront, editorialArt, editorialSection, editorialStatNames as names } from './EditorialFront'
import { newsPhoto } from './career-visuals'
import OverallProgress from './OverallProgress'
import './consequence-news.css'

export default function ConsequenceNews({career,news,onContinue,onOpenJournal}:{career:Career;news:NewsOutcome;onContinue:()=>void;onOpenJournal?:()=>void}){
 const edition=news.edition
 const queued=career.newsQueue?.length??0
 return <section className={'vc-breaking-news vc-news-'+news.tone+(edition?' vc-news-special vc-edition-'+edition:'')} aria-label="Notícia: consequência da sua escolha" aria-live="polite">
  <div className="vc-focus-club"><CraqueCrest name={career.club} size={30}/><div><strong>{career.club}</strong><small>{career.age} anos</small></div>{onOpenJournal&&<button type="button" className="vc-console-journal-link" onClick={onOpenJournal}><Newspaper size={16} aria-hidden="true"/> Jornal</button>}</div>
  {!edition&&<OverallProgress career={career} result/>}
  <EditorialFront headline={news.headline} summary={withoutContractAmounts(news.summary)}
   section={editorialSection(news)} meta={(news.club??career.club)+' · '+news.age+' anos'} visual={newsPhoto(news)}
   art={editorialArt(news)} edition={edition} impacts={news.impacts} awards={news.editionItems}/>
  {!edition&&<div className="vc-media-reaction"><Megaphone size={16} aria-hidden="true"/><p><strong>Na mídia</strong> {mediaReaction(news)}</p></div>}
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
