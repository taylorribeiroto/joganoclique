import {PUBLIC_IMAGE_LABEL,SPORTING_REPUTATION_LABEL} from './reputation-metrics'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { ArrowUpRight, Download, Route, Star, TrendingDown, Trophy, ListChecks, ChevronDown } from 'lucide-react'
import type { Career } from './engine'
import { careerDefiningMoments } from './career-defining-moments'
import LegacyOverview from './LegacyOverview'
import { clubByName } from './clubs'
import { crestTile } from './club-crests'
import LegacyOverviewArtwork from './LegacyOverviewArtwork'
import { backShirtAsset } from './ProfessionalShirt'
import LegacyArtwork, { cardMedia, type CardAssets } from './LegacyArtwork'
import { buildLegacy, legacyPrimaryNumbers, legacyShareText, type LegacyMoment, type LegacySummary } from './legacy-data'
import './legacy-card.css'

type Poster={url:string;name:string}
const tabs=['Trajetória','Ver cartinha'] as const

async function imageData(asset:string,signal:AbortSignal){
 try{
  const response=await fetch(cardMedia(asset),{signal})
  if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))return undefined
  const blob=await response.blob()
  return await new Promise<string|undefined>(resolve=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(typeof reader.result==='string'?reader.result:undefined)
   reader.onerror=()=>resolve(undefined)
   reader.readAsDataURL(blob)
  })
 }catch{return undefined}
}

async function pngFromSvg(svg:SVGSVGElement){
 const serialized=new XMLSerializer().serializeToString(svg)
 const source=URL.createObjectURL(new Blob([serialized],{type:'image/svg+xml'}))
 try{
  const img=await new Promise<HTMLImageElement>((resolve,reject)=>{
   const image=new Image()
   image.onload=()=>resolve(image)
   image.onerror=reject
   image.src=source
  })
  const canvas=document.createElement('canvas')
  canvas.width=svg.viewBox.baseVal.width||1080
  canvas.height=svg.viewBox.baseVal.height||1920
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  return await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
 }finally{URL.revokeObjectURL(source)}
}

function useLegacyPoster(svg:RefObject<SVGSVGElement|null>,ready:boolean,summary:LegacySummary,asset:CardAssets|string|undefined|null,name:string,attempt:number){
 const [poster,setPoster]=useState<Poster|null>(null)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  if(!ready||!svg.current)return
  let alive=true
  let url:string|undefined
  setPoster(null);setFailed(false)
  pngFromSvg(svg.current).then(blob=>{
   if(!alive)return
   if(!blob){setFailed(true);return}
   url=URL.createObjectURL(blob)
   setPoster({url,name})
  }).catch(()=>{if(alive)setFailed(true)})
  return ()=>{alive=false;if(url)URL.revokeObjectURL(url)}
 },[ready,summary,asset,name,attempt,svg])
 return [poster,failed] as const
}

function Moments({entries,empty}:{entries:LegacyMoment[];empty:string}){
 if(!entries.length)return <p className="vc-legacy-empty">{empty}</p>
 return <ol className="vc-legacy-moments">{entries.map((moment,i)=><li key={i}>
  {moment.age!==undefined&&<small>{moment.age} anos</small>}
  <strong>{moment.title}</strong>{moment.detail&&<span>{moment.detail}</span>}
 </li>)}</ol>
}

export default function LegacyCard({career}:{career:Career}){
 const summary=useMemo(()=>buildLegacy(career),[career])
 const defining=useMemo(()=>careerDefiningMoments(career),[career])
 const rapid='rapidSprint' in career&&career.rapidSprint===1
 const shareText=useMemo(()=>legacyShareText(summary,rapid),[summary,rapid])
 const [active,setActive]=useState(0)
 const [assets,setAssets]=useState<CardAssets|null>(null)
 const [portrait,setPortrait]=useState<CardAssets['portrait']>()
 const [portraitReady,setPortraitReady]=useState(false)
 const [retry,setRetry]=useState({overview:0,card:0})
 const artwork=useRef<SVGSVGElement>(null)
 const overview=useRef<SVGSVGElement>(null)
 const tabRefs=useRef<Array<HTMLButtonElement|null>>([])
 const id=useId()
 useEffect(()=>{
  const abort=new AbortController()
  const timeout=window.setTimeout(()=>abort.abort(),5000)
  let alive=true
  const names=new Set([summary.finalClub,...summary.clubs].flatMap(club=>{
   const asset=crestTile(clubByName(club)?.id)?.asset
   return asset?[asset]:[]
  }))
  Promise.all([...names].map(async name=>[name,await imageData(name,abort.signal)] as const)).then(entries=>{
   if(alive)setAssets({crestAtlases:Object.fromEntries(entries)})
  }).finally(()=>clearTimeout(timeout))
  return ()=>{alive=false;clearTimeout(timeout);abort.abort()}
 },[summary])
 useEffect(()=>{
  if(active!==1||portraitReady)return
  const abort=new AbortController()
  const timeout=window.setTimeout(()=>abort.abort(),5000)
  let alive=true
  imageData(backShirtAsset,abort.signal).then(value=>{if(alive){setPortrait(value);setPortraitReady(true)}}).finally(()=>clearTimeout(timeout))
  return ()=>{alive=false;clearTimeout(timeout);abort.abort()}
 },[active,portraitReady])
 const [overviewPoster,overviewFailed]=useLegacyPoster(overview,!!assets,summary,assets,'resumo-vida-de-craque.png',retry.overview)
 const [cardPoster,cardFailed]=useLegacyPoster(artwork,!!assets&&portraitReady,summary,portrait,'carta-vida-de-craque.png',retry.card)
 const poster=active===0?overviewPoster:cardPoster
 const failed=active===0?overviewFailed:cardFailed
 const activeName=active===0?'resumo':'cartinha'
 const whatsapp='https://wa.me/?text='+encodeURIComponent(shareText)
 function onTabs(event:KeyboardEvent<HTMLButtonElement>){
  let index=active
  if(event.key==='ArrowRight'||event.key==='ArrowLeft')index=1-active
  else if(event.key==='Home')index=0
  else if(event.key==='End')index=1
  else return
  event.preventDefault();setActive(index);tabRefs.current[index]?.focus()
 }
 return <section className="vc-legacy-wrap" aria-label="Card final da carreira">
  <div className="vc-legacy-tabs" role="tablist" aria-label="Seu legado">
   {tabs.map((tab,i)=><button key={tab} ref={node=>{tabRefs.current[i]=node}} type="button" role="tab" id={id+'tab'+i}
    aria-selected={active===i} aria-controls={id+'panel'+i} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onKeyDown={onTabs}>
    {i===0?<Route size={15} aria-hidden="true"/>:<Star size={15} aria-hidden="true"/>}{tab}
   </button>)}
  </div>

  <section className="vc-legacy-actions vc-legacy-quick-actions" aria-label="Opções para compartilhar a carreira">
   <div className="vc-legacy-share">
    <a href={whatsapp} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={16} aria-hidden="true"/> <span>Compartilhar no WhatsApp</span></a>
    {poster?<a href={poster.url} download={poster.name}><Download size={16} aria-hidden="true"/> Salvar imagem</a>:
     <button type="button" disabled={!failed} aria-busy={!failed} onClick={()=>setRetry(prev=>active===0?{...prev,overview:prev.overview+1}:{...prev,card:prev.card+1})}>
      <Download size={16} aria-hidden="true"/> {failed?'Tentar salvar imagem':'Salvar imagem'}
     </button>}
   </div>
   <p role="status" className="vc-legacy-action-hint">{failed?'Não deu para preparar o PNG. Toque para tentar novamente.':`Compartilhar no WhatsApp abre uma mensagem pronta com o link do jogo. Salvar imagem baixa só a imagem ${active===0?'do':'da'} ${activeName}.`}</p>
  </section>
  <div hidden aria-hidden="true"><LegacyOverviewArtwork summary={summary} assets={assets??{}} svgRef={overview}/></div>

  <div role="tabpanel" id={id+'panel0'} aria-labelledby={id+'tab0'} hidden={active!==0} className="vc-legacy-story">
   <LegacyOverview summary={summary}/>
   {!!defining.length&&<section className="vc-legacy-story-section" aria-label="Momentos que definiram a carreira">
    <h3><Star size={16} aria-hidden="true"/> O que definiu a carreira</h3>
    <ol className="vc-legacy-defining">{defining.map(m=><li key={m.id}>
     <small>Temporada {m.season} · {m.age} anos · {m.club}</small>
     <strong>{m.title}</strong><span>{m.fact}</span><p><b>Por que marcou:</b> {m.why}</p>
    </li>)}</ol>
   </section>}
   {summary.olderSeasons>0&&<p className="vc-legacy-note">Temporadas já concluídas no cálculo antigo mantêm os números originais. O novo cálculo vale daqui pra frente.</p>}
   <details className="vc-legacy-diary"><summary>Ver o diário completo da carreira</summary>
   <section className="vc-legacy-story-section" aria-label="Histórico de toda a carreira">
    <h3><ListChecks size={17} aria-hidden="true"/> Temporada por temporada</h3>
    {summary.chronology.length===0?<p className="vc-legacy-empty">Este save não tem temporadas nem escolhas detalhadas.</p>:
     <ol className="vc-legacy-chronology">{summary.chronology.map((chapter,i)=><li key={chapter.age}>
      <details open={i===0}>
       <summary><span>{chapter.age} anos</span><small>{[...new Set([...chapter.seasons.map(s=>s.club),...chapter.decisions.flatMap(d=>d.club?[d.club]:[])])].join(' · ')}</small><ChevronDown size={14} aria-hidden="true"/></summary>
       {chapter.seasons.map(season=><p className="vc-legacy-season-result" key={season.season}><strong>{season.club}</strong> · {season.matches} jogos{summary.position!=='Goleiro'||season.goals>0||season.assists>0?' · '+season.goals+' gols · '+season.assists+' assistências':''}{season.champion?' · Campeão':''}{season.clubMatches!==undefined&&<><br/>{season.matches}/{season.clubMatches} jogos do clube · {season.minutes?.toLocaleString('pt-BR')} min{season.gamesMissed?' · '+season.gamesMissed+(season.gamesMissed===1?' jogo fora por lesão':' jogos fora por lesão'):''}</>}</p>)}
       {chapter.decisions.length>0&&<ul className="vc-legacy-decision-list">{chapter.decisions.map((entry,i)=><li key={entry.id+'-'+i}>
        <strong>{entry.label}</strong>{entry.club&&<small>{entry.club}</small>}
        {entry.title!==entry.label&&<span>{entry.title}</span>}
        {entry.result&&<p>{entry.result}</p>}
        {(entry.gains.length>0||entry.costs.length>0)&&<div className="vc-legacy-trades">
         {entry.gains.length>0&&<span><b>Ajudou:</b> {entry.gains.join(', ')}</span>}
         {entry.costs.length>0&&<span data-cost=""><b>Custou:</b> {entry.costs.join(', ')}</span>}
        </div>}
       </li>)}</ul>}
      </details>
     </li>)}</ol>}
   </section>
   <section className="vc-legacy-story-section" aria-label="Troféus e marcos">
    <h3><Trophy size={17} aria-hidden="true"/> Troféus e marcos</h3>
    <Moments entries={summary.successes} empty="Nenhum título por competição ou marco registrado."/>
   </section>
   <section className="vc-legacy-story-section" aria-label="O que deu certo">
    <h3><Star size={17} aria-hidden="true"/> O que deu certo</h3>
    <Moments entries={summary.advantages} empty="Não há escolhas com ganhos detalhados no histórico."/>
   </section>
   <section className="vc-legacy-story-section" aria-label="Reveses">
    <h3><TrendingDown size={17} aria-hidden="true"/> Reveses na carreira {summary.injuries>0&&<small>{summary.injuries} {summary.injuries===1?'lesão':'lesões'}</small>}</h3>
    <Moments entries={summary.setbacks} empty="Nenhum revés detalhado no histórico."/>
   </section>
   </details>
  </div>
  <div role="tabpanel" id={id+'panel1'} aria-labelledby={id+'tab1'} hidden={active!==1} className="vc-legacy-image">
   <LegacyArtwork data={summary} assets={{...assets,portrait}} svgRef={artwork}/>
   <p className="vc-legacy-note">{SPORTING_REPUTATION_LABEL} (REP): <strong>{summary.sportingReputation}/100</strong> · {PUBLIC_IMAGE_LABEL}: <strong>{summary.publicImage===undefined?'não registrada':summary.publicImage+'/100'}</strong></p>
   <div className="vc-legacy-accessible">
    <h2>{summary.name} · {summary.legacy}</h2>
    <p>{summary.position} · {summary.partialOverall?'Maior geral registrado':'Geral máximo'}: {summary.knownOverall}/99 · Pico de mercado: {summary.peakValueText}</p>
    <p>{summary.cardStats.map(stat=>stat.label+' '+stat.value).join(' · ')}</p>
    <p>{summary.position==='Goleiro'?legacyPrimaryNumbers(summary).filter(x=>x.value!==undefined).map(x=>x.label+' '+x.value).join(' · '):
     summary.goals+' gols · '+summary.assists+' assistências · '+summary.totalTitles+' títulos'} · <span className="vc-final-ratio">Fama {summary.fame}/10</span> · <span className="vc-final-ratio">Prestígio {summary.prestige}/10</span></p>
   </div>
  </div>
  {summary.partialOverall&&<p className="vc-legacy-note">Save antigo: este é o maior geral registrado; parte do histórico não era salva.</p>}


 </section>
}
