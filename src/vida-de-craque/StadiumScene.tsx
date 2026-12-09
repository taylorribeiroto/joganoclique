import { memo } from 'react'
import { positionInfo, shirtLabel, type Career, type Foot } from './engine'
import './stadium.css'

type Props = {
  name: string
  shirtName: string
  shirtNumber: number
  position: string
  foot: Foot
  age?: number
  club?: string
  compact?: boolean
}

export const StadiumScene = memo(function StadiumScene({ name, shirtName, shirtNumber, position, foot, age = 15, club = 'Atlético do Vale', compact = false }: Props) {
  const group = positionInfo(position).group
  return <section className={'craque-stadium ' + (compact ? 'craque-stadium--compact' : '')} aria-label="Estádio ilustrado e camisa personalizada do jogador">
    <div className="craque-stadium__lights" aria-hidden="true" />
    <div className="craque-stadium__crowd" aria-hidden="true" />
    <div className="craque-stadium__sky" aria-hidden="true" />
    <div className="craque-stadium__pitch" aria-hidden="true"><span className="craque-stadium__midfield"/><span className="craque-stadium__center"/><span className="craque-stadium__area"/><span className="craque-stadium__goal"/></div>
    <div className="craque-stadium__scoreboard">
      <span className="craque-stadium__live"><span className="craque-stadium__dot"/> A HISTÓRIA COMEÇA AQUI</span>
      <span className="craque-stadium__season">TEMPORADA • {age} ANOS</span>
    </div>
    <div className="craque-stadium__jersey" aria-label={'Camisa ' + shirtNumber + ' ' + shirtLabel(name, shirtName)}>
      <svg viewBox="0 0 300 370" role="img" aria-label="Uniforme original verde e preto" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="shirtGlow" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#67ffd0"/>
            <stop offset="45%" stopColor="#0ca88b"/>
            <stop offset="100%" stopColor="#075b64"/>
          </linearGradient>
          <linearGradient id="shirtSleeves" x1="0" x2="1"><stop stopColor="#11556a"/><stop offset="100%" stopColor="#092a3c"/></linearGradient>
          <filter id="shirtShadow"><feDropShadow dx="0" dy="13" stdDeviation="12" floodOpacity=".6"/></filter>
        </defs>
        <g filter="url(#shirtShadow)">
          <path d="M94 30 116 16 Q150 36 184 16 L206 30 263 65 291 145 237 172 209 130 218 345 Q150 358 82 345 L91 130 63 172 9 145 37 65 Z" fill="url(#shirtGlow)" stroke="#b4fff3" strokeWidth="2"/>
          <path d="M94 30 37 65 9 145 63 172 91 130 Z M206 30 263 65 291 145 237 172 209 130 Z" fill="url(#shirtSleeves)"/>
          <path d="M116 16 Q150 65 184 16 L174 43 Q150 69 126 43 Z" fill="#081827"/>
          <path d="M82 345 Q150 358 218 345" fill="none" stroke="#062e3a" strokeWidth="9"/>
          <path d="M91 130 82 345 M209 130 218 345" stroke="#e5fff7" strokeOpacity=".14" strokeWidth="4"/>
          <path d="M114 64 114 326 M186 64 186 326" stroke="#001e2a" strokeOpacity=".17" strokeWidth="5"/>
          <path d="M87 60 101 52 112 67 98 84 83 76 Z" fill="#052c3a" stroke="#a7fff0" strokeWidth="2"/>
          <path d="M94 61 99 71 91 71 Z" fill="#22e6a0"/>
        </g>
        <text x="150" y="132" textAnchor="middle" fontFamily="Arial, sans-serif" fill="#ecfff9" stroke="#00494b" strokeWidth="1" paintOrder="stroke" fontSize="21" fontWeight="900" letterSpacing="2" textLength={Math.min(175,Math.max(65,shirtLabel(name,shirtName).length*13))} lengthAdjust="spacingAndGlyphs">{shirtLabel(name,shirtName).toLocaleUpperCase('pt-BR')}</text>
        <text x="150" y="276" textAnchor="middle" fontFamily="Arial, sans-serif" fill="#effffb" stroke="#08635b" strokeWidth="4" paintOrder="stroke" fontSize="112" fontWeight="900">{shirtNumber}</text>
        <text x="150" y="309" textAnchor="middle" fontFamily="Arial, sans-serif" fill="#d5fff1" fontSize="11" fontWeight="800" letterSpacing="3">VIDA DE CRAQUE</text>
      </svg>
    </div>
    <div className="craque-stadium__card">
      <span>SEU ATLETA</span>
      <strong>{name.trim() || 'Novo craque'}</strong>
      <small>{position} <i>•</i> {foot === 'Ambidestro' ? 'Duas pernas' : 'Perna ' + foot.toLocaleLowerCase('pt-BR')} <i>•</i> {group}</small>
      <em>{club}</em>
    </div>
    <div className="craque-stadium__ball" aria-hidden="true">⚽</div>
  </section>
})

export function CareerIdentity({career}:{career: Career}) {
  return <div className="craque-identity">
    <StadiumScene name={career.name} shirtName={career.shirtName || career.name} shirtNumber={career.shirtNumber || 10} position={career.position} foot={career.dominantFoot || 'Direita'} age={career.age} club={career.club} compact/>
  </div>
}
