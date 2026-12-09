export const PAIR_COUNT = 6
export const MAX_SCORE = 1000
export const SYMBOLS = [
  ['🚀', 'Foguete'], ['🍉', 'Melancia'], ['⭐', 'Estrela'], ['🐙', 'Polvo'],
  ['🎮', 'Controle'], ['💎', 'Diamante'], ['🍀', 'Trevo'], ['⚡', 'Raio'],
  ['🐸', 'Sapo'], ['🛸', 'Disco voador'], ['🎯', 'Alvo'], ['🥝', 'Kiwi'],
] as const

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
})
export function gameDay(now = new Date()) {
  const parts = formatter.formatToParts(now)
  const part = (key: string) => parts.find(entry => entry.type === key)?.value ?? ''
  return [part('year'), part('month'), part('day')].join('-')
}
export function dailyDeck(day: string) {
  let seed = 2166136261
  for (const char of 'jnc-memory-v1:' + day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  const shuffle = <T,>(items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const j = Math.floor(seed / 4294967296 * (i + 1))
      ;[items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }
  const picked = shuffle(SYMBOLS.map((_, i) => i)).slice(0, PAIR_COUNT)
  return shuffle([...picked, ...picked])
}
export type MemoryState = { first: number | null; second: number | null; matched: number[]; moves: number; last: 'match' | 'miss' | null }
export const blankRound = (): MemoryState => ({ first: null, second: null, matched: [], moves: 0, last: null })
export function flipMemory(state: MemoryState, deck: number[], index: number): MemoryState {
  if (!Number.isInteger(index) || index < 0 || index >= deck.length ||
      state.second !== null || state.first === index || state.matched.includes(index)) return state
  if (state.first === null) return { ...state, first: index, last: null }
  const moves = state.moves + 1
  if (deck[index] !== deck[state.first]) return { ...state, second: index, moves, last: 'miss' }
  return { first: null, second: null, matched: [...state.matched, state.first, index], moves, last: 'match' }
}
export function closeMiss(state: MemoryState): MemoryState {
  return state.second === null ? state : { ...state, first: null, second: null }
}
export function memoryScore(moves: number) {
  return Math.max(0, MAX_SCORE - 75 * Math.max(0, moves - PAIR_COUNT))
}
