import { ArrowUpRight, ChevronDown, Radio, TrendingDown, TrendingUp, Goal, Newspaper, Trophy } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Career, NewsOutcome, Stat } from './engine'
import { pressStillFor } from './press-stills'
import type { PressKind } from './press-facts'
import './press-stills.css'
import { newsPhoto, type PhotoScene } from './career-visuals'
import { EDITION_LABELS, NEWSPAPER_BRAND } from './career-headlines'
import { withoutContractAmounts } from './career-copy'
import './editorial-front.css'

export const editorialStatNames:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}

export function editorialArt(news:Pick<NewsOutcome,'edition'|'eventId'>):string|undefined{
 return news.edition==='mercado'&&news.eventId.startsWith('transferencia')
  ? 'vida-de-craque-media/imprensa-apresentacao.webp':undefined
}
export const editorialSection=(news:NewsOutcome)=>news.eventId==='patrocinio'?'Patrocínios':
 (news.edition?EDITION_LABELS[news.edition]:news.injury?'Saúde':'Manchete do craque')

export function CoverageImage({visual,art,kind,celebration=false,encounter=false,loading='lazy'}:{visual:PhotoScene;art?:string;kind?:PressKind;celebration?:boolean;encounter?:boolean;loading?:'lazy'|'eager'}){
 const still=encounter?'encontro':celebration?'celebracao':pressStillFor(visual,art,kind)
 const url=import.meta.env.BASE_URL+'vida-de-craque-media/editorial-'+still+'.webp'
 const [failed,setFailed]=useState<string>()
 return <span className="vc-editorial-photo has-full-art vc-editorial-still" data-press-still={still}
  style={failed!==url?{'--press-photo-wash':`url("${url}")`} as CSSProperties:undefined} aria-hidden="true">
  {failed!==url?<img className="vc-editorial-photo-art" alt="" src={url} loading={loading} decoding="async" onError={()=>setFailed(url)}/>:
   <Newspaper className="vc-editorial-still-fallback" size={44} focusable="false"/>}
 </span>
}
type Props={
 headline:string;summary:string;section:string;meta:string;visual:PhotoScene;art?:string;edition?:NewsOutcome['edition'];heading?:'h2'|'h3';
 impacts?:NewsOutcome['impacts'];awards?:string[];controls?:ReactNode
}
export function EditorialFront({headline,summary,section,meta,visual,art,edition,heading:Title='h2',impacts=[],awards,controls}:Props){
 return <article className={'vc-editorial-front'+(edition?' vc-edition-paper':'')} aria-label={edition?'Edição especial: '+EDITION_LABELS[edition]:undefined}>
  <header className="vc-editorial-mast">
   <span><Goal size={21} aria-hidden="true"/> {NEWSPAPER_BRAND.title} <b>{NEWSPAPER_BRAND.subtitle}</b></span>
   <div><strong><Radio size={13} aria-hidden="true"/>{edition?'Edição especial':'Central de notícias'}</strong><small>{meta}</small></div>
  </header>
  <div className="vc-broadcast-grid">
   <div className="vc-studio-desk" aria-hidden="true">
    <picture><source media="(min-width:1024px)" srcSet={import.meta.env.BASE_URL+'vida-de-craque-media/estudio-jornal.webp'}/><img alt="" decoding="async"/></picture>
    <span>Central do Craque</span>
   </div>
   <div className={'vc-editorial-hero'+(art?' has-photo':'')}>
   <div className="vc-editorial-art" aria-hidden="true">
    <CoverageImage art={art} visual={visual} loading="eager"/>
   </div>
   <div className="vc-editorial-copy">
    <span className="vc-editorial-kicker">{section}</span>
    <Title>{headline}</Title>
    <p>{summary}</p>
    {impacts.length>0&&<div className="vc-editorial-flags" aria-label="Principais efeitos">
     {impacts.slice(0,3).map(({stat,direction})=><span key={stat} className={'vc-editorial-effect '+direction}>
      {direction==='up'?<TrendingUp size={17} aria-hidden="true"/>:<TrendingDown size={17} aria-hidden="true"/>}
      <b>{editorialStatNames[stat]}</b><small>{direction==='up'?'Melhorou':'Piorou'}</small>
     </span>)}
    </div>}
    {!!awards?.length&&<ul className="vc-edition-awards vc-editorial-awards" aria-label="Prêmios da temporada">
     {awards.map(item=><li key={item}><Trophy size={14} aria-hidden="true"/>{item}</li>)}
    </ul>}
    {controls}
   </div>
   </div>
  </div>
  <footer className="vc-broadcast-strip"><strong>Giro da carreira</strong><span>{section}</span><span>{meta}</span></footer>
 </article>
}

export function EditorialRail({career,current,onOpenJournal}:{career:Career;current:NewsOutcome;onOpenJournal:()=>void}){
 const latest=(career.newsArchive??[]).slice().reverse().filter(news=>news.id!==current.id).slice(0,4)
 return <aside className="vc-console-side vc-editorial-rail vc-news-context-rail" aria-label="Outras notícias da carreira">
  <h2>Últimas notícias</h2>
  {latest.length?latest.map(news=><details key={news.id+'-'+news.choice} className="vc-editorial-related">
   <summary>
    <span className="vc-editorial-related-photo"><CoverageImage visual={newsPhoto(news)} art={editorialArt(news)}/></span>
    <span className="vc-editorial-related-copy"><small>{editorialSection(news)}</small><strong>{news.headline}</strong>
     <span>{news.club??career.club} · {news.age} anos</span></span>
    <ChevronDown size={15} aria-hidden="true"/>
   </summary>
   <p>{withoutContractAmounts(news.summary)}</p>
  </details>):<p className="vc-editorial-empty">As próximas notícias da sua carreira aparecem aqui.</p>}
  <button type="button" className="vc-editorial-archive-link" onClick={onOpenJournal}><Newspaper size={17} aria-hidden="true"/> Abrir Jornal <ArrowUpRight size={15} aria-hidden="true"/></button>
 </aside>
}
