import { useId, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react'
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Languages, Radio, Search } from 'lucide-react'
import { CoverageImage } from './EditorialFront'
import { CraqueCrest } from './CareerHub'
import type { PhotoScene } from './career-visuals'
import type { PressBrand } from './press-brands'
import { pressAnchorForBrand } from './press-anchors'
import { pressChannel } from './press-channel'
import CountryFlag from './CountryFlag'
import type { PressFormat } from './press-formats'
import { pressCountryLabel, pressLocaleForBrand, pressNumber, pressTagline, pressUI } from './press-locales'
import type { PressUIKey } from './press-ui-data'
import './world-press.css'
import './press-front-page.css'
import './press-tv.css'
import './press-photo-framing.css'
import './press-reading.css'
import './press-newsroom.css'
import './press-player-broadcast.css'

export interface WorldPressStory {
 id:string
 headline:string
 deck:string
 body?:string
 original?:string
 section:string
 date:string
 place?:string
 urgent?:boolean
 visual:PhotoScene
 art?:string
 photoContext?:{club?:string;label?:string;choice?:string;date:string}
 followUp?:string
}
type FrontSection={label:string;key:string;selected:boolean;disabled?:boolean;select:()=>void}
type Navigation={position:number;total:number;onPrevious:()=>void;onNext:()=>void}
type ArticleLocale={code:string;dir:'ltr'|'rtl'}
type ReadingLanguage='original'|'pt-BR'
export interface WorldPressEditionProps extends Omit<WorldPressStory,'id'> {
 brand:PressBrand
 articleLocale?:ArticleLocale
 readingControl?:{value:ReadingLanguage;onChange:(reading:ReadingLanguage)=>void}
 format?:PressFormat
 onFormat?:(format:PressFormat)=>void
 articleId?:string
 heading?:'h2'|'h3'
 related?:WorldPressStory[]
 onSelectRelated?:(id:string)=>void
 navigation?:Navigation
 sections?:FrontSection[]
 reach?:string
 tools?:ReactNode
 toolsOpen?:boolean
 onTools?:()=>void
 children?:ReactNode
 controls?:ReactNode
}

export default function WorldPressEdition({
 brand,articleLocale,readingControl,articleId,headline,deck,body,original,section,date,place,urgent,visual,art,photoContext,followUp,heading:Title='h2',
 related=[],onSelectRelated,navigation,sections=[],reach,tools,toolsOpen,onTools,children,controls,format='site',onFormat,
}:WorldPressEditionProps){
 const titleId=useId()
 const previousTouch=useRef<{x:number;y:number}|null>(null)
 const rootId=articleId??headline
 const brandLocale=pressLocaleForBrand(brand)
 const l=articleLocale??brandLocale
 const ui=(key:PressUIKey)=>pressUI('br',key)
 const stories=[{id:rootId,headline,deck,body,original,section,date,place,urgent,visual,art,photoContext,followUp},...related.filter(item=>item.id!==rootId)]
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
 const channel=pressChannel(brand.id)
 const theme={
  '--tv-signal':channel.signal,'--tv-ink':channel.ink,
  '--tv-set-photo':`url(${import.meta.env.BASE_URL}vida-de-craque-media/estudio-transmissao.webp)`,
  '--press-bg':brand.palette.background,'--press-surface':brand.palette.surface,'--press-text':brand.palette.text,
  '--press-muted':brand.palette.muted,'--press-accent':brand.palette.accent,'--press-on-accent':brand.palette.accentText,
  '--press-host-atlas':`url(${import.meta.env.BASE_URL}vida-de-craque-media/ancoras-imprensa.webp)`,
  '--press-border':brand.palette.border,'--press-display':brand.fonts.display,'--press-body':brand.fonts.body,
 } as CSSProperties
 const anchor=pressAnchorForBrand(brand.id)??pressAnchorForBrand('br')
 const portraitPosition=anchor?{backgroundPosition:(anchor.index%4)*100/3+'% '+Math.floor(anchor.index/4)*100/3+'%'}:undefined
 const isTV=format==='tv'
 const rail=stories.filter(story=>story.id!==current.id).slice(0,4)
 const languagePicker=readingControl&&<label className="vc-press-language">
     <span><Languages size={16} aria-hidden="true"/> Idioma da matéria</span>
     <select value={readingControl.value} onChange={event=>readingControl.onChange(event.target.value==='pt-BR'?'pt-BR':'original')}>
      <option value="original">Original</option>
      <option value="pt-BR">Português (Brasil)</option>
     </select>
    </label>
 const contentLang={lang:l.code,dir:l.dir}
 return <section className="vc-world-press" data-vehicle={brand.id} data-layout={brand.layout} data-studio={isTV?channel.studio:undefined} data-press-format={format} style={theme} aria-label={isTV?channel.name:brand.name} lang="pt-BR" dir="ltr">
  <header className="vc-press-mast">
   <div className="vc-press-edition-stamp"><strong>{ui(isTV?'tvSpecial':'edition')}</strong>{reach&&<span>{reach}</span>}</div>
   <div className="vc-press-brand">
    <span className="vc-press-mark" aria-hidden="true"><svg viewBox={brand.mark.viewBox} focusable="false">
     <path d={brand.mark.path} fill="currentColor" fillRule="evenodd"/>
    </svg></span>
    <div lang={brandLocale.code} dir={brandLocale.dir}><strong>{isTV?channel.name:brand.name}</strong><span>{pressTagline(brand)}</span></div>
    <i className="vc-press-tricolore" aria-hidden="true"/>
   </div>
   <PressMastArtwork layout={brand.layout}/>
   <div className="vc-press-mast-meta">
    {current.urgent&&<span className="vc-press-urgent"><Radio size={14} aria-hidden="true"/> {ui('urgent')}</span>}
    <span className="vc-press-market"><CountryFlag country={brand.country}/><span>{pressCountryLabel('br',brand.country)}</span></span>
    <span>{current.date}</span>
    {isTV&&<b className="vc-tv-desk-bug"><i/> {ui('careerTv')}</b>}
   </div>
  </header>
  {(sections.length>0||onTools||onFormat)&&<nav className="vc-press-desk-nav" aria-label={ui('sections')}>
   <div className="vc-press-desk-nav-items">
    {sections.map(item=><button type="button" key={item.key} aria-pressed={item.selected} disabled={item.disabled} onClick={item.select}>{item.label}</button>)}
   </div>
   {onFormat&&<div className="vc-press-format-switch" role="group" aria-label={ui('format')}>
    <button type="button" aria-pressed={!isTV} onClick={()=>onFormat('site')}>{ui('site')}</button>
    <button type="button" aria-pressed={isTV} onClick={()=>onFormat('tv')}>{ui('tv')}</button>
   </div>}
   {onTools&&<button type="button" className="vc-press-tools-toggle" onClick={onTools} aria-label={ui(toolsOpen===undefined?'openArchive':'searchFilter')}
    aria-expanded={toolsOpen}><Search size={19} aria-hidden="true"/></button>}
  </nav>}
  {tools}
  {total>1&&<nav className="vc-press-mobile-nav" aria-label={ui('browse')}
   onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();previous()}if(event.key==='ArrowRight'){event.preventDefault();next()}}}>
   <button type="button" aria-label={ui('previous')} disabled={!canPrevious} onClick={previous}><ChevronLeft size={20} aria-hidden="true"/></button>
   <span aria-live="polite" aria-atomic="true">{pressUI('br','progress',{i:pressNumber('br',index),n:pressNumber('br',total)})}<span className="vc-press-sr" {...contentLang}>: {current.headline}</span></span>
   <button type="button" aria-label={ui('next')} disabled={!canNext} onClick={next}><ChevronRight size={20} aria-hidden="true"/></button>
  </nav>}
  {readingControl&&!rail.length&&!isTV&&<div className="vc-press-language-only">{languagePicker}</div>}
  <div className={'vc-press-edition-grid'+(rail.length?' has-rail':'')+(rail.length&&readingControl?' has-reading':'')}>
   <article className="vc-press-lead" aria-labelledby={titleId} key={current.id}
    onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={()=>{previousTouch.current=null}}>
    <div className="vc-press-story-stage">
    {isTV&&<div className="vc-tv-camera-id" aria-hidden="true">
     <span className="vc-tv-camera-bug"><Radio size={14}/> {ui('careerTv')}</span>
     <span>{current.date}</span>
    </div>}
    {isTV&&<aside className="vc-tv-studio" aria-label={ui('studio')}>
     {anchor&&<i className="vc-press-host-portrait" style={portraitPosition} aria-hidden="true"/>}
     <div className="vc-press-host-lowerthird" data-press-host={anchor?.brandId}>
      <span>{ui('host')}</span>
      <strong>{anchor?.name??ui('localDesk')}</strong>
     </div>
    </aside>}
    <header className="vc-press-copy" {...contentLang}>
     <div className="vc-tv-keyline" aria-hidden="true" hidden={!isTV}>
      <svg viewBox={brand.mark.viewBox} focusable="false"><path d={brand.mark.path} fill="currentColor" fillRule="evenodd"/></svg>
      <span>{channel.name}</span>
     </div>
     {isTV?<div className="vc-press-titletext">
      <span className="vc-press-section">{current.section}</span>
      <Title id={titleId}>{current.headline}</Title>
      {current.deck&&<p>{current.deck}</p>}
     </div>:<>
      <span className="vc-press-section">{current.section}</span>
      <Title id={titleId}>{current.headline}</Title>
      {current.deck&&<p>{current.deck}</p>}
     </>}
    </header>
    <figure className={'vc-press-image'+(current.photoContext?' has-story-context':'')}>
     <CoverageImage visual={current.visual} art={current.art} loading="eager"/>
     {current.photoContext&&<figcaption className="vc-press-photo-context">
      <div className="vc-press-photo-club">
       {current.photoContext.club&&<CraqueCrest name={current.photoContext.club} size={37}/>}
       <strong>{current.photoContext.club??pressCountryLabel('br',brand.country)}</strong>
      </div>
      {current.photoContext.label&&<span className="vc-press-context-badge" {...contentLang}>{current.photoContext.label}</span>}
      {current.photoContext.choice&&<p><ClipboardList size={16} aria-hidden="true"/><span><small>{ui('recordedChoice')}</small>{current.photoContext.choice}</span></p>}
      <p><CalendarDays size={16} aria-hidden="true"/><span><small>{ui('careerRecord')}</small>{current.photoContext.date}</span></p>
     </figcaption>}
    </figure>
    </div>
    {current.followUp&&<div className="vc-press-follow-up"><strong>{ui('atTime')}</strong><p {...contentLang}>{current.followUp}</p></div>}
    {current.body&&current.body!==current.deck&&<div className="vc-press-body" {...contentLang}>
     {current.body.trim().split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}
    </div>}
    {current.original&&<details className="vc-press-body"><summary>{ui('original')}</summary><p lang="pt-BR" dir="ltr">{current.original}</p></details>}
    {selectedIndex===0&&children!=null&&<div className="vc-press-impacts">{children}</div>}
   </article>
   {readingControl&&!rail.length&&isTV&&<div className="vc-press-language-only">{languagePicker}</div>}
   {rail.length>0&&<aside className="vc-press-rail" aria-label={readingControl?'Opções de leitura e notícias':ui('latest')}>
    {languagePicker}
    {!!rail.length&&<div className="vc-press-related-list"><h3>{ui('latest')}</h3>
    <ul>{rail.map(item=><li key={item.id}>
     <button type="button" className="vc-press-related" onClick={()=>select(item)}>
      <span className="vc-press-minipic" aria-hidden="true"><CoverageImage visual={item.visual} art={item.art}/></span>
      <span className="vc-press-related-text"><small {...contentLang}>{item.section}</small><b {...contentLang}>{item.headline}</b><span>{item.date}</span></span>
      <ArrowRight size={16} aria-hidden="true"/>
     </button>
    </li>)}</ul></div>}
   </aside>}
  </div>
  <div className="vc-press-ticker" aria-label={ui('ticker')}>
   <strong>{ui(isTV?'tvNow':'roundup')}</strong>
   <span className="vc-press-ticker-current" {...contentLang}><b>{current.section}</b>{current.place&&<> <i aria-hidden="true">•</i> {current.place}</>}</span>
   {rail[0]&&<span className="vc-press-ticker-other" {...contentLang} title={rail[0].headline}>{rail[0].headline}</span>}
  </div>
  {controls!=null&&<div className="vc-press-controls">{controls}</div>}
 </section>
}


function PressMastArtwork({layout}:{layout:PressBrand['layout']}){
 if(layout==='pink'){
  return <svg className="vc-press-mast-art" viewBox="0 0 240 110" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5">
   <path d="M21 107 26 28 38 26 43 16 53 18 60 12 73 14 80 9 109 6 132 11 148 17 153 25 164 29 171 43 195 56 209 82 230 94 230 110Z" fill="currentColor" opacity=".17"/>
   <path d="M24 30 56 21l75-9 24 12M25 56l65-13 71-7 37 24M23 83l85-14 71-4 32 19M22 106l83-11 96 0 30 10"/>
   {[{n:9,x:29,y:36,w:15,h:15,dx:14,dy:-1.05},{n:11,x:28,y:62,w:16,h:16,dx:16,dy:-.8},{n:11,x:27,y:87,w:17,h:21,dx:17,dy:-.4}].map((row,j)=>
    Array.from({length:row.n},(_,i)=>{
     const x=row.x+i*row.dx,y=row.y+i*row.dy+(i>6?(i-6)*(j===2?2:3):0)
     const w=row.w*.66,h=row.h
     return <g key={j+'-'+i}><path d={`M${x} ${y+h}v-${h*.56}q0 -${h*.44} ${w/2} -${h*.44}t${w/2} ${h*.44}v${h*.56}Z`} fill="currentColor" fillOpacity=".13"/><path d={`M${x-2} ${y+h+1}h${w+4}`} opacity=".55"/></g>
    }))}
   <path d="M5 109h232M26 30l4 78M45 25l3 82M66 21l2 84M87 17v86M108 14v87M130 15l1 84M152 26l2 70M176 55v41M195 59l3 39" opacity=".35"/>
  </svg>
 }
 const figure=layout==='broadsheet'
  ? 'M114 100h31M122 100l11-23 8 23M113 101 143 25l31 76M144 25L140 9M125 72h36M130 59h26M137 40h12M111 101l-11-16H74L64 101M1 101h236'
  : layout==='broadcast'
  ? 'M145 15h22v9h10v10h12v63h-66V34h10V24h12zM156 15V4M123 50h65M131 52v39M181 52v39M145 69h22v24h-22zM156 32a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3v4l3 2M2 101h233'
  : layout==='tabloid'
  ? 'M18 103h219M60 103V42l16-13 17 13v61m5 0V29l19-19 19 19v74m5 0V42l18-13 17 13v61m-67 0V82q0-14 8-14t8 14v21M71 50v12m10-12v12m28-22v12m15-12v12m26-2v12m16-12v12'
  : 'M6 99h230M31 100l12-48m-15 2 17-7 14 7m145 46-11-48m-15 2 17-7 14 7M45 100l12-11 69-13 81 9 11 15M31 84l94-22 93 20M55 80v-8m13 4v-8m19 4v-8m24 3v-8m21 3v-8m21 9v-8m22 12v-8m25 12v-8M28 49h32v6H28zm150 0h32v6h-32z'
 return <svg className="vc-press-mast-art" viewBox="0 0 240 110" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
  <path d={figure}/><path d="M18 105H225M71 109h135" opacity=".46"/>
 </svg>
}
