import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Download, Heart, RotateCcw, Trophy, Zap } from 'lucide-react'
import { createCareer, roleName, type Career, type Event } from './engine'
import { CareerFeature, CareerMasthead, CareerTabs, ConsoleSidebar, type CareerTab } from './CareerConsole'
import { ArenaFinances, ArenaFooterGuide, ArenaOptions, ArenaRail, ArenaSeason, ArenaTopNav, type ArenaDestination } from './ArenaNavigation'
import CareerPhoto from './CareerPhoto'
import ArenaRightRail from './ArenaRightRail'
import DecisionCards from './DecisionCards'
import { CAREER_URL } from './legacy-data'
import { transferMoney } from './transfer-currency'
import {
 applyExpressChoice, expressDecision, expressOverall,
 type ExpressCareer, type ExpressCareerInput,
} from './express-career'
import { beginExpressAtAcademy, expressShareUrl, persistExpressSlot, readExpressSlot } from './express-invite'
import './express-career.css'

const ages=[16,19,22,25,28,31,34,37,40]
function trophyCabinet(c:ExpressCareer){
 const titles=new Map<string,number>()
 for(const s of c.seasonHistory)for(const title of s.titles)titles.set(title,(titles.get(title)??0)+1)
 return [...titles.entries()]
}
const num=(n:number)=>n.toLocaleString('pt-BR')
const formatScore=(n:number)=>num(n)+' OVR'
async function downloadCareer(c:ExpressCareer){
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=690
 const g=canvas.getContext('2d')
 if(!g)throw Error('Não foi possível desenhar a cartinha.')
 const gradient=g.createLinearGradient(0,0,960,690)
 gradient.addColorStop(0,'#071421');gradient.addColorStop(.6,'#13334c');gradient.addColorStop(1,'#0e3936')
 g.fillStyle=gradient;g.fillRect(0,0,960,690)
 g.strokeStyle='#9cdb78';g.lineWidth=3;g.strokeRect(22,22,916,646)
 const write=(text:string,x:number,y:number,size:number,color='#f3f9ff',weight=800,max=844)=>{
  g.fillStyle=color;g.font=weight+' '+size+'px system-ui';g.fillText(text,x,y,max)
 }
 write('VIDA DE CRAQUE  /  CARREIRA EXPRESS',56,86,26,'#b7fa84')
 write(c.name,56,172,76)
 write(c.position+' · '+c.nationality+' · '+c.age+' anos',58,225,30,'#c5d8ed',650)
 write('PICO DE OVERALL',58,320,22,'#b7fa84')
 write(String(c.peakOverall),55,430,113)
 write(num(c.matches)+' jogos',320,352,37)
 write(num(c.goals)+' gols · '+num(c.assists)+' assistências',320,410,34)
 write(num(c.trophies)+(c.trophies===1?' título':' títulos'),320,468,32)
 const clubTrail=c.clubPath.join('  →  ')
 write(clubTrail,58,546,30,'#c8dcef',650)
 write('Faça a sua: joganoclique.top/vida-de-craque/',58,613,23,'#b7fa84',650)
 const blob=await new Promise<Blob|null>(finish=>canvas.toBlob(finish,'image/png'))
 if(!blob)throw Error('Não foi possível salvar o PNG.')
 const url=URL.createObjectURL(blob)
 const a=document.createElement('a');a.href=url;a.download='carreira-express-vida-de-craque.png'
 document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),10000)
}

const routes:Record<Exclude<ArenaDestination,'opcoes'>,[CareerTab,string]>={
 inicio:['central','vc-screen-central'],carreira:['central','vc-screen-central'],calendario:['clube','vc-arena-calendar'],
 desempenho:['atleta','vc-arena-performance'],financas:['atleta','vc-arena-finance'],relacionamentos:['atleta','vc-arena-life'],
 historico:['clube','vc-arena-history'],treino:['atleta','vc-arena-training'],contratos:['atleta','vc-arena-contracts'],patrocinios:['atleta','vc-arena-finance'],
 vida:['atleta','vc-arena-life'],fama:['jornal','vc-screen-jornal'],midia:['jornal','vc-screen-jornal'],estatisticas:['atleta','vc-arena-statistics'],
 conquistas:['clube','vc-arena-achievements'],
}
// Shared chrome reads this projection; it is never written to the regular career save or passed to its simulation.
function forSharedChrome(c:ExpressCareer):Career{
 return {...createCareer(c.name,c.position,'carreira',c.seed,'','Direita',10,c.startClubId,c.nationality),
  name:c.name,age:c.age,year:c.seasonHistory.length,phase:c.step,club:c.club,clubId:c.clubId,
  pendingRoleDecision:undefined,completed:c.completed,squadRole:c.role,coachTrust:c.trust,
  agent:undefined,money:c.money,monthlySalary:c.monthlySalary,marketValue:c.marketValue,fame:c.fame,
  peakOverall:c.peakOverall,seasonHistory:c.seasonHistory,goals:c.goals,assists:c.assists,trophies:c.trophies,injuries:c.injuries,
 }
}

export default function ExpressMode({draft,saveKey,trio,onBack,onChooseMode,onProfessional,challenge}:{
 draft?:ExpressCareerInput;saveKey:string;trio:boolean;onBack:()=>void;onChooseMode:()=>void;onProfessional?:()=>void;challenge?:number
}){
 const [boot]=useState(()=>{
  const saved=readExpressSlot(saveKey)
  return {saved,newCareer:!saved&&draft?beginExpressAtAcademy(draft):null}
 })
 const [career,setCareer]=useState(boot.saved??boot.newCareer)
 const initialWrite=useRef<ReturnType<typeof persistExpressSlot>|undefined>(undefined)
 const [tab,setTab]=useState<CareerTab>('central')
 const [arena,setArena]=useState<ArenaDestination>('inicio')
 const [options,setOptions]=useState(false)
 const [showReset,setShowReset]=useState(false)
 const [showTrail,setShowTrail]=useState(false)
 const [notice,setNotice]=useState('')
 const [downloading,setDownloading]=useState(false)
 const tabList=useRef<HTMLDivElement>(null)
 const actionLock=useRef(false)
 const heading=useRef<HTMLDivElement>(null)
 const initial=useRef(true)
 const chrome=useMemo(()=>career?forSharedChrome(career):null,[career])
 const decision=career?expressDecision(career):undefined
 const cabinet=career?trophyCabinet(career):[]
 const stepKey=career?career.age+'|'+career.step+'|'+career.completed:'empty'
 const event:Event|undefined=decision?{
  id:decision.id,title:decision.title,story:decision.story,category:decision.theme==='personal'?'pessoal':'campo',
  visual:decision.kind==='market'?'career':decision.kind==='retirement'?'trophy':decision.theme==='personal'?'home':'training',
  choices:decision.choices.map(choice=>({label:choice.label,description:choice.description+(choice.salary!==undefined?' · '+transferMoney(choice.salary,choice.country)+' por mês.':''),effects:{}})),
 }:undefined
 useEffect(()=>{
  let active=true
  if(boot.newCareer){
   actionLock.current=true
   initialWrite.current??=persistExpressSlot(saveKey,null,boot.newCareer)
   void initialWrite.current.then(result=>{
    if(!active)return
    actionLock.current=false
    if(!result.ok&&result.reason==='changed'){
     setCareer(result.latest);setNotice('Outra aba já iniciou esta carreira. O progresso mais recente foi mantido.')
    }else if(!result.ok)setNotice('Seu navegador não conseguiu salvar esta carreira.')
   })
  }
  const sync=(event:StorageEvent)=>{
   if(event.key!==saveKey&&event.key!==null)return
   setCareer(readExpressSlot(saveKey))
   setShowReset(false)
   setNotice('Progresso atualizado a partir de outra aba.')
  }
  window.addEventListener('storage',sync)
  return ()=>{active=false;window.removeEventListener('storage',sync)}
 },[boot,saveKey])
 useEffect(()=>{
  if(initial.current){initial.current=false;return}
  heading.current?.focus({preventScroll:true})
  heading.current?.scrollIntoView({block:'nearest',behavior:'instant'})
 },[stepKey])
 function select(next:CareerTab){
  setTab(next);setArena(next==='central'?'inicio':next==='clube'?'calendario':next==='atleta'?'desempenho':'midia')
 }
 function go(next:ArenaDestination){
  if(next==='opcoes'){setOptions(true);return}
  const [destination,id]=routes[next]
  setTab(destination);setArena(next)
  requestAnimationFrame(()=>{const target=document.getElementById(id);target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest',behavior:'instant'})})
 }
 async function choose(index:number){
  const option=decision?.choices[index]
  if(actionLock.current||!career||!option)return
  actionLock.current=true
  try{
   const next=applyExpressChoice(career,option.id), result=await persistExpressSlot(saveKey,career,next)
   if(result.ok){setCareer(next);setNotice('')}
   else if(result.reason==='changed'){
    setCareer(result.latest);setNotice('A carreira avançou em outra aba. O progresso mais recente foi mantido.')
   }else setNotice('O navegador não salvou esta escolha. Tente novamente.')
  }catch{setNotice('Essa opção mudou. Escolha uma das alternativas disponíveis.')}
  finally{actionLock.current=false}
 }
 async function reset(){
  if(actionLock.current||!career)return
  actionLock.current=true
  try{
   const result=await persistExpressSlot(saveKey,career,null)
   if(result.ok)onChooseMode()
   else if(result.reason==='changed'){
    setCareer(result.latest);setShowReset(false);setNotice('Outra aba alterou esta carreira. Nada foi apagado.')
   }else setNotice('O navegador não apagou o save. Tente novamente.')
  }finally{actionLock.current=false}
 }
 async function saveImage(){
  if(!career||downloading)return
  setDownloading(true);setNotice('')
  try{await downloadCareer(career)}
  catch{setNotice('A imagem não foi baixada. Tente novamente.')}
  finally{setDownloading(false)}
 }
 if(!career||!chrome)return <main className="vida-craque-shell" aria-label="Vida de Craque"><CareerMasthead onExit={onBack}/>{notice&&<p role="status">{notice}</p>}<button onClick={onChooseMode} type="button">Escolher modo</button></main>
 const pageTitle=career.completed?'Carreira encerrada':event?.title??'Carreira Express'
 const numbers=<dl className="vc-desk-grid vc-express-grid" aria-label="Números da carreira">
  <div><dt>{career.completed?'Pico de Overall':'Overall'}</dt><dd>{career.completed?career.peakOverall:expressOverall(career)}</dd></div>
  <div><dt>Jogos</dt><dd>{num(career.matches)}</dd></div><div><dt>Gols</dt><dd>{num(career.goals)}</dd></div>
  <div><dt>Assistências</dt><dd>{num(career.assists)}</dd></div><div><dt>Títulos</dt><dd>{num(career.trophies)}</dd></div>
  <div><dt>Jogos fora por lesão</dt><dd>{num(career.gamesMissed)}</dd></div>
 </dl>
 const trail=<ol className="vc-express-trail" aria-label="Temporadas simuladas">
  {[...career.seasonHistory].reverse().map(s=><li key={s.season}><strong>Temporada {s.season} · {s.age} anos · {s.club}</strong>
   <small>{formatScore(s.overall)} · {num(s.matches)} jogos · {num(s.goals)} gols · {num(s.assists)} assistências{s.titles.length?' · '+s.titles.join(' / '):''}</small></li>)}
 </ol>
 const milestones=(items:NonNullable<ExpressCareer['milestones']>)=><ul className="vc-express-trail" aria-label="Marcos da carreira">
  {[...items].reverse().map(item=><li key={item.id}><strong>{item.title}</strong><small>{item.detail} · {item.age} anos</small></li>)}
 </ul>
 const recent=career.lastOutcome?.milestones??[]
 const trophyList=cabinet.length?<ul className="vc-express-trophies" aria-label="Troféus conquistados">{cabinet.map(([name,count])=><li key={name}><Trophy size={15} aria-hidden="true"/> {count}× {name}</li>)}</ul>:<p>Nenhum título conquistado até aqui.</p>
 return <div className="vc-console-scene vc-pro-arena">
  <main className="vida-craque-shell vc-compact-shell vc-gameface vc-console vc-arena-unified vc-arena-broadcast-menu" data-game-scene={decision?.kind==='market'?'deal':'field'} aria-label="Vida de Craque">
   <CareerMasthead career={chrome} modeLabel="EXPRESS" onExit={onBack} onProfessional={onProfessional}
    navigation={<><CareerTabs tab={tab} select={select} listRef={tabList}/><ArenaTopNav active={arena} go={go}/></>}
    actions={<ArenaSeason career={chrome} go={go}/>}/>
   <div className="vc-arena-desk">
    <ArenaRail showCommercial={false} active={arena} go={go}/>
    <ConsoleSidebar career={chrome} open={select} broadcast overall={expressOverall(career)}/>
    <div className="vc-arena-main">
     <CareerFeature career={chrome} modeLabel="Express"/>
     <section id="vc-screen-central" tabIndex={-1} role="tabpanel" aria-labelledby="vc-nav-central" hidden={tab!=='central'} className="vc-console-panel">
      <div className={'vc-compact-game-grid vc-career-focus'+(career.completed?' vc-career-finished':'')}>
       <section className="vc-panel vc-main-panel vc-compact-main">
        <div className="vc-console-matchline"><span>{career.completed?'ARQUIVO DA CARREIRA':'CARREIRA EXPRESS'}</span><span>{pageTitle}</span><i aria-hidden="true"/></div>
        <div className="vc-career-step" ref={heading} tabIndex={-1}>
         {challenge!==undefined&&<div className="vc-challenge-live"><strong>{trio?'DESAFIO PARA 3':'DESAFIO'} · {challenge} OVR</strong><span>{career.peakOverall>=challenge?'Seu pico já alcança a meta.':'Seu pico: '+formatScore(career.peakOverall)}</span></div>}
         <ol className="vc-express-steps" aria-label="Idades da trajetória">{ages.map(age=><li key={age} aria-current={career.age===age?'step':undefined} data-past={age<career.age}>{age}</li>)}</ol>
         {career.completed?<section className="vc-veteran-panel" aria-label="Resultado e compartilhamento">
          <h2>Carreira encerrada</h2><p>{career.name} · {career.age-16} temporadas · {career.clubPath.join(' → ')}</p>
          {numbers}
          <p>Pico de mercado: {transferMoney(career.peakMarketValue,career.country)}</p>
          {trophyList}
          <div className="vc-legacy-actions vc-legacy-quick-actions"><div className="vc-legacy-share">
           <a href={'https://wa.me/?text='+encodeURIComponent('⚽ '+career.name+' encerrou a Carreira Express com '+formatScore(career.peakOverall)+' e '+num(career.goals)+' gols! Você consegue chegar a '+formatScore(career.peakOverall)+'?\n'+expressShareUrl(CAREER_URL,career.peakOverall))} target="_blank" rel="noopener noreferrer">Compartilhar no WhatsApp</a>
           <a href={'https://wa.me/?text='+encodeURIComponent('⚽ Desafio Express para 3: eu e mais dois amigos no mesmo sorteio. Minha meta: '+formatScore(career.peakOverall)+'. Jogue no seu celular e mande a cartinha final no grupo.\n'+expressShareUrl(CAREER_URL,career.peakOverall,career.seed))} target="_blank" rel="noopener noreferrer">Convidar 2 amigos</a>
           <button type="button" onClick={saveImage} disabled={downloading}><Download size={17} aria-hidden="true"/> Baixar cartinha</button>
          </div></div>
          <p className="vc-choice-footer">No desafio para 3, cada um joga pelo link e compartilha o pico de Overall no grupo.</p>
         </section>:event&&<>
          <div className="vc-pro-decision-heading vc-arena-decision-heading">
           <span className="vc-pro-heading-art" aria-hidden="true"><CareerPhoto scene={event.visual??'training'}/></span>
           <span className="vc-pro-tag"><Zap size={14} aria-hidden="true"/> {career.age} anos · {career.age>=37?'Reta final':'Próximo bloco de 3 temporadas'}</span>
           <h2 className="vc-story-heading">{event.title}</h2>
           <p className="vc-story-narrative">{event.story}</p>
          </div>
           {career.lastOutcome&&<div className="vc-express-receipt" role="status"><p>{career.lastOutcome.summary}</p>
           <strong>Overall {career.lastOutcome.overallBefore} → {career.lastOutcome.overallAfter}</strong>
          </div>}
          {recent.length>0&&<details className="vc-play-details" open key={'marcos-'+career.age}><summary>Destaques do bloco</summary>{milestones(recent)}</details>}
          <DecisionCards event={event} onSelect={choose} choiceHint="Veja o efeito no próximo bloco"/>
         </>}
         {notice&&<p role="status">{notice}</p>}
        </div>
        <div className="vc-career-toolbar mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
         <button type="button" onClick={()=>setShowTrail(v=>!v)} className="min-h-11 text-sm text-slate-200 font-bold inline-flex items-center gap-2"><BookOpen size={17}/>{showTrail?'Ocultar':'Ver'} diário de carreira</button>
         {!showReset?<button type="button" onClick={()=>setShowReset(true)} className="min-h-11 text-sm text-rose-300 font-bold inline-flex items-center gap-2"><RotateCcw size={17}/> Recomeçar</button>:
          <div className="flex items-center gap-2"><span className="text-sm">Apagar somente este Express?</span><button type="button" onClick={reset} className="rounded-lg bg-rose-600 px-3 py-2 min-h-11 font-bold">Sim, apagar</button><button type="button" onClick={()=>setShowReset(false)} className="rounded-lg border border-white/20 px-3 py-2 min-h-11">Cancelar</button></div>}
        </div>
        {showTrail&&trail}
       </section>
      </div>
     </section>
     <section id="vc-screen-atleta" role="tabpanel" aria-labelledby="vc-nav-atleta" hidden={tab!=='atleta'} tabIndex={0} className="vc-console-panel vc-console-detail">
      <div className="vc-console-section-title"><span>PERFIL PROFISSIONAL</span><h2>Meu atleta</h2></div>
      <div className="vc-console-modules">
       <section id="vc-arena-performance" tabIndex={-1} className="vc-panel p-4"><h3>{career.name}</h3><p>{career.position} · {career.nationality} · {career.age} anos</p><div id="vc-arena-statistics" tabIndex={-1}>{numbers}</div>
       {career.nationalTeam&&<p>Seleção: {career.nationalTeam} · {career.nationalCallUps} {career.nationalCallUps===1?'convocação':'convocações'}</p>}</section>
       <section id="vc-arena-training" tabIndex={-1} className="vc-panel p-4"><h3>Treino</h3><p>Técnica {career.stats.talento} · Físico {career.stats.fisico} · Mental {career.stats.mental} · Disciplina {career.stats.disciplina}</p></section>
       <section id="vc-arena-life" tabIndex={-1} className="vc-panel p-4"><h3>Vida pessoal e relacionamentos</h3><p>Este modo simula a carreira esportiva. Relações fora de campo não são simuladas no Express.</p></section>
       <div id="vc-arena-finance" tabIndex={-1}><div id="vc-arena-contracts" tabIndex={-1}><ArenaFinances career={chrome}/>{career.sponsor&&<section className="vc-panel p-4"><h3>Último patrocínio</h3><p>{career.sponsor.name} · {transferMoney(career.sponsor.bonus,career.country)} de bônus já creditado.</p></section>}</div></div>
      </div>
     </section>
     <section id="vc-screen-clube" role="tabpanel" aria-labelledby="vc-nav-clube" hidden={tab!=='clube'} tabIndex={0} className="vc-console-panel vc-console-detail">
      <div className="vc-console-section-title"><span>FICHA DO CLUBE</span><h2>{career.club}</h2></div>
      <div className="vc-console-modules">
       <section id="vc-arena-calendar" tabIndex={-1} className="vc-panel p-4"><h3>Calendário</h3><p>{career.league} · {career.country} · {roleName(career.role)}</p>{trail}</section>
       <section id="vc-arena-history" tabIndex={-1} className="vc-panel p-4"><h3>Histórico</h3><p>{career.clubPath.join(' → ')}</p></section>
       <section id="vc-arena-achievements" tabIndex={-1} className="vc-panel p-4"><h3>Conquistas</h3>{trophyList}</section>
      </div>
     </section>
     <section id="vc-screen-jornal" role="tabpanel" aria-labelledby="vc-nav-jornal" hidden={tab!=='jornal'} tabIndex={0} className="vc-console-panel vc-console-detail">
      <div className="vc-console-section-title"><span>IMPRENSA ESPORTIVA</span><h2>Jornal</h2></div>
      <section className="vc-panel p-4">{career.lastOutcome?<><h3>{career.lastOutcome.title}</h3><p>{career.lastOutcome.summary}</p>
       {career.milestones?.length?milestones(career.milestones):null}</>:<p>O resumo do Express aparece quando o primeiro bloco de temporadas for simulado.</p>}</section>
     </section>
    </div>
    <ArenaRightRail career={chrome} stage={pageTitle} onJournal={()=>go('midia')} onClub={()=>select('clube')}/>
    {options&&<ArenaOptions onClose={()=>setOptions(false)} onExit={onBack} onChooseMode={onChooseMode} onProfessional={onProfessional}/>}
   </div>
   <footer className="vc-console-foot"><ArenaFooterGuide onHelp={()=>go('opcoes')}/><span><Heart size={14} aria-hidden="true"/> Simulação independente. Clubes reais são apenas referências.</span></footer>
  </main>
 </div>
}
