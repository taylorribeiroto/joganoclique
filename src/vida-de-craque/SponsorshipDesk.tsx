import { CheckCircle2, FileSignature, Footprints, PenLine, ShieldCheck } from 'lucide-react'
import type { Career, Event } from './engine'
import { sponsorshipByName } from './sponsorship'
import { BOOT_SPONSORSHIP_EVENT_ID, bootBrandLabel, bootSponsorByName, settleBootRenewal, type BootSponsorshipState } from './boot-sponsorship'
import './sponsorship-desk.css'
import CareerPhoto from './CareerPhoto'
import { sponsorPhoto } from './career-visuals'
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})

export default function SponsorshipDesk({career,event,onBootAutoRenew,bootBusy=false}:{
 career:Career&BootSponsorshipState;event:Event|null;onBootAutoRenew?:(enabled:boolean)=>void;bootBusy?:boolean
}){
 const pending=event?.id==='patrocinio'
 const signed=!!career.sponsor
 const boot=career.bootContract
 const bootPending=event?.id===BOOT_SPONSORSHIP_EVENT_ID
 const bootActive=!!boot&&career.year<boot.untilYear&&!career.completed
 const scheduled=boot&&!bootActive?settleBootRenewal(career).patch.bootContract:undefined
 const autoRenew=career.bootAutoRenew!==false
 if(!pending&&!signed&&!boot&&!bootPending)return null
 const name=career.shirtName||career.name
 const offer=sponsorshipByName(career.sponsor)
 const imageEffect=offer?.effects.reputacao
 return <>
 {(pending||signed)&&<section className="vc-contract-desk" aria-label="Painel do contrato de patrocínio">
  <div className="vc-contract-head"><span><FileSignature size={17}/> DOCUMENTO DO ATLETA</span><span className={signed?'signed':'pending'}>{signed?'ASSINADO':'EM ANÁLISE'}</span></div>
  <div className="vc-contract-paper">
   <div className="vc-contract-paper-top"><PenLine size={17}/><span>VIDA DE CRAQUE</span></div>
   <div className="vc-contract-photo"><CareerPhoto scene={signed?sponsorPhoto(career.sponsor):'career'}/></div>
   <p className="vc-contract-type">{offer?.sponsor?.category||'Contrato de imagem'}</p>
   <h3>{signed?career.sponsor:'Proposta de patrocínio'}</h3>
   <p className="vc-contract-description">{signed?'Você tem um patrocinador ativo. Essa escolha faz parte da sua história.':'Abra uma das propostas para ver a foto, o bônus e os impactos na carreira antes de assinar.'}</p>
   {imageEffect!==undefined&&imageEffect!==0&&<p className="vc-contract-image">{imageEffect>0?'Melhorou sua imagem':'Prejudicou sua imagem'} na assinatura.</p>}
   <div className="vc-contract-rule"/>
   <span className="vc-contract-label">ASSINATURA DO JOGADOR</span>
   <div className={'vc-contract-signature '+(signed?'is-signed':'')}>{signed?name:'Aguardando decisão'}</div>
   <div className="vc-contract-signature-line"/>
   <p className="vc-contract-foot">{signed?<><CheckCircle2 size={14}/> Contrato registrado na carreira</>:<><ShieldCheck size={14}/> A assinatura só é aplicada depois da escolha</>}</p>
  </div>
 </section>}
 {(boot||bootPending)&&<section className="vc-contract-desk vc-boot-desk" aria-label="Contrato de chuteiras">
  <div className="vc-contract-head">
   <span><Footprints size={17} aria-hidden="true"/> CONTRATO DE CHUTEIRAS</span>
   <span className={bootActive?'signed':'pending'}>{bootActive?'ATIVO':bootPending?'EM ANÁLISE':scheduled?'RENOVA NO FECHAMENTO':'ENCERRADO'}</span>
  </div>
  <div className="vc-contract-paper">
   <div className="vc-contract-photo"><CareerPhoto scene={boot?bootSponsorByName(boot.brand)?.photo??'training':'training'}/></div>
   <p className="vc-contract-type">{boot?(boot.term==='short'?'CURTO · SEM EXCLUSIVIDADE':'LONGO · EXCLUSIVO'):'CONTRATO SEPARADO'}</p>
   <h3>{boot ? bootBrandLabel(boot.brand) : 'Propostas de chuteiras'}</h3>
   {boot?<dl className="vc-boot-signed-money">
    <div><dt>Bônus na assinatura</dt><dd>{boot.signingBonus?money.format(boot.signingBonus):'Sem novo bônus'}</dd></div>
    <div><dt>Por temporada concluída</dt><dd>{money.format(boot.seasonBonus)}</dd></div>
   </dl>:null}
   <p className="vc-boot-status">{bootActive?'Vigente até o fim da temporada '+boot?.untilYear+'.':bootPending?'Confira os termos na Central antes de decidir.':scheduled?'Mantém as mesmas condições até o fim da temporada '+scheduled.untilYear+', sem novo bônus.':'O acordo terminou; uma nova oferta pode aparecer na carreira.'}</p>
  {boot&&!career.completed&&<p className="vc-boot-status">Renovação automática {autoRenew?'ligada: só mantém marca, prazo e condições; nunca aceita uma proposta diferente.':'desligada: o vínculo termina no vencimento se você não aceitar outra oferta.'}</p>}
  {boot&&!career.completed&&onBootAutoRenew&&<button type="button" className="vc-life-action" disabled={bootBusy}
   onClick={()=>onBootAutoRenew(!autoRenew)}>{autoRenew?'Desativar renovação automática':'Ativar renovação automática'}</button>}
   <p className="vc-contract-foot"><ShieldCheck size={14} aria-hidden="true"/> Não substitui seu patrocinador geral.</p>
  </div>
 </section>}
 </>
}
