import {canDiscussClubProject,clubProjectStatus} from './club-project'
import {useEffect,useState} from 'react'
import {BadgeDollarSign, ChevronRight} from 'lucide-react'
import type {Career} from './engine'
import {contractRaiseEvent} from './life-career'
import {contractDeskBlock,currentCounter,professionalDirectorScore,RAISE_EVENT_ID,type ContractProgress} from './professional-arc-events'
import {voluntaryReleaseQuote} from './contract-exit'
import {clubById,clubByName} from './clubs'
import {localMoneyReference,transferMoney} from './transfer-currency'
import './contract-desk.css'

export default function ContractDesk({career,busy=false,progress,onChoose,onRelease,onResult,onProjectReview}:{career:Career;busy?:boolean;progress?:ContractProgress;
 onProjectReview?:()=>void|Promise<unknown>;onChoose:(index:number)=>boolean|void|Promise<boolean|void>;onRelease?:()=>boolean|void|Promise<boolean|void>;onResult?:()=>void}){
 const project=clubProjectStatus(career)
 const event=contractRaiseEvent(career,progress), counter=currentCounter(career), release=voluntaryReleaseQuote(career)
 const [open,setOpen]=useState<'salary'|'release'>()
 const [saving,setSaving]=useState(false)
 const block=contractDeskBlock(career,progress)
 const base=career.monthlySalary??0
 const local=localMoneyReference(base,(clubById(career.clubId??'')??clubByName(career.club))?.country)
 const last=career.newsArchive?.slice().reverse().find(x=>x.eventId===RAISE_EVENT_ID||x.eventId.endsWith('salario-contraproposta'))
 useEffect(()=>setOpen(undefined),[career.seed,event?.id,career.year,career.club])
 return <section className="vc-contract-desk" aria-label="Mesa de negociação">
   <header>
    <div className="vc-contract-desk-icon"><BadgeDollarSign size={22} aria-hidden="true"/></div>
    <div><h3>Mesa de negociação</h3><p>Converse com seu representante sem avançar a temporada.</p></div>
   </header>
   <dl>
    <div><dt>Salário atual por mês</dt><dd>{base?transferMoney(base,'Brasil'):'Sem contrato profissional'}{base>0&&local&&<small>{local}</small>}</dd></div>
    {career.appearanceIncentive?.club===career.club&&career.appearanceIncentive.untilSeason>career.year&&
     <div><dt>Bônus por jogo disputado</dt><dd>{transferMoney(career.appearanceIncentive.perMatch)}</dd></div>}
    <div><dt>Relação com a diretoria</dt><dd>{professionalDirectorScore(career)}/100</dd></div>
   </dl>
   {open==='salary'&&event?<div className="vc-contract-desk-choice">
    <h4>{event.title}</h4><p>{event.story}</p>
    {event.choices.map((choice,index)=><button key={choice.label} type="button" disabled={busy||saving}
     onClick={async()=>{setSaving(true);try{if(await onChoose(index)!==false)setOpen(undefined)}finally{setSaving(false)}}}>
      <span><strong>{choice.label}</strong><small>{choice.description}</small></span><ChevronRight size={17} aria-hidden="true"/>
     </button>)}
     <button type="button" disabled={busy||saving} className="vc-contract-desk-close" onClick={()=>setOpen(undefined)}>Voltar aos contratos</button>
    </div>:open==='release'&&onRelease?<div className="vc-contract-desk-choice">
     <h4>Confirmar saída de {career.club}</h4>
     <p>{release.cost?'O custo será de '+transferMoney(release.cost,'Brasil')+', descontado do caixa agora.':'O prazo terminou, então não há multa.'}
      {' '}Você perde o salário de {transferMoney(release.salary,'Brasil')}/mês. Vai ao Mercado da Bola sem clube e só volta a jogar ao assinar com outra equipe.</p>
     <button type="button" className="vc-contract-desk-danger" disabled={busy||saving||!!release.block}
      onClick={async()=>{setSaving(true);try{if(await onRelease()!==false)setOpen(undefined)}finally{setSaving(false)}}}>
       Confirmar rescisão <ChevronRight size={17} aria-hidden="true"/>
     </button>
     <button type="button" disabled={busy||saving} className="vc-contract-desk-close" onClick={()=>setOpen(undefined)}>Manter o contrato</button>
    </div>:
    <div className="vc-contract-desk-actions">
     <button type="button" disabled={!event||busy||saving} onClick={()=>setOpen('salary')}>{counter?'Ver contraproposta':'Solicitar aumento salarial'}<ChevronRight size={17} aria-hidden="true"/></button>
     {!event&&block&&<small>{block}</small>}
     {onRelease&&<><button type="button" className="vc-contract-desk-danger" disabled={busy||saving||!!release.block}
       onClick={()=>setOpen('release')}>Pedir rescisão<ChevronRight size={17} aria-hidden="true"/></button>
      {release.block&&release.block!==block&&<small>{release.block}</small>}</>}
    </div>}
   {project&&<aside aria-label="Projeto esportivo">
    <strong>Projeto esportivo · T{project.season}</strong>
    <p>Meta: {project.targetShare}% dos minutos disponíveis, descontando lesões e suspensões.</p>
    <p role="status">{project.state==='abaixo'?'Abaixo do prometido: '+project.achieved+'% dos minutos.':
     project.state==='cumprido'?'Compromisso cumprido: '+project.achieved+'%.':
     project.state==='revisado'?'A comissão aceitou rever sua minutagem. A próxima escalação não está garantida.':
     project.state==='sem-registro'?'Não foi possível conferir os minutos desta temporada.':
     project.state==='amostra-baixa'?'Prontuário insuficiente: menos de oito jogos disponíveis.':'A avaliação vem após o fechamento da temporada.'}</p>
    {onProjectReview&&project.state==='abaixo'&&<button type="button" disabled={busy||saving||!canDiscussClubProject(career)}
     onClick={async()=>{setSaving(true);try{await onProjectReview()}finally{setSaving(false)}}}>
      Cobrar o espaço prometido
    </button>}
   </aside>}
   {last&&<aside aria-label="Última negociação"><strong>Última resposta</strong><p>{last.summary}</p>
    {onResult&&career.pendingNews?.id===last.id&&<button type="button" onClick={onResult}>Ver consequência na carreira</button>}
   </aside>}
  </section>
}
