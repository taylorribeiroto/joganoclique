import { withoutContractAmounts } from './career-copy'
import { ArrowRight, HeartPulse, Newspaper, TrendingDown, TrendingUp, ShieldCheck } from 'lucide-react'
import { mediaReaction, type Career, type NewsOutcome, type Stat } from './engine'
import { CraqueCrest } from './CareerHub'
import { DecisionPhoto } from './DecisionCards'
import { newsPhoto } from './career-visuals'
import OverallProgress from './OverallProgress'
import './consequence-news.css'
const names:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}
export default function ConsequenceNews({career,news,onContinue}:{career:Career;news:NewsOutcome;onContinue:()=>void}){
 return <section className={'vc-breaking-news vc-news-'+news.tone} aria-label="Notícia: consequência da sua escolha" aria-live="polite">
  <div className="vc-focus-club"><CraqueCrest name={career.club} size={30}/><div><strong>{career.club}</strong><small>{career.age} anos</small></div><a href="#jornal-do-craque"><Newspaper size={16}/> Jornal</a></div>
  <OverallProgress career={career} result/>
  <div className="vc-focus-story">
   <div className="vc-news-photo"><DecisionPhoto scene={newsPhoto(news)}/></div>
   <div><p className="vc-focus-kicker">MANCHETE DO CRAQUE</p><h2>{news.headline}</h2></div>
  </div>
  <p className="vc-news-summary">{withoutContractAmounts(news.summary)}</p>
  <p className="vc-media-reaction"><Newspaper size={15} aria-hidden="true"/>{mediaReaction(news)}</p>
  <button type="button" className="vc-news-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={18}/></button>
  <details className="vc-news-details"><summary>Ver todos os impactos</summary>
  <div className="vc-news-impact">
   <strong>O que mudou depois da decisão</strong>
   <div>{news.impacts.map(x=><span key={x.stat} className={x.direction==='up'?'good':'bad'}>
    {x.direction==='up'?<TrendingUp size={14}/>:<TrendingDown size={14}/>}
    {x.direction==='up'?'Melhora ':'Prejudica '}{names[x.stat].toLocaleLowerCase('pt-BR')}
   </span>)}
   {!news.impacts.length&&<span className="neutral"><ShieldCheck size={14}/> A decisão criou uma consequência futura</span>}</div>
  </div>
  <div className="vc-news-future"><HeartPulse size={19}/><p><strong>E daqui para frente?</strong>{news.future}</p></div>
  </details>
 </section>
}
