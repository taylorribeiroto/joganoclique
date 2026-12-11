import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Download, Star, Trophy, Zap } from 'lucide-react'
import { COUNTRIES, clubById, starterClubs, starterLeagueForCountry } from './clubs'
import { POSITIONS } from './engine'
import { CraqueCrest } from './CareerHub'
import CountryFlag from './CountryFlag'
import { CAREER_URL } from './legacy-data'
import { transferMoney } from './transfer-currency'
import {
 EXPRESS_SAVE_KEY, applyExpressChoice, createExpressCareer, expressDecision, expressOverall, validExpressCareer,
 type ExpressCareer,
} from './express-career'
import './express-career.css'

function readExpressSave(){
 try{
  const raw=window.localStorage.getItem(EXPRESS_SAVE_KEY)
  const value:unknown=raw?JSON.parse(raw):null
  return validExpressCareer(value)?value:null
 }catch{return null}
}
const ages=[16,19,22,25,28,31,34,37,40]
const tally=(c:ExpressCareer)=>c.matches
function trophyCabinet(c:ExpressCareer){
 const titles=new Map<string,number>()
 for(const s of c.seasonHistory)for(const title of s.titles)titles.set(title,(titles.get(title)??0)+1)
 return [...titles.entries()]
}
const num=(n:number)=>n.toLocaleString('pt-BR')
const formatScore=(n:number)=>num(n)+' OVR'
function shareUrl(overall:number){
 const link=new URL(CAREER_URL)
 link.searchParams.set('modo','express')
 link.searchParams.set('desafio',String(overall))
 return link.href
}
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
 write(num(tally(c))+' jogos',320,352,37)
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

export default function ExpressMode({onBack,challenge}:{onBack:()=>void;challenge?:number}){
 const [career,setCareer]=useState(readExpressSave)
 const [name,setName]=useState('')
 const [nationality,setNationality]=useState('Brasil')
 const [position,setPosition]=useState('Centroavante')
 const [academySeed,setAcademySeed]=useState<number|null>(null)
 const [showReset,setShowReset]=useState(false)
 const [notice,setNotice]=useState('')
 const [downloading,setDownloading]=useState(false)
 const title=useRef<HTMLHeadingElement>(null)
 const actionLock=useRef(false)
 const wasMounted=useRef(false)
 const academy=academySeed===null?[]:
  starterClubs(nationality,starterLeagueForCountry(nationality)??'',0,academySeed).slice(0,3)
 const decision=career?expressDecision(career):undefined
 const cabinet=career?.completed?trophyCabinet(career):[]
 const stepKey=career?career.age+'|'+career.step+'|'+career.completed+'|'+decision?.id:academySeed!==null?'academy':'setup'
 useEffect(()=>{
  try{
   if(career)window.localStorage.setItem(EXPRESS_SAVE_KEY,JSON.stringify(career))
   else window.localStorage.removeItem(EXPRESS_SAVE_KEY)
  }catch{/* local storage restricted */}
 },[career])
 useEffect(()=>{
  actionLock.current=false
  if(!wasMounted.current){wasMounted.current=true;return}
  window.scrollTo({top:0,behavior:'instant'})
  title.current?.focus({preventScroll:true})
 },[stepKey])
 function showAcademy(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!name.trim())return
  setNotice('');setAcademySeed(Math.floor(Math.random()*2_147_483_647)+1)
 }
 function sign(clubId:string){
  if(actionLock.current||academySeed===null)return
  actionLock.current=true
  try{setCareer(createExpressCareer({name,position,nationality,clubId,seed:academySeed}));setNotice('')}
  catch{actionLock.current=false;setNotice('Não deu para assinar com esse clube. Escolha outra proposta.')}
 }
 function choose(id:string){
  if(actionLock.current||!career||!decision)return
  actionLock.current=true
  try{setCareer(applyExpressChoice(career,id));setNotice('')}
  catch{actionLock.current=false;setNotice('Essa opção mudou. Escolha uma das propostas disponíveis.')}
 }
 function reset(){
  setCareer(null);setAcademySeed(null);setShowReset(false);setNotice('')
 }
 async function saveImage(){
  if(!career||downloading)return
  setDownloading(true);setNotice('')
  try{await downloadCareer(career)}
  catch{setNotice('A imagem não foi baixada. Tente novamente.')}
  finally{setDownloading(false)}
 }
 return <main className="vcx" aria-label="Carreira Express">
  <div className="vcx-inner">
   <header className="vcx-top">
    <button type="button" onClick={onBack}><ArrowLeft size={17}/> Voltar ao menu</button>
    <span className="vcx-wordmark">Vida de Craque</span>
   </header>
   {!career ? <section className="vcx-panel vcx-start">
    <p className="vcx-kicker">Da base à aposentadoria</p>
    <h1 ref={title} tabIndex={-1}>Carreira Express</h1>
    {challenge!==undefined&&<p className="vcx-notice"><strong>Desafio de um amigo: {formatScore(challenge)}</strong></p>}
    {academySeed===null?<><p>Escolha um clube, tome uma decisão a cada 3 temporadas e veja onde você chega. Não precisa de conta.</p>
     <form className="vcx-form" onSubmit={showAcademy}>
      <label>Nome do jogador<input value={name} maxLength={32} onChange={e=>setName(e.target.value)} required placeholder="Seu nome no futebol"/></label>
      <div className="vcx-form-row">
       <label>Nacionalidade<select value={nationality} onChange={e=>setNationality(e.target.value)}>{COUNTRIES.map(c=><option key={c}>{c}</option>)}</select></label>
       <label>Posição<select value={position} onChange={e=>setPosition(e.target.value)}>{POSITIONS.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
      </div>
      <button className="vcx-primary" type="submit" disabled={!name.trim()}><Zap size={17}/> Ver propostas da base</button>
     </form>
    </>:<>
     <h2>Propostas da base</h2>
     <p>{name.trim()}, escolha o clube para começar aos 16. Depois de assinar, escolha como encarar as três primeiras temporadas.</p>
     <div className="vcx-club-list" aria-label="Clubes da base">
      {academy.map(club=><button className="vcx-card" key={club.id} type="button" onClick={()=>sign(club.id)}>
       <span className="vcx-card-icon" aria-hidden="true"><CraqueCrest name={club.name} size={24}/></span>
       <span><strong>{club.name}</strong><small>{club.league} · {club.country}</small></span><ArrowRight size={16} aria-hidden="true"/>
      </button>)}
     </div>
     <div className="vcx-reset"><button className="vcx-secondary" type="button" onClick={()=>setAcademySeed(null)}>Editar atleta</button></div>
    </>}
    {notice&&<p role="status" className="vcx-form-error">{notice}</p>}
   </section>:<>
    <header className={'vcx-lead'+(career.completed?' vcx-complete':'')}>
     <p className="vcx-kicker">Carreira Express · {career.completed?'Legado':career.age+' anos'}</p>
     <h1 ref={title} tabIndex={-1}>{career.completed?'Carreira encerrada':career.name}</h1>
     <p className="vcx-player-meta"><CountryFlag country={career.nationality}/><span>{career.completed?career.name+' · ':''}{career.position} · {career.nationality} · {career.club}</span></p>
     {challenge!==undefined&&<p className="vcx-notice">Meta do desafio: {formatScore(challenge)}. {career.peakOverall>=challenge?'Meta alcançada!':'Seu pico: '+formatScore(career.peakOverall)+'.'}</p>}
    </header>
    <ol className="vcx-steps" aria-label="Idades da trajetória">
     {ages.map(age=><li key={age} aria-current={career.age===age?'step':undefined} data-past={age<career.age}>{age}</li>)}
    </ol>
    <dl className="vcx-scoreline" aria-label="Números da carreira">
     <div><dt>{career.completed?'Pico de Overall':'Overall'}</dt><dd>{career.completed?career.peakOverall:expressOverall(career)}</dd></div>
     <div><dt>Jogos</dt><dd>{num(tally(career))}</dd></div>
     <div><dt>Gols</dt><dd>{num(career.goals)}</dd></div>
     <div><dt>Títulos</dt><dd>{num(career.trophies)}</dd></div>
    </dl>
    <div className="vcx-layout">
     <section className="vcx-panel" aria-label={career.completed?'Resultado e compartilhamento':'Próxima decisão'}>
      {career.completed ? <>
       <h2>Seu legado</h2>
       <p>{career.age-16} temporadas simuladas. {career.clubPath.join(' → ')}</p>
       <dl className="vcx-summary">
        <div><dt>Pico de mercado</dt><dd>{transferMoney(career.peakMarketValue,career.country)}</dd></div>
        <div><dt>Assistências</dt><dd>{num(career.assists)}</dd></div>
        <div><dt>Lesões</dt><dd>{num(career.injuries)}</dd></div>
        <div><dt>Idade final</dt><dd>{career.age} anos</dd></div>
       </dl>
       {cabinet.length>0&&<ul className="vcx-cabinet" aria-label="Troféus conquistados">
        {cabinet.map(([name,count])=><li key={name}><Trophy size={15} aria-hidden="true"/> {count}× {name}</li>)}
       </ul>}
       <div className="vcx-results">
        <a className="vcx-primary" href={'https://wa.me/?text='+encodeURIComponent('⚽ '+career.name+' encerrou a Carreira Express com '+formatScore(career.peakOverall)+' e '+num(career.goals)+' gols! Você consegue bater esse resultado?\n'+shareUrl(career.peakOverall))} target="_blank" rel="noopener noreferrer">Compartilhar no WhatsApp</a>
        <button className="vcx-secondary" type="button" onClick={saveImage} disabled={downloading}><Download size={17} aria-hidden="true"/> Baixar cartinha</button>
       </div>
      </>:decision&&<>
       <p className="vcx-kicker">{career.age>=37?'Último capítulo':'Próximo bloco de 3 temporadas'}</p>
       <h2>{decision.title}</h2>
       <p>{decision.story}</p>
       {career.lastOutcome&&<div className="vcx-notice" aria-label="Resultado do bloco anterior" role="status">{career.lastOutcome.summary}</div>}
       <div className="vcx-choices">
        {decision.choices.map(choice=><button type="button" className="vcx-card" key={choice.id} onClick={()=>choose(choice.id)}>
         <span className="vcx-card-icon" aria-hidden="true">{choice.clubId&&clubById(choice.clubId)?<CraqueCrest name={clubById(choice.clubId)!.name} size={24}/>:choice.id.includes('retir')?<Trophy aria-hidden="true"/>:<Star aria-hidden="true"/>}</span>
         <span><strong>{choice.label}</strong><small>{choice.description}</small>{choice.salary!==undefined&&<small>{transferMoney(choice.salary,choice.country)} por mês</small>}</span><ArrowRight size={16} aria-hidden="true"/>
        </button>)}
       </div>
      </>}
      {notice&&<p role="status" className="vcx-form-error">{notice}</p>}
      <div className="vcx-reset">
       {showReset?<><p>Apagar apenas esta Carreira Express? Seus outros modos ficam intactos.</p>
        <button className="vcx-secondary" type="button" onClick={reset}>Confirmar recomeço</button>
        <button className="vcx-link" type="button" onClick={()=>setShowReset(false)}>Cancelar</button></>:
        <button className="vcx-link" type="button" onClick={()=>setShowReset(true)}>{career.completed?'Jogar outra Carreira Express':'Recomeçar o Express'}</button>}
      </div>
     </section>
     <aside className="vcx-panel vcx-trail-area" aria-label="Histórico da carreira">
      <h2>Trajetória</h2>
      {career.seasonHistory.length===0?<p>A simulação registra cada temporada assim que for jogada.</p>:
       <ol className="vcx-trail">
        {[...career.seasonHistory].reverse().map(s=><li key={s.season}><b>{s.age} anos · {s.club}</b>
         <span>{formatScore(s.overall)} · {num(s.matches)} J · {num(s.goals)} G · {num(s.assists)} A{s.trophies?' · '+num(s.trophies)+(s.trophies===1?' título':' títulos'):''}</span></li>)}
       </ol>}
     </aside>
    </div>
   </>}
  </div>
 </main>
}
