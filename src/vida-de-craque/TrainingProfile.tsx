import { Dumbbell } from 'lucide-react'
import type { Career } from './engine'
import { HABITS, HABIT_KEYS, habitLabel } from './training-habits'
import './training-profile.css'

export default function TrainingProfile({career}:{career:Career}){
 const habits=career.trainingHabits
 const sporting=career.sportingState
 const style=sporting?.style==='forte'?'Força e resistência':sporting?.style==='tecnico'?'Técnica e cadência':sporting?.style==='agressivo'?'Pressão e intensidade':undefined
 const activeCoach=(sporting?.coachUntil??0)>career.year
 return <section className="vc-panel vc-training-profile" aria-labelledby="vc-training-profile-heading">
  <h3 id="vc-training-profile-heading"><Dumbbell size={20} aria-hidden="true"/> Perfil em campo</h3>
  <p>{habits
    ? `${habits.count} ${habits.count===1?'decisão registrada':'decisões registradas'}. Suas atitudes mudam este perfil e as próximas situações.`
    : 'Seu jeito de treinar e jogar aparece aqui conforme você toma decisões no CT e no vestiário.'}</p>
  {(style||sporting?.freeKicks||activeCoach||career.captainClub===career.club)&&<dl aria-label="Ajustes esportivos ativos">
   {style&&<div><dt>Estilo de jogo</dt><dd>{style}</dd></div>}
   {sporting?.freeKicks&&<div><dt>Especialidade</dt><dd>{sporting.freeKicks==='direta'?'Faltas diretas':'Levantamentos de bola parada'}{(career.coachTrust??0)<52?' · aguardando espaço com a comissão':''}</dd></div>}
   {activeCoach&&<div><dt>Preparador particular</dt><dd>Ativo até a temporada {sporting?.coachUntil}</dd></div>}
   {career.captainClub===career.club&&<div><dt>Liderança no clube</dt><dd>Capitão do {career.club}</dd></div>}
  </dl>}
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
