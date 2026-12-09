import { useState } from 'react'
import type { Career } from './engine'
import { matchChoices, matchMoments, type Fixture, type MatchChoice, type Result } from './matches'
import './match.css'

const scoreText=(a:number,b:number)=>a+' : '+b
export function MatchPanel({career,onChoose}:{career:Career;onChoose:(choice:MatchChoice)=>void}) {
  const f=career.pendingFixture!
  const moment=matchMoments[Math.min(2,f.moment)]
  const [view,setView]=useState<'campo'|'tabela'>('campo')
  const ordered=[...f.standings].sort((a,b)=>b.points-a.points||(b.goals-b.conceded)-(a.goals-a.conceded))
  return <div className="craque-match" aria-label="Partida de futebol interativa">
    <div className="craque-match-head">
      <span className="craque-kicker">● AO VIVO · RODADA {f.round} · TEMPORADA {f.season}</span>
      <strong>{moment.minute}'</strong>
    </div>
    <h2 className="text-2xl sm:text-3xl font-black mt-4">Dia de jogo!</h2>
    <p className="text-slate-300 mt-1">Suas decisões táticas mudam o placar. Vença, empate ou aprenda com a derrota.</p>
    <div className="craque-scoreboard" aria-live="polite">
      <div className="craque-team"><span className="craque-crest">★</span><strong>{f.club}</strong></div>
      <div className="craque-score"><div>{scoreText(f.scoreUs,f.scoreThem)}</div><small>PLACAR</small></div>
      <div className="craque-team"><span className="craque-crest craque-crest-away">◆</span><strong>{f.opponent}</strong></div>
    </div>
    <div className="craque-tabs" role="group" aria-label="Visão da partida">
      <button type="button" aria-pressed={view==='campo'} onClick={()=>setView('campo')}>⚽ Campo & lances</button>
      <button type="button" aria-pressed={view==='tabela'} onClick={()=>setView('tabela')}>🏆 Classificação</button>
    </div>
    {view==='campo'?<div className="craque-match-field" aria-label="Ilustração tática do campo">
      <div className="craque-field-markings"><div className="craque-midline"/><div className="craque-center-circle"/><div className="craque-box left"/><div className="craque-box right"/></div>
      <div className="craque-ball-marker" style={{left:(30+f.moment*20)+'%',top:(35+f.moment%2*25)+'%'}}>⚽</div>
      <span className="craque-field-label">MANDANTE</span><span className="craque-field-label">VISITANTE</span>
    </div>:<LeagueTable fixture={f}/>}
    <div className="craque-timeline" aria-live="polite">
      <strong className="text-sm">Narração da partida</strong>
      {f.line.length===0?<p className="text-slate-400 text-sm">O árbitro apita. A torcida espera sua primeira jogada...</p>:
        <ol className="space-y-2 mt-2">{f.line.map((e,i)=><li key={i} className="text-sm"><b className={e.kind==='goal'?'text-[#43ffac]':'text-amber-300'}>{e.minute}'</b> {e.text}</li>)}</ol>}
    </div>
    <div className="craque-moment">
      <span className="craque-kicker">MOMENTO {f.moment+1} DE 3</span>
      <h3 className="font-black text-xl mt-2">{moment.title}</h3>
      <p className="text-slate-300 text-sm mt-1 mb-4">{moment.story}</p>
      <div className="grid sm:grid-cols-3 gap-3">
        {matchChoices.map(choice=><button className="craque-tactic" type="button" key={choice.id} onClick={()=>onChoose(choice.id)}>
          <strong>{choice.label}</strong><small>{choice.detail}</small></button>)}
      </div>
    </div>
  </div>
}
export function LeagueTable({fixture}:{fixture:Fixture}){
  const rows=[...fixture.standings].sort((a,b)=>b.points-a.points||(b.goals-b.conceded)-(a.goals-a.conceded)||b.goals-a.goals)
  return <div className="overflow-x-auto craque-table-wrap"><table className="w-full text-sm">
    <thead><tr><th>Pos.</th><th>Clube</th><th>J</th><th>V</th><th>SG</th><th>Pts</th></tr></thead>
    <tbody>{rows.map((r,i)=><tr key={r.club} className={r.club===fixture.club?'craque-table-current':''}>
      <td>{i+1}</td><td className="text-left font-bold">{r.club}</td><td>{r.played}</td><td>{r.win}</td><td>{r.goals-r.conceded}</td><td className="font-black">{r.points}</td>
    </tr>)}</tbody>
  </table></div>
}
export function MatchHistory({matches}:{matches:Result[]}){
  if(matches.length===0)return null
  return <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5">
    <h2 className="text-lg font-black mb-3">🏟 Últimos jogos</h2>
    <ol className="space-y-2">{[...matches].reverse().slice(0,5).map(m=><li key={m.season} className="flex justify-between items-center gap-3 border-b border-white/10 pb-2 text-xs">
      <span className="text-slate-300">Temporada {m.season} · {m.opponent}</span>
      <strong className={m.points===3?'text-emerald-300':m.points===0?'text-rose-300':'text-amber-300'}>{m.scoreUs} × {m.scoreThem}</strong>
    </li>)}</ol>
  </section>
}
