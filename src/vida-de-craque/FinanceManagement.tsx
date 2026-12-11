import {useState} from 'react'
import {CarFront,UsersRound} from 'lucide-react'
import type {Career} from './engine'
import type {WealthOrder} from './life-wealth'
import type {TeamAction} from './personal-team'
import WealthLifestyleDesk from './WealthLifestyleDesk'
import PersonalTeamDesk from './PersonalTeamDesk'

export default function FinanceManagement({career,busy,elapsed,onWealth,onTeam}:{
 career:Career;busy:boolean;elapsed?:number;onWealth:(order:WealthOrder)=>void;
 onTeam:(action:TeamAction)=>boolean|void|Promise<boolean|void>
}){
 const [view,setView]=useState<'bens'|'equipe'>()
 if(career.completed)return null
 return <section className="vc-life-box" aria-label="Gerir a vida financeira">
  <h3>Gerir a vida financeira</h3>
  <div className="vc-life-training-grid">
   <button type="button" className="vc-life-action" aria-expanded={view==='bens'} onClick={()=>setView(v=>v==='bens'?undefined:'bens')}>
    <CarFront size={17} aria-hidden="true"/> Carros, casas e estilo de vida
   </button>
   <button type="button" className="vc-life-action" aria-expanded={view==='equipe'} onClick={()=>setView(v=>v==='equipe'?undefined:'equipe')}>
    <UsersRound size={17} aria-hidden="true"/> Equipe e empresário
   </button>
  </div>
  {view==='bens'&&<WealthLifestyleDesk career={career} busy={busy} onOrder={onWealth}/>}
  {view==='equipe'&&<PersonalTeamDesk career={career} busy={busy} elapsed={elapsed} onAction={onTeam}/>}
 </section>
}
