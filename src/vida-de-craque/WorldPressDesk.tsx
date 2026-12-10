import { useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Newspaper, Search } from 'lucide-react'
import type { Career, NewsOutcome } from './engine'
import { PRESS_CATEGORIES, collectPressFacts, formatPressImpactValue, pressDateLabel, pressFactForNews, type PressFact } from './press-facts'
import { commentaryForEdition, editionsForFact, headlineForEdition, REACH_LABELS, type PressEdition } from './press-coverage'
import WorldPressEdition, { type WorldPressStory } from './WorldPressEdition'
import './world-press-desk.css'
import { pressFormatForStory, type PressFormat } from './press-formats'

const normal=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-BR')
const frontMenu=[
 {key:'Todas',labels:['Capa','Prima pagina','À la une','Front page','Portada','Titelseite']},
 {key:'Mercado',labels:['Mercado','Mercato','Mercato','Transfers','Mercado','Transfers']},
 {key:'Partidas',labels:['Partidas','Partite','Matchs','Matches','Partidos','Spiele']},
 {key:'Temporada',labels:['Temporada','Stagione','Saison','Season','Temporada','Saison']},
 {key:'Seleção',labels:['Seleção','Nazionale','Sélection','National team','Selección','Nationalteam']},
 {key:'Bastidores',labels:['Bastidores','Retroscena','Coulisses','Behind the scenes','Vestuario','Hintergrund']},
] as const
const menuLanguage=(country:string)=>country==='Itália'?1:country==='França'?2:country==='Inglaterra'||country==='Estados Unidos'||country==='Canadá'?3:country==='Espanha'||country==='Argentina'?4:country==='Alemanha'?5:0
const stylePhoto:Partial<Record<PressFact['kind'],string>>={
 'match-win':'jogo','match-draw':'jogo','match-loss':'derrota','debut':'estreia','retirement':'despedida',
}
export function ImpactAudit({fact}:{fact:PressFact}){
 return <div className="vc-world-impact-content" aria-label="Variações registradas">
  {fact.scope==='season'&&<p>Balanço acumulado da temporada, não efeito isolado desta manchete.</p>}
  {fact.impacts.length?<dl>{fact.impacts.map(i=><div key={i.key} data-direction={i.direction}>
   <dt>{i.label}</dt><dd><span>{formatPressImpactValue(i.before,i.unit)} → {formatPressImpactValue(i.after,i.unit)}</span>
    <strong>{i.delta>0?'+':'−'}{formatPressImpactValue(Math.abs(i.delta),i.unit)}</strong></dd>
  </div>)}</dl>:<p>{fact.news?.press?.impacts?'Nenhuma alteração mensurável registrada para este fato.':'Os números deste acontecimento não foram registrados separadamente.'}</p>}
  {fact.offers?.length?<p>Interesse confirmado: propostas de {fact.offers.join(', ')}.</p>:null}
  {fact.news?.eventId==='transferencia'&&/torcida (?:antiga|e a comissão)/i.test(fact.news.summary)?<p>Torcida: {fact.news.summary.match(/A torcida [^.]+\./i)?.[0]??'A reação aparece na matéria.'}</p>:null}
 </div>
}
function presentation(fact:PressFact,edition:PressEdition):WorldPressStory{
 const isRole=fact.news?.eventId==='treinador'
 const art=stylePhoto[fact.kind]
 const roleSummary=fact.news?.summary??''
 const roleLabel=roleSummary.includes('Você começará no banco de reservas.')?'Banco de reservas':
  roleSummary.includes('Você conquistou a vaga entre os titulares!')?'Time titular':
  roleSummary.includes('Você entrou na disputa por minutos.')?'Disputa por minutos':'Papel no elenco'
 const date=pressDateLabel(fact)
 return {id:fact.id,headline:headlineForEdition(fact,edition),deck:fact.summary,section:fact.category,date,place:fact.club||edition.brand.country,
  urgent:fact.urgent,visual:fact.visual,art:fact.art??(art?'vida-de-craque-media/imprensa-'+art+'.webp':undefined),
  photoContext:isRole?{club:fact.club||undefined,label:roleLabel,choice:fact.news?.choice,date}:undefined,
  followUp:isRole?fact.news?.future:undefined}
}
function PressViewer({seed,fact,others,selectedId,onSelectEdition,onSelectStory,navigation,extra,heading='h3',category='Todas',categories,onCategory,tools,toolsOpen,onTools}:{
 seed:number;fact:PressFact;others:PressFact[];selectedId:string|undefined;onSelectEdition:(id:string)=>void;onSelectStory?:(id:string)=>void;
 navigation?:{position:number;total:number;onPrevious:()=>void;onNext:()=>void};extra?:ReactNode;heading?:'h2'|'h3';
 category?:string;categories?:Set<string>;onCategory?:(key:string)=>void;tools?:ReactNode;toolsOpen?:boolean;onTools?:()=>void
}){
 const editions=editionsForFact(fact)
 const edition=editions.find(e=>e.brand.id===selectedId)??editions[0]
 const [read,setRead]=useState<string|null>(null)
 const [formatChoice,setFormatChoice]=useState<{story:string;format:PressFormat}>()
 const format=formatChoice?.story===fact.id?formatChoice.format:pressFormatForStory(seed,fact.id)
 const opened=read===fact.id+'|'+edition.brand.id
 const story=presentation(fact,edition)
 const commentary=commentaryForEdition(fact,edition)
 const body=opened?[fact.body===story.deck?'':fact.body.startsWith(story.deck)?fact.body.slice(story.deck.length).trim():fact.body,commentary].filter(Boolean).join('\n\n'):undefined
 const sections=onCategory?frontMenu.map(item=>({label:item.labels[menuLanguage(edition.brand.country)],key:item.key,
  selected:category===item.key,disabled:item.key!=='Todas'&&!categories?.has(item.key),select:()=>onCategory(item.key)})):[]
 const availableEditions=editions.length>1?<div className="vc-world-editions">
  <div role="group" aria-label="Veículos que cobriram esta notícia">
   {editions.map(e=><button type="button" key={e.brand.id} aria-pressed={e.brand.id===edition.brand.id} onClick={()=>onSelectEdition(e.brand.id)}>{e.brand.shortName} <small>{e.brand.country}</small></button>)}
  </div>
 </div>:null
 return <WorldPressEdition {...story} articleId={story.id} brand={edition.brand} heading={heading} body={body}
   format={format} onFormat={value=>setFormatChoice({story:fact.id,format:value})}
   sections={sections} reach={REACH_LABELS[edition.reach]} onTools={onTools} toolsOpen={toolsOpen}
   tools={<>{tools}{availableEditions}</>}
   related={others.map(item=>presentation(item,editionsForFact(item).find(e=>e.brand.id===edition.brand.id)??editionsForFact(item)[0]))}
   onSelectRelated={onSelectStory} navigation={navigation}
   controls={<div className="vc-world-actions">
    {(!!body||!!commentary||fact.body!==story.deck)&&<button type="button" className="vc-world-read" aria-expanded={opened} onClick={()=>setRead(opened?null:fact.id+'|'+edition.brand.id)}>{opened?'Fechar matéria':'Ler matéria'}</button>}
    <details key={fact.id} className="vc-world-impact-details">
     <summary>Ver todos os impactos <ChevronDown size={15} aria-hidden="true"/></summary><ImpactAudit fact={fact}/>
    </details>
    {extra}
   </div>}/>
}
export function WorldBreakingNews({career,news,controls,onOpenJournal}:{career:Career;news:NewsOutcome;controls:ReactNode;onOpenJournal?:()=>void}){
 const fact=pressFactForNews(career,news)
 const [edition,setEdition]=useState<string>()
 const [relatedId,setRelatedId]=useState<string>()
 const [category,setCategory]=useState('Todas')
 const pool=[fact,...collectPressFacts(career).filter(n=>n.id!==fact.id)]
 const categories=new Set<string>(pool.map(n=>n.category))
 const ordered=pool.filter(n=>category==='Todas'||n.category===category).slice(0,5)
 const index=Math.max(0,ordered.findIndex(n=>n.id===relatedId))
 return <PressViewer seed={career.seed} fact={ordered[index]} others={ordered.filter((_,i)=>i!==index)} selectedId={edition} onSelectEdition={setEdition}
 category={category} categories={categories} onCategory={key=>{setCategory(key);setRelatedId(undefined);setEdition(undefined)}}
 onTools={onOpenJournal} heading="h2" onSelectStory={setRelatedId} navigation={{position:index+1,total:ordered.length,onPrevious:()=>setRelatedId(ordered[Math.max(0,index-1)].id),onNext:()=>setRelatedId(ordered[Math.min(ordered.length-1,index+1)].id)}}
 extra={<div className="vc-world-progression">{controls}{onOpenJournal&&<button type="button" className="vc-world-read" onClick={onOpenJournal}><Newspaper size={15} aria-hidden="true"/> Abrir histórico</button>}</div>}/>
}
export default function WorldPressDesk({career}:{career:Career}){
 const [season,setSeason]=useState<string>('all')
 const [filter,setFilter]=useState<string>('Todas')
 const [query,setQuery]=useState('')
 const [storyId,setStoryId]=useState<string>()
 const [edition,setEdition]=useState<string>()
 const [toolsOpen,setToolsOpen]=useState(false)
 const search=useRef<HTMLInputElement>(null)
 const facts=collectPressFacts(career)
 const seasons=[...new Set(facts.map(n=>n.season))].sort((a,b)=>b-a)
 const term=normal(query.trim())
 const filtered=facts.filter(n=>(season==='all'||n.season===Number(season))&&
  (filter==='Todas'||(filter==='Boas notícias'?n.tone==='boa'&&n.category!=='Polêmicas':n.category===filter))&&
  normal(n.headline+' '+n.body+' '+n.club).includes(term))
 const index=Math.max(0,filtered.findIndex(n=>n.id===storyId))
 const lead=filtered[index]
 const go=(id?:string)=>{setStoryId(id);setEdition(undefined)}
 const others=lead?[...filtered.slice(index+1,index+5),...filtered.slice(Math.max(0,index-4),index).reverse()].slice(0,4):[]
 const inSeason=facts.filter(n=>season==='all'||n.season===Number(season))
 const categories=new Set<string>(inSeason.filter(n=>normal(n.headline+' '+n.body+' '+n.club).includes(term)).map(n=>n.category))
 const toolbar=<div className="vc-world-tools">
   <label>Temporada<select aria-label="Temporada" value={season} onChange={e=>{setSeason(e.target.value);go()}}><option value="all">Todas as temporadas</option>
    {seasons.map(n=><option key={n} value={n}>{n===0?'Sem data registrada':'Temporada '+n}</option>)}</select></label>
   <label>Editoria<select aria-label="Editoria" value={filter} onChange={e=>{setFilter(e.target.value);go()}}>
    {['Todas','Boas notícias',...PRESS_CATEGORIES].map(n=><option key={n}>{n}</option>)}</select></label>
   <label className="vc-world-search"><Search size={15} aria-hidden="true"/><span>Buscar no jornal</span><input ref={search} type="search" placeholder="Buscar manchetes" value={query} onChange={e=>{setQuery(e.target.value);go()}}/></label>
  </div>
 const toggleTools=()=>{
  setToolsOpen(!toolsOpen)
  if(!toolsOpen)requestAnimationFrame(()=>search.current?.focus())
 }
 return <section className="vc-world-desk vc-world-desk-front" aria-label="Jornal esportivo da carreira">
  <header className="vc-press-sr"><div><span>Imprensa mundial</span><h2>Jornal da carreira</h2></div><p>{career.name} · {career.club}</p></header>
  {lead?<PressViewer seed={career.seed} fact={lead} others={others} selectedId={edition} onSelectEdition={setEdition} onSelectStory={go}
   category={filter} categories={categories} onCategory={key=>{setFilter(key);go()}}
   tools={toolsOpen?toolbar:null} toolsOpen={toolsOpen} onTools={toggleTools}
   navigation={{position:index+1,total:filtered.length,onPrevious:()=>go(filtered[index-1]?.id),onNext:()=>go(filtered[index+1]?.id)}}/>:
   <>{toolbar}<p className="vc-world-empty">{term?'Nenhuma matéria encontrada.':'Não há notícias nesse filtro.'}</p></>}
  <details className="vc-world-season-index">
   <summary>Índice de matérias por temporada <ChevronDown size={15} aria-hidden="true"/></summary>
   {seasons.map(yr=>{const items=filtered.filter(f=>f.season===yr);return items.length>0&&<section key={yr}><h3>{yr===0?'Data não registrada':'Temporada '+yr}</h3><ol>{items.map(item=><li key={item.id}><button type="button" aria-current={lead?.id===item.id?'true':undefined} onClick={()=>go(item.id)}>{item.headline}</button></li>)}</ol></section>})}
  </details>
  <p className="vc-world-disclaimer">{filtered.length} {filtered.length===1?'matéria':'matérias'} da carreira simulada. As edições comentam os mesmos fatos; não alteram seus resultados.</p>
 </section>
}
