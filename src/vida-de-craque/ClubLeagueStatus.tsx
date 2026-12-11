import type {ClubLeagueInputs} from './club-league-status'
import {clubLeagueStatus} from './club-league-status'
import './club-league-status.css'

export default function ClubLeagueStatus({career,compact=false}:{career:ClubLeagueInputs;compact?:boolean}){
 const view=clubLeagueStatus(career)
 return <section className="vc-club-league-status" data-compact={compact||undefined} aria-label="Situação do clube na liga">
  <header><span>Situação do clube</span><h3>{view.club}</h3></header>
  <dl>
   <div><dt>{view.inProgress?'Liga atual':'Última liga do clube'}</dt><dd>{view.league??'Não registrada'}</dd></div>
   {view.season!==undefined&&<div><dt>Posição final · T{view.season}</dt>
    <dd>{view.position!==undefined?view.position+'º'+(view.total?' de '+view.total:''):'Não registrada'}</dd>
    {view.reportLeague&&<small>{view.reportLeague}</small>}
   </div>}
  </dl>
  {view.banner&&<p className="vc-club-league-verdict" data-tone={view.banner.tone}>
   <strong>{view.banner.label}</strong>{!compact&&<> <span>{view.banner.detail}</span></>}
  </p>}
  {view.continental&&<p className="vc-club-league-continental">
   <strong>{view.continental.champion?'Título continental':'Participação continental'}</strong>{!compact&&<> · {view.continental.name} (T{view.season})</>}
  </p>}
  {(view.inProgress||view.season===undefined)&&<p className="vc-club-league-note">{compact?
   (view.season===undefined?'Sem temporada encerrada neste clube.':'Posição da temporada atual só após a simulação.'):
   <>{view.season===undefined?'Ainda não há temporada encerrada registrada para este clube. ':
    view.inProgress?'Os dados acima são do último fechamento registrado neste clube. ':''}
    {view.inProgress?'A posição da temporada atual aparece quando a simulação termina.':''}</>}</p>}
 </section>
}
