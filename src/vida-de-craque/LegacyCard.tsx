import { useEffect, useMemo, useState } from 'react'
import { Download, ExternalLink, Route, Share2, Trophy } from 'lucide-react'
import type { Career } from './engine'
import { CraqueCrest } from './CareerHub'
import { CAREER_URL, buildLegacy, formatValue, legacyShareText, type LegacySummary } from './legacy-data'
import './legacy-card.css'

const fitText=(ctx:CanvasRenderingContext2D,text:string,max:number,size:number,minimum:number,weight=750)=>{
 let current=size
 do{ctx.font=`${weight} ${current}px system-ui, sans-serif`;if(ctx.measureText(text).width<=max)return}
 while(--current>=minimum)
}

function linesFor(ctx:CanvasRenderingContext2D,segments:string[],max:number){
 const lines:string[]=[]
 let line=''
 for(const segment of segments){
  const appended=line?line+'  ·  '+segment:segment
  if(line&&ctx.measureText(appended).width>max){lines.push(line);line=segment}
  else line=appended
 }
 if(line)lines.push(line)
 return lines
}

function createPoster(summary:LegacySummary):Promise<Blob|null>{
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('2d')
 if(!context)return Promise.resolve(null)
 const ctx=context
 const width=900
 const rows=Math.ceil(summary.clubs.length/2)
 ctx.font='700 23px system-ui, sans-serif'
 const trophyLines=linesFor(ctx,summary.trophies.length?summary.trophies.map(x=>`${x.count}× ${x.name}`):['Nenhum título conquistado'],width-124)
 const height=Math.max(1000,720+trophyLines.length*32+rows*46+(summary.partialOverall?40:0))
 canvas.width=width;canvas.height=height
 const gradient=ctx.createLinearGradient(0,0,900,height)
 gradient.addColorStop(0,'#123a41');gradient.addColorStop(.58,'#101d30');gradient.addColorStop(1,'#0a151e')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height)
 ctx.strokeStyle='#638e8455';ctx.lineWidth=2
 ctx.strokeRect(29,29,width-58,height-58)
 ctx.strokeStyle='#a2ddba20'
 for(let n=0;n<5;n++){
  ctx.beginPath();ctx.arc(width,160,90+n*44,Math.PI*.5,Math.PI*1.42);ctx.stroke()
 }
 function label(text:string,x:number,y:number,size=21,color='#a6eaca'){
  ctx.fillStyle=color;ctx.font=`750 ${size}px system-ui, sans-serif`;ctx.fillText(text,x,y)
 }
 function textFit(text:string,x:number,y:number,max:number,size:number,minimum:number,color='#f5fff9'){
  ctx.fillStyle=color;fitText(ctx,text,max,size,minimum);ctx.fillText(text,x,y)
 }
 label('VIDA DE CRAQUE  /  FIM DE CARREIRA',63,93,22)
 textFit(summary.name,60,173,770,72,31)
 textFit(summary.position.toLocaleUpperCase('pt-BR'),64,215,750,29,17,'#b7d1d9')
 textFit(summary.legacy,64,263,750,36,20,'#ffd78a')

 const stats=[[`${summary.knownOverall}/99`,summary.partialOverall?'Maior geral registrado':'Geral máximo'],
  [formatValue.format(summary.bestValue),'Pico de mercado'],[String(summary.totalTitles),'Troféus']]
 for(const [i,[value,title]] of stats.entries()){
  const x=61+i*265
  ctx.fillStyle=i===2?'#302c24':'#16313a';ctx.fillRect(x,299,249,118)
  textFit(value,x+14,356,221,42,25,i===2?'#ffd78a':'#f5fff9')
  textFit(title,x+14,392,221,20,14,i===2?'#ffe5ae':'#bdded9')
 }
 textFit(`${summary.games} jogos  ·  ${summary.goals} gols  ·  ${summary.assists} assistências`,65,463,770,28,17,'#e5f9ee')
 label(`Fama ${summary.fame}/10  ·  Prestígio ${summary.prestige}/10`,65,499,21)
 label('GALERIA DE TROFÉUS',64,534,22,'#ffd78a')
 let y=571
 for(const line of trophyLines){label(line,64,y,23,'#fbf0d5');y+=32}
 y+=31
 label('CLUBES DA TRAJETÓRIA',64,y,22)
 y+=39
 for(const [i,club] of summary.clubs.entries()){
  const x=64+(i%2)*399
  const row=y+Math.floor(i/2)*46
  label(String(i+1).padStart(2,'0'),x,row,20,'#8ce5b9')
  textFit(club,x+44,row,339,26,17)
 }
 if(summary.partialOverall)label('Histórico antigo: pico do geral não registrado por completo.',65,height-100,19,'#bdcad3')
 label(new URL(CAREER_URL).hostname+'/vida-de-craque/',64,height-62,20)
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
}

export default function LegacyCard({career}:{career:Career}){
 const summary=useMemo(()=>buildLegacy(career),[career])
 const shareText=useMemo(()=>legacyShareText(summary),[summary])
 const [poster,setPoster]=useState<{file:File;url:string}|null>(null)
 const [status,setStatus]=useState('')
 useEffect(()=>{
  let valid=true
  let url:string|undefined
  setPoster(null)
  setStatus('')
  createPoster(summary).then(blob=>{
   if(!valid||!blob)return
   const file=new File([blob],'meu-legado-vida-de-craque.png',{type:'image/png'})
   url=URL.createObjectURL(file)
   setPoster({file,url})
  }).catch(()=>{/* WhatsApp por texto continua disponível. */})
  return ()=>{valid=false;if(url)URL.revokeObjectURL(url)}
 },[summary])
 const canShareFile=poster!==null&&typeof navigator!=='undefined'&&typeof navigator.share==='function'&&navigator.canShare?.({files:[poster.file]})===true
 const whatsapp='https://wa.me/?text='+encodeURIComponent(shareText)
 return <div className="vc-legacy-wrap">
  <section className="vc-legacy" aria-label="Card final da carreira">
   <div className="vc-legacy-hero">
    <div className="vc-legacy-identity">
     <span className="vc-legacy-kicker">Vida de Craque · Fim de carreira</span>
     <h2>{summary.name}</h2>
     <p>{summary.position} <span aria-hidden="true">·</span> <strong>{summary.legacy}</strong></p>
    </div>
    <div className="vc-legacy-emblem"><Trophy size={28} aria-hidden="true"/></div>
   </div>
   <dl className="vc-legacy-records">
    <div><dt>{summary.partialOverall?'Maior geral registrado':'Geral máximo'}</dt><dd>{summary.knownOverall}<small>/99</small></dd></div>
    <div><dt>Pico de mercado</dt><dd className="vc-legacy-value">{formatValue.format(summary.bestValue)}</dd></div>
    <div><dt>Troféus</dt><dd>{summary.totalTitles}</dd></div>
   </dl>
   <p className="vc-legacy-numbers">{summary.games} jogos <span>·</span> {summary.goals} gols <span>·</span> {summary.assists} assistências</p>
   <p className="vc-legacy-social">Fama <strong>{summary.fame}/10</strong> <span aria-hidden="true">·</span> Prestígio <strong>{summary.prestige}/10</strong></p>
   <div className="vc-legacy-trophies">
    <h3><Trophy size={14} aria-hidden="true"/> Galeria de troféus</h3>
    {summary.trophies.length?<ul>{summary.trophies.map(trophy=><li key={trophy.name}><strong>{trophy.count}×</strong> {trophy.name}</li>)}</ul>:<p>Nenhum título conquistado.</p>}
   </div>
   <div className={'vc-legacy-clubs'+(summary.clubs.length>8?' vc-legacy-dense':'')}>
    <h3><Route size={14} aria-hidden="true"/> Clubes da trajetória</h3>
    <ol>{summary.clubs.map((club,i)=><li key={i}><span className="vc-legacy-order" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><CraqueCrest name={club} size={19}/><span>{club}</span></li>)}</ol>
   </div>
   {summary.partialOverall&&<p className="vc-legacy-note">Save antigo: o pico do geral não foi registrado por completo.</p>}
  </section>
  <div className="vc-legacy-actions" aria-label="Compartilhar resumo da carreira">
   <a href={whatsapp} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} aria-hidden="true"/> WhatsApp</a>
   {canShareFile&&poster&&<button type="button" onClick={()=>{
    navigator.share({files:[poster.file],title:'Meu legado no Vida de Craque'}).catch(err=>{
     if(err?.name!=='AbortError')setStatus('Não deu para abrir o compartilhamento. Baixe a imagem ou envie o resumo pelo WhatsApp.')
    })
   }}><Share2 size={15} aria-hidden="true"/> Compartilhar imagem</button>}
   {poster&&<a href={poster.url} download={poster.file.name}><Download size={15} aria-hidden="true"/> Baixar PNG</a>}
  </div>
  {status&&<p role="status" className="vc-legacy-note">{status}</p>}
 </div>
}
