import { ArrowRight } from 'lucide-react'
import type { Career, NewsOutcome } from './engine'
import OverallProgress from './OverallProgress'
import { WorldBreakingNews } from './WorldPressDesk'
import './consequence-news.css'

export default function ConsequenceNews({career,news,onContinue,onOpenJournal}:{career:Career;news:NewsOutcome;onContinue:()=>void;onOpenJournal?:()=>void}){
 const queued=career.newsQueue?.length??0
 return <section className="vc-world-pending" aria-label="Notícia: consequência da sua escolha">
  <WorldBreakingNews key={news.id} career={career} news={news} onOpenJournal={onOpenJournal}
   controls={<button type="button" className="vc-world-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={19} aria-hidden="true"/></button>}/>
  <details className="vc-world-rating"><summary>Evolução do geral</summary><OverallProgress career={career} result/></details>
  {queued>0&&<p className="vc-news-queued">{queued} {queued===1?'manchete a seguir':'manchetes a seguir'}</p>}
 </section>
}
