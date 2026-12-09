// Enriquece Top 50 (editorRank<=50): +2 dicas e +2 FAQ por jogo, derivadas
// de categoria/controles/compatibilidade do feed. Sem mecânicas inventadas.
// Idempotente: substitui dicas/FAQ geradas por este script (marcadas pelo
// conteúdo) mantendo as 2 dicas/3 FAQ originais da curadoria.
import { readFileSync, writeFileSync } from 'node:fs'
const games = JSON.parse(readFileSync('src/data/games.json', 'utf8'))
const cats = JSON.parse(readFileSync('src/data/categories.json', 'utf8'))
const label = s => cats.find(c => c.slug === s)?.label || s
const isMobile = g => g.tags.some(t => ['mobile', 'android'].includes(t.toLowerCase()))
const isLight = g => g.categories.includes('jogos-leves')
const twoPlayer = g => g.categories.includes('dois-jogadores')
const EXTRA_TIPS = {
  carros: 'Em telas sensíveis ao toque, faça toques curtos no volante para corrigir a trajetória sem girar demais.',
  corrida: 'Guarde o turbo/nitro (quando o jogo tiver) para retas longas e saídas de curva.',
  futebol: 'Treine primeiro a mira e a força em chutes simples antes de tentar jogadas difíceis.',
  motos: 'Nas subidas, alivie o acelerador no topo para não empinar e perder o controle.',
  acao: 'Use o cenário a seu favor e não fique parado em áreas abertas.',
  tiro: 'Recarregue em momentos seguros, nunca no meio do confronto.',
  aventura: 'Preste atenção aos sinais visuais do cenário: eles costumam indicar o próximo passo.',
  plataforma: 'Observe o ciclo completo dos obstáculos antes de saltar.',
  'quebra-cabeca': 'Se travar, afaste-se das peças por um instante e volte olhando as cores dominantes.',
  raciocinio: 'Teste uma hipótese de cada vez para entender o que realmente funciona.',
  maquiagem: 'Comece pela pele e pelos olhos; batom e acessórios fecham o visual.',
  moda: 'Escolha uma peça principal e monte o resto do look em volta dela.',
  infantis: 'Jogue junto com um adulto nas primeiras vezes para descobrir todas as interações.',
  estrategia: 'Observe o adversário antes de gastar todos os recursos de uma vez.',
  simuladores: 'Comece devagar até dominar os comandos; precisão vale mais que pressa.',
  terror: 'Se o caminho parecer óbvio demais, procure uma rota alternativa.',
  zumbis: 'Priorize os inimigos mais rápidos e mantenha sempre uma saída livre.',
  estacionamento: 'Manobre devagar e corrija o ângulo em pequenas etapas.',
  caminhoes: 'Faça curvas largas: veículos longos precisam de mais espaço.',
  esportes: 'Domine o tempo (timing) do movimento antes de tentar jogadas arriscadas.',
  cartas: 'Pense duas jogadas à frente antes de mover uma carta.',
  memoria: 'Associe cada símbolo a um lugar fixo da tela para lembrar dos pares.',
}
let changed = 0
for (const g of games) {
  if (!g.editorRank || g.editorRank > 50) continue
  const main = g.categories.find(c => EXTRA_TIPS[c]) || g.categories[0]
  const baseTips = (g.tipsPt || []).slice(0, 2)
  const extra = [
    EXTRA_TIPS[main] || 'Faça uma primeira partida curta só para aprender os comandos, sem se preocupar com o resultado.',
    twoPlayer(g)
      ? 'Para jogar a dois no mesmo aparelho, combinem os lados do teclado/tela antes de começar para ninguém se atrapalhar.'
      : isMobile(g)
        ? 'No celular, vire o aparelho na horizontal e use a tela cheia do Joga no Clique para ver melhor e tocar com precisão.'
        : 'Use o botão de tela cheia do Joga no Clique para jogar com a imagem maior e sem distrações.',
  ]
  g.tipsPt = [...new Set([...baseTips, ...extra])].slice(0, 4)
  const baseFaq = (g.faqPt || []).slice(0, 3)
  g.faqPt = [...baseFaq,
    { q: `Preciso baixar ou instalar ${g.title}?`,
      a: `Não. ${g.title} abre direto no navegador pelo Joga no Clique: toque em JOGAR AGORA e jogue sem baixar, sem instalar e sem cadastro.` },
    { q: `Como volto a jogar ${g.title} depois?`,
      a: `Toque no coração para favoritar ${g.title} ou volte pelo Histórico/Continue jogando: favoritos e jogos recentes ficam salvos neste aparelho. Ele também está em ${label(main)} e na Seleção da casa (Escolha do editor nº ${g.editorRank}).${isLight(g) ? ' É um jogo leve, indicado também para celular fraco e PC antigo.' : ''}` },
  ]
  changed++
}
writeFileSync('src/data/games.json', JSON.stringify(games, null, 1) + '\n')
console.log(`Top 50 enriquecido: ${changed} jogos (4 dicas + 5 FAQ cada)`)
