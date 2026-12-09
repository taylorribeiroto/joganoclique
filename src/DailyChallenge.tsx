import { useEffect, useMemo, useReducer, useState } from 'react'
import { ArrowLeft, Brain, CalendarDays, Check, Copy, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import info from './data/daily-challenge.json'
import { blankRound, closeMiss, dailyDeck, flipMemory, gameDay, memoryScore, PAIR_COUNT, SYMBOLS } from './daily-memory'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const recordKey = (day: string) => 'jnc:memoria-v1:' + day
function readBest(day: string): number | null {
  try {
    const value = localStorage.getItem(recordKey(day))
    if (value === null) return null
    const moves = Number(value)
    return Number.isSafeInteger(moves) && moves >= PAIR_COUNT ? moves : null
  } catch { return null }
}
type Action = { type: 'flip'; index: number } | { type: 'close' } | { type: 'reset' }

function DailyRound({ day, url, onFinish }: { day: string; url: string; onFinish: (score: number, moves: number) => void }) {
  const deck = useMemo(() => dailyDeck(day), [day])
  const [round, dispatch] = useReducer((state: ReturnType<typeof blankRound>, action: Action) => {
    if (action.type === 'flip') return flipMemory(state, deck, action.index)
    if (action.type === 'close') return closeMiss(state)
    return blankRound()
  }, undefined, blankRound)
  const [best, setBest] = useState(() => readBest(day))
  const [copyStatus, setCopyStatus] = useState<'idle' | 'done' | 'manual'>('idle')
  const done = round.matched.length === deck.length
  const locked = round.second !== null
  useEffect(() => {
    if (!locked) return
    const timer = window.setTimeout(() => dispatch({type: 'close'}), 850)
    return () => clearTimeout(timer)
  }, [locked])
  useEffect(() => {
    if (!done) return
    const current = readBest(day)
    const next = Math.min(current ?? Infinity, round.moves)
    setBest(old => Math.min(old ?? Infinity, next))
    try {
      localStorage.setItem(recordKey(day), String(next))
      // Guarda somente o melhor resultado deste dia neste navegador.
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('jnc:memoria-v1:') && key !== recordKey(day)) localStorage.removeItem(key)
      }
    } catch { /* jogo continua funcionando sem armazenamento */ }
    onFinish(memoryScore(round.moves), round.moves)
  }, [day, done, round.moves, onFinish])
  const shareText = `Fiz ${memoryScore(round.moves)} pontos em ${round.moves} jogadas no Memória Relâmpago. Consegue bater? ${url}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopyStatus('done')
    } catch { setCopyStatus('manual') }
  }
  const dateLabel = day.split('-').reverse().join('/')
  return (
    <article className="mx-auto max-w-2xl">
      <a href={BASE + '/'} className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-white mb-3"><ArrowLeft className="w-4 h-4" /> Todos os jogos</a>
      <header className="rounded-[26px] border border-violet-400/25 bg-gradient-to-br from-[#231a40] via-[#151b30] to-[#122a2c] px-4 py-5 sm:p-7">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-extrabold text-[#7cf4c8]"><CalendarDays aria-hidden="true" className="w-4 h-4" /> Desafio diário • {dateLabel}</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{info.name}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-200">{info.intro}</p>
        <dl className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-black/20 px-2.5 py-2"><dt className="text-xs text-slate-300">Jogadas</dt><dd className="font-extrabold tabular-nums">{round.moves}</dd></div>
          <div className="rounded-xl bg-black/20 px-2.5 py-2"><dt className="text-xs text-slate-300">Pares</dt><dd className="font-extrabold tabular-nums">{round.matched.length / 2}/{PAIR_COUNT}</dd></div>
          <div className="rounded-xl bg-black/20 px-2.5 py-2"><dt className="text-xs text-slate-300">Melhor hoje</dt><dd className="font-extrabold tabular-nums">{best === null ? '—' : memoryScore(best) + ' pts'}</dd></div>
        </dl>
      </header>
      <p role="status" className="mt-3 mb-2 min-h-6 text-sm font-semibold text-slate-200">
        {done ? 'Todos os pares encontrados!' : round.last === 'match' ? 'Boa! Você encontrou um par.' : round.last === 'miss' ? 'Não é um par. Tente de novo!' : round.first !== null ? 'Agora escolha a segunda carta.' : 'Toque numa carta para começar.'}
      </p>
      <ul aria-label="Tabuleiro de memória" className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {deck.map((symbol, index) => {
          const matched = round.matched.includes(index)
          const open = matched || round.first === index || round.second === index
          const name = `Carta ${index + 1}`
          return (
            <li key={index} className="min-w-0">
              <button type="button" aria-label={name + (open ? ': ' + SYMBOLS[symbol][1] + (matched ? ', par encontrado' : '') : ', fechada')}
                aria-disabled={matched || locked || round.first === index}
                onClick={() => dispatch({type: 'flip', index})}
                className={`relative grid place-items-center w-full h-16 sm:h-24 rounded-2xl border font-bold touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22E6A0] ${matched ? 'bg-[#143831] border-[#22E6A0]/60' : open ? 'bg-violet-500/20 border-violet-300/80' : 'bg-[#171e37] border-violet-400/25 hover:bg-violet-500/20'}`}>
                {open ? <span aria-hidden="true" className="text-3xl sm:text-4xl">{SYMBOLS[symbol][0]}</span> : <Sparkles aria-hidden="true" className="w-5 h-5 text-violet-300" />}
                {matched && <Check aria-hidden="true" className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-[#7cf4c8]" />}
              </button>
            </li>
          )
        })}
      </ul>
      {done && <section aria-labelledby="daily-result" className="mt-4 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
        <h2 id="daily-result" className="flex gap-2 items-center text-xl font-extrabold"><Trophy className="w-5 h-5 text-yellow-300" /> {memoryScore(round.moves)} pontos!</h2>
        <p className="text-sm text-slate-300 mt-1">Você achou os 6 pares em {round.moves} jogadas.</p>
        <button type="button" onClick={copy} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#22E6A0] px-4 py-2 text-sm font-extrabold text-slate-950"><Copy className="w-4 h-4" /> Copiar resultado</button>
        {copyStatus === 'done' && <p role="status" className="text-sm mt-2">Resultado copiado.</p>}
        {copyStatus === 'manual' && <label className="block mt-3 text-sm">Copie o texto abaixo<textarea readOnly value={shareText} className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e1427] p-2" /></label>}
      </section>}
      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => { dispatch({type: 'reset'}); setCopyStatus('idle') }}
          className="inline-flex gap-2 items-center rounded-full border border-white/20 px-4 py-2 text-sm font-bold hover:border-violet-300"><RotateCcw className="w-4 h-4" /> {done ? 'Jogar de novo' : 'Recomeçar'}</button>
        <span className="text-xs text-slate-300">Novo desafio à meia-noite, horário de Brasília.</span>
      </div>
      <section className="rounded-2xl bg-[#141B2D] border border-white/10 p-4">
        <h2 className="flex items-center gap-2 font-extrabold"><Brain className="w-4 h-4 text-[#7cf4c8]" /> Como jogar</h2>
        <p className="mt-2 text-sm text-slate-300">Vire duas cartas por vez. Se forem iguais, elas ficam abertas. Cada par de cartas viradas conta como uma jogada. Com 6 jogadas você faz 1.000 pontos; cada jogada extra tira 75, até chegar a zero.</p>
        <p className="mt-2 text-sm text-slate-300">Seu melhor resultado de hoje fica neste navegador. Não precisa criar conta.</p>
      </section>
    </article>
  )
}

export default function DailyChallenge({ url, onFinish }: { url: string; onFinish: (score: number, moves: number) => void }) {
  const [day, setDay] = useState(gameDay)
  useEffect(() => {
    const check = () => setDay(gameDay())
    const interval = window.setInterval(check, 15_000)
    window.addEventListener('focus', check)
    return () => { clearInterval(interval); window.removeEventListener('focus', check) }
  }, [])
  return <DailyRound key={day} day={day} url={url} onFinish={onFinish} />
}
