import { compactTransferMoney,transferCurrency,transferMoney } from './transfer-currency'
import { clubById,clubByName } from "./clubs"
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
 ArrowLeft, Activity, CornerDownLeft, BarChart3, BriefcaseBusiness, CalendarDays, ChartNoAxesColumnIncreasing,
 CircleHelp, ClipboardList, Coins, Dumbbell, Handshake, House, Newspaper, Radio, Settings, Shield, Trophy, UsersRound, X,
} from 'lucide-react'
import { representativeCommission, representativeLabel, type Career } from './engine'

export type ArenaDestination='inicio'|'carreira'|'calendario'|'desempenho'|'financas'|'relacionamentos'|'historico'|
 'treino'|'contratos'|'patrocinios'|'vida'|'fama'|'midia'|'estatisticas'|'conquistas'|'opcoes'
const top=[
 ['carreira','Carreira',BriefcaseBusiness],['calendario','Calendário',CalendarDays],['desempenho','Desempenho',ChartNoAxesColumnIncreasing],
 ['financas','Finanças',Coins],['relacionamentos','Relacionamentos',UsersRound],['historico','Histórico',Trophy],
] as const
const rail=[
 ['inicio','Início',House],['carreira','Carreira',Shield],['treino','Treino',Dumbbell],['contratos','Contratos',ClipboardList],
 ['patrocinios','Patrocínios',Handshake],['financas','Finanças',Coins],['relacionamentos','Relacionamentos',UsersRound],['vida','Vida pessoal',UsersRound],['fama','Fama e redes',Radio],['midia','Mídia',Newspaper],['estatisticas','Estatísticas',BarChart3],['conquistas','Conquistas',Trophy],
 ['opcoes','Opções',Settings],
] as const
type Navigation={active:ArenaDestination;go:(id:ArenaDestination)=>void}
const selectedTop:Record<ArenaDestination,string>={inicio:'carreira',carreira:'carreira',calendario:'calendario',
 desempenho:'desempenho',financas:'financas',relacionamentos:'relacionamentos',historico:'historico',treino:'desempenho',
 contratos:'financas',patrocinios:'financas',vida:'relacionamentos',fama:'',midia:'',estatisticas:'desempenho',conquistas:'historico',opcoes:''}

export function ArenaTopNav({active,go}:Navigation){
 return <nav className="vc-broadcast-top" aria-label="Navegação principal da carreira">
  {top.map(([id,label,Icon])=><button type="button" key={id} aria-current={selectedTop[active]===id?'page':undefined}
   onClick={()=>go(id)}><Icon size={17} aria-hidden="true"/><span>{label}</span></button>)}
 </nav>
}
export function ArenaRail({active,go,showCommercial=true,showFame=false}:Navigation&{showCommercial?:boolean;showFame?:boolean}){
 return <nav className="vc-broadcast-nav" aria-label="Seções da carreira">
  {rail.filter(([id])=>(showCommercial||id!=='patrocinios')&&(showFame||id!=='fama')).map(([id,label,Icon])=><button type="button" key={id} data-destination={id} aria-current={active===id?'page':undefined}
   onClick={()=>go(id)}><Icon size={20} aria-hidden="true"/><span>{label}</span></button>)}
 </nav>
}
export function ArenaSeason({career,go,season}:{career:Career;go:Navigation['go'];season?:number}){
 return <>
  <span className="vc-broadcast-season"><CalendarDays size={17} aria-hidden="true"/> {career.completed?'Carreira encerrada':'Temporada '+(season??career.pendingFixture?.season??career.pendingMarket?.season??career.year+1)}</span>
  <button className="vc-broadcast-settings" type="button" aria-label="Opções da carreira" onClick={()=>go('opcoes')}><Settings size={22} aria-hidden="true"/></button>
 </>
}
export function ArenaFooterGuide({onHelp}:{onHelp:()=>void}){
 return <nav className="vc-broadcast-footer-guide" aria-label="Atalhos da carreira">
  <span><kbd>Tab</kbd> Navegar</span><span><CornerDownLeft size={16} aria-hidden="true"/><kbd>Enter</kbd> Selecionar</span>
  <button type="button" onClick={onHelp}><CircleHelp size={17} aria-hidden="true"/> Ajuda</button>
 </nav>
}
export function ArenaOptions({onClose,onExit,onProfessional,onChooseMode,onAccountHistory,online=false,children,actionsDisabled=false}:{onClose:()=>void;onExit:()=>void;onProfessional?:()=>void;onChooseMode?:()=>void;onAccountHistory?:()=>void;online?:boolean;children?:ReactNode;actionsDisabled?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null),close=useRef<HTMLButtonElement>(null),title=useId()
 const [help,setHelp]=useState(false)
 useEffect(()=>{
  dialog.current?.showModal()
  close.current?.focus()
 },[])
 return <dialog className="vc-broadcast-options" ref={dialog} onClose={onClose} aria-labelledby={title}
  onClick={e=>{
   if(e.target!==e.currentTarget)return
   const rect=e.currentTarget.getBoundingClientRect()
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.currentTarget.close()
  }}>
  <section>
   <header><h2 id={title}>Opções da carreira</h2><button ref={close} className="vc-options-close" type="button" aria-label="Fechar opções" onClick={()=>dialog.current?.close()}><X size={19} aria-hidden="true"/> Fechar</button></header>
   <button type="button" className="vc-broadcast-option" aria-expanded={help} onClick={()=>setHelp(!help)}><CircleHelp size={20}/> Como jogar</button>
   {help&&<div className="vc-options-help">
    <p>Escolha como agir e leia a consequência. {online?'O modo Profissional salva o progresso na sua conta.':'O modo curto salva o progresso neste navegador.'}</p>
    <p>Na seção Contratos, você pode negociar o salário ou pedir a rescisão de um vínculo ativo. Confira os valores antes de confirmar. Em Finanças, o patrimônio é o que você tem menos o que deve: o valor do passe não entra. Em Fama, as redes são fictícias e não exigem outra conta.</p>
   </div>}
   {onAccountHistory&&<button type="button" className="vc-broadcast-option" disabled={actionsDisabled} onClick={()=>{onClose();onAccountHistory()}}><Activity size={20}/> Meu histórico</button>}
   {onChooseMode&&<button type="button" className="vc-broadcast-option" disabled={actionsDisabled} onClick={()=>{onClose();onChooseMode()}}><Activity size={20}/> Escolher modo</button>}
   {onProfessional&&<button type="button" className="vc-broadcast-option" disabled={actionsDisabled} onClick={()=>{onClose();onProfessional()}}><Activity size={20}/> Abrir modo Profissional</button>}
   {children}
   <button type="button" className="vc-broadcast-option" disabled={actionsDisabled} onClick={()=>{onClose();onExit()}}><ArrowLeft size={20}/> Voltar ao portal</button>
  </section>
 </dialog>
}
export function ArenaFinances({career}:{career:Career}){
 const country=(clubById(career.clubId??'')??clubByName(career.club))?.country
 return <section className="vc-panel vc-broadcast-finances" aria-label="Finanças do atleta">
  <h3><Coins size={20} aria-hidden="true"/> Finanças da carreira</h3>
  <dl>
   <div><dt>Caixa disponível</dt><dd>{transferMoney(career.money)}</dd></div>
   <div><dt>Salário mensal atual</dt><dd>{career.monthlySalary===undefined?'Não registrado':transferMoney(career.monthlySalary)}{career.monthlySalary!==undefined&&transferCurrency(country)!=='BRL'&&<small> · {transferMoney(career.monthlySalary,country)} na moeda do clube</small>}</dd></div>
   <div><dt>Valor de mercado</dt><dd>{career.marketValue===undefined?'Não registrado':compactTransferMoney(career.marketValue)}</dd></div>
  </dl>
  {career.agent&&<p><BriefcaseBusiness size={16} aria-hidden="true"/> Representante: {representativeLabel(career.agent,career.renownedAgentId)} · {Math.round(representativeCommission(career.agent,career.renownedAgentId)*100)}% das luvas</p>}
  <p><Handshake size={16} aria-hidden="true"/> Veja abaixo os contratos e patrocínios registrados na simulação.</p>
 </section>
}
