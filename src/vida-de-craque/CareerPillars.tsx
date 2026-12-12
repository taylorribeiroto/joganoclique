import {Coins,Goal,Radio} from 'lucide-react'
import type {ArenaDestination} from './ArenaNavigation'
import {CAREER_PILLARS,careerPillarFor} from './career-pillars'
import './career-pillars.css'

const shortcuts={
 futebol:[['carreira','Central'],['calendario','Clube'],['desempenho','Atleta'],['historico','Histórico']],
 financas:[['financas','Balanço'],['patrocinios','Patrocínios'],['contratos','Contratos']],
 fama:[['fama','Redes'],['midia','Jornal'],['relacionamentos','Relacionamentos']],
} as const
const icons={futebol:Goal,financas:Coins,fama:Radio}
export default function CareerPillars({active,go,onClub}:{active:ArenaDestination;go:(to:ArenaDestination)=>void;onClub?:()=>void}){
 const current=careerPillarFor(active)
 return <div className="vc-pillars-shell"><nav className="vc-career-pillars" aria-label="Três blocos do Vida de Craque">
  {CAREER_PILLARS.map(p=>{
   const Icon=icons[p.id],chosen=current===p.id
   return <button type="button" key={p.id} data-pillar={p.id}
    aria-label={p.label} aria-current={chosen?'location':undefined} onClick={()=>go(p.target)}>
    <Icon size={19} aria-hidden="true"/><span><strong>{p.label}</strong><small>{p.detail}</small></span>
   </button>
  })}
 </nav><nav className="vc-pillar-shortcuts" aria-label={'Atalhos de '+CAREER_PILLARS.find(p=>p.id===current)?.label}>
  {shortcuts[current].map(([id,label])=><button type="button" key={id} onClick={id==='calendario'&&onClub?onClub:()=>go(id)}
   aria-current={active===id||id==='carreira'&&active==='inicio'?'page':undefined}>{label}</button>)}
 </nav></div>
}
