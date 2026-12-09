import { CraqueCrest } from './CareerHub'
import type { Result } from './matches'
import './match.css'

// Os jogos são simulados pelo motor. Este painel é só o arquivo de resultados;
// não existe controle de bola, tática ou partida manual.
export function MatchHistory({matches}:{matches:Result[]}){
  if(matches.length===0)return <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5">
    <h2 className="text-lg font-black mb-2">📋 Histórico de temporadas</h2>
    <p className="text-xs text-slate-400">Ao terminar uma temporada, partidas, placares e estatísticas serão calculados automaticamente e aparecerão aqui.</p>
  </section>
  const latest=matches[matches.length-1]
  const wins=matches.filter(m=>m.points===3).length
  const goals=matches.reduce((sum,m)=>sum+m.scoreUs,0)
  return <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5" aria-label="Resultados simulados">
    <span className="text-xs tracking-widest text-emerald-300 font-black">ARQUIVO DA CARREIRA</span>
    <h2 className="text-lg font-black mt-1 mb-2">📋 Resultados automáticos</h2>
    <p className="text-xs text-slate-400 mb-4">Sem jogar cada partida: o desempenho do atleta, a titularidade e suas escolhas afetam a simulação.</p>
    <div className="grid grid-cols-3 gap-2 mb-4">
      <div className="rounded-xl bg-white/5 p-3"><span className="block text-xs text-slate-400">Temporadas</span><strong className="text-xl">{matches.length}</strong></div>
      <div className="rounded-xl bg-white/5 p-3"><span className="block text-xs text-slate-400">Vitórias</span><strong className="text-xl">{wins}</strong></div>
      <div className="rounded-xl bg-white/5 p-3"><span className="block text-xs text-slate-400">Gols do time</span><strong className="text-xl">{goals}</strong></div>
    </div>
    <div className="rounded-xl bg-emerald-400/[.06] border border-emerald-400/20 p-3 mb-4">
      <span className="text-xs font-bold text-emerald-300">ÚLTIMA TEMPORADA SIMULADA · {latest.season}</span>
      <div className="flex justify-between gap-3 items-center mt-1">
        <span className="flex items-center gap-2 text-sm text-slate-200"><CraqueCrest name={latest.opponent} size={26}/> Contra {latest.opponent}</span>
        <strong className="text-lg">{latest.scoreUs} × {latest.scoreThem}</strong>
      </div>
      <p className="text-xs text-slate-400 mt-1">{latest.points===3?'Vitória':latest.points===1?'Empate':'Derrota'} · {latest.playerGoals} gol(s) e {latest.playerAssists} assistência(s) do seu atleta neste confronto</p>
    </div>
    <h3 className="font-extrabold text-sm mb-3">Últimas temporadas</h3>
    <ol className="space-y-2">{[...matches].reverse().slice(0,5).map(m=><li key={m.season} className="flex justify-between items-center gap-3 border-b border-white/10 pb-2 text-xs">
      <span className="flex items-center gap-2 text-slate-300"><CraqueCrest name={m.opponent} size={22}/> Temporada {m.season} · {m.opponent}</span>
      <strong className={m.points===3?'text-emerald-300':m.points===0?'text-rose-300':'text-amber-300'}>{m.scoreUs} × {m.scoreThem}</strong>
    </li>)}</ol>
  </section>
}
