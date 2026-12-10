import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Cloud, Newspaper, ShieldCheck, Trophy, UserRound } from 'lucide-react'
import { activateStoryPack, createCareer, fameRating, playerOverall, POSITIONS, type Career } from './engine'
import { COUNTRIES, clubById, starterClubs, starterLeagueForCountry } from './clubs'
import { CraqueCrest } from './CareerHub'
import WorldPressDesk from './WorldPressDesk'
import { lifeStateOf } from "./variety-life"
import QuickDecision from './QuickDecision'
import SponsorOffers from './SponsorOffers'
import SponsorshipDesk from './SponsorshipDesk'
import { applyProfessionalChoice, createProfessionalCareer, professionalDecision, PROFESSIONAL_SEASON_TARGET, validProfessionalSave, type ProfessionalSave } from './professional-career'
import { useProfessionalSave } from './use-professional-save'
import './professional-career.css'

const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
const humanError=(err:unknown)=>{
 const code=typeof err==='object'&&err!==null&&'code' in err?String(err.code):''
 switch(code){
  case 'auth/invalid-email':return 'Confira o endereço de e-mail.'
  case 'auth/invalid-credential':case 'auth/wrong-password':return 'Confira seu e-mail e sua senha.'
  case 'auth/email-already-in-use':return 'Se você já tem conta com esse e-mail, entre ou redefina a senha.'
  case 'auth/weak-password':return 'Use uma senha com pelo menos 8 caracteres.'
  case 'auth/too-many-requests':return 'Muitas tentativas. Aguarde um pouco e tente de novo.'
  case 'pro/conflict':return 'Outra aba ou aparelho salvou primeiro. Atualize pra ver a escolha que ficou registrada.'
  case 'pro/not-verified':return 'Confirme seu e-mail antes de salvar na sua conta.'
  case 'pro/invalid-state':return 'O save não passou na verificação. Não foi substituído.'
  case 'pro/too-large':return 'O histórico ficou grande demais. O save anterior foi preservado.'
  case 'pro/busy':return 'A conta ainda está salvando. Aguarde um instante.'
  default:return 'Não consegui concluir. Confira sua conexão e tente de novo.'
 }
}
export default function ProfessionalCareer({draft,onBack}:{draft?:Career;onBack:()=>void}){
 const cloud=useProfessionalSave<ProfessionalSave>(validProfessionalSave)
 const [login,setLogin]=useState<'login'|'register'|'reset'>('login')
 const [tab,setTab]=useState<'carreira'|'jornal'|'diario'>('carreira')
 const [operation,setOperation]=useState(false)
 const block=useRef(false)
 const [feedback,setFeedback]=useState<{error:boolean;text:string}|null>(null)
 const [selected,setSelected]=useState<string>()
 const [confirmErase,setConfirmErase]=useState(false)
 const [name,setName]=useState(draft?.name??'')
 const [nationality,setNationality]=useState(draft?.nationality??'Brasil')
 const [position,setPosition]=useState(draft?.position??'Centroavante')
 const [clubId,setClubId]=useState(draft?.clubId??'')
 const [seed]=useState(()=>Math.floor(Math.random()*0xffffffff))

 const record=cloud.record
 const state=record?.state
 const career=state?.career
 const social=career?.lifeState?lifeStateOf(career):undefined
 const decision=state?professionalDecision(state):null
 const busy=operation||cloud.status==='saving'
 const sessionUser=cloud.user?.uid

 useEffect(()=>{setSelected(undefined);setFeedback(null);setTab('carreira');setConfirmErase(false)},[sessionUser])
 useEffect(()=>{setSelected(undefined)},[decision?.id,record?.revision])
 const clubs=useMemo(()=>{
  const defaults=starterClubs(nationality,starterLeagueForCountry(nationality)??'',0,seed)
  const chosen=draft?.clubId&&draft.nationality===nationality?clubById(draft.clubId):undefined
  return chosen&&!defaults.some(x=>x.id===chosen.id)?[chosen,...defaults].slice(0,4):defaults
 },[nationality,seed,draft])
 const startingClub=clubs.find(c=>c.id===clubId)??clubs[0]
 const run=async(action:()=>Promise<unknown>,message?:string)=>{
  if(block.current)return false
  block.current=true;setOperation(true);setFeedback(null)
  try{await action();if(message)setFeedback({error:false,text:message});return true}
  catch(error){setFeedback({error:true,text:humanError(error)});return false}
  finally{block.current=false;setOperation(false)}
 }
 const authSubmit=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  const data=new FormData(event.currentTarget)
  const email=String(data.get('email')??'').trim()
  const password=String(data.get('password')??'')
  if(login==='register')void run(()=>cloud.register(email,password),'Confira o link de confirmação no seu e-mail.')
  else if(login==='reset')void run(async()=>{
   try{await cloud.resetPassword(email)}
   catch(err){if(typeof err!=='object'||err===null||!('code' in err)||err.code!=='auth/user-not-found')throw err}
  },'Se houver uma conta com esse e-mail, o link vai chegar na sua caixa de entrada.')
  else void run(()=>cloud.logIn(email,password))
 }
 const create=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault()
  if(!name.trim()||!startingClub||cloud.status!=='ready')return
  const useDraft=draft&&name.trim()===draft.name&&position===draft.position&&nationality===draft.nationality&&startingClub.id===draft.clubId
  const source=useDraft?draft:activateStoryPack(createCareer(name.trim(),position,'lenda',seed,name.trim(),'Direita',10,startingClub.id,nationality))
  void run(()=>cloud.commit(createProfessionalCareer(source,true),'setup'),'Carreira criada. Seu progresso fica separado do modo sem conta.')
 }
 const pick=(id:string)=>{
  if(!decision||!state||busy||cloud.status!=='ready')return Promise.resolve(false)
  return run(()=>cloud.commit(applyProfessionalChoice(state,id,true),'progress'),'Decisão salva na sua conta.')
 }
 const chooseAuth=(m:typeof login)=>{setLogin(m);setFeedback(null)}
 const onTab=(value:typeof tab)=>{setTab(value);setSelected(undefined)}
 const displayOutcome=state?.lastOutcome
 const decisionTitle=decision?.title
 const categoryName=decision?({treino:'Treino',elenco:'Elenco',saude:'Saúde','vida-pessoal':'Vida pessoal',imprensa:'Imprensa',clube:'Clube',mercado:'Mercado',carreira:'Carreira'} as Record<string,string>)[decision.category]??decision.category:null

 return <div className="vc-console-scene vc-pro-arena"><main className="vida-craque-shell vc-console vc-pro" aria-label="Modo Profissional">
  <header className="vc-pro-mast">
   <button type="button" className="vc-pro-secondary" onClick={onBack} disabled={busy}><ArrowLeft size={16} aria-hidden="true"/> Vida de Craque</button>
   <div className="vc-pro-id"><Trophy aria-hidden="true"/><div><span>VIDA DE CRAQUE</span><h1>Profissional</h1></div></div>
   {cloud.user?.emailVerified&&<button type="button" className="vc-pro-secondary" onClick={()=>void run(cloud.signOut)} disabled={busy}>Sair da conta</button>}
  </header>
  {!career&&<div className="vc-pro-intro">
   <div><span className="vc-pro-tag">CARREIRA DE LONGA DURAÇÃO</span><h2>Sua carreira, no seu ritmo.</h2>
    <p>Treine, tome decisões e acompanhe o seu atleta da base à aposentadoria. Jogue quantas decisões quiser, sem esperar pelo dia seguinte. Seu progresso fica salvo na conta e separado dos modos sem cadastro.</p></div>
   <div className="vc-pro-intro-icon" aria-hidden="true"><CalendarDays size={50}/></div>
  </div>}
  {(cloud.status==='off'||!cloud.enabled)&&<div className="vc-pro-panel" role="status"><h2>Modo Profissional em preparação</h2><p>A carreira com conta ainda não está disponível neste ambiente. Você pode jogar os outros modos normalmente.</p></div>}
  {cloud.enabled&&cloud.status==='loading'&&<div className="vc-pro-panel" role="status">Buscando sua conta…</div>}
  {cloud.enabled&&cloud.status==='signed-out'&&<section className="vc-pro-panel vc-pro-auth" aria-labelledby="vc-pro-auth-title">
   <h2 id="vc-pro-auth-title">{login==='register'?'Crie sua conta':login==='reset'?'Redefina sua senha':'Entre para jogar'}</h2>
   <p>O e-mail serve para confirmar sua conta e recuperar o acesso. Ele não aparece nas notícias nem no perfil do atleta. <a href={import.meta.env.BASE_URL+'privacidade/'}>Política de Privacidade</a>.</p>
   <form onSubmit={authSubmit} key={login} className="vc-pro-fields">
    <label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    {login!=='reset'&&<label>Senha<input name="password" type="password" autoComplete={login==='register'?'new-password':'current-password'} required minLength={login==='register'?8:undefined} maxLength={128}/></label>}
    <button type="submit" className="vc-pro-primary" disabled={busy}>{login==='register'?'Criar conta':login==='reset'?'Enviar link de recuperação':'Entrar no Profissional'}<ArrowRight size={17}/></button>
   </form>
   <div className="vc-pro-rows">{login==='login'?<><button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('register')}>Criar uma conta</button><button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('reset')}>Esqueci minha senha</button></>:<button type="button" className="vc-pro-secondary" onClick={()=>chooseAuth('login')}>Voltar para entrar</button>}</div>
  </section>}
  {cloud.enabled&&cloud.status==='verify-email'&&<section className="vc-pro-panel">
   <h2>Confirme seu e-mail</h2><p>Abra o link de confirmação que você recebeu. Depois volte para liberar a carreira com a sua conta.</p>
   <div className="vc-pro-rows">
    <button type="button" className="vc-pro-primary" disabled={busy} onClick={()=>void run(async()=>{if(!await cloud.refreshVerification())setFeedback({error:true,text:'O e-mail ainda não está confirmado.'})})}>Já confirmei</button>
    <button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>void run(cloud.resendVerification,'Link de confirmação reenviado.')}>Reenviar link</button>
    <button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>void run(cloud.signOut)}>Trocar de conta</button>
   </div>
  </section>}
  {cloud.enabled&&cloud.status==='error'&&<section className="vc-pro-panel">
   <h2>Não deu para sincronizar</h2><p>{cloud.error?humanError({code:cloud.error}):'Seu progresso não foi substituído. Tente buscar a versão salva.'}</p>
   <div className="vc-pro-rows"><button type="button" className="vc-pro-primary" disabled={busy} onClick={()=>void run(cloud.refresh)}>Atualizar progresso</button></div>
  </section>}
  {cloud.enabled&&(cloud.status==='ready'||cloud.status==='saving')&&!career&&<section className="vc-pro-panel vc-pro-setup">
   <h2>Crie seu atleta</h2><p>Escolha a posição e o clube de base. Seu save dos outros modos não muda.</p>
   <form onSubmit={create} className="vc-pro-fields">
    <label>Nome do atleta<input value={name} onChange={e=>setName(e.target.value)} maxLength={32} required autoComplete="off"/></label>
    <label>Nacionalidade<select value={nationality} onChange={e=>{setNationality(e.target.value);setClubId('')}}>{COUNTRIES.map(country=><option key={country}>{country}</option>)}</select></label>
    <label>Posição<select value={position} onChange={e=>setPosition(e.target.value)}>{POSITIONS.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
    <label>Clube de base<select value={startingClub?.id??''} onChange={e=>setClubId(e.target.value)}>{clubs.map(c=><option key={c.id} value={c.id}>{c.name} · {c.league}</option>)}</select></label>
    <button type="submit" className="vc-pro-primary" disabled={busy||!startingClub||!name.trim()}>Começar carreira online <ArrowRight size={17}/></button>
   </form>
  </section>}
  {career&&state&&<div className="vc-pro-desk">
   <aside className="vc-pro-status" aria-label="Resumo da carreira">
    <div className="vc-pro-club"><CraqueCrest name={career.club} size={47}/><strong>{career.club}</strong></div>
    <h2>{career.name}</h2><p>{career.position} · {career.age} anos</p>
    <dl><div><dt>Overall</dt><dd>{playerOverall(career)}</dd></div><div><dt>Fama</dt><dd>{fameRating(career)}/10</dd></div>
    <div><dt>Temporada</dt><dd>{Math.min(40,career.year+1)}</dd></div><div><dt>Caixa</dt><dd>{money.format(career.money)}</dd></div></dl>
    {(career.sponsor||career.bootContract)&&<dl className="vc-pro-partners" aria-label="Acordos comerciais">
     {career.sponsor&&<div><dt>Patrocínio geral</dt><dd>{career.sponsor}</dd></div>}
     {career.bootContract&&<div><dt>{career.bootContract.untilYear>career.year?'Chuteiras':'Última marca de chuteiras'}</dt>
      <dd>{career.bootContract.brand}{career.bootContract.untilYear>career.year&&' · até a T'+career.bootContract.untilYear}</dd></div>}
    </dl>}
    {social&&<dl className="vc-pro-partners" aria-label="Vida fora de campo">
     <div><dt>Amizades</dt><dd>{social.friends}/100</dd></div>
     <div><dt>Vestiário</dt><dd>{social.lockerRoom}/100</dd></div>
     {social.car&&<div><dt>Seu carro</dt><dd>{social.car==='esportivo'?'Esportivo':'Usado'}</dd></div>}
    </dl>}
    <label className="vc-pro-season-progress">Bloco da temporada <progress max={PROFESSIONAL_SEASON_TARGET} value={Math.min(state.seasonProgress,PROFESSIONAL_SEASON_TARGET)}/></label>
    <p className="vc-pro-saved"><Cloud size={15}/><span>{busy?'Salvando…':'Progresso na conta'}</span></p>
   </aside>
   <div className="vc-pro-main">
    <nav className="vc-pro-nav" aria-label="Seções do Profissional">
     <button type="button" onClick={()=>onTab('carreira')} aria-pressed={tab==='carreira'}><CalendarDays size={16}/> Carreira</button>
     <button type="button" onClick={()=>onTab('jornal')} aria-pressed={tab==='jornal'}><Newspaper size={16}/> Jornal</button>
     <button type="button" onClick={()=>onTab('diario')} aria-pressed={tab==='diario'}><UserRound size={16}/> Trajetória</button>
    </nav>
    {tab==='carreira'&&<div className="vc-pro-panel vc-pro-decision">
     <div className="vc-pro-meter" aria-label="Progresso da carreira" aria-live="polite"><span><CalendarDays size={16}/> {state.decisionCount} decisões na carreira</span><b>Sem limite diário</b></div>
     {displayOutcome&&<section className="vc-pro-outcome" aria-label="Última consequência" aria-live="polite">
      <span><Check size={15}/> ÚLTIMA ESCOLHA</span><h3>{displayOutcome.title}</h3><p>{displayOutcome.summary}</p>
     </section>}
     {!decision?<><h2>Seu legado ficou registrado</h2><p>Confira as temporadas e as notícias que marcaram sua carreira.</p></>:
      decision.event?.quick?<QuickDecision key={decision.id} disabled={busy||cloud.status!=='ready'} event={decision.event}
       onSelect={index=>pick(decision.choices[index].id)}/>:
      decision.event?<section aria-labelledby="vc-pro-decision-title"><span className="vc-pro-tag">{categoryName}</span>
       <h2 id="vc-pro-decision-title">{decisionTitle}</h2><p>{decision.context}</p>
       <fieldset className="vc-pro-sponsor" disabled={busy||cloud.status!=='ready'}>
        <SponsorOffers key={decision.id} event={decision.event} onSelect={index=>void pick(decision.choices[index].id)}/>
       </fieldset></section>:
      <section aria-labelledby="vc-pro-decision-title"><span className="vc-pro-tag">{categoryName}</span><h2 id="vc-pro-decision-title">{decisionTitle}</h2><p>{decision.context}</p>
       <div className="vc-pro-choices" aria-label="Escolhas da carreira">{decision.choices.map(c=><button key={c.id} type="button"
        aria-pressed={selected===c.id} disabled={busy||cloud.status!=='ready'} onClick={()=>setSelected(c.id)}><strong>{c.label}</strong><span>{c.description}</span></button>)}</div>
       <button type="button" className="vc-pro-primary" disabled={!selected||busy||cloud.status!=='ready'} onClick={()=>{if(selected)pick(selected)}}>Confirmar decisão <ArrowRight size={17}/></button>
      </section>}
    </div>}
    {tab==='jornal'&&<WorldPressDesk career={career}/>}
    {tab==='diario'&&<section className="vc-pro-panel"><h2>Marcos da carreira</h2>
     {(career.sponsor||career.bootContract)&&<details className="vc-pro-contracts"><summary>Meus contratos de imagem e chuteiras</summary>
       <SponsorshipDesk career={career} event={decision?.event??null}/></details>}
     {career.history.length?<ol className="vc-pro-history">{career.history.slice(-35).reverse().map((x,i)=><li key={i}><span>{x.age} anos</span><strong>{x.title}</strong><p>{x.outcome}</p></li>)}</ol>:<p>Seu diário começa na primeira decisão.</p>}
    </section>}
   </div>
  </div>}
  {career&&cloud.status==='ready'&&<details className="vc-pro-data">
   <summary>Gerenciar este save</summary>
   {!confirmErase?<button type="button" className="vc-pro-secondary" disabled={busy} onClick={()=>setConfirmErase(true)}>Apagar carreira Profissional</button>:
    <form onSubmit={e=>{e.preventDefault();const value=String(new FormData(e.currentTarget).get('confirm-password')??'');void run(async()=>{await cloud.deleteProfessional(value);setConfirmErase(false)},'Carreira Profissional apagada. Sua conta e seus outros saves continuam ativos.')}}>
     <p>Isso apaga a trajetória do Profissional da sua conta. Não apaga sua conta nem a carreira sem cadastro.</p>
     <label>Confirme com a senha da conta<input name="confirm-password" type="password" autoComplete="current-password" required maxLength={128}/></label>
     <div className="vc-pro-rows"><button type="submit" className="vc-pro-secondary" disabled={busy}>Apagar minha carreira</button><button type="button" className="vc-pro-secondary" onClick={()=>setConfirmErase(false)} disabled={busy}>Cancelar</button></div>
    </form>}
  </details>}
  {feedback&&<p className="vc-pro-feedback" role={feedback.error?'alert':'status'}>{feedback.text}</p>}
  <footer className="vc-pro-foot"><ShieldCheck size={15} aria-hidden="true"/> Simulação independente • Seu jogo sem conta continua separado.</footer>
 </main></div>
}
