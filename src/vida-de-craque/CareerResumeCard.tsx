import {useId} from 'react'
import {ArrowRight,RotateCcw,X} from 'lucide-react'
import type {Career} from './engine'
import {careerResume,type ResumeMatch} from './career-resume'
import './career-resume.css'

export default function CareerResumeCard({career,match,decision,showRival,onContinue,onDismiss}:{
 career:Career;match?:ResumeMatch;decision?:string;showRival?:boolean;onContinue:()=>void;onDismiss:()=>void
}){
 const id=useId()
 const snapshot=careerResume(career,{match,decision,showRival})
 return <section className="vc-return-card" aria-labelledby={id}>
  <div className="vc-return-head"><span><RotateCcw size={16} aria-hidden="true"/> TEMPORADA {snapshot.season}</span>
   <button type="button" className="vc-return-dismiss" onClick={onDismiss} aria-label="Dispensar resumo da retomada"><X size={18} aria-hidden="true"/></button></div>
  <h2 id={id}>Sua carreira de volta</h2>
  <p>{snapshot.heading}</p>
  <dl>{snapshot.facts.map(f=><div key={f.label}><dt>{f.label}</dt><dd>{f.text}</dd></div>)}</dl>
  <button type="button" className="vc-life-action is-primary" onClick={onContinue}>Ir para a próxima decisão <ArrowRight size={16} aria-hidden="true"/></button>
 </section>
}
