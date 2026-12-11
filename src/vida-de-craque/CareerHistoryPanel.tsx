import { useEffect, useMemo, useRef, useState } from 'react'
import { Archive, ArrowLeft, Check, ShieldCheck, Trash2 } from 'lucide-react'
import AccountPanel from '../AccountPanel'
import { usePlayerAccount } from '../use-player-account'
import { archivedCareer, CAREER_HISTORY_LIMIT, type ArchivedCareer } from './career-account-history'
import { MODES, playerOverall, type Career } from './engine'
import { validProfessionalSave } from './professional-career'
import { professionalSaveEnabled } from './use-professional-save'
import CountryFlag from './CountryFlag'
import { CraqueCrest } from './CareerHub'
import './career-account-history.css'

type Contents={uid:string;entries:ArchivedCareer[]|null;professional:ArchivedCareer|null;failed?:boolean}
const modeLabel=(mode:ArchivedCareer['mode'])=>mode==='profissional'?'Profissional':MODES.find(x=>x.id===mode)?.name??mode
export default function CareerHistoryPanel({career,onBack}:{career:Career|null;onBack:()=>void}){
 const account=usePlayerAccount()
 const {user,service}=account
 const uid=user?.emailVerified?user.uid:undefined
 const [data,setData]=useState<Contents>()
 const visible=data&&data.uid===uid?data:undefined
 const [busy,setBusy]=useState(false)
 const [confirm,setConfirm]=useState<string>()
 const [feedback,setFeedback]=useState('')
 const [attempt,setAttempt]=useState(0)
 const session=useRef({uid,revision:0})
 if(session.current.uid!==uid)session.current={uid,revision:session.current.revision+1}
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus();window.scrollTo(0,0)},[])
 useEffect(()=>{
  if(!uid||!user||!service)return
  let active=true
  const lease=session.current
  setData({uid,entries:null,professional:null})
  setFeedback('');setConfirm(undefined);setBusy(false)
  void service.readCareerHistory(user).then(entries=>{
   if(active&&lease===session.current)setData(previous=>({uid,entries,professional:previous?.uid===uid?previous.professional:null}))
  },()=>{
   if(active&&lease===session.current)setData({uid,entries:null,professional:null,failed:true})
  })
  if(professionalSaveEnabled)void service.readProfessionalCareer(user,validProfessionalSave).then(record=>{
   if(!active||lease!==session.current||!record?.state.career.completed)return
   const pro=record.state.career
   setData(prior=>prior?.uid===uid?{...prior,professional:archivedCareer(pro,playerOverall(pro),true)}:prior)
  }).catch(()=>{/* A Professional save is optional; the account history still works. */})
  return ()=>{active=false}
 // Firebase can refresh a token without changing the signed-in player.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[uid,service,attempt])
 const local=useMemo(()=>career?.completed?archivedCareer(career,playerOverall(career)):null,[career])
 const entries=visible?.entries
 const candidates=[local,visible?.professional].filter((entry):entry is ArchivedCareer=>!!entry)
 const save=async(operation:{entry:ArchivedCareer}|{remove:string})=>{
  if(!uid||!user||!service||!entries||busy)return
  const lease=session.current
  setBusy(true);setFeedback('')
  try{
   const updated=await service.updateCareerHistory(user,operation)
   if(lease!==session.current)return
   setData(previous=>previous?.uid===uid?{...previous,entries:updated}:previous)
   setFeedback('entry' in operation?'Carreira guardada na sua conta.':'Resultado removido do histórico. Seu save não mudou.')
   setConfirm(undefined)
  }catch(e){
   if(lease===session.current)setFeedback(e instanceof Error&&e.message==='history/full'?
    'O histórico está cheio. Remova uma carreira antes de guardar outra.':'Não deu para salvar ou remover. Atualize o histórico e tente de novo.')
  }finally{if(lease===session.current)setBusy(false)}
 }
 return <div className="vc-console-scene vc-pro-arena">
  <main className="vida-craque-shell vc-console vc-pro vc-account-history" aria-label="Meu histórico no Vida de Craque">
   <div className="vc-history-toolbar"><button className="vc-pro-secondary" type="button" disabled={busy&&!!uid} onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/> Voltar ao jogo</button><span><ShieldCheck size={17} aria-hidden="true"/> Histórico privado</span></div>
   <header className="vc-history-hero">
    <Archive size={31} aria-hidden="true"/><div><span className="vc-pro-tag">CONTA DO JOGADOR</span><h1 ref={heading} tabIndex={-1}>Meu histórico</h1>
    <p>Guarde suas carreiras concluídas e veja seus resultados em qualquer aparelho. Você ainda pode jogar o Rápido sem conta.</p></div>
   </header>
   {!account.enabled?<p className="vc-pro-panel" role="status">O histórico online ainda não está disponível neste ambiente.</p>:<>
    <details className="vc-history-account" open={!uid||undefined}>
     <summary>{uid?'Gerenciar minha conta':'Entrar ou criar conta'}</summary>
     <AccountPanel account={account} target="history"/>
    </details>
    {uid&&<section className="vc-pro-panel vc-history-records" aria-label="Carreiras guardadas">
     <div className="vc-history-list-heading"><h2>Carreiras guardadas</h2><button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>setAttempt(v=>v+1)}>Atualizar histórico</button></div>
     {visible?.failed?<p role="status">Não consegui carregar seu histórico. Confira a conexão e tente atualizar.</p>:
      !entries?<p role="status">Buscando seu histórico…</p>:<>
      {candidates.map(entry=>{
       const saved=entries.some(x=>x.id===entry.id)
       return <div className="vc-history-candidate" key={entry.id}>
        <span><strong>{entry.name}</strong><small>Carreira concluída · {modeLabel(entry.mode)}</small></span>
        <button className="vc-pro-primary" type="button" disabled={busy||saved} onClick={()=>void save({entry})}>{saved?<><Check size={16} aria-hidden="true"/> Guardada</>:'Guardar no histórico'}</button>
       </div>
      })}
      {feedback&&<p role="status">{feedback}</p>}
      {!entries.length?<p>Seu histórico ainda está vazio. Ao concluir uma carreira, volte aqui para guardar o resultado.</p>:
       <><p className="vc-history-limit">{entries.length} de {CAREER_HISTORY_LIMIT} carreiras guardadas</p>
       <ol className="vc-history-cards">{entries.map(entry=><li key={entry.id}>
        <div className="vc-history-card-heading"><CraqueCrest name={entry.club} size={36}/><div>
         <span>{modeLabel(entry.mode)} · {entry.age} anos</span><h3>{entry.name}</h3><small><CountryFlag country={entry.nationality}/> {entry.position} · {entry.club}</small>
        </div><strong>{entry.peakOverall} <small>OVR máx.</small></strong></div>
        <p>{entry.goals} gols · {entry.assists} assistências · {entry.titles} títulos</p>
        {entry.seasons.length>0&&<details><summary>Ver {entry.seasons.length} {entry.seasons.length===1?'temporada':'temporadas'}</summary><ol className="vc-history-seasons">
         {entry.seasons.map(s=><li key={s.season}><strong>{s.age} anos · {s.club}{s.champion?' · Campeão':''}</strong><small>{s.matches} jogos · {s.goals} gols · {s.assists} assistências</small></li>)}
        </ol></details>}
        {confirm===entry.id?<div className="vc-history-remove"><span>Remover só este registro?</span><button type="button" disabled={busy} onClick={()=>void save({remove:entry.id})}>Sim, remover</button><button type="button" disabled={busy} onClick={()=>setConfirm(undefined)}>Cancelar</button></div>:
         <button type="button" className="vc-history-delete" aria-label={'Remover '+entry.name+' do histórico'} onClick={()=>{setFeedback('');setConfirm(entry.id)}}><Trash2 size={15} aria-hidden="true"/> Remover do histórico</button>}
       </li>)}</ol></>}
     </>}
    </section>}
   </>}
  </main>
 </div>
}
