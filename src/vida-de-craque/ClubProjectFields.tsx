import type {Career,Offer} from './engine'
import {clubProjectPreview} from './club-project'

export default function ClubProjectFields({career,offer,windowSeason}:{career:Career;offer:Offer;windowSeason?:number}){
 const project=clubProjectPreview(windowSeason===undefined?career:{...career,pendingMarket: {season:windowSeason}},offer)
 if(!project)return null
 return <>
  <div><dt>Disputa pela vaga</dt><dd>{project.competition}</dd></div>
  <div><dt>Estilo tático do projeto</dt><dd>{project.style}<small>{project.demand} {project.fit} Confiança inicial: {project.trustAdjustment>0?'+':''}{project.trustAdjustment} pts pelo encaixe.</small></dd></div>
  {offer.kind!=='loan'&&!offer.id.startsWith('loan:')&&project.season<=24&&
   <div><dt>Compromisso de minutos</dt><dd>Meta de {project.promisedShare}% dos minutos disponíveis em T{project.season}.<small>Não garante titularidade. Se o clube ficar abaixo, peça uma revisão em Contratos.</small></dd></div>}
 </>
}
