import { useId, useRef } from 'react'
import { ArrowDown, Check, Star } from 'lucide-react'
import { AGENT_OPTIONS, type SelectableAgent } from './engine'
import { RENOWNED_AGENTS, type RenownedAgentId } from './renowned-agents'
import './agent-profiles.css'
import './contract-negotiation.css'
import { CONTRACT_PRIORITIES, type ContractPriority } from './contract-negotiation'

type Props={
 agent:SelectableAgent;onAgent:(id:SelectableAgent)=>void
 profile?:RenownedAgentId;onProfile:(id:RenownedAgentId)=>void
 priority?:ContractPriority;onPriority?:(priority:ContractPriority|undefined)=>void
}
export default function AgentPicker({agent,onAgent,profile,onProfile,priority,onPriority}:Props){
 const listId=useId()
 const radioName=useId()
 const profiles=useRef<HTMLFieldSetElement>(null)
 function chooseAgent(id:SelectableAgent){
  onAgent(id)
  if(id==='renomado')requestAnimationFrame(()=>profiles.current?.scrollIntoView({block:'nearest',behavior:'instant'}))
 }
 return <>
  <div className="vc-agent-grid" role="radiogroup" aria-label="Representante do atleta" onKeyDown={e=>{
   const direction=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
   if(!direction&&!['Home','End'].includes(e.key))return
   e.preventDefault()
   const position=AGENT_OPTIONS.findIndex(o=>o.id===agent)
   const next=e.key==='Home'?0:e.key==='End'?AGENT_OPTIONS.length-1:(position+direction+AGENT_OPTIONS.length)%AGENT_OPTIONS.length
   onAgent(AGENT_OPTIONS[next].id)
   e.currentTarget.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
  }}>
   {AGENT_OPTIONS.map(option=><button type="button" key={option.id} role="radio" aria-checked={agent===option.id} tabIndex={agent===option.id?0:-1}
    aria-controls={option.id==='renomado'&&agent==='renomado'?listId:undefined}
    className={'vc-agent-card '+(agent===option.id?'chosen':'')} onClick={()=>chooseAgent(option.id)}>
    <span className="vc-agent-card-top"><span className="vc-agent-avatar" data-agent={option.id} aria-hidden="true"/>
     <span><strong>{option.name}</strong><small>{option.description}</small></span>{agent===option.id&&<Check size={18} aria-hidden="true"/>}
    </span>
    {option.id==='renomado'?<span className="vc-agent-profile-hint"><ArrowDown size={17} aria-hidden="true"/>
     {agent==='renomado'?'Escolha um perfil abaixo':'Ver três perfis renomados'}</span>:
     <span className="vc-agent-effects"><em><b>Vantagem:</b>{option.benefit}</em><em><b>Em troca:</b>{option.cost}</em></span>}
   </button>)}
  </div>
  {agent==='renomado'&&<fieldset id={listId} ref={profiles} className="vc-agent-profiles" aria-describedby={listId+'-tip'}>
   <legend><Star size={17} aria-hidden="true"/> Empresários renomados</legend>
   <p id={listId+'-tip'}>Escolha quem vai representar você. A comissão é descontada das luvas da transferência.</p>
   <div className="vc-agent-profile-grid">
    {RENOWNED_AGENTS.map(p=><label className="vc-agent-profile-card" key={p.id}>
     <input type="radio" name={radioName} checked={profile===p.id} onChange={()=>onProfile(p.id)}
      aria-labelledby={listId+p.id+'-name'} aria-describedby={listId+p.id+'-facts'}/>
     <span className="vc-agent-profile-top"><span className="vc-agent-profile-portrait" data-portrait={p.id} style={{color:p.color}} aria-hidden="true"/>
      <span><small>{p.kind}</small><strong id={listId+p.id+'-name'}>{p.name}</strong></span>
      <span className="vc-agent-profile-check" aria-hidden="true"><Check size={13}/></span>
     </span>
     <span id={listId+p.id+'-facts'} className="vc-agent-profile-facts"><span>{p.specialty}</span>
      <span className="vc-agent-profile-fee">{p.commission.toLocaleString('pt-BR')}% das luvas</span><small>{p.tradeoff}</small>
     </span>
    </label>)}
   </div>
  </fieldset>}
  {onPriority&&<details className="vc-contract-negotiation">
   <summary>Definir prioridade para negociar contratos <small>(opcional)</small></summary>
   <label>Sua prioridade nas próximas propostas
    <select value={priority??''} onChange={e=>onPriority(e.target.value?(e.target.value as ContractPriority):undefined)}>
     <option value="">Decidir no Mercado da Bola</option>
     {Object.entries(CONTRACT_PRIORITIES).map(([key,term])=><option key={key} value={key}>{term.label}</option>)}
    </select>
   </label>
   <p>Seu representante usará esta prioridade como sugestão. No Mercado da Bola, compare salário, luvas, duração e multa antes de assinar. Você mantém a palavra final.</p>
  </details>}
 </>
}
