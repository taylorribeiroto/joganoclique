import { DEFAULT_PRESS_LANGUAGE,type PressLanguage as ReadingLanguage } from './press-language'
import { useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Newspaper, Search } from 'lucide-react'
import type { Career, NewsOutcome } from './engine'
import { PRESS_CATEGORIES, pressFactForNews, type PressFact } from './press-facts'
import { collectCareerHeadlines } from './press-pacing'
import { editionsForFact } from './press-coverage'
import { pressBrandForCountry, type PressBrand } from './press-brands'
import { localizedPressStory, pressCategoryLabel, pressCountryLabel, pressList, pressLocaleForBrand, pressLocalizedDate, pressLocalizedImpactValue, pressMetricLabel, pressNumber, pressRoleLabel, pressScoreline, pressUI } from './press-locales'
import WorldPressEdition, { type WorldPressStory } from './WorldPressEdition'
import './world-press-desk.css'
import { publishedEncounter } from './press-encounters'
import { usesIllustrativeCelebration } from './press-stills'
import { sponsorshipByName } from './sponsorship'
import { pressFormatForStory, type PressFormat } from './press-formats'

const normal=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
const frontMenu=['Todas','Mercado','Partidas','Temporada','Seleção','Patrocínios','Bastidores'] as const
const stylePhoto:Partial<Record<PressFact['kind'],string>>={
 'match-win':'jogo','match-draw':'jogo','match-loss':'derrota','debut':'estreia','retirement':'despedida',
}
const ptBrand=pressBrandForCountry('Brasil')
const t=(key:Parameters<typeof pressUI>[1])=>pressUI(ptBrand,key)
const copyBrand=(brand:PressBrand,reading:ReadingLanguage)=>reading==='pt-BR'?ptBrand:brand
export function ImpactAudit({fact}:{fact:PressFact}){
 return <div className="vc-world-impact-content" aria-label={t('changes')}>
  {fact.scope==='season'&&<p>{t('seasonImpact')}</p>}
  {fact.impacts.length?<dl>{fact.impacts.map(i=><div key={i.key} data-direction={i.direction}>
   <dt>{pressMetricLabel(ptBrand,i)}</dt><dd><span>{pressLocalizedImpactValue(ptBrand,i.before,i.unit)} → {pressLocalizedImpactValue(ptBrand,i.after,i.unit)}</span>
    <strong>{i.delta>0?'+':'−'}{pressLocalizedImpactValue(ptBrand,Math.abs(i.delta),i.unit)}</strong></dd>
  </div>)}</dl>:<p>{t(fact.news?.press?.impacts?'noChange':'unrecorded')}</p>}
  {fact.offers?.length?<p>{pressUI(ptBrand,'interest',{clubs:pressList(ptBrand,fact.offers)})}</p>:null}
 </div>
}
function presentation(fact:PressFact,brand:PressBrand,athlete:string,isOpen=false):WorldPressStory{
 const isRole=fact.news?.eventId==='treinador'
 const art=stylePhoto[fact.kind]
 const date=pressLocalizedDate(brand,fact)
 const copy=localizedPressStory(fact,brand,athlete)
 const br=pressLocaleForBrand(brand).group==='pt-BR'
 const sponsorStory=fact.details?.sponsorStory
 const legacySponsor=sponsorshipByName(fact.details?.sponsor)
 const sponsor=sponsorStory?.name?{name:sponsorStory.name,action:sponsorStory.action}:
  !sponsorStory&&legacySponsor?{name:legacySponsor.sponsor.name,sector:legacySponsor.sector}:undefined
 return {id:fact.id,headline:copy.headline,deck:copy.deck,section:pressCategoryLabel(brand,fact.category),date,
  place:fact.club||pressCountryLabel(brand,fact.country),scoreline:pressScoreline(brand,fact),celebration:usesIllustrativeCelebration(fact),encounter:!!publishedEncounter(fact),urgent:fact.urgent,visual:fact.visual,kind:fact.kind,club:fact.club||undefined,
  art:fact.art??(art?'vida-de-craque-media/imprensa-'+art+'.webp':undefined),
  sponsor,body:isOpen?copy.body:undefined,original:isOpen?copy.source:undefined,
  photoContext:isRole?{club:fact.club||undefined,label:pressRoleLabel(brand,fact),choice:br?fact.news?.choice:undefined,date}:undefined,
  followUp:isRole&&br&&isOpen?fact.news?.future:undefined}
}
const editionFor=(fact:PressFact,id?:string)=>{
 const choices=editionsForFact(fact)
 return choices.find(e=>e.brand.id===id)??choices[0]
}
function PressViewer({seed,athlete,fact,others,selectedId,onSelectEdition,onSelectStory,navigation,extra,heading='h3',category='Todas',categories,onCategory,tools,toolsOpen,onTools,reading,onReading}:{
 seed:number;athlete:string;fact:PressFact;others:PressFact[];selectedId:string|undefined;onSelectEdition:(id:string)=>void;onSelectStory?:(id:string)=>void;
 navigation?:{position:number;total:number;onPrevious:()=>void;onNext:()=>void};extra?:ReactNode;heading?:'h2'|'h3';
 category?:string;categories?:Set<string>;onCategory?:(key:string)=>void;tools?:ReactNode;toolsOpen?:boolean;onTools?:()=>void
 reading:ReadingLanguage;onReading:(value:ReadingLanguage)=>void
}){
 const editions=editionsForFact(fact)
 const edition=editions.find(e=>e.brand.id===selectedId)??editions[0]
 const brand=edition.brand
 const articleBrand=copyBrand(brand,reading)
 const [read,setRead]=useState<string|null>(null)
 const [formatChoice,setFormatChoice]=useState<{story:string;format:PressFormat}>()
 const format=formatChoice?.story===fact.id?formatChoice.format:pressFormatForStory(seed,fact.id)
 const key=fact.id+'|'+brand.id
 const opened=read===key
 const story=presentation(fact,articleBrand,athlete,opened)
 const copy=localizedPressStory(fact,articleBrand,athlete)
 const hasMore=Boolean(copy.body||copy.source)
 const sections=onCategory?frontMenu.map(key=>({label:pressCategoryLabel(articleBrand,key),key,
  selected:category===key,disabled:key!=='Todas'&&!categories?.has(key),select:()=>onCategory(key)})):[]
 const availableEditions=editions.length>1?<div className="vc-world-editions">
  <div role="group" aria-label={t('coverage')}>
   {editions.map(e=><button type="button" key={e.brand.id} aria-pressed={e.brand.id===brand.id} onClick={()=>onSelectEdition(e.brand.id)}><bdi lang={pressLocaleForBrand(e.brand).code}>{e.brand.shortName}</bdi> <small>{pressCountryLabel(ptBrand,e.brand.country)}</small></button>)}
  </div>
 </div>:null
 const related=others.flatMap(item=>{
  const same=editionsForFact(item).find(e=>e.brand.id===brand.id)
  return same?[presentation(item,articleBrand,athlete)]:[]
 }).slice(0,4)
 const readingControl=pressLocaleForBrand(brand).code==='pt-BR'?undefined:{value:reading,onChange:onReading}
 return <WorldPressEdition {...story} articleId={story.id} brand={brand} heading={heading}
   articleLocale={pressLocaleForBrand(articleBrand)} readingControl={readingControl}
   format={format} onFormat={value=>setFormatChoice({story:fact.id,format:value})}
   sections={sections} reach={t(edition.reach==='local'?'local':edition.reach==='nacional'?'national':'international')} onTools={onTools} toolsOpen={toolsOpen}
   tools={<>{tools}{availableEditions}</>}
   related={related} onSelectRelated={onSelectStory} navigation={navigation}
   careerControls={extra}
   controls={<div className="vc-world-actions">
    {hasMore&&<button type="button" className="vc-world-read" aria-expanded={opened} onClick={()=>setRead(opened?null:key)}>{t(opened?'close':'read')}</button>}
    <details key={key} className="vc-world-impact-details">
     <summary>{t('impacts')} <ChevronDown size={15} aria-hidden="true"/></summary><ImpactAudit fact={fact}/>
    </details>
   </div>}/>
}
export function WorldBreakingNews({career,news,story,controls,onOpenJournal}:{career:Career;news?:NewsOutcome;story?:PressFact;controls:ReactNode;onOpenJournal?:()=>void}){
 const fact=story??(news?pressFactForNews(career,news):undefined)
 if(!fact)return null
 return <BreakingStory career={career} fact={fact} controls={controls} onOpenJournal={onOpenJournal}/>
}
function BreakingStory({career,fact,controls,onOpenJournal}:{career:Career;fact:PressFact;controls:ReactNode;onOpenJournal?:()=>void}){
 const [edition,setEdition]=useState<string>()
 const [relatedId,setRelatedId]=useState<string>()
 const [category,setCategory]=useState('Todas')
 const [reading,setReading]=useState<ReadingLanguage>(career.pressLanguage??DEFAULT_PRESS_LANGUAGE)
 const pool=[fact,...collectCareerHeadlines(career).filter(n=>n.id!==fact.id)]
 const categories=new Set<string>(pool.map(n=>n.category))
 const ordered=pool.filter(n=>category==='Todas'||n.category===category)
 const index=Math.max(0,ordered.findIndex(n=>n.id===relatedId))
 const active=ordered[index]??fact
 return <PressViewer seed={career.seed} athlete={career.name} fact={active} others={ordered.filter(n=>n.id!==active.id)} selectedId={edition} onSelectEdition={setEdition}
 reading={reading} onReading={setReading}
 category={category} categories={categories} onCategory={key=>{setCategory(key);setRelatedId(undefined)}}
 onTools={onOpenJournal} heading="h2" onSelectStory={setRelatedId} navigation={{position:index+1,total:Math.max(1,ordered.length),onPrevious:()=>setRelatedId(ordered[Math.max(0,index-1)]?.id),onNext:()=>setRelatedId(ordered[Math.min(ordered.length-1,index+1)]?.id)}}
 extra={<div className="vc-world-progression">{controls}{onOpenJournal&&<button type="button" className="vc-world-read" onClick={onOpenJournal}><Newspaper size={15} aria-hidden="true"/> {t('archive')}</button>}</div>}/>
}
export default function WorldPressDesk({career}:{career:Career}){
 const [season,setSeason]=useState<string>('all')
 const [filter,setFilter]=useState<string>('Todas')
 const [query,setQuery]=useState('')
 const [storyId,setStoryId]=useState<string>()
 const [edition,setEdition]=useState<string>()
 const [reading,setReading]=useState<ReadingLanguage>(career.pressLanguage??DEFAULT_PRESS_LANGUAGE)
 const [toolsOpen,setToolsOpen]=useState(false)
 const search=useRef<HTMLInputElement>(null)
 const facts=collectCareerHeadlines(career)
 const seasons=[...new Set(facts.map(n=>n.season))].sort((a,b)=>b-a)
 const term=normal(query.trim())
 const searchMatch=(fact:PressFact)=>{
  if(!term)return true
  const localized=localizedPressStory(fact,copyBrand(editionFor(fact,edition).brand,reading),career.name)
  return normal([fact.headline,fact.body,fact.club,localized.headline,localized.deck,localized.body].join(' ')).includes(term)
 }
 const filtered=facts.filter(n=>(season==='all'||n.season===Number(season))&&
  (filter==='Todas'||(filter==='Boas notícias'?n.tone==='boa'&&n.category!=='Polêmicas':n.category===filter))&&searchMatch(n))
 const index=Math.max(0,filtered.findIndex(n=>n.id===storyId))
 const lead=filtered[index]
 const go=(id?:string)=>{setStoryId(id);setEdition(undefined)}
 const others=lead?[...filtered.slice(index+1),...filtered.slice(0,index).reverse()]:[]
 const inSeason=facts.filter(n=>season==='all'||n.season===Number(season))
 const categories=new Set<string>(inSeason.filter(searchMatch).map(n=>n.category))
 const toolbar=<div className="vc-world-tools">
   <label>{t('season')}<select aria-label={t('season')} value={season} onChange={e=>{setSeason(e.target.value);go()}}><option value="all">{t('allSeasons')}</option>
    {seasons.map(n=><option key={n} value={n}>{pressLocalizedDate(ptBrand,{season:n})}</option>)}</select></label>
   <label>{t('category')}<select aria-label={t('category')} value={filter} onChange={e=>{setFilter(e.target.value);go()}}>
    {['Todas','Boas notícias',...PRESS_CATEGORIES].map(n=><option key={n} value={n}>{pressCategoryLabel(ptBrand,n)}</option>)}</select></label>
   <label className="vc-world-search"><Search size={15} aria-hidden="true"/><span>{t('search')}</span><input ref={search} type="search" placeholder={t('searchPlaceholder')} value={query} onChange={e=>{setQuery(e.target.value);go()}}/></label>
  </div>
 const toggleTools=()=>{
  setToolsOpen(!toolsOpen)
  if(!toolsOpen)requestAnimationFrame(()=>search.current?.focus())
 }
 return <section className="vc-world-desk vc-world-desk-front" aria-label="Jornal esportivo da carreira" lang="pt-BR" dir="ltr">
  <header className="vc-press-sr"><div><span>Imprensa mundial</span><h2>Jornal da carreira</h2></div><p>{career.name} · {career.club}</p></header>
  {lead?<PressViewer seed={career.seed} athlete={career.name} fact={lead} others={others} selectedId={edition} onSelectEdition={setEdition} onSelectStory={go}
   reading={reading} onReading={setReading}
   category={filter} categories={categories} onCategory={key=>{setFilter(key);go()}}
   tools={toolsOpen?toolbar:null} toolsOpen={toolsOpen} onTools={toggleTools}
   navigation={{position:index+1,total:filtered.length,onPrevious:()=>go(filtered[index-1]?.id),onNext:()=>go(filtered[index+1]?.id)}}/>:
   <div>{toolbar}<p className="vc-world-empty">{t(term?'noResult':'noNews')}</p></div>}
  <details className="vc-world-season-index">
   <summary>{t('index')} <ChevronDown size={15} aria-hidden="true"/></summary>
   {seasons.map(yr=>{const items=filtered.filter(f=>f.season===yr);return items.length>0&&<section key={yr}><h3>{pressLocalizedDate(ptBrand,{season:yr})}</h3><ol>{items.map(item=>{
    const itemBrand=copyBrand(editionFor(item).brand,reading)
    const itemLocale=pressLocaleForBrand(itemBrand)
    return <li key={item.id}><button type="button" lang={itemLocale.code} dir={itemLocale.dir} aria-current={lead?.id===item.id?'true':undefined}
     onClick={()=>go(item.id)}>{localizedPressStory(item,itemBrand,career.name).headline}</button></li>
   })}</ol></section>})}
  </details>
  <p className="vc-world-disclaimer">{pressUI(ptBrand,'storyCount',{n:pressNumber(ptBrand,filtered.length)})} · {t('disclaimer')}</p>
 </section>
}
