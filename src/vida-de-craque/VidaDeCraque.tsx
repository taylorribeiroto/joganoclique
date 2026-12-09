import { useEffect, useState } from 'react'
import { ArrowLeft, Award, BookOpen, ChevronRight, Coins, Heart, RotateCcw, ShieldCheck, Sparkles, Trophy, Zap } from 'lucide-react'
import { createCareer, currentEvent, decide, MODES, SAVE_KEY, totalSteps, validCareer, type Career, type Mode, type Stat } from './engine'
const statNames: Record<Stat,string> = {talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Reputação',familia:'Família',disciplina:'Disciplina'}
const colors: Record<Stat,string>={talento:'#22e6a0',fisico:'#38bdf8',mental:'#c084fc',reputacao:'#fbbf24',familia:'#fb7185',disciplina:'#a3e635'}
const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n)
function readSave(): Career|null { try {const raw=localStorage.getItem(SAVE_KEY); if(!raw)return null; const data:unknown=JSON.parse(raw);return validCareer(data)?data:null}catch{return null} }
function StatCard({title,value,color}:{title:string;value:number;color:string}){return <div className="rounded-xl bg-white/[.035] border border-white/10 p-3"><div className="flex items-center justify-between text-xs font-bold text-slate-200"><span>{title}</span><span>{value}</span></div><div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{width:value+'%',backgroundColor:color}}/></div></div>}
export default function VidaDeCraque({goHome}:{goHome:()=>void}){
 const [career,setCareer]=useState<Career|null>(readSave)
 const [name,setName]=useState('')
 const [position,setPosition]=useState('Atacante')
 const [mode,setMode]=useState<Mode>('rapido')
 const [confirmReset,setConfirmReset]=useState(false)
 const [historyOpen,setHistoryOpen]=useState(false)
 useEffect(()=>{
   const title='Vida de Craque — Simulador de Carreira de Futebol Grátis | Joga no Clique'
   const description='Viva a carreira de um jogador de futebol: decisões, contratos, títulos e legado. Jogue grátis sem cadastro.'
   document.title=title
   for(const [selector,attribute,value] of [
     ['meta[name="description"]','content',description],
     ['meta[name="robots"]','content','index,follow'],
     ['meta[property="og:title"]','content',title],
     ['meta[property="og:description"]','content',description],
   ]){
     let el=document.head.querySelector(selector)
     if(!el){el=document.createElement('meta');document.head.appendChild(el)}
     el.setAttribute(attribute,value)
   }
   let canonical=document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement|null
   if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}
   canonical.href=new URL('vida-de-craque/',import.meta.env.VITE_SITE_URL || 'https://joganoclique.top/').href
 },[])
 useEffect(()=>{try{if(career)localStorage.setItem(SAVE_KEY,JSON.stringify(career));else localStorage.removeItem(SAVE_KEY)}catch{/* private browsing or storage quota */}},[career])
 const start=()=>{setCareer(createCareer(name,position,mode));setConfirmReset(false)}
 const reset=()=>{setCareer(null);setConfirmReset(false);setHistoryOpen(false)}
 const steps=career?totalSteps(career):0
 const event=career&&!career.completed?currentEvent(career):null
 const stats=career?.stats
 return <main className="w-full max-w-6xl mx-auto pb-20 text-slate-100" aria-label="Vida de Craque">
   <button type="button" onClick={goHome} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-5 min-h-11"><ArrowLeft size={18}/> Voltar ao Joga no Clique</button>
   <header className="relative overflow-hidden rounded-[28px] border border-emerald-400/30 bg-[radial-gradient(ellipse_at_top_right,rgba(34,230,160,.22),transparent_55%),linear-gradient(120deg,#15273a,#0c1425)] p-6 sm:p-10 mb-6">
     <div className="relative z-10"><span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 px-3 py-1 text-xs font-extrabold tracking-wide"><Trophy size={14}/> SIMULADOR DE VIDA NO FUTEBOL</span>
     <h1 className="text-4xl sm:text-6xl font-black tracking-tight mt-4 leading-tight">VIDA DE <span className="text-[#22E6A0]">CRAQUE</span></h1>
     <p className="text-lg sm:text-xl text-slate-200 mt-2">Cada escolha escreve sua história.</p>
     <p className="max-w-xl mt-4 text-sm text-slate-300 leading-relaxed">Da base à aposentadoria: talento abre portas, mas suas decisões constroem o legado. Uma carreira diferente a cada partida.</p></div>
     <div aria-hidden="true" className="absolute right-[-40px] top-[-50px] text-[210px] opacity-[.09] select-none">⚽</div>
   </header>
   {!career ? <div className="grid lg:grid-cols-[1fr_1.2fr] gap-5">
    <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5 sm:p-7">
      <h2 className="text-2xl font-black mb-1">Crie seu jogador</h2><p className="text-slate-400 text-sm mb-6">Sem conta. Sem custo. Progresso neste aparelho.</p>
      <label className="block text-sm font-bold mb-2" htmlFor="craque-name">Nome do craque</label>
      <input id="craque-name" maxLength={32} autoComplete="off" value={name} onChange={e=>setName(e.target.value)} placeholder="Como seu craque será chamado?" className="w-full min-h-12 bg-[#0a1120] border border-white/20 rounded-xl px-4 mb-5 outline-none focus:border-emerald-400"/>
      <label className="block text-sm font-bold mb-2" htmlFor="craque-position">Posição</label>
      <select id="craque-position" value={position} onChange={e=>setPosition(e.target.value)} className="w-full min-h-12 bg-[#0a1120] border border-white/20 rounded-xl px-4 mb-5">
        {['Atacante','Meia','Defensor','Goleiro'].map(p=><option key={p}>{p}</option>)}
      </select>
      <div className="flex gap-2 text-sm text-slate-400"><ShieldCheck size={18} className="shrink-0 text-[#22E6A0]"/> Os dados ficam somente neste navegador. Não enviamos seu nome para servidores.</div>
    </section>
    <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5 sm:p-7"><h2 className="text-2xl font-black mb-5">Escolha seu ritmo</h2>
    <div className="space-y-3" role="radiogroup" aria-label="Modo de jogo">{MODES.map(m=><button key={m.id} role="radio" aria-checked={mode===m.id} onClick={()=>setMode(m.id)} className={`w-full min-h-20 flex items-center justify-between text-left gap-4 p-4 rounded-xl border transition-colors ${mode===m.id?'bg-emerald-400/10 border-[#22E6A0]':'border-white/10 bg-white/[.03] hover:border-white/30'}`}><span><strong className="block text-lg">{m.name}</strong><span className="text-slate-400 text-sm">{m.detail} · {m.steps} decisões</span></span><span className={`w-5 h-5 rounded-full border-2 shrink-0 ${mode===m.id?'border-[#22E6A0] bg-[#22E6A0]':'border-white/40'}`}/></button>)}</div>
    <button onClick={start} className="mt-6 w-full bg-[#22E6A0] hover:bg-emerald-300 text-[#08130f] font-black rounded-xl min-h-14 text-lg inline-flex items-center justify-center gap-2">Começar minha história <ChevronRight/></button>
    </section></div> : <>
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5" aria-label="Dados da carreira">
        {[
          {label:'Temporada',value:`${career.age} anos`,icon:<BookOpen size={18}/>},
          {label:'Clube',value:career.club,icon:<ShieldCheck size={18}/>},
          {label:'Patrimônio',value:money(career.money),icon:<Coins size={18}/>},
          {label:'Títulos',value:String(career.trophies),icon:<Trophy size={18}/>}
        ].map(x=><div key={x.label} className="rounded-2xl border border-white/10 bg-[#141b2d] p-4"><div className="text-[#22E6A0] mb-2">{x.icon}</div><div className="text-xs text-slate-400 font-bold">{x.label}</div><div className="text-lg font-extrabold break-words">{x.value}</div></div>)}
      </section>
      <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-5">
        <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5 sm:p-7">
          <div className="flex justify-between gap-3 items-center mb-3 text-sm text-slate-300"><span className="font-extrabold">{career.name} · {career.position}</span><span>{career.phase}/{steps} escolhas</span></div>
          <div className="h-2 rounded-full bg-white/10 mb-8 overflow-hidden" role="progressbar" aria-label="Progresso da carreira" aria-valuenow={career.phase} aria-valuemin={0} aria-valuemax={steps}><div className="h-full bg-[#22E6A0] rounded-full" style={{width:(100*career.phase/steps)+'%'}}/></div>
          {career.completed ? <div className="text-center py-7"><Award size={56} className="mx-auto text-amber-300"/><p className="mt-4 text-xs font-black text-emerald-300 tracking-widest">FIM DE CARREIRA • LEGADO DEFINIDO</p><h2 className="text-3xl sm:text-4xl font-black mt-3">{career.legacy}</h2><p className="mt-4 text-slate-300">{career.name} encerrou a carreira com {career.goals} gols, {career.assists} assistências e {career.trophies} títulos. A trajetória foi escrita por {career.phase} escolhas.</p><button className="min-h-12 mt-8 px-6 rounded-xl bg-[#22E6A0] text-slate-950 font-black" onClick={reset}>Viver outra história</button></div>
          :event&&<><div className="inline-flex gap-2 text-emerald-300 items-center text-xs font-black uppercase tracking-wide mb-3"><Zap size={16}/> Decisão {career.phase+1} · {career.age} anos</div><h2 className="text-3xl sm:text-4xl font-black leading-tight">{event.title}</h2><p className="text-slate-300 mt-4 mb-7 text-base leading-relaxed">{event.story}</p>
            <div className="space-y-3" aria-label="Suas escolhas">{event.choices.map((choice,i)=><button key={i} type="button" onClick={()=>setCareer(prev=>prev?decide(prev,i):prev)} className="w-full text-left rounded-xl border border-white/10 bg-[#10182a] hover:bg-emerald-400/10 hover:border-[#22E6A0] focus-visible:border-[#22E6A0] p-4 min-h-20 flex items-center justify-between gap-4 transition-colors"><span><span className="font-extrabold text-base block">{choice.label}</span><span className="text-sm text-slate-400 mt-1 block">{choice.description}</span></span><ChevronRight size={20} className="shrink-0 text-emerald-300"/></button>)}</div>
            <p className="text-xs text-slate-500 mt-5">Escolhas podem trazer riscos ocultos e consequências acumuladas. A carreira é salva automaticamente.</p>
          </>}
          <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button onClick={()=>setHistoryOpen(v=>!v)} className="min-h-11 text-sm text-slate-200 hover:text-white font-bold inline-flex items-center gap-2"><BookOpen size={17}/>{historyOpen?'Ocultar':'Ver'} diário de carreira</button>
            {!confirmReset?<button onClick={()=>setConfirmReset(true)} className="min-h-11 text-sm text-rose-300 hover:text-rose-200 font-bold inline-flex items-center gap-2"><RotateCcw size={17}/> Recomeçar</button>:<div className="flex items-center gap-2"><span className="text-sm">Apagar progresso?</span><button onClick={reset} className="rounded-lg bg-rose-600 px-3 py-2 min-h-11 font-bold">Sim, apagar</button><button onClick={()=>setConfirmReset(false)} className="rounded-lg border border-white/20 px-3 py-2 min-h-11">Cancelar</button></div>}
          </div>
          {historyOpen&&<ol className="mt-5 space-y-3 max-h-[380px] overflow-auto" aria-label="Diário de decisões">{[...career.history].reverse().map((h,i)=><li key={i} className="border-l-2 border-emerald-400/50 pl-3 text-sm"><span className="text-slate-400">{h.age} anos · {h.title}</span><strong className="block">{h.choice}</strong><span className="text-emerald-200">{h.outcome}</span></li>)}</ol>}
        </section>
        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5"><h2 className="text-lg font-black flex items-center gap-2 mb-4"><Sparkles size={19} className="text-emerald-300"/> Atributos</h2><div className="grid grid-cols-2 gap-3">{stats&& (Object.keys(statNames) as Stat[]).map(s=><StatCard key={s} title={statNames[s]} value={stats[s]} color={colors[s]}/>)}</div></section>
          <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5"><h2 className="text-lg font-black flex items-center gap-2 mb-3"><Trophy className="text-amber-300" size={20}/> Números da carreira</h2><div className="grid grid-cols-2 gap-y-4 text-sm"><div><span className="text-slate-400 block">Gols</span><strong className="text-2xl">{career.goals}</strong></div><div><span className="text-slate-400 block">Assistências</span><strong className="text-2xl">{career.assists}</strong></div><div><span className="text-slate-400 block">Lesões</span><strong className="text-2xl">{career.injuries}</strong></div><div><span className="text-slate-400 block">Fama</span><strong className="text-2xl">{career.fame}</strong></div></div></section>
          <div className="text-xs flex gap-2 text-slate-400 px-1"><Heart size={16} className="shrink-0"/> Jogo fictício. Clubes e acontecimentos inventados. Nenhuma compra ou conexão obrigatória.</div>
        </aside>
      </div>
    </>}
 </main>
}
