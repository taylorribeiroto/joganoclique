import { careerShirtNumber } from './field-career.ts'
import { memo } from 'react'
import { positionInfo, shirtLabel, type Career, type Foot } from './engine'
import './stadium.css'
import PlayerJersey from './PlayerJersey'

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
      <PlayerJersey name={shirtLabel(name,shirtName)} number={shirtNumber}/>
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
    <StadiumScene name={career.name} shirtName={career.shirtName || career.name} shirtNumber={careerShirtNumber(career)} position={career.position} foot={career.dominantFoot || 'Direita'} age={career.age} club={career.club} compact/>
  </div>
}
