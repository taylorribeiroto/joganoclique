import { ArrowRight, Gauge, Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { playerOverall, fameRating, prestigeRating, type Career } from './engine'
import './overall-progress.css'

export function CareerCondition({career}:{career:Career}){
 const e=career.evolution
 if(!e)return null
 return <dl className="vc-evolution-metrics" aria-label="Indicadores da carreira">
  {([['Potencial',e.potential],['Forma',e.form],['Moral',e.morale],['Condição',e.condition]] as const).map(([label,n])=><div key={label}><dt>{label}</dt><dd>{n}<small>/{label==='Potencial'?99:100}</small></dd></div>)}
 </dl>
}
export default function OverallProgress({ career, result = false }: { career: Career; result?: boolean }) {
 const current = playerOverall(career)
 const previous = result ? career.previousOverall : undefined
 const delta = previous===undefined?0:current-previous
 const tone = delta>0?'up':delta<0?'down':'flat'
 const Trend = delta>0?TrendingUp:delta<0?TrendingDown:Minus
 const magnitude = Math.abs(delta)
 return <section className={'vc-overall-progress vc-overall-'+tone+(result?'':' vc-overall-current-hud')} aria-label={result?'Evolução do geral':'Geral atual'}>
  <div className="vc-overall-label"><Gauge size={19} aria-hidden="true"/> {result?'Evolução do geral':'Geral do jogador'} <span>OVR</span></div>
  <div className="vc-overall-line">
   <div className="vc-overall-values">
    {previous!==undefined&&<><span aria-label={'Antes: '+previous}>{previous}</span><ArrowRight size={17} aria-hidden="true"/></>}
    <strong aria-label={`Agora: ${current} de 99`}>{current}<small>/99</small></strong>
   </div>
   {previous!==undefined&&<span className="vc-overall-delta"><Trend size={16} aria-hidden="true"/>
    {delta===0?'Ficou igual':(delta>0?'Subiu ':'Caiu ')+magnitude+(magnitude===1?' ponto':' pontos')}
   </span>}
  </div>
  <div className="vc-overall-social">
   <span title="Reconhecimento da torcida e da mídia">Fama <b>{fameRating(career)}<small>/10</small></b></span>
   <span title="Respeito e confiança conquistados nas relações">Prestígio <b>{prestigeRating(career)}<small>/10</small></b></span>
  </div>
  <CareerCondition career={career}/>
 </section>
}
