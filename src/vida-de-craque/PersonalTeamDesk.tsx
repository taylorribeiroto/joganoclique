import { useId, useState } from 'react'
import { Briefcase, Shirt, UsersRound } from 'lucide-react'
import { representativeCommission, representativeLabel, type Career } from './engine'
import {
 personalTeamQuote, TEAM_AGENT_OPTIONS, TEAM_ROLES, TEAM_ROLE_IDS, teamClosingCost, teamMonthlyCost,
 type PersonalTeam, type TeamAction,
} from './personal-team'
import { transferMoney } from './transfer-currency'
import './personal-team.css'

type Props={career:Career&{personalTeam?:PersonalTeam};onAction?:(action:TeamAction)=>boolean|void|Promise<boolean|void>;busy?:boolean;elapsed?:number}
export default function PersonalTeamDesk({career,onAction,busy=false,elapsed}:Props){
 const id=useId()
 const [view,setView]=useState<'staff'|'agent'>('staff')
 const [choice,setChoice]=useState<TeamAction>()
 const [status,setStatus]=useState('')
 const [saving,setSaving]=useState(false)
 const wage=teamMonthlyCost(career)
 const pending=choice&&personalTeamQuote(career,choice,elapsed)
 const representative=representativeLabel(career.agent,career.renownedAgentId)??'Empresário independente'
 const blocked=busy||saving||!onAction||career.completed
 const staff=career.personalTeam?.staff
 async function commit(){
  if(!onAction||!choice||!pending||pending.reason||blocked)return
  setSaving(true)
  setStatus('')
  try{
   const result=await onAction(choice)
   setStatus(result===false?'Não foi possível registrar. Confira o caixa e tente novamente.':
    pending.label+' · alteração registrada'+(pending.fee?' · saiu '+transferMoney(pending.fee)+' do caixa':'')+'.')
   if(result!==false)setChoice(undefined)
  }catch{setStatus('Não foi possível registrar. Tente novamente.')}
  finally{setSaving(false)}
 }
 const confirmPanel=pending&&<div className="vc-team-confirm vc-life-preview" aria-live="polite">
    <strong>{pending.label} · agora {transferMoney(pending.fee)}</strong>
    <p>{pending.detail}</p>{pending.reason&&<p><b>{pending.reason}</b></p>}
    <div className="vc-team-action-row">
     <button className="is-confirm" type="button" disabled={blocked||!!pending.reason} onClick={()=>void commit()}>Confirmar</button>
     <button type="button" disabled={saving} onClick={()=>setChoice(undefined)}>Voltar</button>
    </div>
   </div>
 return <section className="vc-team-desk vc-life-box" aria-labelledby={id+'-heading'}>
  <h3 id={id+'-heading'}><UsersRound size={20} aria-hidden="true"/> Equipe pessoal</h3>
  <div className="vc-team-overview">
   <div><span>Empresário atual</span><strong>{representative}</strong></div>
   <div><span>Equipe contratada</span><strong>{transferMoney(wage)}/mês</strong></div>
   <div><span>Equipe a pagar no fechamento</span><strong>{transferMoney(teamClosingCost(career))}</strong></div>
  </div>
  {!career.completed&&<><div className="vc-team-navigation" role="group" aria-label="Seções da equipe">
   <button type="button" aria-pressed={view==='staff'} onClick={()=>{setView('staff');setChoice(undefined)}}><Shirt size={16} aria-hidden="true"/> Funcionários</button>
   <button type="button" aria-pressed={view==='agent'} onClick={()=>{setView('agent');setChoice(undefined)}}><Briefcase size={16} aria-hidden="true"/> Empresário</button>
  </div>
  {view==='staff'? <div className="vc-team-roster">
    <p>Escolha a ajuda para o seu momento. Cada salário sai do caixa; manter todos compromete a reserva mesmo numa temporada ruim.</p>
    {TEAM_ROLE_IDS.map(role=>{
     const job=staff?.[role],data=TEAM_ROLES[role]
     const quote=personalTeamQuote(career,{kind:'hire',role},elapsed)
     return <article key={role} className="vc-team-role">
      <h4>{data.title}</h4>
      <p>{data.impact}</p>
      <b>{job?<>{transferMoney(job.monthly)}/mês · {job.noRenew?'encerra nesta temporada':'ativo, com renovação'}</>:<>Não contratado · {transferMoney(quote?.fee??0)}/mês</>}</b>
      <div className="vc-team-action-row">
       {job?<><button type="button" disabled={blocked} onClick={()=>{setStatus('');setChoice({kind:'renewal',role})}}>{job.noRenew?'Reativar renovação':'Não renovar'}</button>
        <button type="button" disabled={blocked} onClick={()=>{setStatus('');setChoice({kind:'release',role})}}>Dispensar agora</button></>:
        <button type="button" disabled={blocked} onClick={()=>{setStatus('');setChoice({kind:'hire',role})}}>Ver contratação</button>}
      </div>
      {choice?.kind!=='agent'&&choice?.role===role&&confirmPanel}
     </article>
    })}
   </div>:<div className="vc-team-roster">
    <p>Comissão atual: {Math.round(representativeCommission(career.agent,career.renownedAgentId)*100)}% sobre futuras luvas, além da comissão salarial do simulador. As propostas já abertas ficam com as condições originais.</p>
    {TEAM_AGENT_OPTIONS.map(option=><article className="vc-team-role" key={option.id}>
     <h4>{option.name}</h4><p>{option.summary}</p>
     <div className="vc-team-action-row"><button type="button" disabled={blocked} aria-label={'Ver condições de '+option.name}
      onClick={()=>{setStatus('');setChoice({kind:'agent',target:option.id})}}>Ver condições</button></div>
     {choice?.kind==='agent'&&choice.target===option.id&&confirmPanel}
    </article>)}
   </div>}
   <p className="vc-life-status" role="status">{status}</p></>}
 </section>
}
