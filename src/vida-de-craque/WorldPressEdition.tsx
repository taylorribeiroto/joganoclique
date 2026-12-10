import { useId, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Radio } from 'lucide-react'
import { CoverageImage } from './EditorialFront'
import type { PhotoScene } from './career-visuals'
import type { PressBrand } from './press-brands'
import './world-press.css'

export interface WorldPressStory {
 id:string
 headline:string
 deck:string
 body?:string
 section:string
 date:string
 place?:string
 urgent?:boolean
 visual:PhotoScene
 art?:string
}
type Navigation={position:number;total:number;onPrevious:()=>void;onNext:()=>void}
export interface WorldPressEditionProps extends Omit<WorldPressStory,'id'> {
 brand:PressBrand
 articleId?:string
 heading?:'h2'|'h3'
 related?:WorldPressStory[]
 onSelectRelated?:(id:string)=>void
 navigation?:Navigation
 children?:ReactNode
 controls?:ReactNode
}

export default function WorldPressEdition({
 brand,articleId,headline,deck,body,section,date,place,urgent,visual,art,heading:Title='h2',
 related=[],onSelectRelated,navigation,children,controls,
}:WorldPressEditionProps){
 const titleId=useId()
 const previousTouch=useRef<{x:number;y:number}|null>(null)
 const rootId=articleId??headline
 const stories=[{id:rootId,headline,deck,body,section,date,place,urgent,visual,art},...related.filter(item=>item.id!==rootId)]
 const rootKey=brand.id+'|'+rootId
 const [preview,setPreview]=useState<{root:string;id:string}|null>(null)
 const selectedIndex=preview?.root===rootKey?Math.max(0,stories.findIndex(story=>story.id===preview.id)):0
 const current=stories[selectedIndex]
 const select=(item:WorldPressStory)=>{
  setPreview({root:rootKey,id:item.id})
  if(item.id!==rootId)onSelectRelated?.(item.id)
 }
 const index=navigation?.position??selectedIndex+1
 const total=navigation?.total??stories.length
 const canPrevious=index>1
 const canNext=index<total
 const previous=()=>{if(canPrevious){if(navigation)navigation.onPrevious();else select(stories[selectedIndex-1])}}
 const next=()=>{if(canNext){if(navigation)navigation.onNext();else select(stories[selectedIndex+1])}}
 const touchStart=(event:TouchEvent<HTMLElement>)=>{
  if(event.touches.length!==1||(event.target as Element).closest('button,a,input,select,textarea'))return
  previousTouch.current={x:event.touches[0].clientX,y:event.touches[0].clientY}
 }
 const touchEnd=(event:TouchEvent<HTMLElement>)=>{
  const start=previousTouch.current
  previousTouch.current=null
  if(!start||!event.changedTouches.length||window.matchMedia('(min-width: 761px)').matches)return
  const x=event.changedTouches[0].clientX-start.x, y=event.changedTouches[0].clientY-start.y
  if(Math.abs(x)<54||Math.abs(x)<1.5*Math.abs(y))return
  if(x<0)next()
  else previous()
 }
 const theme={
  '--press-bg':brand.palette.background,'--press-surface':brand.palette.surface,'--press-text':brand.palette.text,
  '--press-muted':brand.palette.muted,'--press-accent':brand.palette.accent,'--press-on-accent':brand.palette.accentText,
  '--press-border':brand.palette.border,'--press-display':brand.fonts.display,'--press-body':brand.fonts.body,
 } as CSSProperties
 const rail=stories.filter(story=>story.id!==current.id).slice(0,4)
 return <section className="vc-world-press" data-vehicle={brand.id} data-layout={brand.layout} style={theme} aria-label={brand.name} lang="pt-BR">
  <header className="vc-press-mast">
   <div className="vc-press-brand">
    <span className="vc-press-mark" aria-hidden="true"><svg viewBox={brand.mark.viewBox} focusable="false">
     <path d={brand.mark.path} fill="currentColor" fillRule="evenodd"/>
    </svg></span>
    <div><strong>{brand.name}</strong><span>{brand.tagline}</span></div>
   </div>
   <div className="vc-press-mast-meta">
    {current.urgent&&<span className="vc-press-urgent"><Radio size={14} aria-hidden="true"/> Urgente</span>}
    <span>{current.date}</span>
   </div>
  </header>
  {total>1&&<nav className="vc-press-mobile-nav" aria-label="Navegar entre matérias"
   onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();previous()}if(event.key==='ArrowRight'){event.preventDefault();next()}}}>
   <button type="button" aria-label="Notícia anterior" disabled={!canPrevious} onClick={previous}><ChevronLeft size={20} aria-hidden="true"/></button>
   <span aria-live="polite" aria-atomic="true">Notícia {index} de {total}<span className="vc-press-sr">: {current.headline}</span></span>
   <button type="button" aria-label="Próxima notícia" disabled={!canNext} onClick={next}><ChevronRight size={20} aria-hidden="true"/></button>
  </nav>}
  <div className={'vc-press-edition-grid'+(rail.length?' has-rail':'')}>
   <article className="vc-press-lead" aria-labelledby={titleId} key={current.id}
    onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={()=>{previousTouch.current=null}}>
    <header className="vc-press-copy">
     <span className="vc-press-section">{current.section}</span>
     <Title id={titleId}>{current.headline}</Title>
     {current.deck&&<p>{current.deck}</p>}
    </header>
    {brand.layout==='broadcast'&&<figure className="vc-press-anchor" aria-hidden="true">
     <picture>
      <source media="(min-width: 1051px)" srcSet={import.meta.env.BASE_URL+'vida-de-craque-media/estudio-jornal.webp'}/>
      <img alt="" decoding="async" loading="lazy"/>
     </picture>
     <span>Estúdio da carreira</span>
    </figure>}
    <figure className="vc-press-image" aria-hidden="true">
     <CoverageImage visual={current.visual} art={current.art} loading="eager"/>
    </figure>
    {current.body&&current.body!==current.deck&&<div className="vc-press-body">
     {current.body.trim().split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}
    </div>}
    {selectedIndex===0&&children!=null&&<div className="vc-press-impacts">{children}</div>}
   </article>
   {!!rail.length&&<aside className="vc-press-rail" aria-label="Outras notícias">
    <h3>Últimas notícias</h3>
    <ul>{rail.map(item=><li key={item.id}>
     <button type="button" className="vc-press-related" onClick={()=>select(item)}>
      <span className="vc-press-minipic" aria-hidden="true"><CoverageImage visual={item.visual} art={item.art}/></span>
      <span className="vc-press-related-text"><small>{item.section}</small><b>{item.headline}</b><span>{item.date}</span></span>
      <ArrowRight size={16} aria-hidden="true"/>
     </button>
    </li>)}</ul>
   </aside>}
  </div>
  <div className="vc-press-ticker" aria-label="Faixa de notícias">
   <strong>Giro da carreira</strong>
   <span className="vc-press-ticker-current"><b>{current.section}</b>{current.place&&<> <i aria-hidden="true">•</i> {current.place}</>}</span>
   {rail[0]&&<span className="vc-press-ticker-other" title={rail[0].headline}>{rail[0].headline}</span>}
  </div>
  {controls!=null&&<div className="vc-press-controls">{controls}</div>}
 </section>
}
