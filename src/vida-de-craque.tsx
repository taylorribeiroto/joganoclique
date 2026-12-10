import { useEffect, useRef, useState } from 'react'
// Vida de Craque — jogo ORIGINAL do Joga no Clique (canvas, sem dependências).
// Carreira em 5 fases: mire no alvo, trave a força na zona verde e faça o gol.
// Toque/clique ou Espaço. Recorde salvo neste aparelho.
const PHASES = ['Treino na várzea', 'Estreia no profissional', 'Clássico da cidade', 'Semifinal', 'Final do campeonato']
export default function VidaDeCraque() {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef({ phase: 0, shot: 0, goals: 0, power: 0, dir: 1, aiming: true, msg: 'Toque para travar a força na zona verde!', ball: -1, keeper: 0.5, target: 0.2 })
  const [, force] = useState(0)
  const [best, setBest] = useState(() => Number(localStorage.getItem('jnc:vida-craque-best') || 0))
  const draw = () => {
    const c = ref.current; if (!c) return
    const x = c.getContext('2d')!; const W = c.width, H = c.height, s = state.current
    x.fillStyle = '#0b3d24'; x.fillRect(0, 0, W, H)
    x.fillStyle = '#0e5231'; for (let i = 0; i < 6; i++) if (i % 2) x.fillRect(0, i * H / 6, W, H / 6)
    // gol
    const gx = W * .18, gy = H * .1, gw = W * .64, gh = H * .42
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(gx, gy, gw, gh)
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1
    for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(gx + gw * i / 8, gy); x.lineTo(gx + gw * i / 8, gy + gh); x.stroke() }
    for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(gx, gy + gh * i / 4); x.lineTo(gx + gw, gy + gh * i / 4); x.stroke() }
    // alvo
    const tx = gx + gw * s.target, ty = gy + gh * .35
    x.strokeStyle = '#22E6A0'; x.lineWidth = 4; x.beginPath(); x.arc(tx, ty, 22, 0, 7); x.stroke()
    x.beginPath(); x.arc(tx, ty, 6, 0, 7); x.fillStyle = '#22E6A0'; x.fill()
    // goleiro
    const kx = gx + gw * s.keeper
    x.fillStyle = '#FFD500'; x.beginPath(); x.arc(kx, gy + gh * .45, 16, 0, 7); x.fill()
    x.fillRect(kx - 26, gy + gh * .45 + 14, 52, 44)
    // bola
    const bx = s.ball < 0 ? W / 2 : W / 2 + (tx - W / 2) * s.ball
    const by = s.ball < 0 ? H * .86 : H * .86 + (ty - H * .86) * s.ball
    x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, 15 - (s.ball > 0 ? s.ball * 6 : 0), 0, 7); x.fill()
    x.fillStyle = '#111'; x.beginPath(); x.arc(bx, by, 5, 0, 7); x.fill()
    // barra de força
    const pw = W * .7, px = (W - pw) / 2, py = H * .93
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(px, py, pw, 14)
    x.fillStyle = '#22E6A0'; x.fillRect(px + pw * .62, py, pw * .2, 14)
    x.fillStyle = '#FFD500'; x.fillRect(px + pw * s.power - 3, py - 3, 6, 20)
    x.fillStyle = '#fff'; x.font = 'bold 17px system-ui'; x.textAlign = 'center'
    x.fillText(s.msg, W / 2, H * .66)
    x.font = 'bold 14px system-ui'; x.fillStyle = '#cfe8da'
    x.fillText(`${PHASES[s.phase]} • Chute ${Math.min(s.shot + 1, 5)}/5 • Gols: ${s.goals}`, W / 2, 26)
  }
  useEffect(() => {
    let raf = 0
    const loop = () => {
      const s = state.current
      if (s.aiming) { s.power += .014 * s.dir; if (s.power > 1 || s.power < 0) s.dir *= -1; s.power = Math.max(0, Math.min(1, s.power)) }
      if (s.ball >= 0 && s.ball < 1) s.ball = Math.min(1, s.ball + .05)
      draw(); raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  const shoot = () => {
    const s = state.current
    if (!s.aiming) return
    s.aiming = false; s.ball = 0
    s.keeper = .15 + Math.random() * .7
    const goodPower = s.power >= .62 && s.power <= .82
    const saved = Math.abs(s.keeper - s.target) < .16
    setTimeout(() => {
      if (goodPower && !saved) { s.goals++; s.msg = 'GOOOL! A torcida vai à loucura!' }
      else if (saved) s.msg = 'O goleiro pegou! Mire longe dele.'
      else s.msg = s.power < .62 ? 'Fraco demais… trave mais perto da zona verde.' : 'Força demais! A bola isolou.'
      s.shot++
      if (s.shot >= 5) {
        if (s.goals >= 3 && s.phase < 4) { s.phase++; s.msg = `Você avançou: ${PHASES[s.phase]}!` }
        else if (s.phase === 4 && s.goals >= 3) s.msg = 'CAMPEÃO! Você virou craque de verdade!'
        else s.msg = 'Fim da temporada. Toque para tentar de novo!'
        if (s.goals > best) { setBest(s.goals); localStorage.setItem('jnc:vida-craque-best', String(s.goals)) }
        s.shot = 0; s.goals = 0; if (s.msg.includes('tentar')) s.phase = 0
      }
      s.target = [.15, .85, .3, .7, .5][Math.floor(Math.random() * 5)]
      s.ball = -1; s.aiming = true; force(n => n + 1)
    }, 650)
  }
  return (
    <div>
      <canvas ref={ref} width={720} height={480} onPointerDown={shoot} tabIndex={0} role="button"
        aria-label="Jogar Vida de Craque: toque ou pressione espaço para chutar"
        onKeyDown={e => { if (e.code === 'Space') { e.preventDefault(); shoot() } }}
        className="w-full aspect-[3/2] rounded-[22px] border border-[#22E6A0]/40 cursor-pointer touch-manipulation outline-none focus:ring-4 focus:ring-[#22E6A0]/60" />
      <p className="text-sm text-slate-400 mt-2.5">Toque no campo ou pressione <strong className="text-slate-200">Espaço</strong> para chutar. Faça 3+ gols em 5 chutes para avançar de fase.{best > 0 && <> Seu recorde: <strong className="text-[#22E6A0]">{best} gols</strong> numa fase.</>}</p>
    </div>
  )
}
