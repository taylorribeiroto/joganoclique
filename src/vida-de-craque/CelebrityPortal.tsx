import {careerTraits} from './career-traits'
import {useId,useMemo,useState} from 'react'
import {Camera,Mic2,Newspaper,Radio,Sparkles} from 'lucide-react'
import type {Career} from './engine'
import {celebrityInfo,FICTIONAL_CELEBRITIES} from './celebrity-events'
import {publicAdEligibility,publicOf} from './celebrity-world'
import {transferMoney} from './transfer-currency'
import WorldPressDesk from './WorldPressDesk'
import {collectCareerHeadlines} from './press-pacing'
import {careerHeadlineCopy} from './career-news-ui'
import {pressDateLabel} from './press-facts'
import {pressCategoryLabel} from './press-locales'
import {ImpactAudit} from './WorldPressDesk'
import './celebrity-portal.css'

const number=(n:number)=>n.toLocaleString('pt-BR')
const kinds={convite:'Bastidores',romance:'Relacionamentos',polemica:'Repercussão',publi:'Publicidade'}
const publicProfileTraits=new Set(['Galã','Polêmico','Discreto','Rei da balada','Ídolo exemplar','Político','Manchado pelo doping'])
const bond={flertando:'Flertando',privado:'Em privado',publico:'Público',encerrado:'Encerrado'}
export function FamePanel({career,compact=false}:{career:Career;compact?:boolean}){
 const p=publicOf(career)
 return <dl className={'vc-public-metrics'+(compact?' is-compact':'')} aria-label="Redes sociais do atleta">
  <div><dt>Seguidores</dt><dd>{number(p.followers)}</dd></div>
  <div><dt>Engajamento</dt><dd>{p.engagement}%</dd></div>
  <div><dt>Imagem pública</dt><dd>{p.image}/100</dd></div>
  {!compact&&<><div><dt>Diretoria</dt><dd>{p.directors}/100</dd></div><div><dt>Pressão da imprensa</dt><dd>{p.heat}/100</dd></div></>}
 </dl>
}
export function PublicLifeLegacy({career}:{career:Career}){
 if(!career.completed||!career.publicLife?.stories.length)return null
 const p=career.publicLife,traits=careerTraits(career).filter(t=>publicProfileTraits.has(t))
 const milestones=p.stories.filter(s=>s.kind==='romance'||s.kind==='polemica').filter(s=>s.published)
 const relationships=Object.entries(p.contacts).filter(([,c])=>c.romance&&c.romance!=='flertando')
 return <section className="vc-public-legacy" aria-label="Legado de imagem pública">
  <h3>Fora dos holofotes</h3><FamePanel career={career} compact/>
  {traits.length>0&&<ul className="vc-public-tags" aria-label="Traços de imagem pública">{traits.map(t=><li key={t}>{t}</li>)}</ul>}
  {relationships.length>0&&<ul className="vc-public-log">{relationships.map(([id,c])=><li key={id}><b>{celebrityInfo(id)?.[1]}</b> · {c.romance?bond[c.romance]:''} · Temporada {c.season}</li>)}</ul>}
  {milestones.length>0&&<details><summary>Romances e polêmicas que viraram notícia</summary>
   <ul className="vc-public-log">{[...milestones].reverse().map(s=><li key={s.id}>Temporada {s.season} · {s.headline}</li>)}</ul>
  </details>}
 </section>
}
export default function CareerMediaDesk({career}:{career:Career}){
 const [section,setSection]=useState<'esportes'|'fama'>('esportes')
 const controls=useId()
 return <div>
  <nav className="vc-public-toggle" aria-label="Cadernos de notícias">
   <button type="button" aria-pressed={section==='esportes'} aria-controls={controls} onClick={()=>setSection('esportes')}><Newspaper size={17} aria-hidden="true"/> Jornal esportivo</button>
   <button type="button" aria-pressed={section==='fama'} aria-controls={controls} onClick={()=>setSection('fama')}><Sparkles size={17} aria-hidden="true"/> Radar de Cena</button>
  </nav>
  <div id={controls}>{section==='esportes'?<WorldPressDesk career={career}/>:<CelebrityPortal career={career}/>}</div>
 </div>
}
function CelebrityPortal({career}:{career:Career}){
 const [filter,setFilter]=useState<'tudo'|'carreira'|keyof typeof kinds>('tudo')
 const p=publicOf(career),ad=publicAdEligibility(career,p)
 const facts=useMemo(()=>collectCareerHeadlines(career),[career])
 const lifeTopic=new Set(['romance','festa','politica','politicaNeutro','noivado','casamento','filho','separacao','polemica','doping','antidopingInvestigacao','antidopingInocente','antidopingMedicacao'])
 const posts=facts.filter(f=>{
  const life=f.radar?.[0]??(f.kind==='controversy'?'polemica':f.kind==='relationship'?'romance':f.editorial==='festa'?'convite':undefined)
  return filter==='carreira'||(filter==='tudo'?(!!life||!!f.editorial&&lifeTopic.has(f.editorial)):life===filter)
 }),traits=careerTraits(career).filter(t=>publicProfileTraits.has(t))
 return <section className="vc-public-portal" aria-label="Radar de Cena, portal de celebridades">
  <header className="vc-public-banner"><span><Radio size={17} aria-hidden="true"/> VIDA PÚBLICA · PORTAL FICTÍCIO</span>
   <h2>Radar de Cena</h2><p>Os bastidores de uma carreira que não acaba no apito.</p>
  </header>
  <FamePanel career={career}/>
  {traits.length>0&&<ul className="vc-public-tags" aria-label="Traços do atleta">{traits.map(t=><li key={t}>{t}</li>)}</ul>}
  <div className="vc-public-content">
   <div className="vc-public-feed">
    <label>Filtrar matérias <select value={filter} onChange={e=>setFilter(e.currentTarget.value as typeof filter)}>
     <option value="tudo">Vida pública</option><option value="carreira">Todas as manchetes da carreira</option>{Object.entries(kinds).map(([id,label])=><option value={id} key={id}>{label}</option>)}
    </select></label>
    {posts.length?posts.map(f=>{
     const copy=careerHeadlineCopy(career,f),star=f.radar?.[1]?celebrityInfo(f.radar[1]):undefined
     const lang={lang:copy.locale.code,dir:copy.locale.dir}
     return <article key={f.id}><small>{f.radar?kinds[f.radar[0]]:pressCategoryLabel('br',f.category)} · {pressDateLabel(f)}</small>
      <h3 {...lang}>{copy.headline}</h3><p {...lang}>{copy.deck}</p>
      {copy.body&&copy.body!==copy.deck&&<p {...lang}>{copy.body}</p>}
      {star&&<span className="vc-public-person"><span aria-hidden="true">{star[5]}</span> {star[1]} · {star[2]}</span>}
      {copy.source&&<details><summary>Ler texto em português</summary><p lang="pt-BR">{copy.source}</p></details>}
      {f.impacts.length>0&&<details><summary>O que mudou</summary><ImpactAudit fact={f}/></details>}
     </article>
    }):<p>Ainda não há matérias nesta seção. Convites e decisões particulares ficam fora do portal.</p>}
   </div>
   <aside className="vc-public-sidebar" aria-label="Marcas e elenco fictício">
    <section><h3><Mic2 size={18} aria-hidden="true"/> Publicidade</h3>
     <p>{p.deal&&p.deal.season>career.year?<><strong>{p.deal.name}</strong> · {transferMoney(p.deal.amount)} se o acordo estiver ativo no fim da temporada.</>:'Nenhum contrato de mídia ativo.'}</p>
     <p>{ad.family?'Abertura para marcas familiares.':'Marcas familiares observam imagem, fama, audiência e pressão.'} {ad.reach?'Marcas de alcance estão de olho.':'Campanhas de alcance exigem mais público ou repercussão.'}</p>
    </section>
    <details><summary><Camera size={18} aria-hidden="true"/> Quem faz parte do universo</summary><ul className="vc-public-cast">
     {FICTIONAL_CELEBRITIES.map(([id,name,job,personality,reach,symbol])=>{
      const contact=p.contacts[id]
      return <li key={id}><span aria-hidden="true">{symbol}</span><div><strong>{name}</strong><small>{job} · {personality} · Fama {reach}/100</small>
       {contact&&<small>Vínculo {contact.affinity}/100{contact.romance==='publico'?' · Relacionamento público':''}</small>}</div></li>
     })}
    </ul></details>
   </aside>
  </div>
 </section>
}
