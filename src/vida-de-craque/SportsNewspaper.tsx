import { withoutContractAmounts } from './career-copy'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { QUICK_EVENTS, type Career, type NewsOutcome } from './engine'
import { CraqueCrest } from './CareerHub'
import './sports-newspaper.css'

const categories=['Vida pessoal','Lesões','Polêmicas','Patrocínios','Mercado','Temporada','Bastidores'] as const
type Category=typeof categories[number]
const personalEvents=new Set(['noitada','familia','saudade','estudos','investimento','educacao-financeira','midia','instituto',...QUICK_EVENTS.map(event=>event.id)])

function newsCategory(eventId:string):Category {
 if(eventId.startsWith('polemica-'))return 'Polêmicas'
 if(personalEvents.has(eventId))return 'Vida pessoal'
 if(eventId==='patrocinio'||eventId==='agente-publicidade')return 'Patrocínios'
 if(eventId==='transferencia')return 'Mercado'
 return 'Bastidores'
}

type Story={id:string;headline:string;summary:string;age:number;club:string;category:Category;tone:'boa'|'ruim'|'mista'}
function articles(c:Career):Story[]{
 const decisions=(c.newsArchive||[]).slice().reverse().map((n:NewsOutcome):Story=>({
  id:'n-'+n.id+'-'+n.choice,headline:n.headline,summary:withoutContractAmounts(n.summary)+' '+n.future,age:n.age,
  club:n.club||c.seasonHistory?.find(x=>x.age===n.age)?.club||c.club,
  category:n.injury||n.eventId==='recuperacao'?'Lesões':newsCategory(n.eventId),tone:n.tone
 }))
 const seasons=(c.seasonReports||[]).map(r=>({
  id:'s-'+r.season,headline:r.leagueStatus==='Campeão'?r.club+' conquista o título!':
   r.leagueStatus==='Rebaixado'?r.club+' sofre rebaixamento na temporada':
   r.club+' confirma permanência na liga',
  summary:r.headline+' · '+(c.seasonHistory?.find(x=>x.season===r.season)?.goals??0)+' gols, '+(c.seasonHistory?.find(x=>x.season===r.season)?.assists??0)+' assistências. '+(r.marketValue?'Valor de mercado: R$ '+r.marketValue.toLocaleString('pt-BR')+'.':''),
  age:r.age,club:r.club,category:'Temporada' as const,
  tone:(r.leagueStatus==='Campeão'?'boa':r.leagueStatus==='Rebaixado'?'ruim':'mista') as Story['tone']
 }))
 // Para saves antigos, usa notícias de fatos registrados sem inventar decisões.
 const fallback:Story[]=(c.history||[]).filter(h=>h.choice).slice(-8).reverse().map((h,i)=>({
  id:'h-'+i+'-'+h.age,headline:h.title,summary:'Decisão: '+h.choice+'. '+withoutContractAmounts(h.outcome),
  age:h.age,club:c.club,category:'Bastidores' as const,tone:'mista' as const
 }))
 const source=[...seasons,...(decisions.length?decisions:fallback)]
 const debut=c.seasonHistory?.[0]?.club ?? (c.year===0?c.club:undefined)
 if(debut)source.push({id:'debut',age:c.startAge??c.seasonHistory?.[0]?.age??c.age,club:debut,
  headline:c.name+' começa a carreira no '+debut,
  summary:'O atleta chegou à base como reserva e vai disputar minutos com o elenco.',
  category:'Bastidores',tone:'mista'})
 return source.sort((a,b)=>b.age-a.age||(b.id.startsWith('n-')?1:0)-(a.id.startsWith('n-')?1:0)).slice(0,28)
}
export default function SportsNewspaper({career}:{career:Career}){
 const [filter,setFilter]=useState<'Todas'|Category>('Todas')
 const [expanded,setExpanded]=useState<string|null>(null)
 const [more,setMore]=useState(false)
 const all=articles(career)
 const visible=all.filter(x=>filter==='Todas'||x.category===filter)
 const news=more?visible:visible.slice(0,4)
 return <section className="vc-newspaper" aria-label="Jornal esportivo da carreira">
  <header className="vc-newspaper-header">
   <p>Diário esportivo · {career.year ? 'Temporada '+career.year : 'Categorias de base'}</p>
   <h2>Jornal do Craque</h2>
   <div className="vc-newspaper-byline"><span>{career.name}</span><span>{career.club}</span></div>
  </header>
  <div className="vc-newspaper-filters" aria-label="Filtrar notícias">
   {(['Todas',...categories] as const).map(f=>
    <button type="button" key={f} aria-pressed={filter===f} className={filter===f?'selected':''} onClick={()=>{setFilter(f);setMore(false);setExpanded(null)}}>{f}</button>)}
  </div>
  {news.length===0?<p className="vc-newspaper-empty">{filter==='Todas'?'As manchetes vão aparecer conforme sua carreira avançar.':'Ainda não há manchetes nesta seção.'}</p>:
  <ol className="vc-newspaper-feed">
   {news.map((story,i)=><li key={story.id} className={'vc-newspaper-story '+(i===0?'lead ':'')+story.tone}>
    <article>
     <h3><button type="button" className="vc-newspaper-story-button" onClick={()=>setExpanded(x=>x===story.id?null:story.id)} aria-expanded={expanded===story.id}>
      <span className="vc-newspaper-story-copy"><small>{story.category} · {story.age} anos</small><strong>{story.headline}</strong></span>
      <ChevronDown size={15} aria-hidden="true"/>
     </button></h3>
     {(i===0||expanded===story.id)&&<div className="vc-newspaper-article">
      {i===0&&<CraqueCrest name={story.club} size={41}/>}
      <p className="vc-newspaper-story-summary">{expanded===story.id?story.summary:story.summary.split(/(?<=[.!?])\s+/)[0]}</p>
     </div>}
    </article>
   </li>)}
  </ol>}
  {visible.length>4&&<button type="button" className="vc-newspaper-more" onClick={()=>setMore(v=>!v)}>{more?'Mostrar menos':'Ver mais manchetes'}<ChevronDown size={15}/></button>}
  <p className="vc-newspaper-disclaimer">Notícias fictícias da sua carreira.</p>
 </section>
}
