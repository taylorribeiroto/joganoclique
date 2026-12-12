import type {Career} from './engine'
import {duelResult} from './career-duel-game'
import DuelShareControls from './DuelShareControls'

export default function CareerDuelResult({career,seed}:{career:Career;seed:number}){
 const result=duelResult(career,seed)
 if(!result)return null
 const {details:d}=result
 const numbers=[['Geral máximo',d.overall+'/99'],['Gols',d.goals],['Títulos',d.titles],['Patrimônio',d.wealth],['Fama',d.fame+'/10']] as const
 return <section className="vc-duel-result" aria-label="Resultado do duelo entre amigos">
  <span>DUELO ENTRE AMIGOS · {d.seasons} {d.seasons===1?'TEMPORADA':'TEMPORADAS'}</span>
  <h2>Seu resultado do duelo</h2>
  <dl>{numbers.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  <p>Compare os resultados com seus amigos. Cada um joga e compartilha o próprio legado.</p>
  <DuelShareControls text={result.text} label="Copiar meu resultado" whatsLabel="Enviar resultado no WhatsApp"/>
 </section>
}
