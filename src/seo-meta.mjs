// SEO de páginas de jogo: título ≤ ~60 caracteres e meta description ≤ ~155
// caracteres, cortados em limite de palavra e sem pontuação/parênteses soltos.
// Usado pelo prerender (scripts/prerender.mjs) e pelo app (src/App.tsx),
// para que o HTML estático e a navegação no navegador fiquem iguais.

export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 155

const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim()

const TITLE_SUFFIXES = [' — Jogar Online Grátis | Joga no Clique', ' — Jogar Online Grátis', ' — Jogar Grátis']

/** Título da página de jogo: usa o sufixo mais completo que couber em 60 caracteres. */
export function gamePageTitle(name, max = TITLE_MAX) {
  const n = clean(name)
  for (const suffix of TITLE_SUFFIXES) {
    if ((n + suffix).length <= max) return n + suffix
  }
  return truncateAtWord(n, max)
}

function truncateAtWord(text, max) {
  if (text.length <= max) return text
  const budget = max - 1 // reserva espaço para "…"
  let cut = text.slice(0, budget + 1)
  const sp = cut.lastIndexOf(' ')
  cut = sp > 0 ? cut.slice(0, sp) : cut.slice(0, budget)
  return stripTrailing(cut) + '…'
}

// Remove pontuação final e aberturas sem fechamento no fim do trecho cortado.
function stripTrailing(text) {
  let t = text
  for (;;) {
    const before = t
    t = t.replace(/[\s,;:.\-–—|/&+*“"'‘(\[{]+$/u, '')
    // Parêntese/colchete aberto sem fechamento: corta a partir dele.
    for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) {
      const i = t.lastIndexOf(open)
      if (i >= 0 && !t.slice(i).includes(close)) t = t.slice(0, i)
    }
    // Aspas curvas de abertura “ sem fechamento.
    const q = t.lastIndexOf('“')
    if (q >= 0 && !t.slice(q).includes('”')) t = t.slice(0, q)
    t = t.replace(/\s+$/u, '')
    if (t === before) return t
  }
}

const CONNECTORS = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'ou', 'com', 'para', 'em', 'no', 'na', 'nos', 'nas', 'a', 'o', 'os', 'as', 'à', 'ao', 'aos', 'às', 'que', 'um', 'uma', 'uns', 'umas', 'sem', 'por', 'pelo', 'pela', 'se', 'seu', 'sua', 'seus', 'suas'])

// Tira palavras de ligação no fim ("de dia ou à…" -> "de dia…").
function stripConnectors(text) {
  let words = text.split(' ')
  while (words.length > 1 && CONNECTORS.has(words[words.length - 1].toLowerCase())) words = words.slice(0, -1)
  return words.join(' ')
}

/**
 * Meta description da página de jogo: "Jogue {nome} online grátis sem baixar.
 * {descrição}". Se couber em 155 caracteres, devolve inteiro. Senão, corta em
 * limite de palavra, remove pontuação/conectivos soltos e acrescenta "…".
 */
export function gameMetaDescription(name, descriptionPt, max = DESCRIPTION_MAX) {
  const full = clean(`Jogue ${clean(name)} online grátis sem baixar. ${clean(descriptionPt)}`)
  if (full.length <= max) return full
  const budget = max - 1 // reserva espaço para "…"
  let cut = full.slice(0, budget)
  if (!/\s/.test(full[budget])) {
    const sp = cut.lastIndexOf(' ')
    if (sp > 0) cut = cut.slice(0, sp)
  }
  for (;;) {
    const before = cut
    cut = stripConnectors(stripTrailing(cut))
    if (cut === before) break
  }
  return cut + '…'
}
