import type {Career} from './engine'
import {athleteTraitProgress} from './career-traits'
import './career-legacy-stories.css'

export default function TraitProgress({career}:{career:Career}){
 return <section className="vc-trait-growth" aria-label="Progresso dos traços">
  <h3>Traços em desenvolvimento</h3>
  <div className="vc-trait-growth-grid">{athleteTraitProgress(career).map(t=><div key={t.name} data-active={t.active}>
   <div><strong>{t.name}</strong><span>{t.active?'Ativo · ':''}{t.value}/100</span></div>
   <progress value={t.value} max={100} aria-label={t.name+' '+(t.active?'ativo':'em desenvolvimento')}/>
   <p>{t.hint}</p>
  </div>)}</div>
 </section>
}
