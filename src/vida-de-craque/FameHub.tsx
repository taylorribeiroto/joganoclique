import type {ReactNode} from 'react'
import { ArrowLeft, Newspaper, Radio } from 'lucide-react'
import type { Career } from './engine'
import './career-pillars.css'

export default function FameHub({career,headingId,onBack,onMedia,children}:{
 career:Career;headingId:string;onBack:()=>void;onMedia:()=>void;children:ReactNode
}){
 return <section id={headingId} className="vc-fame-hub" aria-label="Fama e redes sociais" tabIndex={-1}>
  <header className="vc-fame-hero">
   <div className="vc-fame-header">
    <button type="button" onClick={onBack} className="vc-life-action"><ArrowLeft size={16} aria-hidden="true"/> Voltar ao futebol</button>
    <span><Radio size={16} aria-hidden="true"/> Vida pública do atleta</span>
   </div>
   <h2>Fama</h2>
   <p>{career.completed?'Veja como o público acompanhou sua trajetória.':'Uma polêmica pode aumentar sua fama e, ao mesmo tempo, prejudicar sua imagem.'}</p>
   <button type="button" onClick={onMedia} className="vc-life-action"><Newspaper size={17} aria-hidden="true"/> Abrir Jornal e Radar de Cena</button>
  </header>
  {children}
 </section>
}
