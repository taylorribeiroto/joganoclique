import { CheckCircle2, FileSignature, PenLine, ShieldCheck } from 'lucide-react'
import { EVENTS, type Career, type Event } from './engine'
import './sponsorship-desk.css'
import CareerPhoto from './CareerPhoto'
import { sponsorPhoto } from './career-visuals'
export default function SponsorshipDesk({career,event}:{career:Career;event:Event|null}){
 const pending=event?.id==='patrocinio'
 const signed=!!career.sponsor
 if(!pending&&!signed)return null
 const name=career.shirtName||career.name
 const offer=EVENTS.find(e=>e.id==='patrocinio')?.choices.find(choice=>choice.sponsor?.name===career.sponsor && choice.sponsor)
 const imageEffect=offer?.effects.reputacao
 return <section className="vc-contract-desk" aria-label="Painel do contrato de patrocínio">
  <div className="vc-contract-head"><span><FileSignature size={17}/> DOCUMENTO DO ATLETA</span><span className={signed?'signed':'pending'}>{signed?'ASSINADO':'EM ANÁLISE'}</span></div>
  <div className="vc-contract-paper">
   <div className="vc-contract-paper-top"><PenLine size={17}/><span>VIDA DE CRAQUE</span></div>
   <div className="vc-contract-photo"><CareerPhoto scene={signed?sponsorPhoto(career.sponsor):'career'}/></div>
   <p className="vc-contract-type">{offer?.sponsor?.category||'Contrato de imagem'}</p>
   <h3>{signed?career.sponsor:'Proposta de patrocínio'}</h3>
   <p className="vc-contract-description">{signed?'Você tem um patrocinador ativo. Essa escolha faz parte da sua história.':'Compare as ofertas à esquerda. Os ganhos, as perdas e os riscos aparecem em cada cartão antes da assinatura.'}</p>
   {imageEffect!==undefined&&<p className="vc-contract-image">{imageEffect>0?'Melhorou sua imagem':'Prejudicou sua imagem'} na assinatura.</p>}
   <div className="vc-contract-rule"/>
   <span className="vc-contract-label">ASSINATURA DO JOGADOR</span>
   <div className={'vc-contract-signature '+(signed?'is-signed':'')}>{signed?name:'Aguardando decisão'}</div>
   <div className="vc-contract-signature-line"/>
   <p className="vc-contract-foot">{signed?<><CheckCircle2 size={14}/> Contrato registrado na carreira</>:<><ShieldCheck size={14}/> A assinatura só é aplicada depois da escolha</>}</p>
  </div>
 </section>
}
