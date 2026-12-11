import type { Career } from './engine'
import { leagueStandings } from './league-standings'
import { validNationalCampaign } from './national-competitions'
import { nationalTeamName } from './national-teams'
import './season-league-table.css'

/** The calendar displays only the club's recorded final position, not a full table. */
export default function SeasonPositionSummary({career}:{career:Pick<Career,'seasonReports'|'club'>}){
 const report=(career.seasonReports??[]).slice().reverse().find(row=>row.club===career.club&&row.leagueTable)
 const snapshot=report?.leagueTable
 if(!report||!snapshot)return null
 const rows=leagueStandings(snapshot)
 const position=rows.findIndex(row=>row.club===career.club)+1
 if(position<1)return null
 return <p className="vc-season-verdict">{career.club} em <strong>{position}º de {rows.length}</strong> na {snapshot.league} · Temporada {report.season}</p>
}

/** The selection archive remains accessible from the club screen, separate from league placement. */
export function NationalCampaignArchive({career}:{career:Pick<Career,'seasonReports'>}){
 const campaigns=(career.seasonReports??[]).flatMap(report=>validNationalCampaign(report.nationalCampaign)?
  [{season:report.season,campaign:report.nationalCampaign}]:[])
 if(!campaigns.length)return null
 return <section className="vc-panel vc-season-international" aria-label="Campanhas pela seleção">
  <h3>Campanhas pela seleção</h3>
  {[...campaigns].reverse().map(({season,campaign})=><details key={season}>
   <summary>Temporada {season} · {nationalTeamName(campaign.country)} · {campaign.tournament}</summary>
   <p><strong>{campaign.result}</strong> · {campaign.matches.filter(m=>m.played).length} jogo(s) do atleta</p>
   <ul>{campaign.matches.map((m,i)=><li key={i}><strong>{m.stage}</strong> · {campaign.country} {m.we} × {m.they} {m.opponent}
    {m.penalties&&<> · {m.penalties==='win'?'Vitória':'Derrota'} nos pênaltis</>}
    {!m.played?' · Não entrou':m.scored?' · Você marcou':null}</li>)}</ul>
  </details>)}
  <small>Os resultados pela seleção são separados dos números do clube.</small>
 </section>
}
