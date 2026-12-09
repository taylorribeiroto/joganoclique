import { withoutContractAmounts } from './career-copy'
import { ArrowRight, HeartPulse, Newspaper, TrendingDown, TrendingUp, ShieldCheck } from 'lucide-react'
import type { NewsOutcome, Stat } from './engine'
import { DecisionPhoto, type Scene } from './DecisionCards'
import './consequence-news.css'
const names:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}
function sceneForNews(news:NewsOutcome):Scene{
 if(news.injury||news.eventId==='lesao')return 'health'
 if(['convite-cinema','convite-modelo','convite-amigos','evento-premiacao','noitada'].includes(news.eventId))
  return /Aceitar|farra|festa/i.test(news.choice)?'night':'rest'
 if(news.eventId.startsWith('polemica-'))return 'social'
 if(news.eventId==='patrocinio')return 'social'
 if(/fam[ií]lia|saudade|base/.test(news.eventId))return 'home'
 if(/treino|peneira|titular/.test(news.eventId))return 'training'
 if(/final|capit[aã]o|selecao/.test(news.eventId))return 'trophy'
 return 'career'
}
export default function ConsequenceNews({news,onContinue}:{news:NewsOutcome;onContinue:()=>void}){
 return <section className={'vc-breaking-news vc-news-'+news.tone} aria-label="Notícia: consequência da sua escolha" aria-live="polite">
  <header className="vc-news-top"><span><Newspaper size={17}/> ÚLTIMAS DO FUTEBOL</span><span>{news.age} anos · REAÇÃO IMEDIATA</span></header>
  <h2>{news.headline}</h2>
  <div className="vc-news-photo"><DecisionPhoto scene={news.injury?'health':news.visual??sceneForNews(news)}/></div>
  <p className="vc-news-summary">{withoutContractAmounts(news.summary)}</p>
  <div className="vc-news-impact">
   <strong>O que mudou depois da decisão</strong>
   <div>{news.impacts.map(x=><span key={x.stat} className={x.direction==='up'?'good':'bad'}>
    {x.direction==='up'?<TrendingUp size={14}/>:<TrendingDown size={14}/>}
    {x.direction==='up'?'Melhora ':'Prejudica '}{names[x.stat].toLocaleLowerCase('pt-BR')}
   </span>)}
   {!news.impacts.length&&<span className="neutral"><ShieldCheck size={14}/> A decisão criou uma consequência futura</span>}</div>
  </div>
  <div className="vc-news-future"><HeartPulse size={19}/><p><strong>E daqui para frente?</strong>{news.future}</p></div>
  <button type="button" className="vc-news-continue" onClick={onContinue}>Continuar minha carreira <ArrowRight size={18}/></button>
  <small>Notícia fictícia gerada pelo simulador. Consequências integradas às estatísticas, titularidade e próximas temporadas.</small>
 </section>
}
