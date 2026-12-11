import { House, Plus } from 'lucide-react'
import './career-finish-actions.css'

export default function CareerFinishActions({onNew,onHome,disabled=false}:{onNew:()=>void;onHome:()=>void;disabled?:boolean}){
 return <nav className="vc-finish-actions" aria-label="O que fazer após a carreira">
  <button type="button" className="vc-pro-primary" disabled={disabled} onClick={onNew}><Plus size={18} aria-hidden="true"/> Nova carreira</button>
  <button type="button" className="vc-pro-secondary" disabled={disabled} onClick={onHome}><House size={18} aria-hidden="true"/> Voltar ao início</button>
 </nav>
}
