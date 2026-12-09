// Similarity should reflect gameplay, not import order or broad device tags.
const generic = new Set([
  '1 player','2d','3d','3d games','android','arcade','best','best games','boy','boys','casual','classic',
  'fun','funny','game','games','girl','girls','h5','html','html5','html5 games','hypercasual','king','mobile',
  'new','online','simple','skill','unity3d','webgl',
])
const broad = new Set(['acao','aventura','esportes','jogos-3d','jogos-para-celular','jogos-para-pc-fraco','classicos'])
const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim()
const keepTag = tag => tag.length > 1 && !generic.has(tag) && !/^20\d\d games?$/.test(tag)
const topicMatchers = [
  ['penaltis', /\b(penalty|penalties|penalti|free kick|tiro livre)\b/],
  ['motocross', /\b(motocross|dirt bike|moto x3m|bike stunt|moto stunt)\b/],
  ['drift', /\b(drift|drifting)\b/],
  ['minecraft', /\b(minecraft|mine craft|crafting)\b/],
  ['xadrez', /\b(chess|xadrez)\b/],
  ['sudoku', /\b(sudoku)\b/],
]
const signals = (game, groups) => {
  const keys = new Map()
  const tags = game.tags.map(normalize).filter(keepTag)
  for (const tag of tags) keys.set('tag:' + tag, 1.1)
  for (const cat of game.categories) keys.set('cat:' + cat, broad.has(cat) ? 0.15 : 1.65)
  if (game.sourceCategory) keys.set('source:' + normalize(game.sourceCategory), 0.2)
  const title = normalize(game.title)
  for (const [topic, pattern] of topicMatchers) {
    if (topic === 'xadrez' && /\baeroplane chess\b/.test(title)) continue
    if (pattern.test(title)) keys.set('topic:' + topic, 5)
    else if (tags.some(tag => pattern.test(tag))) keys.set('topic:' + topic, 2.6)
  }
  if (/\b(chess|xadrez|draughts|checkers|ludo|mahjong|board|gomoku|reversi)\b/.test(title)) keys.set('topic:tabuleiro', 3)

  for (const group of groups.get(game.slug) || []) keys.set('guide:' + group, 4)
  return keys
}
export function computeRelatedGames(games, editorialGroups = [], limit = 8) {
  const groups = new Map()
  editorialGroups.forEach((slugs, group) => slugs.forEach(slug => {
    if (!groups.has(slug)) groups.set(slug, [])
    groups.get(slug).push(group)
  }))
  const keysByGame = games.map(game => signals(game, groups))
  const byKey = new Map()
  const names = games.map(game => normalize(game.title))
  keysByGame.forEach((keys, index) => {
    for (const key of keys.keys()) {
      if (!byKey.has(key)) byKey.set(key, [])
      byKey.get(key).push(index)
    }
  })
  const result = new Map()
  keysByGame.forEach((keys, i) => {
    const score = new Map()
    for (const [key, base] of keys) {
      const related = byKey.get(key)
      const weight = base * Math.log1p(games.length / related.length)
      for (const j of related) {
        if (i !== j && names[i] !== names[j]) score.set(j, (score.get(j) || 0) + weight)
      }
    }
    const rank = [...score].sort(([a, x], [b, y]) =>
      (y / Math.max(1, (keysByGame[b].size / 15) ** 0.30)) - (x / Math.max(1, (keysByGame[a].size / 15) ** 0.30))
      || games[a].slug.localeCompare(games[b].slug, 'en'))
    const seen = new Set()
    const chosen = []
    for (const [j] of rank) {
      if (seen.has(names[j])) continue
      seen.add(names[j])
      chosen.push(games[j].slug)
      if (chosen.length >= limit) break
    }
    result.set(games[i].slug, chosen)
  })
  return result
}
