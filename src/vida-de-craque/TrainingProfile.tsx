import { Dumbbell } from 'lucide-react'
import type { Career } from './engine'
import { HABITS, HABIT_KEYS, habitLabel } from './training-habits'
import './training-profile.css'

export default function TrainingProfile({career}:{career:Career}){
 const habits=career.trainingHabits
 return <section className="vc-panel vc-training-profile" aria-labelledby="vc-training-profile-heading">
  <h3 id="vc-training-profile-heading"><Dumbbell size={20} aria-hidden="true"/> Perfil em campo</h3>
  <p>{habits
    ? `${habits.count} ${habits.count===1?'decisão registrada':'decisões registradas'}. Suas atitudes mudam este perfil e as próximas situações.`
    : 'Seu jeito de treinar e jogar aparece aqui conforme você toma decisões no CT e no vestiário.'}</p>
  {habits&&<dl>
   {HABIT_KEYS.map(key=>{
    const value=habits.scores[key]
    return <div key={key}>
     <dt>{HABITS[key].title}</dt><dd>{habitLabel(key,value)}
      <span className="vc-training-meter" aria-hidden="true">
       <i style={{left:Math.min(50,(value+8)*6.25)+'%',width:Math.abs(value)*6.25+'%'}}/>
      </span>
     </dd>
    </div>
   })}
  </dl>}
 </section>
}
