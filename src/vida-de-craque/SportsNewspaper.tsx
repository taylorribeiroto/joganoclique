import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Newspaper, Radio, Trophy, TrendingDown, TrendingUp } from 'lucide-react'
import type { Career, NewsOutcome } from './engine'
import { CraqueCrest } from './CareerHub'
import './sports-newspaper.css'

type Story={id:string;headline:string;summary:string;age:number;club:string;category:'Bastidores'|'Mercado'|'Temporada';tone:'boa'|'ruim'|'mista'}
function articles(c:Career):Story[]{
 const decisions=(c.newsArchive||[]).slice().reverse().map((n:NewsOutcome):Story=>({
  id:'n-'+n.id+'-'+n.choice,headline:n.headline,summary:n.summary+' '+n.future,age:n.age,
  club:c.seasonHistory?.find(x=>x.age===n.age)?.club||c.club,
  category:n.eventId==='transferencia'?'Mercado':'Bastidores',tone:n.tone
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
  id:'h-'+i+'-'+h.age,headline:h.title,summary:'Decisão: '+h.choice+'. '+h.outcome,
  age:h.age,club:c.club,category:'Bastidores' as const,tone:'mista' as const
 }))
 const source=[...seasons,...(decisions.length?decisions:fallback)]
 return source.sort((a,b)=>b.age-a.age||(b.id.startsWith('n-')?1:0)-(a.id.startsWith('n-')?1:0)).slice(0,28)
}
export default function SportsNewspaper({career}:{career:Career}){
 const [filter,setFilter]=useState<'Todas'|'Bastidores'|'Mercado'|'Temporada'>('Todas')
 const [expanded,setExpanded]=useState<string|null>(null)
 const [more,setMore]=useState(false)
 const all=articles(career)
 const visible=all.filter(x=>filter==='Todas'||x.category===filter)
 const news=more?visible:visible.slice(0,4)
 return <section className="vc-newspaper" aria-label="Jornal esportivo da carreira">
  <header className="vc-newspaper-header">
   <div><span><Radio size={13}/> NOTICIÁRIO DA CARREIRA</span><h2><Newspaper size={21}/> Jornal do Craque</h2></div>
   <span className="vc-newspaper-live">SIMULAÇÃO</span>
  </header>
  <div className="vc-newspaper-filters" aria-label="Filtrar notícias">
   {(['Todas','Bastidores','Mercado','Temporada'] as const).map(f=>
    <button type="button" key={f} aria-pressed={filter===f} className={filter===f?'selected':''} onClick={()=>{setFilter(f);setMore(false);setExpanded(null)}}>{f}</button>)}
  </div>
  {news.length===0?<p className="vc-newspaper-empty">{filter==='Todas'?'As manchetes vão aparecer conforme sua carreira avançar.':'Ainda não há manchetes nesta seção.'}</p>:
  <ol className="vc-newspaper-feed">
   {news.map((story,i)=><li key={story.id} className={'vc-newspaper-story '+(i===0?'lead ':'')+story.tone}>
    <button type="button" className="vc-newspaper-story-button" onClick={()=>setExpanded(x=>x===story.id?null:story.id)} aria-expanded={expanded===story.id}>
     <span className="vc-newspaper-story-crest"><CraqueCrest name={story.club} size={30}/></span>
     <span className="vc-newspaper-story-copy"><small>{story.category} · {story.age} anos</small><strong>{story.headline}</strong></span>
     <ArrowUpRight size={15}/>
    </button>
    {expanded===story.id&&<p className="vc-newspaper-story-summary">{story.summary}</p>}
   </li>)}
  </ol>}
  {visible.length>4&&<button type="button" className="vc-newspaper-more" onClick={()=>setMore(v=>!v)}>{more?'Mostrar menos':'Ver mais manchetes'}<ChevronDown size={15}/></button>}
  <footer className="vc-newspaper-footer"><Trophy size={13}/><span>{career.trophies} títulos</span><TrendingUp size={13}/><span>{career.goals} gols</span><TrendingDown size={13}/><span>{career.injuries} lesões</span></footer>
  <p className="vc-newspaper-disclaimer">Notícias fictícias da sua carreira.</p>
 </section>
}
