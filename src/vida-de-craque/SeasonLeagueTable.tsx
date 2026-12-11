import { useId, useMemo, useState } from 'react'
import type { Career } from './engine'
import { leagueStandings } from './league-standings'
import { validNationalCampaign } from './national-competitions'
import { nationalTeamName } from './national-teams'
import './season-league-table.css'

const columns=[['J','Jogos'],['V','Vitórias'],['E','Empates'],['D','Derrotas'],['GP','Gols pró'],['GC','Gols contra'],['SG','Saldo de gols'],['Pts','Pontos']] as const

/** The calendar is read-only; selecting a year neither advances it nor replaces any saved report. */
export default function SeasonLeagueTable({career}:{career:Pick<Career,'seasonReports'>}){
 const id=useId()
 const [selected,setSelected]=useState<number>()
 const reports=career.seasonReports??[]
 const latest=reports.at(-1)
 const report=reports.find(r=>r.season===selected)??latest
 const table=report?.leagueTable
 const rows=useMemo(()=>table?leagueStandings(table):[],[table])
 const campaign=report?.nationalCampaign
 const international=validNationalCampaign(campaign)?campaign:undefined
 const athleteRow=rows.findIndex(row=>row.club===report?.club)
 return <section className="vc-panel vc-season-league" aria-labelledby={id+'-title'}>
  <header className="vc-season-league-header">
   <div><span>CALENDÁRIO • RESULTADOS SIMULADOS</span><h3 id={id+'-title'}>Classificação da temporada</h3></div>
   {report&&<label htmlFor={id+'-season'}>Temporada <select id={id+'-season'} value={report.season} onChange={e=>setSelected(Number(e.target.value))}>
    {[...reports].reverse().map(r=><option key={r.season} value={r.season}>{r.season} · {r.club}</option>)}
   </select></label>}
  </header>
  {!report?<p>Dispute uma temporada para ver a classificação final da liga.</p>:
   !table||!rows.length?<p>O relatório antigo desta temporada não guardou a tabela completa. O resultado original foi preservado.</p>:<>
    <p className="vc-season-verdict"><strong>{table.league}</strong> · {report.club} em {athleteRow+1}º · {table.outcome}</p>
    {table.featured&&<p className="vc-season-spotlight">Placar em destaque incluído: <strong>{report.club} {table.featured.we} × {table.featured.they} {table.featured.opponent}</strong>.</p>}
    <div className="vc-season-league-scroll" tabIndex={0} role="region" aria-label="Tabela completa; deslize para ver as colunas">
     <table>
      <caption className="sr-only">Classificação final da {table.league} · Temporada {report.season}</caption>
      <thead><tr><th scope="col" aria-label="Posição">#</th><th scope="col">Clube</th>{columns.map(([abbr,long])=><th key={abbr} scope="col"><abbr title={long}>{abbr}</abbr></th>)}</tr></thead>
      <tbody>{rows.map((row,i)=><tr key={row.club} className={row.club===report.club?'vc-season-my-club':''}>
       <td>{i+1}</td><th scope="row">{row.club}{row.club===report.club&&<span className="sr-only">, seu clube nesta temporada</span>}</th>
       <td>{row.played}</td><td>{row.win}</td><td>{row.draw}</td><td>{row.loss}</td><td>{row.goals}</td><td>{row.conceded}</td><td>{row.goals-row.conceded}</td><td><strong>{row.points}</strong></td>
      </tr>)}</tbody>
     </table>
    </div>
    <small>Inclui os clubes cadastrados nesta liga. A classificação é simulada, não é a tabela real.</small>
   </>}
  {international&&<section className="vc-season-international" aria-label="Campanha pela seleção">
   <h4>{international.tournament} · {nationalTeamName(international.country)}</h4>
   <p><strong>{international.result}</strong> · {international.matches.filter(m=>m.played).length} jogo(s) do atleta, {international.matches.filter(m=>m.scored).length} gol(s)</p>
   <details><summary>Ver os placares da seleção</summary>
    <ul>{international.matches.map((m,i)=><li key={i}><strong>{m.stage}</strong> · {international.country} {m.we} × {m.they} {m.opponent}
     {m.penalties&&<> · {m.penalties==='win'?'Vitória':'Derrota'} nos pênaltis</>}
     {!m.played?' · Não entrou':m.scored?' · Você marcou':null}
    </li>)}</ul>
   </details>
   <small>Partidas, gols e títulos da seleção não são somados aos números do clube.</small>
  </section>}
 </section>
}
