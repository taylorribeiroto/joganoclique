import type { Career, Choice, Event } from './engine.ts'

// Ajustes relativos à função normal do atleta, aplicados só ao próximo calendário.
export const FOOTBALL_PLANS = {
  ritmo:       { minutes: 7, selection: .035, goals: 1, assists: 1, workload: 1,
    summary: 'O plano busca mais minutos e um pouco mais de espaço na escalação.' },
  minutos:     { minutes: -12, selection: .015, goals: 1, assists: 1, workload: .65,
    summary: 'A minutagem será controlada e o risco de uma nova lesão por desgaste diminui.' },
  finalizacao: { minutes: 0, selection: 0, goals: 1.23, assists: .90, workload: 1.15,
    summary: 'A função aumenta a chance de gols por 90 minutos, mas reduz a criação para os colegas.' },
  criacao:     { minutes: 0, selection: 0, goals: .87, assists: 1.26, workload: 1,
    summary: 'A função aumenta a chance de assistências por 90 minutos, com menos chegadas para finalizar.' },
  cobertura:   { minutes: 3, selection: .04, goals: .89, assists: .91, workload: .95,
    summary: 'O trabalho defensivo favorece a escalação, com menos participação direta em gols.' },
  transicao:   { minutes: -3, selection: 0, goals: 1.11, assists: 1.13, workload: 1.28,
    summary: 'O jogo de transição favorece gols e assistências por 90, mas aumenta o risco de desgaste.' },
  polivalencia:{ minutes: 4, selection: .065, goals: .93, assists: .95, workload: 1.05,
    summary: 'Atuar em mais de uma função abre chances de entrar em campo, mas dispersa o foco ofensivo.' },
  retorno:     { minutes: -17, selection: 0, goals: .98, assists: .98, workload: .52,
    summary: 'O retorno progressivo reduz a carga ao voltar ao campo, sem apressar a recuperação atual.' },
} as const
export type FootballPlan = keyof typeof FOOTBALL_PLANS
export function isFootballPlan(value: unknown): value is FootballPlan {
 return typeof value === 'string' && Object.hasOwn(FOOTBALL_PLANS,value)
}

type Role = 'goleiro'|'zaga'|'lado'|'meio'|'ataque'
type FootballEvent = Event & { roles?:Role[]; when?:(career:Career)=>boolean }
export function footballRole(position:string):Role{
 if(position==='Goleiro')return 'goleiro'
 if(/^(Defensor|Zagueiro|Líbero)$/.test(position))return 'zaga'
 if(/^(Lateral|Ala |Ponta|Meia esquerda|Meia direita)/.test(position))return 'lado'
 if(/^(Meia|Volante)/.test(position))return 'meio'
 return 'ataque'
}
type Readiness = Pick<Choice,'readiness'|'coachTrust'|'risk'|'visual'>
function option(label:string,description:string,headline:string,effects:Choice['effects'], footballPlan:FootballPlan, more:Readiness={}):Choice {
 const consequence=FOOTBALL_PLANS[footballPlan].summary
 return {label,description:description+' No próximo calendário: '+consequence,headline,effects,footballPlan,...more}
}
const field=(id:string,title:string,story:string,choices:Choice[],rest:Partial<Pick<FootballEvent,'roles'|'when'|'visual'|'minAge'|'maxAge'>>={}):FootballEvent=>
 ({id:'fut-'+id,title,story,choices,category:'campo',visual:'training',...rest})

export const FOOTBALL_EVENTS:FootballEvent[]=[
 field('mapa-do-treino','O que treinar depois do coletivo?',
  'A preparação separou um bloco individual antes da próxima fase da carreira. Dá para insistir num fundamento, intensificar os coletivos ou preparar melhor o corpo.',
  [
   option('Corrigir o fundamento mais fraco','A técnica evolui, mas a sessão extra pesa no físico.','Comissão abre bloco individual para corrigir fundamento',{talento:7,mental:2,fisico:-3},'ritmo',{coachTrust:1,readiness:-1}),
   option('Pedir outro papel no coletivo','Você melhora sua leitura e vira opção em mais de um setor, mas tem menos repetições na sua especialidade.','Jogador testa nova função em coletivo',{mental:5,disciplina:2,talento:-2},'polivalencia',{coachTrust:4,readiness:2,visual:'career'}),
   option('Trabalhar mobilidade e controlar carga','A condição física melhora, mas parte do treino técnico fica para depois.','Preparador ajusta carga para preservar sequência',{fisico:6,disciplina:3,talento:-2},'minutos',{readiness:3,visual:'health'}),
  ]),
 field('do-banco','Espaço vindo do banco',
  'A comissão quer definir como você entra nas próximas partidas: muitos minutos logo, um papel específico ou cobertura de mais de uma função.',
  [
   option('Pedir uma sequência mais longa','Você trabalha para sustentar o ritmo, mas perde tempo com fundamentos individuais.','Reserva pede sequência para disputar minutos',{fisico:5,disciplina:2,talento:-2},'ritmo',{coachTrust:3,readiness:3}),
   option('Ser a primeira opção em duas funções','Você vira alternativa de escalação, mas demora mais para se fixar na posição de origem.','Comissão testa atleta em duas funções para ampliar opções',{mental:6,disciplina:3,talento:-3},'polivalencia',{coachTrust:5,readiness:1,visual:'career'}),
   option('Ganhar a vaga fechando espaços','A postura ajuda na confiança do treinador, mas você aparece menos no ataque.','Reserva aposta em leitura defensiva para ganhar espaço',{disciplina:6,mental:3,reputacao:-2},'cobertura',{coachTrust:5,readiness:1}),
  ],{when:c=>c.squadRole!=='titular'}),
 field('veterano-calendario','Seu corpo aguenta o calendário?',
  'O preparador vê queda de rendimento no fim das partidas. Antes do calendário apertar, você pode preservar minutos ou tentar seguir como referência em campo.',
  [
   option('Limitar os minutos nos jogos','A recuperação melhora, mas você sai de campo mais cedo.','Comissão prepara minutagem controlada para veterano',{fisico:7,disciplina:3,reputacao:-2},'minutos',{readiness:3,visual:'health'}),
   option('Apostar no ritmo de jogo','Você treina para atuar mais e ganha técnica, mas a carga pesa no físico.','Veterano prepara sequência de minutos apesar do calendário',{talento:5,mental:3,fisico:-5},'ritmo',{coachTrust:2,readiness:-2,risk:.09}),
   option('Compensar com leitura e cobertura','Você usa posicionamento para correr menos atrás da bola, mas participa menos das jogadas de ataque.','Veterano ajusta posição para render sem aumentar carga',{mental:7,disciplina:3,talento:-3},'cobertura',{coachTrust:3,readiness:2,visual:'career'}),
  ],{minAge:27,visual:'health'}),
 field('ultima-etapa','Última etapa da volta aos jogos',
  'Sua recuperação ainda não terminou. O departamento médico quer saber como você pretende dosar os minutos quando estiver liberado.',
  [
   option('Voltar em blocos e revisar a carga','Você protege o corpo e a disciplina, mas tem menos tempo de jogo no retorno.','Departamento médico prepara retorno progressivo',{fisico:7,disciplina:3,talento:-2},'retorno',{coachTrust:3,readiness:3,visual:'health'}),
   option('Pedir sequência após liberação','Você busca ritmo e ganha confiança, mas o volume pode pesar depois da volta.','Atleta quer ganhar ritmo assim que tiver liberação',{talento:5,mental:4,fisico:-5},'ritmo',{readiness:-2,visual:'training'}),
   option('Voltar numa função com menos arrancadas','Você adianta a adaptação tática, mas perde parte da repetição na posição de origem.','Comissão testa função de cobertura para retorno aos jogos',{mental:6,disciplina:3,talento:-2},'cobertura',{coachTrust:4,readiness:2,visual:'career'}),
  ],{when:c=>!!(c.recovery?.gamesRemaining||c.injurySeasons),visual:'health'}),
 field('video-fundamento','A análise encontrou um padrão',
  'O analista mostrou que você demora a decidir antes de receber a bola. Existe tempo para ajustar a leitura, o gesto técnico ou o posicionamento.',
  [
   option('Treinar leitura antes de receber','Você reconhece mais cedo a pressão e ganha opções, mas abre mão de uma sessão física.','Análise de vídeo vira plano de leitura de jogo',{mental:8,disciplina:2,fisico:-2},'polivalencia',{coachTrust:4,readiness:2,visual:'career'}),
   option('Repetir o gesto sob pressão','A técnica evolui, mas as repetições mais intensas tiram um pouco do descanso.','Atleta repete fundamento em treino com pressão real',{talento:7,mental:2,fisico:-4},'ritmo',{readiness:-1}),
   option('Ajustar a posição sem a bola','Você facilita a cobertura coletiva, mas abre mão de buscar o lance de destaque.','Novo posicionamento melhora cobertura do time',{disciplina:6,mental:3,reputacao:-3},'cobertura',{coachTrust:4,readiness:3}),
  ]),
 field('planilha-pretemporada','O teste da pré-temporada',
  'A comissão separou resistência, explosão e adaptação tática. A melhor nota pode influenciar quanto você joga e em quais funções.',
  [
   option('Construir resistência para os 90','Você ganha fôlego e pode sustentar mais minutos, mas treina menos gestos técnicos.','Bateria física reforça aposta em sequência de minutos',{fisico:7,disciplina:2,talento:-2},'ritmo',{coachTrust:2,readiness:3}),
   option('Trabalhar reação e versatilidade','Você ganha alternativas para entrar no time, mas fica com menos energia para a rodada.','Comissão amplia funções testadas na pré-temporada',{mental:5,talento:4,fisico:-4},'polivalencia',{coachTrust:4,readiness:-1}),
   option('Planejar picos com pausas','Você protege o físico a longo prazo, mas troca minutos por controle de carga.','Preparação adota blocos curtos de alta qualidade',{fisico:5,disciplina:5,reputacao:-2},'minutos',{readiness:2,visual:'rest'}),
  ]),
 field('goleiro-saida','O goleiro vira primeiro passador?',
  'O rival pressiona a saída. A comissão testa cobrar tiros de meta por dentro, alongar a bola ou manter você mais perto da área.',
  [
   option('Pedir a bola curta sob pressão','Seu passe curto evolui, mas a repetição custa condicionamento.','Goleiro participa da saída curta no treino',{talento:7,mental:3,fisico:-3},'polivalencia',{coachTrust:2,readiness:1}),
   option('Ajustar o passe longo para o corredor','Você cria a primeira transição e refina a técnica, mas assume mais desgaste para cobrir a linha alta.','Goleiro treina lançamentos que iniciam contra-ataques',{talento:6,fisico:-4,mental:2},'transicao',{readiness:-2}),
   option('Manter profundidade e orientar a zaga','Você reforça cobertura e leitura, mas é menos participante da construção.','Goleiro prioriza profundidade e comunicação',{mental:6,disciplina:4,talento:-2},'cobertura',{coachTrust:5,readiness:3,visual:'career'}),
  ],{roles:['goleiro']}),
 field('goleiro-cruzamento','A bola aérea é sua?',
  'Depois de sofrer com cruzamentos fechados, você pode comandar a pequena área, preparar reflexos para ficar na linha ou dividir a leitura com os zagueiros.',
  [
   option('Comandar a pequena área','Você treina tempo de saída e dá segurança à comissão, mas exige mais do corpo no treino.','Goleiro passa a comandar saídas nas bolas aéreas',{fisico:-3,mental:6,disciplina:3},'cobertura',{coachTrust:5,readiness:2}),
   option('Trabalhar reação na linha','As defesas de perto ganham repetição; você treina menos comunicação nas bolas altas.','Goleiro aprimora reflexos para disputar sequência',{talento:7,fisico:2,mental:-3},'ritmo',{readiness:2}),
   option('Combinar a leitura com os zagueiros','Você melhora a coordenação da defesa, mas perde parte do treino individual de agilidade.','Goleiro divide referência de cruzamentos com a zaga',{mental:6,disciplina:4,fisico:-2},'polivalencia',{coachTrust:4,readiness:1,visual:'career'}),
  ],{roles:['goleiro']}),
 field('zaga-altura','Defender com campo nas costas',
  'O treinador quer adiantar a última linha. Você precisa decidir se antecipa, faz a sobra ou alterna a altura conforme o atacante.',
  [
   option('Antecipar o passe e sair jogando','Você ganha técnica para o primeiro passe, mas precisa fazer mais arrancadas de volta.','Zagueiro treina antecipação para acelerar transições',{talento:6,mental:3,fisico:-4},'transicao',{coachTrust:2,readiness:-2,risk:.06}),
   option('Assumir a sobra da última linha','A comissão ganha segurança contra bolas longas, mas você chega menos ao ataque.','Defensor passa a cuidar da sobra da linha alta',{mental:6,disciplina:4,reputacao:-2},'cobertura',{coachTrust:5,readiness:2}),
   option('Alternar conforme o pivô do rival','A leitura melhora e o técnico ganha uma peça flexível, mas a preparação física perde tempo.','Zagueiro ensaia mudança de altura durante o jogo',{mental:7,disciplina:2,fisico:-3},'polivalencia',{coachTrust:3,readiness:1,visual:'career'}),
  ],{roles:['zaga']}),
 field('zaga-bola-parada','O zagueiro sobe no escanteio?',
  'A análise encontra um espaço no segundo pau, mas o adversário costuma sair em velocidade nas sobras.',
  [
   option('Atacar o espaço no segundo pau','Você treina cabeceio ofensivo e tem mais chances de finalizar, mas gasta energia para voltar.','Zagueiro vira alvo no segundo pau',{talento:7,fisico:-4,mental:2},'finalizacao',{readiness:-1}),
   option('Guardar a sobra para evitar o contra-ataque','Você protege o time e ganha confiança, mas perde presença na área.','Zagueiro fica na proteção da bola parada',{disciplina:6,mental:3,reputacao:-2},'cobertura',{coachTrust:5,readiness:2}),
   option('Trabalhar o desvio para outro jogador','Você dá uma opção ensaiada ao time, mas abre mão de buscar o próprio gol.','Bola aérea ensaiada busca passe de cabeça',{talento:6,mental:4,fisico:-3},'criacao',{coachTrust:2,readiness:1}),
  ],{roles:['zaga']}),
 field('lado-corredor','Por fora ou por dentro?',
  'O treinador quer ocupar melhor a faixa lateral. Você pode dar largura, atacar a área vindo de fora ou cobrir as costas do companheiro.',
  [
   option('Abrir para cruzar cedo','O cruzamento evolui; você chega menos para concluir e precisa administrar a carga.','Jogador de lado ensaia cruzamentos antes da linha de fundo',{talento:7,fisico:-3,mental:1},'criacao',{coachTrust:2,readiness:1}),
   option('Cortar para chegar como finalizador','Seu chute ganha repetição, mas você perde parte do papel de garçom.','Treino ensaia infiltração de fora para dentro',{talento:7,mental:2,disciplina:-3},'finalizacao',{readiness:1}),
   option('Fazer cobertura e escolher a hora de subir','A comissão ganha estabilidade na faixa, mas você oferece menos volume ofensivo.','Jogador protege a faixa e escolhe quando avançar',{mental:6,disciplina:4,talento:-3},'cobertura',{coachTrust:5,readiness:3}),
  ],{roles:['lado']}),
 field('lado-pressao','Quando acelerar pelo corredor?',
  'A linha lateral pode virar armadilha para o rival. O auxiliar quer saber se você vai pressionar a primeira bola, aguardar a cobertura ou atacar após roubar.',
  [
   option('Saltar na pressão ao passe para o lado','Você melhora a leitura de gatilhos e participa de transições, mas cansa mais.','Jogador de faixa ensaia pressão no passe lateral',{mental:5,talento:3,fisico:-5},'transicao',{coachTrust:3,readiness:-2,risk:.06}),
   option('Esperar a cobertura para pressionar','Você ajuda a fechar o corredor sem se expor, mas sai menos no contra-ataque.','Comissão encaixa pressão em dupla pelo corredor',{disciplina:6,mental:3,reputacao:-2},'cobertura',{coachTrust:5,readiness:2}),
   option('Treinar a faixa dos dois lados','O treinador ganha uma substituição mais versátil, mas você perde parte do treino focado no pé forte.','Atleta passa a treinar nos dois lados do campo',{mental:6,disciplina:3,talento:-3},'polivalencia',{coachTrust:4,readiness:1}),
  ],{roles:['lado']}),
 field('meio-pressao','Receber entre as linhas',
  'A marcação rival fecha o passe vertical. Você pode pedir a bola no espaço curto, ajudar na base da jogada ou atacar a sobra perto da área.',
  [
   option('Girar e achar o último passe','A criação evolui, mas o treino com marcação curta exige mais das pernas.','Meio-campista treina giro para dar o último passe',{talento:7,mental:3,fisico:-4},'criacao',{readiness:1}),
   option('Recuar para dar saída e cobertura','Você controla melhor o espaço e agrada o treinador, mas se distancia das finalizações.','Meio-campista recua para sustentar a saída',{mental:6,disciplina:4,talento:-3},'cobertura',{coachTrust:5,readiness:3}),
   option('Atacar a sobra fora da área','Você treina finalização de segunda linha, mas assume menos a criação para o colega.','Meio-campista ensaia chegada de trás na sobra',{talento:7,mental:2,disciplina:-3},'finalizacao',{readiness:1}),
  ],{roles:['meio']}),
 field('meio-ritmo','Quem decide o ritmo do meio?',
  'Com e sem a bola, a comissão quer referências diferentes. O setor pode cadenciar, acionar o ataque cedo ou alternar quem cobre e quem pisa na área.',
  [
   option('Cadenciar e abrir o ângulo de passe','Você melhora a construção e a entrega, mas chega menos para finalizar.','Meio-campista tenta controlar o ritmo com passe seguro',{mental:6,talento:3,fisico:-2},'criacao',{coachTrust:3,readiness:2}),
   option('Procurar o passe vertical cedo','O time acelera a transição e você ganha técnica, mas aumenta a carga e o risco de perder o ritmo.','Atleta ensaia transição com passe vertical imediato',{talento:7,fisico:-4,disciplina:-2},'transicao',{readiness:-2,risk:.05}),
   option('Revezar funções com outro meia','Você ganha opções de escalação, mas divide o tempo de treino entre dois papéis.','Meias trabalham revezamento para evitar buracos',{mental:7,disciplina:3,talento:-3},'polivalencia',{coachTrust:4,readiness:2}),
  ],{roles:['meio']}),
 field('ataque-movimento','O atacante fica na área?',
  'O rival usa três zagueiros. Você pode brigar pelo espaço junto ao gol, sair da área para tabelar ou atacar as costas da linha.',
  [
   option('Treinar o primeiro toque na área','Você ganha precisão para finalizar de primeira, mas participa menos da criação.','Atacante ensaia finalizações de primeira na área',{talento:8,mental:2,fisico:-4},'finalizacao',{readiness:1}),
   option('Recuar e servir quem passa correndo','Você aprende a organizar a tabela, mas deixa a zona de finalização para os outros.','Atacante sai da área para criar chances para o time',{talento:5,mental:5,disciplina:-3},'criacao',{coachTrust:2,readiness:1}),
   option('Repetir arrancadas além da carga','Você se torna opção em transição, mas ignora o limite do preparador, perde condição física e arrisca lesão.','Carga extra de arrancadas preocupa a comissão',{talento:4,mental:1,fisico:-8,disciplina:-6},'transicao',{coachTrust:-2,readiness:-3,risk:.12}),
  ],{roles:['ataque']}),
 field('ataque-pressao','Ser o primeiro defensor?',
  'O treinador precisa fechar a saída de bola rival. Seu papel pode ser perseguir o passe, tapar a linha para o volante ou guardar energia para a área.',
  [
   option('Pressionar o primeiro passe','O ataque ganha roubadas em zona alta, mas você gasta energia longe do gol.','Atacante lidera pressão para forçar erros na saída',{mental:5,talento:3,fisico:-5},'transicao',{coachTrust:3,readiness:-2,risk:.06}),
   option('Fechar o passe para o volante','Você protege o desenho do time e ganha confiança da comissão, mas finaliza menos.','Atacante ajuda a fechar o meio na fase defensiva',{disciplina:6,mental:4,talento:-3},'cobertura',{coachTrust:5,readiness:2}),
   option('Guardar energia para atacar a área','Você treina eficiência na área, mas divide menos o esforço de marcação.','Atacante reforça trabalho de finalização e reduz pressão',{talento:7,fisico:2,disciplina:-5},'finalizacao',{coachTrust:-3,readiness:3}),
  ],{roles:['ataque']}),
]

export function eligibleFootballEvents(career:Career,ready:(event:Event)=>boolean){
 const role=footballRole(career.position)
 return FOOTBALL_EVENTS.filter(e=>ready(e)&&(!e.roles||e.roles.includes(role))&&(e.when?.(career)??true))
}
