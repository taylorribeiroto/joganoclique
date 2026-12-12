import { useState, type ReactNode } from 'react'
import {DUEL_PLAYER,careerDuelInviteText} from './career-duel'
import DuelShareControls from './DuelShareControls'
import './career-duel.css'
import { Archive, ArrowLeft, Crown, Gamepad2, GalleryHorizontalEnd, GitBranch, House, Layers, Play, Star, Target, Trophy } from 'lucide-react'

export const gameCoverPath='vida-de-craque-media/estadio-carreira.webp'
export const gameSharePath='vida-de-craque-media/cover-social.jpg'
const PANELS=[
 {id:'home',label:'Início',Icon:House},
 {id:'game',label:'O jogo',Icon:Gamepad2},
 {id:'features',label:'Recursos',Icon:Layers},
 {id:'career',label:'Carreira',Icon:Trophy},
] as const
type Panel=typeof PANELS[number]['id']
const sections={
 game:{title:'O jogo',copy:'Crie seu atleta, escolha uma posição e comece na base. As partidas são simuladas; você decide como se prepara e como reage aos acontecimentos.'},
 features:{title:'Recursos',copy:'Compare propostas, monte seu perfil e acompanhe seu Overall, sua fama e as manchetes dos jornais de cada país. Os modos locais não exigem conta.'},
 career:{title:'Sua carreira',copy:'Dispute espaço no elenco, mude de clube e monte seu legado. Seu progresso fica salvo neste navegador.'},
}

export default function GameCover({challenge,duelSeed,onDuel,hasSave,onPlay,onExit,onProfessional,onChooseMode,onAccountHistory,onGallery,onLastLegacy,onPrepare,entryLoading,entryFeedback}:{challenge?:number;duelSeed?:number;onDuel?:()=>void;hasSave:boolean;onPlay:()=>void;onExit:()=>void;onProfessional?:()=>void;onChooseMode?:()=>void;onAccountHistory?:()=>void;onGallery?:()=>void;onLastLegacy?:()=>void;onPrepare?:()=>void;entryLoading?:boolean;entryFeedback?:ReactNode}){
 const [panel,setPanel]=useState<Panel>('home')
 const duel=duelSeed!==undefined
 const action=duel?(hasSave?'Continuar o duelo':onLastLegacy?'Ver resultado do duelo':'Jogar o duelo'):hasSave?'Continuar minha carreira':challenge!==undefined?'Jogar o desafio':'Jogar agora'
 const activePanel=panel==='home'?null:sections[panel]
 return <section className="vc-cover vc-title-screen" aria-labelledby="vc-game-title">
  <img className="vc-cover-art" src={import.meta.env.BASE_URL+gameCoverPath} alt="" fetchPriority="high"/>
  <div className="vc-title-lines" aria-hidden="true"><svg viewBox="0 0 800 480" preserveAspectRatio="none" fill="none"><path d="M4 5h132l73 111h173c91 0 72-114 187-114h230 M150 466h292l113-288c11-25 26-31 52-31h193" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg></div>
  <header className="vc-title-bar">
   <button type="button" className="vc-title-brand" aria-label="Início do Vida de Craque" onClick={()=>setPanel('home')}>
    <span className="vc-title-logo" aria-hidden="true">VC</span><span><strong>Vida de Craque</strong><small>Modo carreira</small></span>
   </button>
   <nav className="vc-title-nav" aria-label="Menu da capa">
    {PANELS.map(({id,label,Icon})=><button type="button" key={id} aria-pressed={panel===id} className={panel===id?'is-active':''} onClick={()=>setPanel(id)}><Icon size={19} aria-hidden="true"/><span>{label}</span></button>)}
   </nav>
   <button type="button" className="vc-title-exit" onClick={onExit} aria-label="Voltar ao portal" title="Voltar ao portal"><ArrowLeft size={20} aria-hidden="true"/></button>
   <button type="button" className="vc-title-enter" onClick={onPlay} onPointerEnter={e=>{if(e.pointerType==='mouse')onPrepare?.()}} onFocus={onPrepare} aria-disabled={entryLoading}>Entrar</button>
  </header>
  <div className="vc-cover-copy vc-title-copy">
   {!duel&&challenge!==undefined&&<div className="vc-cover-challenge"><Target size={18} aria-hidden="true"/> <span>DESAFIO DE CARREIRA</span> <strong>{challenge} OVR</strong></div>}
   {duel&&<div className="vc-cover-challenge"><Target size={18} aria-hidden="true"/> <span>DUELO ENTRE AMIGOS</span> <strong>{DUEL_PLAYER.modeLabel}</strong></div>}
   <div className="vc-title-wordmark">
    <div className="vc-title-kicker">Modo carreira</div>
    <Crown className="vc-title-crown" size={46} aria-hidden="true"/>
    <h1 id="vc-game-title">Vida de <em>Craque</em></h1>
   </div>
   {activePanel?<section className="vc-title-panel" aria-live="polite" aria-label={activePanel.title}>
    <h2>{activePanel.title}</h2><p>{activePanel.copy}</p>
   </section>:<>
    <p>{duel?DUEL_PLAYER.name+' · '+DUEL_PLAYER.position+' · '+DUEL_PLAYER.club+' · '+DUEL_PLAYER.startAge+' anos. Todos começam iguais. A carreira e o resultado deste duelo ficam separados do seu jogo normal.':challenge!==undefined?'Alcance o geral do desafio e compartilhe o seu resultado.':'Da base ao estrelato. Suas escolhas dentro e fora de campo moldam sua carreira, sua fama e seu legado.'}</p>
    <ul className="vc-title-perks">
     <li><GitBranch aria-hidden="true"/><span>Tome decisões<br/> de carreira</span></li>
     <li><Trophy aria-hidden="true"/><span>Construa<br/> seu legado</span></li>
     <li><Star aria-hidden="true"/><span>Viva a vida<br/> de um craque</span></li>
    </ul>
   </>}
   <button type="button" onClick={onPlay} onPointerEnter={e=>{if(e.pointerType==='mouse')onPrepare?.()}} onFocus={onPrepare} aria-disabled={entryLoading} className="vc-arcade-cta vc-title-play"><Play size={25} fill="currentColor" aria-hidden="true"/><span>{action}</span></button>
   {duel&&<section className="vc-duel-invite" aria-label="Convite do duelo">
    <DuelShareControls text={careerDuelInviteText(duelSeed)} label="Copiar convite" whatsLabel="Convidar pelo WhatsApp"/>
    <a href={import.meta.env.BASE_URL+'vida-de-craque/'}>Voltar à carreira normal</a>
   </section>}
   {!duel&&onDuel&&<button type="button" className="vc-title-pro" onClick={onDuel} aria-disabled={entryLoading}><Target size={18} aria-hidden="true"/> Desafiar amigos</button>}
   {onAccountHistory&&<button type="button" className="vc-title-pro" onClick={onAccountHistory} aria-disabled={entryLoading}><Archive size={18} aria-hidden="true"/> Meu histórico</button>}
   {!duel&&onGallery&&<button type="button" className="vc-title-pro" onClick={onGallery} aria-disabled={entryLoading}><GalleryHorizontalEnd size={18} aria-hidden="true"/> Galeria dos Craques</button>}
   {!duel&&onLastLegacy&&<button type="button" className="vc-title-pro" onClick={onLastLegacy}><Trophy size={18} aria-hidden="true"/> Ver último legado</button>}
   {onChooseMode&&<button type="button" className="vc-title-pro" onClick={onChooseMode}><Layers size={18} aria-hidden="true"/> Escolher modo</button>}
   {entryFeedback&&<div className="vc-entry-feedback">{entryFeedback}</div>}
   {onProfessional&&<button type="button" className="vc-title-pro" onClick={onProfessional}><Trophy size={18} aria-hidden="true"/> Modo Profissional</button>}
  </div>
 </section>
}
