import {Flag} from 'lucide-react'
import type {Career} from './engine'
import {firstSeasonOutcome,firstSeasonRoleLine,isGuidedFirstSeason} from './career-first-season'
import './first-season.css'

export default function FirstSeasonBand({career,result=false,match=false}:{career:Career;result?:boolean;match?:boolean}){
 const recorded=result?firstSeasonOutcome(career):undefined
 const opening=isGuidedFirstSeason(career)
 if(!recorded&&!opening)return null
 if(recorded)return <aside className="vc-first-season" aria-label="Balanço da primeira temporada">
  <Flag size={17} aria-hidden="true"/><div><strong>3 de 3 · Primeira temporada concluída</strong>
   <p>{recorded.club} · {recorded.matches} {recorded.matches===1?'jogo':'jogos'}{recorded.minutes!==undefined?' · '+recorded.minutes+' min':''}
    {recorded.opponent&&recorded.participated!==undefined&&
     (recorded.participated?' · Jogou contra '+recorded.opponent+' no jogo em destaque.':' · Não entrou no jogo em destaque contra '+recorded.opponent+'.')}</p></div>
 </aside>
 const role=firstSeasonRoleLine(career)
 return <aside className="vc-first-season" aria-label="Caminho da primeira temporada">
  <Flag size={17} aria-hidden="true"/>
  <div><strong>{career.pendingRoleDecision?'1 de 3 · Conquiste espaço':match?'2 de 3 · Veja o jogo em destaque':'2 de 3 · Prepare sua oportunidade'}</strong>
   <p>{career.pendingRoleDecision?career.club+' · A escolha muda sua relação com a comissão.':role??career.club}</p></div>
 </aside>
}
