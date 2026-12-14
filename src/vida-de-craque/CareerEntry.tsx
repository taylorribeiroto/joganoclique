import {careerDuelHref,generateCareerDuelSeed} from './career-duel'
import {lazy,Suspense,useEffect,useState,type ComponentType} from 'react'
import {Heart} from 'lucide-react'
import {accountsEnabled} from '../use-player-account'
import GameCover from './GameCover'
import careerCopy from './career-page-copy.json'
import {readCareerChallenge} from './challenge'
import {needsFullCareerOnArrival} from './career-entry-state'
import './career-light-cover.css'
import './career-title-screen.css'

type Intent='arrive'|'play'|'history'
type Props={goHome:()=>void;playFromEntry?:boolean}
const loadCareer=()=>import('./VidaDeCraque')
const CareerGallery=lazy(()=>import('./CareerGallery'))
let prefetched:ReturnType<typeof loadCareer>|undefined
function preloadCareer(){
 prefetched??=loadCareer().catch(error=>{prefetched=undefined;throw error})
 return prefetched
}
const onArrival=()=>{
 try{return needsFullCareerOnArrival(window.location.search,window.localStorage)?'arrive':null}
 catch{return 'arrive'}
}
export default function CareerEntry({goHome}:Pick<Props,'goHome'>){
 const [intent,setIntent]=useState<Intent|null>(onArrival)
 const [Main,setMain]=useState<ComponentType<Props>>()
 const [failed,setFailed]=useState(false)
 const [gallery,setGallery]=useState(false)
 const [challenge]=useState(()=>readCareerChallenge(window.location.search))
 useEffect(()=>{
  if(!intent)return
  let here=true
  preloadCareer().then(module=>{
   if(here)setMain(()=>module.default)
  },()=>{
   if(here)setFailed(true)
  })
  return ()=>{here=false}
 },[intent])
 if(Main)return <Main goHome={goHome} playFromEntry={intent==='play'}/>
 const history=()=>{
  if(intent)return
  const url=new URL(window.location.href)
  url.searchParams.set('aba','historico')
  window.history.replaceState(window.history.state,'',url)
  setIntent('history')
 }
 const pending=!!intent&&!failed
 const issue=failed?<p role="alert">Não deu para abrir a carreira. <button className="underline" onClick={()=>window.location.reload()}>Recarregar página</button></p>:pending?<p role="status">Carregando sua carreira…</p>:null
 if(intent==='arrive')return <div className="p-4 text-slate-300">{issue}</div>
 return <div className="vc-console-scene vc-pro-arena vc-entry-shell"><main
  className="vida-craque-shell vc-compact-shell vc-gameface vc-console vc-arena-unified vc-setup-shell vc-title-shell"
  data-game-scene="field" aria-label="Vida de Craque">
  <GameCover challenge={challenge}
    onDuel={()=>{if(!intent)window.location.assign(careerDuelHref(generateCareerDuelSeed(),import.meta.env.BASE_URL+'vida-de-craque/'))}} hasSave={false} onPlay={()=>setIntent(x=>x??'play')} onExit={goHome}
    onAccountHistory={accountsEnabled?history:undefined}
    onGallery={()=>{if(!intent)setGallery(true)}}
    onPrepare={()=>{void preloadCareer().catch(()=>{})}}
    entryLoading={pending} entryFeedback={issue}/>
  {gallery&&<Suspense fallback={<p role="status">Abrindo galeria…</p>}><CareerGallery onClose={()=>setGallery(false)}/></Suspense>}
  {challenge===undefined&&<section aria-labelledby="vc-about-career" className="mx-auto my-5 max-w-3xl px-4 text-sm leading-relaxed text-slate-200 sm:px-6">
   <h2 id="vc-about-career" className="mb-2 text-lg font-bold text-white">{careerCopy.heading}</h2>
   <p>{careerCopy.intro}</p>
   <ul className="my-3 space-y-1 pl-4 marker:text-lime-300 list-disc">{careerCopy.topics.map(({label,text})=><li key={label}><strong>{label}:</strong> {text}</li>)}</ul>
   <p>{careerCopy.freePlay}</p>
  </section>}
  <footer className="vc-console-foot"><span><Heart size={14} aria-hidden="true"/> Simulação independente. Clubes reais são apenas referências.</span></footer>
 </main></div>
}
