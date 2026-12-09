import { ArrowRight, Flame, Gamepad2, Target } from 'lucide-react'

export const gameCoverPath='vida-de-craque-media/cover-career.webp'
export const gameSharePath='vida-de-craque-media/cover-social.jpg'

export default function GameCover({challenge,hasSave,onPlay}:{challenge?:number;hasSave:boolean;onPlay:()=>void}){
 return <section className="vc-cover" aria-labelledby="vc-game-title">
  <img className="vc-cover-art" src={import.meta.env.BASE_URL+gameCoverPath} alt="" fetchPriority="high"/>
  <div className="vc-cover-pattern" aria-hidden="true"/>
  <div className="vc-cover-top"><Gamepad2 aria-hidden="true" size={16}/> <span>JOGO ORIGINAL</span><span>CARREIRA / FUTEBOL</span></div>
  <div className="vc-cover-copy">
   {challenge!==undefined&&<div className="vc-cover-challenge"><Target size={18} aria-hidden="true"/> <span>DESAFIO DE CARREIRA</span> <strong>{challenge} OVR</strong></div>}
   <h1 id="vc-game-title">VIDA DE <em>CRAQUE</em></h1>
   <p>{challenge!==undefined?'Alcance o geral do desafio e compartilhe o seu resultado.':'Da base ao estrelato. Cada escolha muda o rumo da sua carreira.'}</p>
   <button type="button" onClick={onPlay} className="vc-arcade-cta">{hasSave?'Continuar minha carreira':challenge!==undefined?'Jogar o desafio':'Jogar agora'} <ArrowRight size={19} aria-hidden="true"/></button>
   <div className="vc-cover-meta"><Flame size={13} aria-hidden="true"/> Grátis <span>·</span> Sem cadastro <span>·</span> Partidas automáticas</div>
  </div>
 </section>
}
