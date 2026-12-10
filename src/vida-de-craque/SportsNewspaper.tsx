import { NEWSPAPER_NAME } from './career-headlines'
import { withoutContractAmounts } from './career-copy'
import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { dilemmaTheme, mediaReaction, QUICK_EVENTS, type Career, type NewsOutcome } from './engine'
import { CoverageImage, EditorialFront, editorialArt } from './EditorialFront'
import { newsPhoto, type PhotoScene } from './career-visuals'
import './sports-newspaper.css'

const categories=['Vida pessoal','Lesões','Polêmicas','Patrocínios','Mercado','Seleção','Prêmios','Temporada','Bastidores'] as const
type Category=typeof categories[number]
const personalEvents=new Set(['noitada','familia','saudade','estudos','investimento','educacao-financeira','midia','instituto','vida-modelo','vida-casamento','auge-comunidade','veterano-despedida',...QUICK_EVENTS.map(event=>event.id)])

function newsCategory(eventId:string,edition?:NewsOutcome['edition']):Category {
 if(edition==='lesao'||eventId==='lesao')return 'Lesões'
 if(edition==='premio')return 'Prêmios'
 if(edition==='selecao')return 'Seleção'
 if(edition==='polemica')return 'Polêmicas'
 if(edition==='mercado'&&eventId!=='patrocinio')return 'Mercado'
 if(eventId.startsWith('dil-')||eventId.startsWith('ctx-')){
  const theme=dilemmaTheme(eventId)
  if(theme==='familia'||theme==='amizades')return 'Vida pessoal'
  if(theme==='contrato')return 'Mercado'
 }
 if(eventId.startsWith('polemica-'))return 'Polêmicas'
 if(personalEvents.has(eventId))return 'Vida pessoal'
 if(eventId==='patrocinio'||eventId==='agente-publicidade')return 'Patrocínios'
 if(eventId==='transferencia'||eventId.startsWith('var-mercado-'))return 'Mercado'
 if(eventId.startsWith('var-pessoal-')||eventId.startsWith('var-veterano-'))return 'Vida pessoal'
 if(eventId==='veterano-temporada'||eventId==='aposentadoria')return 'Temporada'
 return 'Bastidores'
}

type Story={id:string;visual?:PhotoScene;art?:string;edition?:NewsOutcome['edition'];headline:string;summary:string;age:number;club:string;category:Category;tone:'boa'|'ruim'|'mista'}
function articles(c:Career):Story[]{
 const decisions=(c.newsArchive||[]).slice().reverse().map((n:NewsOutcome):Story=>({
  id:'n-'+n.id+'-'+n.choice,visual:newsPhoto(n),art:editorialArt(n),edition:n.edition,headline:n.headline,summary:withoutContractAmounts(n.summary)+' '+mediaReaction(n)+' '+n.future,age:n.age,
  club:n.club||c.seasonHistory?.find(x=>x.age===n.age)?.club||c.club,
  category:n.injury||n.eventId==='recuperacao'?'Lesões':newsCategory(n.eventId,n.edition),tone:n.tone
 }))
 const seasons=(c.seasonReports||[]).map(r=>({
  id:'s-'+r.season,visual:r.leagueStatus==='Campeão'?'trophy' as const:'training' as const,headline:r.leagueStatus==='Campeão'?r.club+' conquista o título!':
   r.leagueStatus==='Rebaixado'?r.club+' sofre rebaixamento na temporada':
   r.club+' confirma permanência na liga',
  summary:r.headline+' · '+(c.seasonHistory?.find(x=>x.season===r.season)?.matches??0)+' jogos, '+(c.seasonHistory?.find(x=>x.season===r.season)?.goals??0)+' gols, '+(c.seasonHistory?.find(x=>x.season===r.season)?.assists??0)+' assistências. '+(r.marketValue?'Valor de mercado: R$ '+r.marketValue.toLocaleString('pt-BR')+'.':''),
  age:r.age,club:r.club,category:'Temporada' as const,
  tone:(r.leagueStatus==='Campeão'?'boa':r.leagueStatus==='Rebaixado'?'ruim':'mista') as Story['tone']
 }))
 // Completa a cobertura de saves antigos sem republicar notícias já arquivadas.
 const archived=new Set((c.newsArchive||[]).map(n=>n.age+'|'+n.choice))
 const publishedMarkets=new Set((c.newsArchive||[]).filter(n=>n.eventId==='transferencia').map(n=>n.age))
 const fallback:Story[]=(c.history||[]).slice().reverse()
  .filter(h=>h.choice&&!archived.has(h.age+'|'+h.choice)&&!/^Rodada |^(Destaques da temporada|Fim de temporada)$/.test(h.title)&&
    !(h.title.startsWith('Mercado de transferências')&&publishedMarkets.has(h.age)))
  .map((h,i)=>({
   id:'h-'+i+'-'+h.age,headline:h.title,summary:h.choice+'. '+withoutContractAmounts(h.outcome),
   age:h.age,club:c.seasonHistory?.find(x=>x.age===h.age)?.club??c.club,category:/Mercado/.test(h.title)?'Mercado':'Bastidores',tone:'mista',
  }))
 const source=[...seasons,...decisions,...fallback]
 const debut=c.seasonHistory?.[0]?.club ?? (c.year===0?c.club:undefined)
 if(debut)source.push({id:'debut',age:c.startAge??c.seasonHistory?.[0]?.age??c.age,club:debut,
  headline:c.name+' começa a carreira no '+debut,
  summary:'O atleta chegou à base como reserva e vai disputar minutos com o elenco.',
  category:'Bastidores',tone:'mista',visual:'training'})
 return source.sort((a,b)=>b.age-a.age||(b.id.startsWith('n-')?1:0)-(a.id.startsWith('n-')?1:0))
}
export default function SportsNewspaper({career}:{career:Career}){
 const [filter,setFilter]=useState<'Todas'|'Boas notícias'|Category>('Todas')
 const [expanded,setExpanded]=useState<string|null>(null)
 const [limit,setLimit]=useState(5)
 const [query,setQuery]=useState('')
 const all=articles(career)
 const normal=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-BR')
 const term=normal(query.trim())
 const visible=all.filter(story=>(filter==='Todas'||(filter==='Boas notícias'?story.tone==='boa'&&story.category!=='Polêmicas':story.category===filter))&&
  normal(story.headline+' '+story.summary+' '+story.club).includes(term))
 if(filter==='Todas'&&!term){
  // Na capa, histórias fortes da mesma idade passam à frente das decisões rotineiras.
  const featured=(story:Story)=>story.category==='Polêmicas'||story.category==='Prêmios'||story.category==='Seleção'||
    (story.tone==='boa'&&['Mercado','Temporada','Patrocínios'].includes(story.category))?1:0
  visible.sort((a,b)=>b.age-a.age||featured(b)-featured(a))
 }
 const [lead,...rest]=visible.slice(0,limit)
 const fallbackScene=(story:Story)=>story.visual??(story.category==='Vida pessoal'?'home':story.category==='Lesões'?'health':'career')
 const toggle=(id:string)=>setExpanded(x=>x===id?null:id)
 return <section id="jornal-do-craque" className="vc-newspaper" aria-label="Jornal esportivo da carreira">
  <header className="vc-newspaper-header">
   <p>Diário esportivo · {career.year ? 'Temporada '+career.year : 'Categorias de base'}</p>
   <h2>{NEWSPAPER_NAME}</h2>
   <div className="vc-newspaper-byline"><span>{career.name}</span><span>{career.club}</span></div>
  </header>
  <div className="vc-newspaper-tools">
  <div className="vc-newspaper-filters" aria-label="Filtrar notícias">
   {(['Todas','Boas notícias','Polêmicas',...categories.filter(c=>c!=='Polêmicas')] as const).map(f=>
    <button type="button" key={f} aria-pressed={filter===f} className={filter===f?'selected':''} onClick={()=>{setFilter(f);setLimit(5);setExpanded(null)}}>{f}</button>)}
  </div>
  <label className="vc-newspaper-search"><Search size={14} aria-hidden="true"/>
   <input type="search" aria-label="Buscar no jornal" placeholder="Buscar notícias" value={query} onChange={event=>{setQuery(event.target.value);setLimit(5);setExpanded(null)}}/>
  </label>
  </div>
  {!lead?<p className="vc-newspaper-empty">{term?'Nenhuma matéria encontrada.':'Ainda não há manchetes nesta seção.'}</p>:
  <div className="vc-editorial-layout">
   <EditorialFront headline={lead.headline} heading="h3" section={lead.category} meta={lead.club+' · '+lead.age+' anos'}
    summary={expanded===lead.id?lead.summary:lead.summary.split(/(?<=[.!?])\s+/)[0]}
    visual={fallbackScene(lead)} art={lead.art} edition={lead.edition}
    controls={<button type="button" className="vc-editorial-read" onClick={()=>toggle(lead.id)} aria-expanded={expanded===lead.id}>
     {expanded===lead.id?'Fechar matéria':'Ler matéria'} <ChevronDown size={16} aria-hidden="true"/></button>}/>
   <aside className="vc-editorial-rail" aria-label="Outras notícias">
    <h3>Últimas notícias</h3>
    {rest.length?<ol>
    {rest.map(story=><li key={story.id} className="vc-editorial-related">
     <button type="button" onClick={()=>toggle(story.id)} aria-expanded={expanded===story.id}>
      <span className="vc-editorial-related-photo"><CoverageImage visual={fallbackScene(story)} art={story.art}/></span>
      <span className="vc-editorial-related-copy"><small>{story.category}</small><strong>{story.headline}</strong><span>{story.club} · {story.age} anos</span></span>
      <ChevronDown size={15} aria-hidden="true"/>
     </button>
     {expanded===story.id&&<p>{story.summary}</p>}
    </li>)}
    </ol>:<p className="vc-editorial-empty">Nenhuma outra matéria neste filtro.</p>}
   </aside>
  </div>}
  {visible.length>limit&&<button type="button" className="vc-newspaper-more" onClick={()=>setLimit(value=>value+8)}>Mais notícias · {visible.length-limit} restantes<ChevronDown size={15}/></button>}
  {limit>5&&visible.length>5&&<button type="button" className="vc-newspaper-more" onClick={()=>setLimit(5)}>Mostrar menos</button>}
  <p className="vc-newspaper-disclaimer">{visible.length} {visible.length===1?'matéria':'matérias'} · Jornal da carreira simulada.</p>
 </section>
}
