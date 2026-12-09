import { useEffect, useState } from 'react'
import { ArrowLeft, Award, BookOpen, ChevronRight, Coins, Heart, RotateCcw, ShieldCheck, Sparkles, Trophy, Zap } from 'lucide-react'
import { createCareer, currentEvent, decide, FEET, MODES, POSITIONS, finishAutomaticMatch, resolveMarket, resolveRoleDecision, roleName, ROLE_CHOICES, SAVE_KEY, totalSteps, validCareer, type Career, type Foot, type Mode, type Stat } from './engine'
import { CareerIdentity, StadiumScene } from './StadiumScene'
import CareerDashboard from './CareerDashboard'
import { POST_CAREERS, choosePostCareer } from './progression'
import { MatchHistory } from './MatchPanel'
import { COUNTRIES, leaguesForCountry, starterFive, clubById, clubsForLeague } from './clubs'
const statNames: Record<Stat,string> = {talento:'Técnica',fisico:'Físico',mental:'Mental',reputacao:'Reputação',familia:'Família',disciplina:'Disciplina'}
const colors: Record<Stat,string>={talento:'#22e6a0',fisico:'#38bdf8',mental:'#c084fc',reputacao:'#fbbf24',familia:'#fb7185',disciplina:'#a3e635'}
const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n)
function readSave(): Career|null { try {const raw=localStorage.getItem(SAVE_KEY); if(!raw)return null; const data:unknown=JSON.parse(raw);return validCareer(data)?finishAutomaticMatch(data):null}catch{return null} }
function StatCard({title,value,color}:{title:string;value:number;color:string}){return <div className="rounded-xl bg-white/[.035] border border-white/10 p-3"><div className="flex items-center justify-between text-xs font-bold text-slate-200"><span>{title}</span><span>{value}</span></div><div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{width:value+'%',backgroundColor:color}}/></div></div>}
export default function VidaDeCraque({goHome}:{goHome:()=>void}){
 const [career,setCareer]=useState<Career|null>(readSave)
 const [name,setName]=useState('')
 const [position,setPosition]=useState('Centroavante')
 const [country,setCountry]=useState('Brasil')
 const [league,setLeague]=useState('Brasileirão')
 const [clubPage,setClubPage]=useState(0)
 const [starterClubId,setStarterClubId]=useState<string>(starterFive('Brasil','Brasileirão')[0].id)
 const [nationality,setNationality]=useState('Brasil')
 const [shirtName,setShirtName]=useState('')
 const [shirtNumber,setShirtNumber]=useState(10)
 const [foot,setFoot]=useState<Foot>('Direita')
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
 const fiveClubs=starterFive(country,league,clubPage)
 const selectedClub=fiveClubs.find(c=>c.id===starterClubId)
 const selectCountry=(value:string)=>{
   const firstLeague=leaguesForCountry(value)[0]
   const firstFive=starterFive(value,firstLeague)
   setCountry(value);setLeague(firstLeague);setClubPage(0);setStarterClubId(firstFive[0]?.id||'')
 }
 const selectLeague=(value:string)=>{
   setLeague(value);setClubPage(0);setStarterClubId(starterFive(country,value)[0]?.id||'')
 }
 const rotateFive=()=>{
   const next=clubPage+1
   setClubPage(next);setStarterClubId(starterFive(country,league,next)[0]?.id||'')
 }
 const start=()=>{
   if(!selectedClub)return
   setCareer(createCareer(name,position,mode,undefined,shirtName,foot,shirtNumber,selectedClub.id,nationality));setConfirmReset(false)
 }
 const reset=()=>{setCareer(null);setConfirmReset(false);setHistoryOpen(false)}
 const steps=career?totalSteps(career):0
 const event=career&&!career.completed&&!career.pendingMarket&&!career.pendingFixture?currentEvent(career):null
 const stats=career?.stats
 return <main className="vida-craque-shell w-full max-w-6xl mx-auto pb-20 text-slate-100" aria-label="Vida de Craque">
   <button type="button" onClick={goHome} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-5 min-h-11"><ArrowLeft size={18}/> Voltar ao Joga no Clique</button>
   <header className="relative overflow-hidden rounded-[28px] border border-emerald-400/30 bg-[radial-gradient(ellipse_at_top_right,rgba(34,230,160,.22),transparent_55%),linear-gradient(120deg,#15273a,#0c1425)] p-6 sm:p-10 mb-6">
     <div className="relative z-10"><span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 px-3 py-1 text-xs font-extrabold tracking-wide"><Trophy size={14}/> SIMULADOR DE VIDA NO FUTEBOL</span>
     <h1 className="text-4xl sm:text-6xl font-black tracking-tight mt-4 leading-tight">VIDA DE <span className="text-[#22E6A0]">CRAQUE</span></h1>
     <p className="text-lg sm:text-xl text-slate-200 mt-2">Cada escolha escreve sua história.</p>
     <p className="max-w-xl mt-4 text-sm text-slate-300 leading-relaxed">Da base à aposentadoria: os jogos são simulados automaticamente. Você decide os rumos da carreira, os contratos e o legado.</p></div>
     <div aria-hidden="true" className="absolute right-[-40px] top-[-50px] text-[210px] opacity-[.09] select-none">⚽</div>
   </header>
   {!career ? <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-5 items-start">
     <div className="lg:sticky lg:top-5">
       <StadiumScene name={name} shirtName={shirtName} shirtNumber={shirtNumber} position={position} foot={foot} club={clubById(starterClubId)?.name || 'Clube de base'}/>
       <p className="text-xs text-center text-slate-500 mt-2">Seu uniforme muda instantaneamente enquanto você cria o craque.</p>
     </div>
     <section className="rounded-2xl border border-white/10 bg-[#101b2c] p-5 sm:p-7 shadow-xl shadow-black/20">
       <p className="text-xs text-emerald-300 font-black tracking-widest mb-2">CENTRO DE CRIAÇÃO</p>
       <h2 className="text-2xl sm:text-3xl font-black mb-1">Monte seu craque</h2>
       <p className="text-slate-400 text-sm mb-6">Defina sua identidade no gramado. Sem cadastro, grátis e com progresso salvo neste aparelho.</p>
       <div className="grid sm:grid-cols-2 gap-x-3">
         <div className="mb-4">
           <label className="block text-sm font-bold mb-2" htmlFor="craque-name">Nome do jogador</label>
           <input id="craque-name" maxLength={32} autoComplete="off" value={name} onChange={e=>setName(e.target.value)} placeholder="Ex.: Gabriel Silva" className="w-full min-h-12 bg-[#081321] border border-white/20 rounded-xl px-4 outline-none focus:border-emerald-400"/>
         </div>
         <div className="mb-4">
           <label className="block text-sm font-bold mb-2" htmlFor="craque-shirt">Nome na camisa</label>
           <input id="craque-shirt" maxLength={18} autoComplete="off" value={shirtName} onChange={e=>setShirtName(e.target.value)} placeholder="Ex.: GABRIEL 10" className="w-full min-h-12 bg-[#081321] border border-white/20 rounded-xl px-4 outline-none focus:border-emerald-400"/>
         </div>
       </div>
       <div className="grid sm:grid-cols-[minmax(0,1fr)_100px] gap-x-3">
         <div className="mb-4">
           <label className="block text-sm font-bold mb-2" htmlFor="craque-position">Sua posição</label>
           <select id="craque-position" value={position} onChange={e=>setPosition(e.target.value)} className="w-full min-h-12 bg-[#081321] border border-white/20 rounded-xl px-4">
             {['Defesa','Meio-campo','Ataque'].map(group=><optgroup key={group} label={group}>{POSITIONS.filter(p=>p.group===group).map(p=><option key={p.name} value={p.name}>{p.name}</option>)}</optgroup>)}
           </select>
         </div>
         <div className="mb-4">
           <label className="block text-sm font-bold mb-2" htmlFor="craque-number">Camisa nº</label>
           <input id="craque-number" type="number" inputMode="numeric" min={1} max={99} value={shirtNumber} onChange={e=>setShirtNumber(Math.min(99,Math.max(1,Math.round(Number(e.target.value))||1)))} className="w-full min-h-12 bg-[#081321] border border-white/20 rounded-xl px-3 outline-none focus:border-emerald-400"/>
         </div>
       </div>
       <section className="mb-6" aria-label="Escolha de país, liga e time de base">
         <div className="flex items-center gap-2 mb-3">
           <span className="text-xs font-black text-emerald-300 tracking-wider">01 PAÍS</span>
           <span className="text-xs text-slate-500">→</span>
           <span className="text-xs font-black text-emerald-300 tracking-wider">02 LIGA</span>
           <span className="text-xs text-slate-500">→</span>
           <span className="text-xs font-black text-emerald-300 tracking-wider">03 CLUBE</span>
         </div>
         <div className="grid sm:grid-cols-2 gap-3 mb-4">
           <div>
             <label htmlFor="craque-country" className="block text-sm font-bold mb-2">País onde começa</label>
             <select id="craque-country" value={country} onChange={e=>selectCountry(e.target.value)}
               className="w-full min-h-12 rounded-xl bg-[#081321] border border-emerald-400/35 px-3 focus:border-emerald-300">
               {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
             </select>
           </div>
           <div>
             <label htmlFor="craque-league" className="block text-sm font-bold mb-2">Liga do país</label>
             <select id="craque-league" value={league} onChange={e=>selectLeague(e.target.value)}
               className="w-full min-h-12 rounded-xl bg-[#081321] border border-emerald-400/35 px-3 focus:border-emerald-300">
               {leaguesForCountry(country).map(l=><option key={l} value={l}>{l}</option>)}
             </select>
           </div>
         </div>
         <div className="flex items-center justify-between gap-2 mb-2">
           <span className="block text-sm font-bold" id="craque-five-label">Escolha 1 entre 5 clubes da base</span>
           {clubsForLeague(country,league).length>5&&
             <button type="button" onClick={rotateFive} className="rounded-lg border border-emerald-400/45 text-emerald-300 px-3 py-2 text-xs font-black hover:bg-emerald-400/10 min-h-10">
               <RotateCcw size={13} className="inline mr-1"/> Outros 5
             </button>}
         </div>
         <div role="radiogroup" aria-labelledby="craque-five-label" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
           {fiveClubs.map((club,i)=><button key={club.id} type="button" role="radio"
             aria-checked={starterClubId===club.id} onClick={()=>setStarterClubId(club.id)}
             className={'flex items-center gap-3 text-left rounded-xl min-h-16 border p-3 transition-colors '+(starterClubId===club.id?'bg-emerald-400/15 border-emerald-300 shadow-[0_0_20px_rgba(34,230,160,.12)]':'bg-[#091c2a] border-white/15 hover:border-emerald-400/50')}>
             <span className={'w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-xs font-black '+(starterClubId===club.id?'bg-emerald-400 text-slate-950':'bg-white/10 text-slate-200')}>{i+1}</span>
             <span><strong className="block text-sm">{club.name}</strong><small className="text-xs text-slate-400">{club.league} · Base Sub-17</small></span>
           </button>)}
         </div>
         <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[.06] p-3 mt-3">
           <strong className="text-sm text-emerald-300 block">{selectedClub?.name||'Selecione um clube'} · Base Sub-17</strong>
           <p className="text-xs text-slate-300 mt-1">Você começa aos 15 anos como reserva. Jogos e resultados são automáticos; treinos, desempenho e decisões determinam se vai disputar uma vaga e virar titular. Ao fim de cada temporada, escolha entre 5 opções de clubes.</p>
         </div>
       </section>
       <div className="mb-4">
         <label htmlFor="craque-nationality" className="block text-sm font-bold mb-2">Nacionalidade do jogador</label>
         <select id="craque-nationality" value={nationality} onChange={e=>setNationality(e.target.value)}
           className="w-full min-h-12 rounded-xl bg-[#081321] border border-white/20 px-4">
           {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
         </select>
         <p className="mt-1 text-xs text-slate-400">Sua nacionalidade é independente da liga onde você começa. Ela identifica sua seleção na carreira.</p>
       </div>
       <label className="block text-sm font-bold mb-2" id="craque-foot-label">Perna dominante</label>
       <div role="radiogroup" aria-labelledby="craque-foot-label" className="grid grid-cols-3 gap-2 mb-6">
         {FEET.map(v=><button type="button" role="radio" aria-checked={foot===v} key={v} onClick={()=>setFoot(v)} className={'rounded-xl min-h-12 border px-2 py-2 text-xs sm:text-sm font-extrabold transition-colors '+(foot===v?'bg-[#22E6A0] text-[#081b17] border-[#22E6A0]':'bg-white/5 text-slate-200 border-white/15 hover:border-emerald-300')}>{v}</button>)}
       </div>
       <h3 className="text-lg font-black mb-3">Escolha a duração</h3>
       <div className="grid sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Modo de jogo">
         {MODES.map(m=><button type="button" key={m.id} role="radio" aria-checked={mode===m.id} onClick={()=>setMode(m.id)} className={'craque-mode-card rounded-xl border p-3 min-h-24 text-left '+(mode===m.id?'bg-[#1d554b] border-[#22E6A0] text-white':'bg-white/[.04] border-white/15 hover:border-white/35')}><strong className="block text-sm font-black">{m.name}</strong><span className="block text-xs text-slate-300 mt-1">{m.steps} escolhas</span></button>)}
       </div>
       <p className="text-xs text-slate-400 mt-3">{MODES.find(m=>m.id===mode)?.detail}</p>
       <button type="button" onClick={start} className="mt-6 w-full bg-[#22E6A0] hover:bg-emerald-300 text-[#08130f] font-black rounded-xl min-h-14 text-lg inline-flex items-center justify-center gap-2">Entrar em campo <ChevronRight/></button>
       <p className="mt-4 text-xs text-slate-500 flex gap-2 items-center"><ShieldCheck size={16} className="shrink-0"/> Sem compras ou servidores de jogo; suas escolhas continuam privadas neste navegador.</p>
     </section>
   </div> : <>
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5" aria-label="Dados da carreira">
        {[
          {label:'Temporada',value:`${career.age} anos`,icon:<BookOpen size={18}/>},
          {label:'Clube',value:career.club,icon:<ShieldCheck size={18}/>},
          {label:'Patrimônio',value:money(career.money),icon:<Coins size={18}/>},
          {label:'Títulos',value:String(career.trophies),icon:<Trophy size={18}/>},
          {label:'Elenco',value:roleName(career.squadRole),icon:<Award size={18}/>}
        ].map(x=><div key={x.label} className="rounded-2xl border border-white/10 bg-[#141b2d] p-4"><div className="text-[#22E6A0] mb-2">{x.icon}</div><div className="text-xs text-slate-400 font-bold">{x.label}</div><div className="text-lg font-extrabold break-words">{x.value}</div></div>)}
      </section>
      <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-5">
        <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5 sm:p-7">
          <div className="flex justify-between gap-3 items-center mb-3 text-sm text-slate-300"><span className="font-extrabold">{career.name} · {career.position} · {roleName(career.squadRole)}</span><span>{career.phase}/{steps} escolhas</span></div>
          <div className="h-2 rounded-full bg-white/10 mb-8 overflow-hidden" role="progressbar" aria-label="Progresso da carreira" aria-valuenow={career.phase} aria-valuemin={0} aria-valuemax={steps}><div className="h-full bg-[#22E6A0] rounded-full" style={{width:(100*career.phase/steps)+'%'}}/></div>
          {career.completed ? <div className="text-center py-7"><Award size={56} className="mx-auto text-amber-300"/><p className="mt-4 text-xs font-black text-emerald-300 tracking-widest">FIM DE CARREIRA • LEGADO DEFINIDO</p><h2 className="text-3xl sm:text-4xl font-black mt-3">{career.legacy}</h2><p className="mt-4 text-slate-300">{career.name} encerrou a carreira com {career.goals} gols, {career.assists} assistências e {career.trophies} títulos. A trajetória foi escrita por {career.phase} escolhas.</p>{!career.postCareer&&<div className="mt-7 text-left rounded-2xl border border-emerald-400/25 bg-emerald-400/[.06] p-4">
  <h3 className="text-xl font-black mb-2">E depois da aposentadoria?</h3>
  <p className="text-slate-300 text-sm mb-4">Sua história continua. Escolha o próximo capítulo para registrar seu legado.</p>
  <div className="grid sm:grid-cols-2 gap-3">
    {POST_CAREERS.map(x=><button type="button" key={x.id} onClick={()=>setCareer(prev=>prev?choosePostCareer(prev,x.id):prev)}
      className="rounded-xl border border-white/15 bg-[#091a27] p-3 text-left hover:border-emerald-400/50">
      <strong className="text-sm block">{x.title}</strong><span className="text-xs text-slate-400 block mt-1">{x.description}</span>
    </button>)}
  </div>
</div>}
{career.postCareer&&<p className="text-emerald-300 mt-5 font-bold">Seu novo caminho: {career.postCareer}</p>}
<button className="min-h-12 mt-8 px-6 rounded-xl bg-[#22E6A0] text-slate-950 font-black" onClick={reset}>Viver outra história</button></div>
          :career.pendingRoleDecision ? <div className="space-y-5" aria-label="Definição de titularidade">
            <span className="text-xs font-black tracking-widest text-emerald-300">VESTIÁRIO · CONVERSA COM O TREINADOR</span>
            <h2 className="text-3xl font-black">Reserva ou titular? Conquiste sua vaga.</h2>
            <p className="text-slate-300">No {career.club}, você precisa ganhar a confiança do treinador. A escolha muda sua evolução, os minutos em campo e suas chances de ser titular.</p>
            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[.06] p-4">
              <div className="flex justify-between gap-3"><strong>Situação atual: {roleName(career.squadRole)}</strong><strong className="text-emerald-300">{career.coachTrust??28}/100</strong></div>
              <div className="mt-3 h-3 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-emerald-400 transition-all" style={{width:(career.coachTrust??28)+'%'}}/></div>
              <p className="mt-2 text-xs text-slate-400">Confiança a partir de 40: disputa por vaga · a partir de 67: titularidade. Lesões e comportamento também pesam.</p>
            </div>
            <div className="space-y-3">
              {ROLE_CHOICES.map(choice=><button type="button" key={choice.id}
                onClick={()=>setCareer(prev=>prev?resolveRoleDecision(prev,choice.id):prev)}
                className="w-full min-h-20 text-left rounded-xl bg-[#091f2d] border border-white/15 hover:border-emerald-400/75 hover:bg-emerald-400/10 p-4 transition-colors">
                <strong className="block text-base text-white">{choice.label}</strong>
                <span className="block text-sm text-slate-400 mt-1">{choice.description}</span>
              </button>)}
            </div>
          </div>
          :career.pendingFixture ? <p className="text-slate-300">Finalizando a simulação automática da temporada...</p>
          :career.pendingMarket ? <div aria-label="Mercado de transferências" className="space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center rounded-full bg-amber-300/10 px-3 py-1.5 text-xs font-extrabold text-amber-300 border border-amber-300/30">⚽ MERCADO ABERTO</span>
              <span className="text-xs font-black text-slate-400">TEMPORADA {career.pendingMarket.season} ENCERRADA</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black">Ficar ou mudar de clube?</h2>
            <p className="text-slate-300">Os jogos desta temporada foram simulados automaticamente. Confira os números e escolha: renovar ou mudar de clube. Sua decisão influencia salário, oportunidades e titularidade.</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" aria-label="Resumo da temporada">
              {[
                ['Jogos',career.pendingMarket.summary.matches],
                ['Gols',career.pendingMarket.summary.goals],
                ['Assistências',career.pendingMarket.summary.assists],
                ['Título',career.pendingMarket.summary.champion?'🏆 Sim':'Não'],
              ].map(([label,value])=><div key={label} className="rounded-xl bg-[#071928] border border-white/10 px-3 py-4"><span className="text-xs text-slate-400 block">{label}</span><strong className="block text-xl font-black mt-1">{value}</strong></div>)}
            </div>
            {career.seasonReports?.at(-1)&&<div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[.06] p-4">
              <span className="text-xs font-black tracking-wider text-emerald-300">RESUMO ANUAL</span>
              <h3 className="font-extrabold mt-1">{career.seasonReports.at(-1)!.headline}</h3>
              <p className="text-xs text-slate-300 mt-2">{career.seasonReports.at(-1)!.stage} · Nota média {career.seasonReports.at(-1)!.averageRating.toFixed(1)} · {career.seasonReports.at(-1)!.minutes.toLocaleString('pt-BR')} minutos</p>
              {career.seasonReports.at(-1)!.awards.length>0&&<p className="text-xs text-amber-300 mt-2">★ {career.seasonReports.at(-1)!.awards.join(' · ')}</p>}
              <p className="text-xs text-slate-400 mt-2">{career.seasonReports.at(-1)!.competitions.map(c=>c.name+': '+c.result).join(' · ')}</p>
            </div>}
            <h3 className="text-lg font-black">Propostas para a próxima temporada</h3>
            <div className="space-y-3">
              {career.pendingMarket.offers.map(offer=><button type="button" key={offer.id}
                onClick={()=>setCareer(prev=>prev?resolveMarket(prev,offer.id):prev)}
                className={'w-full text-left min-h-28 rounded-2xl border p-4 sm:p-5 hover:border-[#22E6A0] transition-colors '+(offer.isStay?'bg-emerald-400/10 border-emerald-400/40':'bg-[#0b182a] border-white/15')}>
                <span className="flex items-center justify-between gap-3">
                  <span><span className="block text-[10px] font-extrabold tracking-widest text-emerald-300">{offer.isStay?'RENOVAR CONTRATO':'PROPOSTA DE TRANSFERÊNCIA'}</span>
                    <strong className="text-lg sm:text-xl font-black block mt-1">{offer.club}</strong>
                    <small className="text-slate-400 block mt-1">{offer.country} · {offer.league} · Nível {offer.level}/6</small></span>
                  <ChevronRight size={23} className="shrink-0 text-emerald-300"/>
                </span>
                <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm mt-3">
                  <span><span className="text-slate-400">Salário mensal </span><strong className="text-emerald-300">{money(offer.salary)}</strong></span>
                  <span><span className="text-slate-400">Luvas </span><strong>{money(offer.bonus)}</strong></span>
                </span>
              </button>)}
            </div>
            <p className="text-xs text-slate-400">As cinco opções (permanecer ou mudar de clube) são fictícias, sem vínculo oficial com os clubes mencionados. O jogo salva sua decisão localmente.</p>
          </div>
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
          <CareerIdentity career={career}/>
          <CareerDashboard career={career}/>
          <MatchHistory matches={career.matchHistory||[]}/>
          <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5"><h2 className="text-lg font-black flex items-center gap-2 mb-4"><Sparkles size={19} className="text-emerald-300"/> Atributos</h2><div className="grid grid-cols-2 gap-3">{stats&& (Object.keys(statNames) as Stat[]).map(s=><StatCard key={s} title={statNames[s]} value={stats[s]} color={colors[s]}/>)}</div></section>
          <section className="rounded-2xl border border-white/10 bg-[#141b2d] p-5"><h2 className="text-lg font-black flex items-center gap-2 mb-3"><Trophy className="text-amber-300" size={20}/> Números da carreira</h2><div className="grid grid-cols-2 gap-y-4 text-sm"><div><span className="text-slate-400 block">Gols</span><strong className="text-2xl">{career.goals}</strong></div><div><span className="text-slate-400 block">Assistências</span><strong className="text-2xl">{career.assists}</strong></div><div><span className="text-slate-400 block">Lesões</span><strong className="text-2xl">{career.injuries}</strong></div><div><span className="text-slate-400 block">Fama</span><strong className="text-2xl">{career.fame}</strong></div></div></section>
          <div className="text-xs flex gap-2 text-slate-400 px-1"><Heart size={16} className="shrink-0"/> Simulação independente: referências a clubes reais não indicam parceria. Sem compras ou conexão obrigatória.</div>
        </aside>
      </div>
    </>}
 </main>
}
