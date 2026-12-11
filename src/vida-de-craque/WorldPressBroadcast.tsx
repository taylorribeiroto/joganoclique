import type {CSSProperties} from 'react'
import {CoverageImage} from './EditorialFront'
import WorldPressSponsor from './WorldPressSponsor'
import {pressAnchorForBrand} from './press-anchors'
import type {PressBrand} from './press-brands'
import {pressIllustrationLabel,pressLocaleForBrand,pressUI} from './press-locales'
import type {WorldPressStory} from './WorldPressEdition'

export function BroadcastMast({brand,urgent}:{brand:PressBrand;urgent?:boolean}){
 const locale=pressLocaleForBrand(brand)
 return <header className="vc-broadcast-mast">
  <svg className="vc-broadcast-mark" viewBox={brand.mark.viewBox} aria-hidden="true" focusable="false">
   <path d={brand.mark.path} fill="currentColor" fillRule="evenodd"/>
  </svg>
  <strong className="vc-broadcast-wordmark"><bdi>{brand.name}</bdi> <span>TV</span></strong>
  <span className="vc-broadcast-bug" lang={locale.code} dir={locale.dir}>{pressUI(brand,urgent?'urgent':'tvSpecial')}</span>
 </header>
}

export function BroadcastStage({brand,story}:{brand:PressBrand;story:WorldPressStory}){
 const anchor=pressAnchorForBrand(brand.id)??pressAnchorForBrand('br')
 const position=anchor?{backgroundPosition:(anchor.index%4)*100/3+'% '+Math.floor(anchor.index/4)*100/3+'%'} as CSSProperties:undefined
 const locale=pressLocaleForBrand(brand)
 return <div className="vc-broadcast-stage">
  <div className="vc-broadcast-video-wall">
   <CoverageImage visual={story.visual} art={story.art} kind={story.kind} celebration={story.celebration} encounter={story.encounter} loading="eager"/>
   {story.sponsor&&<WorldPressSponsor identity={story.sponsor} format="tv"/>}
   {(story.celebration||story.encounter)&&<span className="vc-broadcast-image-note" lang={locale.code} dir={locale.dir}>{pressIllustrationLabel(brand)}</span>}
  </div>
  <div className="vc-broadcast-anchor" data-press-host={anchor?.brandId}>
   {anchor&&<div className="vc-broadcast-portrait" style={position} aria-hidden="true"/>}
   <span className="vc-broadcast-anchor-name"><bdi>{anchor?.name??pressUI(brand,'localDesk')}</bdi></span>
  </div>
  <div className="vc-broadcast-desk" aria-hidden="true"/>
  <span className="vc-broadcast-studio-label" lang={locale.code} dir={locale.dir}>{pressUI(brand,'studio')}</span>
 </div>
}

export function BroadcastFooter({story,locale}:{story:WorldPressStory;locale:{code:string;dir:'ltr'|'rtl'}}){
 return <div className="vc-broadcast-result" lang={locale.code} dir={locale.dir}>
  <strong>{story.section}</strong>
  <span>{story.scoreline?<bdi>{story.scoreline}</bdi>:story.place?<bdi>{story.place}</bdi>:null}</span>
  <span>{story.date}</span>
 </div>
}
