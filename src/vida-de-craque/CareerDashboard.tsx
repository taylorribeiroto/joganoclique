import { useState } from 'react'
import type { Career } from './engine'
import { careerBadges } from './progression'

const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n)
type Tab='temporadas'|'trofeus'|'marcos'
export default function CareerDashboard({career}:{career:Career}){
  const [tab,setTab]=useState<Tab>('temporadas')
  const latest=career.seasonReports?.at(-1)
  const badges=careerBadges(career)
  const reports=career.seasonReports||[]
  const titles=reports.flatMap(r=>r.competitions.filter(c=>c.champion).map(c=>({season:r.season,name:c.name})))
  return <section className="rounded-2xl border border-emerald-400/20 bg-[#101b2c] p-4 sm:p-5" aria-label="Central da carreira">
    <p className="text-[10px] tracking-[.2em] font-black text-emerald-300">CENTRAL DO CRAQUE</p>
    <h2 className="text-lg font-black mt-1">Sua história no futebol</h2>
    <p className="mt-2 text-xs text-slate-400">Categorias de base, conquistas, seleção e legado. Cada temporada conta.</p>
    {latest?<div className="mt-4 rounded-xl bg-gradient-to-br from-emerald-900/40 to-indigo-950/45 border border-emerald-400/25 p-3">
      <span className="text-xs font-black text-emerald-300">TEMPORADA {latest.season} · {latest.stage}</span>
      <p className="font-extrabold mt-1 text-base">{latest.headline}</p>
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div><small className="text-slate-400 block">Minutos</small><strong>{latest.minutes.toLocaleString('pt-BR')}</strong></div>
        <div><small className="text-slate-400 block">Nota média</small><strong>{latest.averageRating.toFixed(1)}</strong></div>
        <div><small className="text-slate-400 block">Seleção</small><strong>{latest.calledUp?'Convocado':'—'}</strong></div>
      </div>
    </div>:<div className="mt-4 rounded-xl bg-white/[.04] p-3 text-sm text-slate-300">Você ainda está construindo a primeira temporada. Conquiste espaço e evolua para o profissional.</div>}
    <div className="mt-4 flex gap-2 flex-wrap" role="tablist" aria-label="Detalhes da carreira">
      {([{id:'temporadas',name:'Temporadas'},{id:'trofeus',name:'Troféus'},{id:'marcos',name:'Marcos'}] as const).map(t=>
        <button type="button" role="tab" aria-selected={tab===t.id} key={t.id} onClick={()=>setTab(t.id)}
          className={'text-xs font-bold rounded-lg px-3 py-2 min-h-10 border transition-colors '+(tab===t.id?'text-emerald-300 bg-emerald-400/10 border-emerald-300/50':'border-white/10 text-slate-300 hover:border-emerald-300/30')}>{t.name}</button>)}
    </div>
    {tab==='temporadas'&&<div role="tabpanel" className="mt-3">
      {reports.length===0?<p className="text-xs text-slate-500">Seu histórico aparecerá aqui após a primeira temporada.</p>:
      <div className="max-h-64 overflow-auto space-y-2">{[...reports].reverse().map(r=><div key={r.season} className="rounded-lg bg-white/[.035] border border-white/10 p-3">
        <div className="flex justify-between gap-2"><strong className="text-sm">Temporada {r.season} · {r.club}</strong><span className="text-xs text-emerald-300">{r.averageRating.toFixed(1)}</span></div>
        <span className="text-xs text-slate-400">{r.stage} · {r.minutes.toLocaleString('pt-BR')} min · {r.squadRole==='titular'?'Titular':r.squadRole==='reserva'?'Reserva':'Disputa por vaga'}</span>
        <div className="text-xs text-slate-300 mt-1">{r.competitions.map(c=>c.name+': '+c.result).join(' · ')}</div>
        {r.awards.length>0&&<div className="text-xs text-amber-300 mt-1">★ {r.awards.join(' · ')}</div>}
      </div>)}</div>}
    </div>}
    {tab==='trofeus'&&<div role="tabpanel" className="mt-3">
      <p className="text-xs text-slate-300 mb-2">Conquistas registradas: <strong>{titles.length}</strong> · Prêmios individuais: <strong>{career.awards?.length||0}</strong></p>
      <div className="max-h-60 overflow-auto space-y-2">{titles.length>0?[...titles].reverse().map((x,i)=><div key={i} className="rounded-lg border border-amber-400/15 bg-amber-400/[.05] p-2 text-sm">🏆 {x.name} <span className="text-slate-400 text-xs">· Temporada {x.season}</span></div>):<p className="text-xs text-slate-500">Ainda não há títulos. Suas decisões influenciam novas chances.</p>}
      </div>
    </div>}
    {tab==='marcos'&&<div role="tabpanel" className="mt-3 max-h-60 overflow-auto space-y-2">
      {(career.milestones||[]).length>0?[...(career.milestones||[])].reverse().map((m,i)=><div key={i} className="border-l-2 border-emerald-400/50 pl-3 py-1">
        <strong className="text-sm block">{m.title}</strong><span className="text-xs text-slate-400">{m.age} anos · {m.detail}</span>
      </div>):<p className="text-xs text-slate-500">Sua primeira conquista aparecerá ao completar uma temporada.</p>}
    </div>}
    {badges.length>0&&<div className="mt-4 pt-3 border-t border-white/10"><p className="text-xs font-black text-emerald-300 mb-2">MEDALHAS DA CARREIRA</p><div className="flex flex-wrap gap-2">{badges.map(b=><span key={b} className="text-[11px] px-2 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20">{b}</span>)}</div></div>}
    <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
      <span className="block">Nacionalidade: <strong className="text-white">{career.nationality||'Brasil'}</strong></span>
      <span className="block mt-1">Convocações: <strong className="text-white">{career.nationalCaps||0}</strong></span>
      <span className="block mt-1">Patrimônio acumulado: <strong className="text-white">{money(career.money)}</strong></span>
      {career.postCareer&&<span className="block mt-1 text-emerald-300 font-bold">Pós-carreira: {career.postCareer}</span>}
    </div>
  </section>
}
