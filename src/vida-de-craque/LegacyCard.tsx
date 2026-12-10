import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, Check, Download, Link2, Route, Share2, Star, TrendingDown, Trophy, ListChecks, ChevronDown } from 'lucide-react'
import type { Career } from './engine'
import { CraqueCrest } from './CareerHub'
import LegacyArtwork, { cardMedia, type CardAssets } from './LegacyArtwork'
import { buildLegacy, careerChallenge, formatValue, legacyShareText, type LegacyMoment } from './legacy-data'
import './legacy-card.css'

type Poster={file:File;url:string}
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
  canvas.width=1080
  canvas.height=1920
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  return await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
 }finally{URL.revokeObjectURL(source)}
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
 const shareText=useMemo(()=>legacyShareText(summary),[summary])
 const challenge=careerChallenge(summary.knownOverall)
 const [poster,setPoster]=useState<Poster|null>(null)
 const [status,setStatus]=useState('')
 const [showUrl,setShowUrl]=useState(false)
 const [active,setActive]=useState(0)
 const [cartReady,setCartReady]=useState(false)
 const [assets,setAssets]=useState<CardAssets|null>(null)
 const svg=useRef<SVGSVGElement>(null)
 const urlField=useRef<HTMLInputElement>(null)
 const tabRefs=useRef<Array<HTMLButtonElement|null>>([])
 const id=useId()
 useEffect(()=>{if(active===1)setCartReady(true)},[active])
 useEffect(()=>{
  if(!cartReady)return
  const abort=new AbortController()
  const timeout=window.setTimeout(()=>abort.abort(),5000)
  let alive=true
  const options=[imageData('cover-career.webp',abort.signal),imageData('escudos.webp',abort.signal),imageData('escudos-brasil-2027.webp',abort.signal)]
  Promise.all(options).then(([portrait,crests,brazil])=>{
   if(alive)setAssets({portrait,crests,brazil})
  }).finally(()=>clearTimeout(timeout))
  return ()=>{alive=false;clearTimeout(timeout);abort.abort()}
 },[cartReady])
 useEffect(()=>{
  if(!assets||!svg.current)return
  let alive=true
  let url:string|undefined
  setPoster(null)
  pngFromSvg(svg.current).then(blob=>{
   if(!alive||!blob)return
   const file=new File([blob],'carta-vida-de-craque.png',{type:'image/png'})
   url=URL.createObjectURL(file)
   setPoster({file,url})
  }).catch(()=>{if(alive)setStatus('A imagem não ficou disponível neste aparelho. Você ainda pode compartilhar pelo WhatsApp.')})
  return ()=>{alive=false;if(url)URL.revokeObjectURL(url)}
 },[assets,summary])
 useEffect(()=>{if(showUrl){urlField.current?.focus();urlField.current?.select()}},[showUrl])
 const canShareFile=poster!==null&&typeof navigator!=='undefined'&&typeof navigator.share==='function'&&navigator.canShare?.({files:[poster.file]})===true
 const whatsapp='https://wa.me/?text='+encodeURIComponent(shareText)
 function onTabs(event:KeyboardEvent<HTMLButtonElement>){
  let index=active
  if(event.key==='ArrowRight'||event.key==='ArrowLeft')index=1-active
  else if(event.key==='Home')index=0
  else if(event.key==='End')index=1
  else return
  event.preventDefault();setActive(index);tabRefs.current[index]?.focus()
 }
 async function copyChallenge(){
  try{
   await navigator.clipboard.writeText(challenge)
   setShowUrl(false);setStatus('Link do desafio copiado!')
  }catch{setShowUrl(true);setStatus('Copie o link do desafio abaixo.')}
 }
 return <section className="vc-legacy-wrap" aria-label="Card final da carreira">
  <div className="vc-legacy-tabs" role="tablist" aria-label="Seu legado">
   {tabs.map((tab,i)=><button key={tab} ref={node=>{tabRefs.current[i]=node}} type="button" role="tab" id={id+'tab'+i}
    aria-selected={active===i} aria-controls={id+'panel'+i} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onKeyDown={onTabs}>
    {i===0?<Route size={15} aria-hidden="true"/>:<Star size={15} aria-hidden="true"/>}{tab}
   </button>)}
  </div>

  <div role="tabpanel" id={id+'panel0'} aria-labelledby={id+'tab0'} hidden={active!==0} className="vc-legacy-story">
   <div className="vc-legacy-story-head"><span>DA BASE À APOSENTADORIA</span><h2>O caminho de {summary.name}</h2><p>{summary.legacy} · {summary.games} jogos <b>·</b> {summary.goals} gols <b>·</b> {summary.assists} assistências</p><p>Fama {summary.fame}/10 <b>·</b> Prestígio {summary.prestige}/10</p></div>
   <div className="vc-legacy-story-records"><span>{summary.partialOverall?'Maior OVR registrado':'Pico de OVR'}<strong>{summary.knownOverall}/99</strong></span><span>Pico de mercado<strong>{formatValue.format(summary.bestValue)}</strong></span><span>Títulos<strong>{summary.totalTitles}</strong></span></div>
   <section className="vc-legacy-story-section" aria-label="Rota completa dos clubes">
    <h3><Route size={17} aria-hidden="true"/> Rota completa</h3>
    <ol className="vc-legacy-clubs">{summary.clubs.map((club,i)=><li key={i}><small>{i+1}</small><CraqueCrest name={club} size={25}/><span>{club}</span></li>)}</ol>
   </section>
   <section className="vc-legacy-story-section" aria-label="Histórico de toda a carreira">
    <h3><ListChecks size={17} aria-hidden="true"/> Temporada por temporada</h3>
    {summary.chronology.length===0?<p className="vc-legacy-empty">Este save não tem temporadas nem escolhas detalhadas.</p>:
     <ol className="vc-legacy-chronology">{summary.chronology.map((chapter,i)=><li key={chapter.age}>
      <details open={i===0}>
       <summary><span>{chapter.age} anos</span><small>{[...new Set([...chapter.seasons.map(s=>s.club),...chapter.decisions.flatMap(d=>d.club?[d.club]:[])])].join(' · ')}</small><ChevronDown size={14} aria-hidden="true"/></summary>
       {chapter.seasons.map(season=><p className="vc-legacy-season-result" key={season.season}><strong>{season.club}</strong> · {season.matches} jogos · {season.goals} gols · {season.assists} assistências{season.champion?' · Campeão':''}</p>)}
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
    {summary.trophies.length>0&&<ul className="vc-legacy-trophies">{summary.trophies.map(trophy=><li key={trophy.name}><strong>{trophy.count}×</strong> {trophy.name}</li>)}</ul>}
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
  </div>
  <div role="tabpanel" id={id+'panel1'} aria-labelledby={id+'tab1'} hidden={active!==1} className="vc-legacy-image">
   {cartReady&&<LegacyArtwork data={summary} assets={assets??{}} svgRef={svg}/>}
   <div className="vc-legacy-accessible">
    <h2>{summary.name} · {summary.legacy}</h2>
    <p>{summary.position} · {summary.partialOverall?'Maior geral registrado':'Geral máximo'}: {summary.knownOverall}/99 · Pico de mercado: {formatValue.format(summary.bestValue)}</p>
    <p>{summary.cardStats.map(stat=>stat.label+' '+stat.value).join(' · ')}</p>
    <p>{summary.goals} gols · {summary.assists} assistências · {summary.totalTitles} títulos · Fama {summary.fame}/10 · Prestígio {summary.prestige}/10</p>
   </div>
  </div>
  {summary.partialOverall&&<p className="vc-legacy-note">Save antigo: este é o maior geral registrado; parte do histórico não era salva.</p>}

  <div className="vc-legacy-actions" aria-label="Compartilhar sua carta" hidden={active!==1}>
   <button type="button" className="vc-legacy-challenge" onClick={copyChallenge}><Link2 size={19} aria-hidden="true"/><span><strong>Desafiar um amigo</strong><small>Copiar link para {summary.knownOverall===99?'igualar':'superar'} seu OVR</small></span><ArrowUpRight size={19} aria-hidden="true"/></button>
   <div className="vc-legacy-share">
    <a href={whatsapp} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={15} aria-hidden="true"/> WhatsApp</a>
    {canShareFile&&poster&&<button type="button" onClick={()=>{
     navigator.share({files:[poster.file],title:'Minha carta no Vida de Craque'}).catch(err=>{
      if(err?.name!=='AbortError')setStatus('Não deu para abrir o compartilhamento. Baixe a carta ou envie seu desafio pelo WhatsApp.')
     })
    }}><Share2 size={15} aria-hidden="true"/> Compartilhar imagem</button>}
    {poster&&<a href={poster.url} download={poster.file.name}><Download size={15} aria-hidden="true"/> Baixar PNG</a>}
   </div>
   {status&&<p role="status" className="vc-legacy-status">{!showUrl&&status==='Link do desafio copiado!'&&<Check size={14} aria-hidden="true"/>}{status}</p>}
   {showUrl&&<input ref={urlField} className="vc-legacy-url" aria-label="Link do desafio" readOnly value={challenge} onClick={event=>event.currentTarget.select()}/>}
  </div>
 </section>
}
