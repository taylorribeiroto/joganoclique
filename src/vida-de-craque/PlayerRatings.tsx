import { Coins, Gauge, Megaphone, Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { activeRecovery, careerMarketValue, playerOverall, recoveryOverallLoss, type Career } from './engine'
import { careerClub } from './brazil-divisions'
import { compactTransferMoney,transferMoney } from './transfer-currency'
import './player-ratings.css'

const percentage = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })

function Trend({ current, previous, market = false, country }: { current: number; previous?: number; market?: boolean; country?: string }) {
  if (previous === undefined) return <span className="vc-rating-trend">Valor de referência</span>
  const delta = current - previous
  const Icon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus
  const tone = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  const magnitude = market && previous > 0 ? percentage.format(Math.abs(delta / previous)) : market ? compactTransferMoney(Math.abs(delta),country) : Math.abs(delta)+(Math.abs(delta)===1?' ponto':' pontos')
  return <span className={'vc-rating-trend '+tone}>
    <Icon size={15} aria-hidden="true"/>
    {delta === 0 ? 'Estável' : (delta > 0 ? 'Subiu ' : 'Caiu ')+magnitude}
  </span>
}

export default function PlayerRatings({ career }: { career: Career }) {
  const overall = playerOverall(career)
  const recovery = activeRecovery(career)
  const injuryLoss = recoveryOverallLoss(career)
  const country = careerClub(career)?.country
  const value = careerMarketValue(career)
  const history = career.valueHistory
  const last = history?.at(-1)
  const previousValue = last?.previousValue ?? history?.at(-2)?.value
  return <section className="vc-player-ratings" aria-label="Indicadores do atleta">
    <div className="vc-rating-card vc-rating-overall">
      <span><Gauge size={17} aria-hidden="true"/> Geral (OVR)</span>
      <strong>{overall}<small>/ 99</small></strong>
      {recovery?<span className="vc-rating-trend down" aria-label="Queda no overall pela lesão">
        <TrendingDown size={15} aria-hidden="true"/>
        −{injuryLoss} {injuryLoss===1?'ponto':'pontos'} pela lesão · {overall+injuryLoss} sem lesão
      </span>:<Trend current={overall} previous={career.previousOverall}/>}
    </div>
    <div className="vc-rating-card vc-rating-market">
      <span><Coins size={17} aria-hidden="true"/> Valor de mercado</span>
      <strong title={transferMoney(value,country)}>{compactTransferMoney(value,country)}</strong>
      <Trend current={value} previous={previousValue} country={country} market/>
    </div>
    <div className="vc-rating-card vc-rating-image">
      <span><Megaphone size={17} aria-hidden="true"/> Imagem pública</span>
      <strong>{career.stats.reputacao}<small>/ 100</small></strong>
      <meter aria-label="Imagem pública" min={0} max={100} value={career.stats.reputacao}/>
    </div>
  </section>
}
