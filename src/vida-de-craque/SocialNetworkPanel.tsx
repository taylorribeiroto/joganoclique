import {publicCaseView} from './public-reputation'
import type {PublicStrategy} from './public-reputation-state'
import {audienceKinds,type AudienceKind} from './follower-audience'
import {useId,useState} from 'react'
import {Activity,Eye,Heart,MessageCircle,Share2,Users} from 'lucide-react'
import type {Career} from './engine'
import {socialNetworkView,type SocialFeedEntry,type SocialPostKind} from './social-network'
import './social-network.css'

const digits=new Intl.NumberFormat('pt-BR')
const compact=new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1})
const toneName={apoio:'Reação favorável',mista:'Opiniões divididas',critica:'Reação crítica'} as const
const sourceName={atleta:'Publicação do atleta',torcida:'Reação a jogo confirmado',selecao:'Destaque da seleção',rede:'Destaque público'} as const
const audienceName={clube:'Torcida dos clubes',selecao:'Público de seleção',entretenimento:'Entretenimento',historico:'Origem não registrada'} as const
const effectLabels={followers:'Seguidores',engagement:'Engajamento',image:'Imagem pública',heat:'Pressão da imprensa',fans:'Apoio da torcida',partnership:'Relação comercial'} as const
type Props={career:Career;busy?:boolean;professional?:boolean;
 onPost?:(kind:SocialPostKind)=>boolean|void|Promise<boolean|void>;
 onManageCase?:(strategy:PublicStrategy)=>boolean|void|Promise<boolean|void>}

function FeedEntry({entry}:{entry:SocialFeedEntry}){
 const r=entry.reactions
 return <article className="vc-social-post" aria-label={sourceName[entry.source]}>
  <header><div className="vc-social-avatar" aria-hidden="true">{entry.author.slice(0,2).toLocaleUpperCase('pt-BR')}</div>
   <div><h4>{entry.author}</h4><small>{sourceName[entry.source]} · T{entry.season}{entry.audience&&' · '+audienceName[entry.audience]}</small></div>
  </header>
  <p>{entry.text}</p>
  <span className={'vc-social-tone '+r.tone}>{toneName[r.tone]}</span>
  <ul className="vc-social-reactions">
   <li title={digits.format(r.reach)+' de alcance'}><Eye aria-hidden="true" size={15}/><span>{compact.format(r.reach)} de alcance</span></li>
   <li title={digits.format(r.likes)+' curtidas'}><Heart aria-hidden="true" size={15}/><span>{compact.format(r.likes)} curtidas</span></li>
   <li title={digits.format(r.comments)+' comentários'}><MessageCircle aria-hidden="true" size={15}/><span>{compact.format(r.comments)} comentários</span></li>
   <li title={digits.format(r.shares)+' compartilhamentos'}><Share2 aria-hidden="true" size={15}/><span>{compact.format(r.shares)} compartilhamentos</span></li>
  </ul>
  {entry.effects&&<ul className="vc-social-effects" aria-label="Consequências da sua publicação">
   {Object.entries(entry.effects).filter(([,n])=>n!==0).map(([key,n])=><li key={key}><span>{effectLabels[key as keyof typeof effectLabels]}</span>
    <strong>{n>0?'+':''}{digits.format(n)}</strong></li>)}
  </ul>}
  {!!entry.responses.length&&<details><summary>Ver reações do público</summary>
   <ul className="vc-social-comments">{entry.responses.map(x=><li key={x.author}><strong>{x.author}</strong><span>{x.text}</span></li>)}</ul>
  </details>}
 </article>
}

export default function SocialNetworkPanel({career,busy=false,professional=false,onPost,onManageCase}:Props){
 const id=useId()
 const model=socialNetworkView(career,professional?{depth:'profissional'}:undefined)
 const [timeline,setTimeline]=useState<'rede'|'meus'>('rede')
 const [audienceFilter,setAudienceFilter]=useState<AudienceKind>()
 const [selected,setSelected]=useState<SocialPostKind>()
 const [receipt,setReceipt]=useState('')
 const [caseChoice,setCaseChoice]=useState<PublicStrategy>()
 const [caseReceipt,setCaseReceipt]=useState('')
 const reputation=publicCaseView(career)
 const choice=reputation.responses.find(x=>x.key===caseChoice)
 const [saving,setSaving]=useState(false)
 const current=model.actions.find(x=>x.kind===selected)
 const items=(timeline==='rede'?model.feed:model.personal).filter(x=>!audienceFilter||x.audience===audienceFilter)
 async function send(){
  if(!current||current.blocked||!onPost||saving||busy)return
  setReceipt('');setSaving(true)
  try{
   const ok=await onPost(current.kind)
   if(ok===false){setReceipt('Não foi possível publicar agora. Confira sua carreira.');return}
   setSelected(undefined);setAudienceFilter(undefined);setTimeline('meus');setReceipt('Publicação salva. Veja abaixo a reação e o que mudou no seu perfil.')
  }catch{setReceipt('Não foi possível salvar a publicação. Tente novamente.')}
  finally{setSaving(false)}
 }
 async function manage(){
  if(!caseChoice||!onManageCase||reputation.blocked||saving||busy)return
  setSaving(true);setCaseReceipt('')
  try{
   const ok=await onManageCase(caseChoice)
   setCaseReceipt(ok===false?'Termine a etapa atual antes de tentar novamente.':'Resposta salva. O caso será reavaliado no balanço das próximas temporadas.')
   if(ok!==false)setCaseChoice(undefined)
  }catch{setCaseReceipt('Não foi possível salvar a resposta. Tente novamente.')}
  finally{setSaving(false)}
 }
 return <section className="vc-social-network" aria-labelledby={id}>
  <header className="vc-social-top">
   <div><span className="vc-social-kicker"><Users size={16} aria-hidden="true"/> REDE FICTÍCIA DO JOGO</span>
    <h3 id={id}>Arquibancada</h3><p>O que você publica afeta a relação com a torcida e a forma como as marcas enxergam o atleta.</p></div>
   <div className="vc-social-profile"><strong>{career.name}</strong><span>{career.club}</span></div>
  </header>
  <dl className="vc-social-indicators">
   <div><dt>Seguidores</dt><dd>{digits.format(model.followers)}</dd></div>
   <div><dt>Engajamento</dt><dd>{model.engagement}/100</dd></div>
   <div><dt>Imagem pública</dt><dd>{model.image}/100</dd></div>
   <div><dt>Pressão da imprensa</dt><dd>{model.heat}/100</dd></div>
  </dl>
  <p className="vc-social-fame"><Activity size={15} aria-hidden="true"/><span><strong>Fama: {model.fame}/10</strong> · Reconhecimento na carreira, não o número de seguidores.</span></p>
  <details className="vc-social-composer vc-social-audience">
   <summary>De onde vêm os seguidores?</summary>
   <dl className="vc-social-indicators" aria-label="Origens dos seguidores">
    {([...audienceKinds,...(model.audience.historico?['historico'] as const:[])]).map(k=>
     <div key={k}><dt>{audienceName[k]}</dt><dd>{digits.format(model.audience[k])}</dd></div>)}
   </dl>
   <p>Jogos de clube, convocações confirmadas e aparições fora de campo atraem públicos diferentes. Seguidores antigos sem registro mantêm o total, sem uma origem inventada.</p>
  </details>
  {reputation.active&&<section className="vc-social-composer" aria-label="Repercussão em acompanhamento">
   <strong>{reputation.active.title}</strong>
   <p>{reputation.active.severity===3?'Caso grave':reputation.active.severity===2?'Repercussão persistente':'Repercussão passageira'} · Desde a temporada {reputation.active.openedSeason}. {reputation.active.strategy?'Resposta atual: '+reputation.active.strategy+'.':''}</p>
   {reputation.active.severity>1&&<p>Recuperação: {Math.min(reputation.active.progress,reputation.active.severity)} de {reputation.active.severity}. Uma nova polêmica pode atrasar o processo.</p>}
   {!career.completed&&onManageCase&&<details>
    <summary>Como lidar com o caso?</summary>
    {reputation.blocked?<p>{reputation.blocked}</p>:<>
     <p>É opcional. Se você não responder, o jogo deixa o assunto esfriar. Casos graves demoram mais.</p>
     <div className="vc-social-options">{reputation.responses.map(row=><button type="button" key={row.key} aria-pressed={caseChoice===row.key}
      disabled={saving||busy} onClick={()=>setCaseChoice(row.key)}>{row.label}</button>)}</div>
     {choice&&<div className="vc-social-confirm"><p>{choice.detail}</p><button type="button" className="vc-life-action is-primary" disabled={saving||busy} onClick={()=>void manage()}>Confirmar resposta ao caso</button></div>}
    </>}
   </details>}
   {caseReceipt&&<p role="status" className="vc-social-receipt">{caseReceipt}</p>}
  </section>}
  {reputation.recent&&<p className="vc-social-fame">Caso encerrado na temporada {reputation.recent.season}: {reputation.recent.title.toLocaleLowerCase('pt-BR')}.</p>}
  {!career.completed&&onPost&&<details className="vc-social-composer">
   <summary>Nova publicação <small>{model.remaining} {model.remaining===1?'disponível':'disponíveis'} na temporada</small></summary>
   <p>Escolha o tom da mensagem. Nada é enviado para fora do jogo.</p>
   <div className="vc-social-options">{model.actions.map(action=><button key={action.kind} type="button"
    disabled={busy||saving} aria-pressed={selected===action.kind} onClick={()=>setSelected(action.kind)}>
    {action.label}{action.blocked&&<small>Indisponível agora</small>}
   </button>)}</div>
   {current&&<div className="vc-social-confirm">
    <div><strong>{current.label}</strong><p>{current.blocked??current.detail}</p></div>
    <button type="button" className="vc-life-action is-primary" disabled={busy||saving||!!current.blocked}
     onClick={()=>void send()}>{saving?'Salvando…':'Publicar na Arquibancada'}</button>
   </div>}
  </details>}
  {receipt&&<p className="vc-social-receipt" role="status">{receipt}</p>}
  <nav className="vc-social-filters" aria-label="Filtrar publicações">
   <button type="button" aria-pressed={timeline==='rede'} onClick={()=>setTimeline('rede')}>Linha do tempo</button>
   <button type="button" aria-pressed={timeline==='meus'} onClick={()=>setTimeline('meus')}>Minhas publicações</button>
  </nav>
  <details className="vc-social-composer vc-social-audience">
   <summary>Filtrar por público{audienceFilter&&' · '+audienceName[audienceFilter]}</summary>
   <div className="vc-social-filters" role="group" aria-label="Público das publicações">
    <button type="button" aria-pressed={!audienceFilter} onClick={()=>setAudienceFilter(undefined)}>Todos</button>
    {audienceKinds.map(k=><button key={k} type="button" aria-pressed={audienceFilter===k} onClick={()=>setAudienceFilter(k)}>{audienceName[k]}</button>)}
   </div>
  </details>
  {items.length?<div className="vc-social-stream">{items.map(entry=><FeedEntry key={entry.id} entry={entry}/>)}</div>:
   <p className="vc-social-empty">{audienceFilter?'Ainda não há publicações recentes para esse público.':timeline==='meus'?'Você ainda não fez uma publicação.':'Aqui vão aparecer suas publicações e as reações a jogos e fatos públicos confirmados.'}</p>}
 </section>
}
