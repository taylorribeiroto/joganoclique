import { useState } from 'react'
import type { Choice, Event, Stat } from './engine'
import { ArrowUpRight, Activity, Coins, ShieldCheck, Sparkles, FileSignature, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import './decision-cards.css'

const labels:Record<Stat,string>={talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Imagem',familia:'Família',disciplina:'Disciplina'}
export type Scene='training'|'rest'|'night'|'health'|'career'|'social'|'home'|'trophy'
function sceneFor(event:Event,choice:Choice,index:number):Scene{
 const s=(event.id+' '+event.title+' '+choice.label).toLowerCase()
 if(event.id.startsWith('polemica-'))return 'social'
 if(/les[aã]o|recuper|joelho|médic|f[ií]sic|sa[uú]de/.test(s))return 'health'
 if(/farra|festa|noitada|balada|noite/.test(s))return index===0?'night':index===1?'rest':'home'
 if(/patroc[ií]n|marca|entrevista|m[ií]dia|torcida/.test(s))return 'social'
 if(/fam[ií]lia|amigos|casa|saudade/.test(s))return 'home'
 if(/t[ií]tulo|cl[aá]ssico|sele[cç][aã]o|trof[eé]u/.test(s))return 'trophy'
 if(/transfer|contrato|empres[aá]rio|carreira/.test(s))return 'career'
 if(/descans|calma|recuar|pausa|equil[ií]brio/.test(s))return 'rest'
 if(/treino|t[eé]cnic|condicion|jog/.test(s))return index===1?'training':index===2?'rest':'training'
 return (['training','career','rest'] as const)[index%3]
}
const palettes:Record<Scene,{a:string;b:string;accent:string}>={
 training:{a:'#064d3a',b:'#0b2237',accent:'#72efb9'},
 rest:{a:'#246476',b:'#203a63',accent:'#bde6ff'},
 night:{a:'#542661',b:'#1c214b',accent:'#f3a2ff'},
 health:{a:'#255365',b:'#182b42',accent:'#a3e8f0'},
 career:{a:'#38416d',b:'#152840',accent:'#c4d3ff'},
 social:{a:'#67432d',b:'#332643',accent:'#ffe0a8'},
 home:{a:'#3d6056',b:'#244253',accent:'#d4ffe4'},
 trophy:{a:'#665026',b:'#363044',accent:'#ffe49c'},
}
function Artwork({scene,index}:{scene:Scene;index:number}){
 const p=palettes[scene]
 const id='vc-scene-'+scene+'-'+index
 return <svg className="vc-story-art" viewBox="0 0 260 142" role="img" aria-label={'Ilustração original: '+({training:'treinamento',rest:'descanso',night:'vida noturna',health:'recuperação física',career:'trajetória profissional',social:'imagem pública',home:'família e equilíbrio',trophy:'conquistas'} as Record<Scene,string>)[scene]} preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor={p.a}/><stop offset="1" stopColor={p.b}/></linearGradient></defs>
  <rect width="260" height="142" fill={'url(#'+id+')'}/>
  <circle cx="210" cy="28" r="59" fill={p.accent} opacity=".085"/>
  <path d="M0 123 Q80 91 150 119T260 105V142H0Z" fill="#020d19" opacity=".30"/>
  {scene==='training'&&<g stroke={p.accent} fill="none" strokeWidth="2">
   <path d="M5 111H255M130 4V141M100 111V77H160V111M25 24H235" opacity=".29"/>
   <circle cx="156" cy="86" r="20" fill="#f1fff9" stroke="#061f24" strokeWidth="3"/>
   <path d="m146 86 9-9 11 4 2 11-10 8-11-5Z" fill="#15332c" stroke="none"/>
   <path d="m50 121 13-34 13 34ZM196 118l10-25 12 25Z" fill="#faab58" stroke="#ffe0a8"/>
   <path d="M63 95H55M206 99H215" stroke="#fff7e0"/>
  </g>}
  {scene==='rest'&&<g>
   <circle cx="205" cy="31" r="19" fill="#ffe9a1" opacity=".9"/>
   <path d="M0 104Q90 93 150 108T260 99V142H0Z" fill="#b8c7a0" opacity=".32"/>
   <path d="M34 89Q88 21 148 88Z" fill={p.accent} opacity=".9"/>
   <path d="M89 89V128" stroke="#ffefc6" strokeWidth="5"/>
   <path d="M142 116h77" stroke="#e2f6ed" strokeWidth="8" strokeLinecap="round"/>
   <path d="M150 116l-12 18M211 116l16 18" stroke="#d1f8e5" strokeWidth="5"/>
  </g>}
  {scene==='night'&&<g>
   {Array.from({length:9},(_,i)=><g key={i}><rect x={i*32-6} y={59-i%3*15} width="29" height={88+i%3*15} fill="#101934" opacity=".65"/><rect x={i*32+2} y={68-i%3*15} width="7" height="8" fill={p.accent} opacity=".75"/></g>)}
   <circle cx="200" cy="30" r="19" fill="#f3d3ff" opacity=".75"/><path d="m24 31 8 12 15-6M77 18l-7 13 12 13" stroke="#e6a5ff" strokeWidth="3" fill="none"/>
  </g>}
  {scene==='health'&&<g>
   <rect x="77" y="25" width="109" height="97" rx="15" fill="#e8fff8" opacity=".91"/>
   <rect x="120" y="43" width="21" height="55" rx="3" fill="#2cae90"/><rect x="103" y="60" width="55" height="21" rx="3" fill="#2cae90"/>
   <path d="M12 86h55l13-21 15 44 19-49 18 26h118" stroke={p.accent} strokeWidth="4" fill="none" opacity=".7"/>
  </g>}
  {scene==='career'&&<g>
   <rect x="65" y="29" width="135" height="95" rx="9" fill="#d2e4f7" opacity=".94"/>
   <path d="M88 53h88M88 70h88M88 87h47" stroke="#435b74" strokeWidth="5" strokeLinecap="round"/>
   <path d="m159 105 16 8 17-23" stroke="#25a47d" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="M92 28V17h81v11" stroke="#abcde2" strokeWidth="8" fill="none"/>
  </g>}
  {scene==='social'&&<g>
   <rect x="80" y="33" width="110" height="78" rx="12" fill="#182839" stroke={p.accent} strokeWidth="4"/>
   <circle cx="135" cy="65" r="21" fill={p.accent}/>
   <path d="M130 82v35" stroke="#dfad6c" strokeWidth="7" strokeLinecap="round"/>
   <path d="m39 62 16-12 14 12M204 69l16-13 12 13" stroke={p.accent} strokeWidth="4" fill="none"/>
  </g>}
  {scene==='home'&&<g>
   <path d="m53 75 78-54 77 54v54H53Z" fill="#d5f5e4" opacity=".91"/>
   <path d="m41 78 90-64 90 64" stroke="#83e4c0" strokeWidth="9" fill="none" strokeLinecap="round"/>
   <rect x="116" y="85" width="31" height="44" rx="3" fill="#316f64"/>
   <rect x="67" y="87" width="27" height="23" rx="3" fill="#a0ddeb"/>
   <path d="M34 132q24-23 48 0M184 132q21-26 46 0" stroke="#4fd6a5" strokeWidth="7" fill="none"/>
  </g>}
  {scene==='trophy'&&<g>
   <path d="M109 27h42v41c0 24-11 31-21 31s-21-7-21-31Z" fill="#ffe0a0"/>
   <path d="M109 35H79v17c0 20 16 29 33 28M151 35h30v17c0 20-16 29-33 28" fill="none" stroke="#f7c56a" strokeWidth="7"/>
   <path d="M130 98v23M107 122h47" stroke="#ffe0a0" strokeWidth="10" strokeLinecap="round"/>
   <path d="m50 28 5 12 13 2-10 9 3 13-11-7-11 7 3-13-10-9 13-2ZM212 35l5 11 12 2-9 8 3 12-11-6-11 6 3-12-9-8 12-2Z" fill="#ffe39c"/>
  </g>}
 </svg>
}
type Photo = {url:string;credit:string}
const photos:Record<Scene,Photo>={
 training:{url:'https://unsplash.com/photos/BZGIyawVX0s/download?force=true&w=640',credit:'Foto: Christopher Lemercier / Unsplash'},
 social:{url:'https://unsplash.com/photos/NKpRyt8ABRw/download?force=true&w=640',credit:'Foto: Thiago Zanutigh / Unsplash'},
 rest:{url:'https://unsplash.com/photos/3O11hhUlsBk/download?force=true&w=640',credit:'Foto: Matheus Protzen / Unsplash'},
 career:{url:'https://unsplash.com/photos/Iz0Q3qtqvjU/download?force=true&w=640',credit:'Foto: Haim Charbit / Unsplash'},
 health:{url:'https://unsplash.com/photos/3O11hhUlsBk/download?force=true&w=640',credit:'Foto: Matheus Protzen / Unsplash'},
 night:{url:'https://unsplash.com/photos/NKpRyt8ABRw/download?force=true&w=640',credit:'Foto: Thiago Zanutigh / Unsplash'},
 home:{url:'https://unsplash.com/photos/3O11hhUlsBk/download?force=true&w=640',credit:'Foto: Matheus Protzen / Unsplash'},
 trophy:{url:'https://unsplash.com/photos/BZGIyawVX0s/download?force=true&w=640',credit:'Foto: Christopher Lemercier / Unsplash'},
}
export function DecisionPhoto({scene,index}:{scene:Scene;index:number}){
 const [error,setError]=useState(false)
 const photo=photos[scene]
 return <div className="vc-choice-media">
  {!error&&<img className="vc-choice-photo" src={photo.url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setError(true)}/>}
  {error&&<Artwork scene={scene} index={index}/>}
  {!error&&<span className="vc-choice-photo-credit">{photo.credit}</span>}
 </div>
}
function EffectTags({choice}:{choice:Choice}){
 const effects=(Object.entries(choice.effects) as [Stat,number][]).filter(([,value])=>value!==0)
 return <div className="vc-impact-list" aria-label="Impactos conhecidos da escolha">
  {effects.map(([key,value])=><span key={key} className={'vc-impact '+(value>0?'positive':'negative')}>
   {value>0?<TrendingUp size={13}/>:<TrendingDown size={13}/>}
   <span>{value>0?'Melhora':'Prejudica'} {labels[key].toLocaleLowerCase('pt-BR')}</span></span>)}
  {(choice.risk||0)>0&&<span className="vc-impact risk"><AlertTriangle size={13}/> Risco adicional</span>}
  {effects.length===0&&<span className="vc-impact neutral"><ShieldCheck size={13}/> Sem alteração imediata</span>}
 </div>
}
export default function DecisionCards({event,onSelect}:{event:Event;onSelect:(index:number)=>void}){
 const sponsorship=event.id==='patrocinio'
 return <div className={'vc-story-choices '+(sponsorship?'vc-sponsor-choices':'')} aria-label="Escolha como agir">
  {event.choices.map((choice,i)=>{
   const imageEffect=choice.effects.reputacao||0
   const sponsorTone=choice.sponsor?(imageEffect>0?'positive':'negative'):'neutral'
   const scene=sceneFor(event,choice,i)
   return <button type="button" className={'vc-story-choice '+(sponsorship?'vc-sponsor-option '+sponsorTone:'')} key={i} onClick={()=>onSelect(i)}>
    <div className="vc-story-choice-top"><strong>{choice.label}</strong><ArrowUpRight size={17}/></div>
    <div className="vc-story-choice-layout">
     {sponsorship?<div className="vc-sponsor-brand">
      {choice.sponsor?<><span>{choice.sponsor.category}</span>
       <strong><Coins size={16}/>{choice.money?.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}</strong>
       <small>Bônus de assinatura</small></>:<span>Sem novo contrato</span>}
     </div>:<DecisionPhoto scene={scene} index={i}/>}
     <div className="vc-story-choice-info">
      <p>{choice.description}</p>
      <EffectTags choice={choice}/>
     </div>
    </div>
    <span className="vc-story-choice-action">{sponsorship?<FileSignature size={13}/>:<Activity size={13}/>} {sponsorship?(choice.sponsor?'Assinar contrato':'Recusar patrocínio'):'Escolher caminho'} <Sparkles size={13}/></span>
   </button>
  })}
 </div>
}
