import {effectivePosition} from './veteran-role'
import { careerShirtNumber } from './field-career.ts'
import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import AthletePortrait from './AthletePortrait'
import { validAthleteAppearance } from './athlete-appearance'
import { CraqueCrest } from './CareerHub'
import { playerOverall, positionInfo, type Career } from './engine'
import './current-player-card.css'

type Props={
 career:Career
 showDelta?:boolean
 variant?:'compact'|'profile'
}
const shortPosition:Record<ReturnType<typeof positionInfo>['name'],string>={
 Goleiro:'GOL',Zagueiro:'ZAG','Lateral direito':'LD','Lateral esquerdo':'LE',Volante:'VOL',
 'Meia central':'MC','Meia ofensivo':'MEI','Ponta direita':'PD','Ponta esquerda':'PE','Segundo atacante':'SA',
 'Meia esquerda':'ME','Meia direita':'MD','Meia defensivo':'MCD','Ala esquerdo':'ALE','Ala direito':'ALD',
 'Líbero':'LIB','Falso 9':'F9',Centroavante:'CA',
}
const portrait=import.meta.env.BASE_URL+'vida-de-craque-media/cover-career.webp'

export default function CurrentPlayerCard({career,showDelta=false,variant='compact'}:Props){
 const overall=playerOverall(career)
 const before=showDelta?career.previousOverall:undefined
 const change=before===undefined?undefined:overall-before
 const direction=change===undefined||change===0?'flat':change>0?'up':'down'
 const Trend=direction==='up'?TrendingUp:direction==='down'?TrendingDown:Minus
 const changeDescription=change===undefined?undefined:change===0?'Geral sem mudança':(change>0?'Geral subiu ':'Geral caiu ')+Math.abs(change)+(Math.abs(change)===1?' ponto':' pontos')
 const appearance=career.mode==='lenda'&&validAthleteAppearance(career.appearance)?career.appearance:undefined
 const position=positionInfo(effectivePosition(career)).name
 const profile=variant==='profile'
 return <section className={'vc-live-card vc-live-card--'+variant} aria-label="Carta atual do jogador" data-overall={overall}>
  <div className="vc-live-card-inner">
   <div className="vc-live-card-art" aria-hidden="true">
    {appearance?<AthletePortrait appearance={appearance} number={careerShirtNumber(career)}/>:<img alt="" src={portrait} width="768" height="1152" decoding="async"/>}
   </div>
   <div className="vc-live-card-grade" role="group" aria-label={`Geral atual: ${overall} de 99`}>
    <span aria-hidden="true">OVR ATUAL</span>
    <strong aria-hidden="true">{overall}</strong>
    {profile&&<><abbr title={position} aria-hidden="true">{shortPosition[position]}</abbr><span className="vc-live-card-crest" aria-hidden="true"><CraqueCrest name={career.club} size={32}/></span></>}
   </div>
   <div className="vc-live-card-identity">
    <strong>{career.name}</strong>
    <span className="vc-live-card-club">
     {!profile&&<span aria-hidden="true"><CraqueCrest name={career.club} size={20}/></span>}
     <span>{position} · {career.club}</span>
    </span>
    {profile&&<dl className="vc-live-card-attributes" aria-label="Atributos de jogo">
     <div><dt>Técnica</dt><dd>{career.stats.talento}</dd></div>
     <div><dt>Físico</dt><dd>{career.stats.fisico}</dd></div>
     <div><dt>Mental</dt><dd>{career.stats.mental}</dd></div>
    </dl>}
   </div>
   {change!==undefined&&<span className="vc-live-card-delta" data-direction={direction} role="img" aria-label={changeDescription} title={changeDescription}>
    <Trend size={14} aria-hidden="true"/><b aria-hidden="true">{change===0?'Igual':(change>0?'+':'−')+Math.abs(change)}</b>
   </span>}
  </div>
 </section>
}
