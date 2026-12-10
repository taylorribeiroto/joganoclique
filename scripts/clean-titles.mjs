// Limpeza de títulos do catálogo (regras de curadoria Joga no Clique):
// 1) nomes lixo/genéricos ganham nome PT descritivo (mapa manual por slug, URL preservada);
// 2) CAIXA ALTA vira Title Case, preservando siglas (3D, FIFA, RPG, BMX...);
// 3) espaços duplicados e espaço antes de ":" removidos; palavra repetida seguida deduplicada.
// Nomes próprios conhecidos são mantidos (busca do usuário). Sem inventar avaliação.
import { readFileSync, writeFileSync } from 'node:fs'
const MANUAL = {
  'hppppppppppppppppp': 'Futebol de Cabeça',
  'bmx': 'BMX Radical',
  '100000000-grains-of-rice': '100 Milhões de Grãos de Arroz',
  '13': 'Jogo do 13',
}
const KEEP = new Set(['3D','2D','FIFA','RPG','BMX','IO','GTA','NBA','UFC','F1','HD','VR','AI','TV','PC','XXL','PRO'])
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
let changed = 0
for (const g of games) {
  const old = g.title
  let t = MANUAL[g.slug] || old
  t = t.replace(/\s+/g, ' ').replace(/\s+:/g, ':').trim()
  t = t.replace(/\b(\w+(?: \w+)?) \1\b/gi, '$1')
  if (t === t.toUpperCase() && /[A-Z]{3,}/.test(t)) {
    t = t.split(' ').map(w => KEEP.has(w.replace(/[^A-Z0-9]/g, ''))
      ? w : w.charAt(0) + w.slice(1).toLowerCase()).join(' ')
  }
  if (t !== old) {
    g.title = t; changed++
    if (g.descriptionPt?.includes(old)) g.descriptionPt = g.descriptionPt.split(old).join(t)
    if (g.instructionsPt?.includes(old)) g.instructionsPt = g.instructionsPt.split(old).join(t)
  }
}
writeFileSync('src/data/games.json', JSON.stringify(games))
console.log('títulos limpos:', changed, '/', games.length)
