import type {ClubLeagueInputs,ConfirmedSpotlight} from './club-league-status'
import {clubLeagueStatus} from './club-league-status'
import './club-league-status.css'

export default function ClubLeagueStatus({career,compact=false,confirmed}:{career:ClubLeagueInputs;compact?:boolean;confirmed?:ConfirmedSpotlight}){
 const view=clubLeagueStatus(career,confirmed)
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
  {view.margin&&(view.banner?.tone==='bad'||view.banner?.tone==='warning')&&<p className="vc-club-league-run-in">
   <strong>{view.margin.points===0?'Empate em pontos no corte':
    view.margin.type==='above'?'Folga de '+view.margin.points+' '+(view.margin.points===1?'ponto':'pontos'):
    'Faltaram '+(view.margin.points+1)+' '+(view.margin.points===0?'ponto':'pontos')+' para superar o corte em pontos'}</strong>
   {!compact&&<span> · T{view.season}. A última vaga segura fechou com {view.margin.cutPoints} pts após {view.margin.games} jogos. É referência histórica, não a meta desta temporada.</span>}
  </p>}
  {view.nextFixture&&<p className="vc-club-league-run-in">
   <strong>Jogo em destaque: {view.nextFixture.opponent}</strong>{!compact&&<span> · T{view.nextFixture.season}. {view.nextFixture.kind==='cup'?
    'É pela copa; o placar não acrescenta pontos na liga.':
    'Pela liga: vencer vale 3 pontos; empatar vale 1. Os demais resultados do calendário ainda precisam ser fechados.'}</span>}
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
