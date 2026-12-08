const manual = {
  'paper-minecraft': 'Setas: mover. Espaço ou seta para cima: pular. E: abrir o inventário. P: pausar ou retomar.',
  'wordix': 'Digite as letras pelo teclado. Enter: enviar o palpite. Backspace: apagar uma letra.',
  'minecraft-towerdefense': 'Clique no caminho para colocar uma armadilha. Clique fora do caminho para colocar uma torre.',
  'obby-park-tycoon': 'WASD ou setas: mover. Espaço: pular. Arraste o mouse para girar a câmera e use a roda do mouse para ajustar o zoom.',
  'cycle-racing-game': 'A e D ou setas direcionais: mover para a esquerda e para a direita.',
}
export const pcControlFallback = 'O fornecedor não detalhou os comandos de PC. Abra o jogo e confira o tutorial ou o menu de controles, se houver.'
const controls = [
  ['W, A, S, D', /\b(?:wasd|w[ ,/]+a[ ,/]+s[ ,/]+d)\b/i],
  ['Setas', /\b(?:arrow\s+keys?|arrowkeys|setas do teclado|(?:directional|left|right|up|down)\s+arrows?|arrows?\s+(?:to|or)\b)\b/i],
  ['Espaço', /\b(?:[Ss]pace\s?[Bb]ar|espaço|[Pp]ress [Ss]pace|[Hh]old [Ss]pace|[Hh]it [Ss]pace|(?:or|and) [Ss]pace(?=\s*[.,;]|$)|[Ss]pace\s+(?:key|to (?:jump|shoot|play|attack|start|skip|boost|move))|SPACE|Space(?!\s+(?:Invaders|Travel|Station)))\b/],
  ['Shift', /\bshift\b/i],
  ['Enter', /\b(?:[Pp]ress\s+[Ee]nter|enter\s+(?:key|to\s+(?:submit|confirm|start))|tecla\s+enter)\b|\bENTER\b/],
  ['Esc', /\besc\b|\bescape\s+key\b/i],
  ['Tab', /\b(?:press\s+tab|tab\s+key|tab\s*[-:]\s*(?:menu|score))\b|\bTAB\b/],
  ['Backspace', /\bbackspace\b/i],
  ['Ctrl', /\bctrl\b/i],
  ['Mouse', /\bmouse\b/i],
  ['Clique esquerdo', /\b(?:left(?:\s+mouse)?\s+(?:click|button)|lmb|clique esquerdo)\b/i],
  ['Clique direito', /\b(?:right(?:\s+mouse)?\s+(?:click|button)|rmb|clique direito)\b/i],
  ['Roda do mouse', /\b(?:mouse wheel|scroll wheel|roda do mouse)\b/i],
  ['Clique do mouse', /\b(?:mouse click|click to (?:play|shoot|jump|aim|move|select|interact|attack|control)|click or tap to play|cliques? do mouse)\b/i],
]
const actions = [
  ['mover', '(?:move(?: around)?|walk|control your character)'],
  ['dirigir', '(?:drive|steer)'],
  ['pular', '(?:jump|hop)'],
  ['atacar', '(?:attack|hit)'],
  ['mirar', 'aim'],
  ['atirar', '(?:shoot|fire)'],
  ['pausar', 'pause'],
  ['reiniciar', '(?:restart|reset)'],
  ['abrir o menu', '(?:open (?:the )?menu)'],
]
const pairs = [
  ['WASD', '(?:WASD|W A S D)'],
  ['Setas', '(?:Arrow Keys?|Arrows)'],
  ['Espaço', '(?:Space(?:bar| bar)?)'],
  ['Shift', 'Shift'],
  ['Mouse', 'Mouse'],
  ['Clique esquerdo', '(?:Left(?: mouse)? click|LMB)'],
  ['Clique direito', '(?:Right(?: mouse)? click|RMB)'],
]
export function getPcControls(game) {
  const original = (game.instructionsOriginal || '').replace(/\s+/g, ' ').trim()
  const pt = (game.instructionsPt || '').trim()
  const labels = controls.filter(([, re]) => re.test(original)).map(([label]) => label)
  if (labels.includes('Clique do mouse') && labels.some(label => label === 'Clique esquerdo' || label === 'Clique direito')) {
    labels.splice(labels.indexOf('Clique do mouse'), 1)
  }
  const directionalKeys = /\b(?:Arrows?|ARROWS?)\s*(?:[-:]|$)|\bWASD\s+(?:or\s+)?[Aa]rrows?\b/.test(original)
  if (directionalKeys && !labels.includes('Setas')) labels.push('Setas')
  // O texto traduzido automaticamente pode sugerir dispositivos não citados.
  // Use-o apenas quando foi escrito como instrução específica, não como modelo.
  const customPt = /^(?:Controles indicados pelo jogo:|Use o teclado, o mouse ou os toques)/i.test(pt)
    ? '' : pt.split(/\bNo celular\b/i)[0].trim()
  const curated = customPt && /\b(?:wasd|setas?|espaço|mouse|clique|teclas?|teclado|arraste)\b/i.test(customPt)
    ? customPt.replace(/\bconduzir\b/g, 'dirigir').replace(/travão/g, 'freio').replace(/câmara/g, 'câmera')
    : ''
  const explicit = []
  for (const [label, key] of pairs) {
    for (const [action, verb] of actions) {
      const re = new RegExp('\\b' + key + '\\s+(?:to|[-–—:]|ndash)\\s*' + verb + '\\b', 'i')
      if (re.test(original)) explicit.push(label + ' para ' + action)
    }
  }
  const description = manual[game.slug] || curated || (explicit.length ? explicit.join('; ') + '.' : '')
  return { labels, description, partial: !description }
}
