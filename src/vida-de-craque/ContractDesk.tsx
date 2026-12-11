import {useEffect,useState} from 'react'
import {BadgeDollarSign, ChevronRight} from 'lucide-react'
import type {Career} from './engine'
import {contractRaiseEvent} from './life-career'
import {contractDeskBlock,currentCounter,professionalDirectorScore,RAISE_EVENT_ID} from './professional-arc-events'
import {clubById,clubByName} from './clubs'
import {localMoneyReference,transferMoney} from './transfer-currency'
import './contract-desk.css'

export default function ContractDesk({career,busy=false,onChoose,onResult}:{career:Career;busy?:boolean;
 onChoose:(index:number)=>boolean|void|Promise<boolean|void>;onResult?:()=>void}){
 const event=contractRaiseEvent(career), counter=currentCounter(career)
 const [open,setOpen]=useState(false)
 const [saving,setSaving]=useState(false)
 const block=contractDeskBlock(career)
 const base=career.monthlySalary??0
 const local=localMoneyReference(base,(clubById(career.clubId??'')??clubByName(career.club))?.country)
 const last=career.newsArchive?.slice().reverse().find(x=>x.eventId===RAISE_EVENT_ID||x.eventId.endsWith('salario-contraproposta'))
 useEffect(()=>setOpen(false),[career.seed,event?.id,career.year])
 return <section className="vc-contract-desk" aria-label="Mesa de negociação">
   <header>
    <div className="vc-contract-desk-icon"><BadgeDollarSign size={22} aria-hidden="true"/></div>
    <div><h3>Mesa de negociação</h3><p>Converse com seu representante sem avançar a temporada.</p></div>
   </header>
   <dl>
    <div><dt>Salário atual por mês</dt><dd>{base?transferMoney(base,'Brasil'):'Sem contrato profissional'}{base>0&&local&&<small>{local}</small>}</dd></div>
    <div><dt>Relação com a diretoria</dt><dd>{professionalDirectorScore(career)}/100</dd></div>
   </dl>
   {open&&event?<div className="vc-contract-desk-choice">
    <h4>{event.title}</h4><p>{event.story}</p>
    {event.choices.map((choice,index)=><button key={choice.label} type="button" disabled={busy||saving}
     onClick={async()=>{setSaving(true);try{if(await onChoose(index)!==false)setOpen(false)}finally{setSaving(false)}}}>
      <span><strong>{choice.label}</strong><small>{choice.description}</small></span><ChevronRight size={17} aria-hidden="true"/>
     </button>)}
     <button type="button" disabled={busy||saving} className="vc-contract-desk-close" onClick={()=>setOpen(false)}>Voltar aos contratos</button>
    </div>:
    <div className="vc-contract-desk-actions">
     <button type="button" disabled={!event||busy||saving} onClick={()=>setOpen(true)}>{counter?'Ver contraproposta':'Pedir aumento'}<ChevronRight size={17} aria-hidden="true"/></button>
     {!event&&block&&<small>{block}</small>}
    </div>}
   {last&&<aside aria-label="Última negociação"><strong>Última resposta</strong><p>{last.summary}</p>
    {onResult&&career.pendingNews?.id===last.id&&<button type="button" onClick={onResult}>Ver consequência na carreira</button>}
   </aside>}
  </section>
}
