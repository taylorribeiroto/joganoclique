import { useId } from 'react'
import { Newspaper } from 'lucide-react'
import type { PressLanguage } from './press-language'
import './press-language-preference.css'

export default function PressLanguagePreference({value,onChange}:{value:PressLanguage;onChange:(value:PressLanguage)=>void}){
 const id=useId()
 return <div className="vc-press-preference">
  <label htmlFor={id}><Newspaper size={17} aria-hidden="true"/>Idioma do jornal</label>
  <select id={id} aria-describedby={id+'-hint'} value={value} onChange={event=>onChange(event.currentTarget.value==='pt-BR'?'pt-BR':'original')}>
   <option value="original">Língua original</option>
   <option value="pt-BR">Português</option>
  </select>
  <small id={id+'-hint'}>Muda só as matérias do jornal, no site e na TV. O jogo continua em português.</small>
 </div>
}
