import { useState } from 'react'
import type { Career } from './engine'
import { DEFAULT_LIFESTYLE, HOBBIES, PERSONALITIES, type Lifestyle } from './lifestyle'
import './lifestyle.css'

type PickerProps={value:Lifestyle;onChange:(value:Lifestyle)=>void;namePrefix:string}
export default function LifestylePicker({value,onChange,namePrefix}:PickerProps){
 return <div className="vc-lifestyle-picker">
  <fieldset>
   <legend>Personalidade</legend>
   <div className="vc-lifestyle-options">
    {PERSONALITIES.map(p=><label key={p.id}>
     <input type="radio" name={namePrefix+'-personalidade'} checked={value.personality===p.id}
      onChange={()=>onChange({...value,personality:p.id})}/>
     <span><span aria-hidden="true">{p.icon}</span>{p.label}</span>
    </label>)}
   </div>
   <p aria-live="polite">{PERSONALITIES.find(x=>x.id===value.personality)?.detail}</p>
  </fieldset>
  <fieldset>
   <legend>Hobby</legend>
   <div className="vc-lifestyle-options">
    {HOBBIES.map(h=><label key={h.id}>
     <input type="radio" name={namePrefix+'-hobby'} checked={value.hobby===h.id}
      onChange={()=>onChange({...value,hobby:h.id})}/>
     <span><span aria-hidden="true">{h.icon}</span>{h.label}</span>
    </label>)}
   </div>
   <p aria-live="polite">{HOBBIES.find(x=>x.id===value.hobby)?.detail}</p>
  </fieldset>
 </div>
}

export function LifestyleSummary({value}:{value:Lifestyle}){
 const personality=PERSONALITIES.find(x=>x.id===value.personality)
 const hobby=HOBBIES.find(x=>x.id===value.hobby)
 return <dl className="vc-lifestyle-summary">
  <div><dt>Personalidade</dt><dd>{personality?.label}</dd></div>
  <div><dt>Hobby</dt><dd>{hobby?.label}</dd></div>
 </dl>
}

export function AthleteLifestyle({career,onChoose}:{career:Career;onChoose:(value:Lifestyle)=>void}){
 const [editing,setEditing]=useState(false)
 const [draft,setDraft]=useState<Lifestyle>(DEFAULT_LIFESTYLE)
 if(career.completed&&!career.lifestyle)return null
 return <section className="vc-panel vc-athlete-lifestyle" aria-label="Fora de campo">
  <h3>Fora de campo</h3>
  {career.lifestyle?<LifestyleSummary value={career.lifestyle}/>:editing?<>
   <p>As próximas temporadas ganham novas histórias. Seu progresso continua de onde parou.</p>
   <LifestylePicker value={draft} onChange={setDraft} namePrefix="atleta"/>
   <div className="vc-lifestyle-actions">
    <button type="button" onClick={()=>setEditing(false)}>Cancelar</button>
    <button type="button" className="primary" onClick={()=>{onChoose(draft);setEditing(false)}}>Salvar perfil</button>
   </div>
  </>:<>
   <p>Escolha uma personalidade e um hobby para esta carreira, sem recomeçar.</p>
   <div className="vc-lifestyle-actions"><button type="button" className="primary" onClick={()=>setEditing(true)}>Escolher perfil</button></div>
  </>}
 </section>
}
