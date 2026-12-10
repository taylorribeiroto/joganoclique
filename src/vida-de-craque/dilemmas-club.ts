import { clubById } from './clubs.ts'
import type { Dilemma } from './dilemma-types.ts'
import type { Career } from './engine.ts'

type Option = Dilemma['choices'][number]
const option=(label:string,description:string,headline:string,effects:Option['effects'],extras:Omit<Partial<Option>,'label'|'description'|'headline'|'effects'> = {}):Option =>
 ({label,description,headline,effects,...extras})
const waiting = (c:Career) => c.squadRole !== 'titular'
const starting = (c:Career) => c.squadRole === 'titular'
const underPressure = (c:Career) => (c.coachTrust ?? 40) < 48
const hasInfluence = (c:Career) => (c.coachTrust ?? 40) >= 58
const lastContractYear = (c:Career) => c.contractUntilSeason !== undefined &&
  c.contractUntilSeason >= c.year && c.contractUntilSeason <= c.year + 1

export const CLUB_DILEMMAS:Dilemma[] = [
 {id:'dil-boicote-coletivo',theme:'vestiario',category:'campo',visual:'career',minAge:19,when:c=>starting(c)||hasInfluence(c),
  title:'O treino virou um racha',story:'O treinador mudou o horário na véspera da rodada. Parte do elenco quer faltar ao coletivo e pede que você fale pelo grupo.',
  choices:[
   option('Pedir uma conversa com o técnico','Você ganha espaço para negociar, mas os colegas mais impacientes acham a abordagem lenta.','Atleta tenta reabrir diálogo entre elenco e técnico',{mental:4,disciplina:3,reputacao:-2},{coachTrust:4,readiness:2,thread:'vestiario',visual:'career'}),
   option('Aderir à ausência coletiva','Parte do elenco aprova o gesto, mas o treino perdido piora sua preparação e sua relação com a comissão.','Ausências no coletivo aumentam a pressão no vestiário',{reputacao:5,disciplina:-6,fisico:-2},{coachTrust:-12,readiness:-5,visual:'rest'}),
   option('Treinar sem se envolver','O técnico valoriza sua presença, mas colegas esperavam sua ajuda para resolver o impasse.','Jogador mantém rotina durante racha no elenco',{disciplina:5,familia:-3,reputacao:-2},{coachTrust:7,readiness:3,visual:'training'}),
  ]},
 {id:'dil-treino-portas-fechadas',theme:'vestiario',category:'campo',visual:'career',maxAge:21,when:waiting,
  title:'O grupo B quer ser ouvido',story:'Os reservas repetem os mesmos exercícios há semanas. Seus colegas pedem que você lidere uma conversa com a comissão.',
  choices:[
   option('Levar uma sugestão em nome dos reservas','Você ganha voz e oferece uma mudança concreta, mas deixa de lado parte do treino técnico.','Reservas apresentam proposta para melhorar os coletivos',{mental:5,disciplina:3,talento:-2},{coachTrust:3,readiness:-1,visual:'career'}),
   option('Marcar um coletivo entre reservas','O grupo ganha ritmo, mas a sessão extra pesa nas pernas antes de uma possível oportunidade.','Reservas organizam atividade para ganhar ritmo',{talento:5,mental:3,fisico:-4},{coachTrust:1,readiness:-3,visual:'training'}),
   option('Priorizar o plano individual','A comissão gosta da concentração, mas parte do grupo sente que você abandonou a discussão.','Atleta mantém plano individual em meio à insatisfação dos reservas',{disciplina:4,fisico:2,reputacao:-4},{coachTrust:5,readiness:2,visual:'training'}),
  ]},
 {id:'dil-bastidores-coletiva',theme:'vestiario',category:'imagem',visual:'social',minAge:18,when:underPressure,
  title:'O treinador colocou a culpa em você',story:'Depois do jogo, o técnico diz na coletiva que uma falha sua desmontou o time. Os repórteres esperam sua versão.',
  choices:[
   option('Rever o lance com o técnico','Você ganha clareza e confiança na comissão, mas deixa a versão da coletiva sem resposta.','Atleta procura o técnico após cobrança em público',{mental:5,disciplina:3,reputacao:-4},{coachTrust:5,readiness:2,visual:'career'}),
   option('Contestar a leitura ao vivo','Sua versão ganha espaço, mas a discussão pública desgasta a relação com a comissão.','Jogador contesta treinador após crítica em coletiva',{reputacao:6,mental:-4,disciplina:-3},{fame:5,coachTrust:-10,readiness:-2,thread:'vestiario',visual:'social'}),
   option('Admitir sua parte sem apontar culpados','Você ganha respeito pela postura, mas assume parte do peso de uma derrota coletiva.','Atleta assume responsabilidade e evita expor companheiros',{reputacao:4,disciplina:3,mental:-3},{coachTrust:2,readiness:-1,visual:'social'}),
  ]},
 {id:'dil-duas-ordens',theme:'vestiario',category:'campo',visual:'career',minAge:22,when:starting,
  title:'Duas ordens no intervalo',story:'O técnico quer baixar as linhas para segurar o resultado. O capitão acredita que recuar vai entregar o jogo e pede apoio.',
  choices:[
   option('Testar a linha baixa primeiro','Você ganha confiança da comissão e economiza energia, mas abre mão de iniciativa com a bola.','Comissão mantém seu plano para o segundo tempo',{disciplina:5,fisico:2,talento:-3},{coachTrust:7,readiness:1,visual:'career',thread:'vestiario'}),
   option('Acompanhar a pressão do capitão','O elenco ganha energia e você treina soluções mais agressivas, mas a comissão vê quebra de confiança.','Elenco adianta as linhas apesar da orientação inicial',{talento:5,mental:3,disciplina:-4},{coachTrust:-7,readiness:-2,visual:'training',thread:'vestiario'}),
   option('Propor pressão só nos tiros de meta','A proposta usa um gatilho claro, mas consome tempo de intervalo para colocar todos de acordo.','Atleta propõe ajuste para conciliar capitão e treinador',{mental:5,talento:2,fisico:-2},{coachTrust:3,readiness:1,visual:'career',thread:'vestiario'}),
  ]},
 {id:'dil-conselho-novato',theme:'vestiario',category:'campo',visual:'career',minAge:24,when:hasInfluence,
  title:'Cobrança pesada no novato',story:'Um estreante erra a saída de bola, e dois veteranos o culpam na frente do grupo. O rapaz pede um conselho antes do treino.',
  choices:[
   option('Revisar os lances com o estreante','Você fortalece o vínculo com ele e melhora a preparação em dupla, mas perde parte do trabalho individual.','Jogador ajuda jovem a se recuperar após estreia difícil',{mental:5,familia:4,talento:-3},{coachTrust:2,readiness:3,visual:'training'}),
   option('Defender o novato na reunião','A atitude tem apoio de parte do elenco, mas reabre uma discussão que a comissão queria encerrar.','Defesa pública do jovem divide opiniões no grupo',{reputacao:5,mental:-3,disciplina:-2},{coachTrust:-4,readiness:-1,visual:'career'}),
   option('Pedir que o auxiliar assuma a conversa','O rapaz recebe orientação técnica e você preserva seu tempo, mas fica menos próximo da resolução.','Auxiliar acompanha estreante após cobrança no vestiário',{disciplina:4,fisico:3,familia:-2},{coachTrust:4,readiness:1,visual:'career'}),
  ]},
 {id:'dil-obrigacao-bracadeira',theme:'vestiario',category:'campo',visual:'trophy',minAge:25,when:starting,
  title:'Capitão por uma semana',story:'O capitão está suspenso. A braçadeira vem com reuniões extras, entrevistas e a missão de acomodar quem anda sem jogar.',
  choices:[
   option('Assumir a braçadeira e as reuniões','A liderança rende confiança e atenção, mas toma tempo do seu preparo individual.','Novo capitão assume as conversas do elenco',{reputacao:5,mental:3,fisico:-3},{coachTrust:6,readiness:-2,visual:'trophy'}),
   option('Dividir obrigações com outro veterano','A responsabilidade fica sustentável e o grupo ganha dois pontos de apoio, mas você abre mão de destaque.','Veteranos dividem a liderança durante suspensão do capitão',{disciplina:4,mental:3,reputacao:-3},{coachTrust:3,readiness:2,visual:'career'}),
   option('Indicar outro nome e manter sua rotina','Você chega mais inteiro à rodada, mas perde a ocasião de liderar formalmente.','Atleta indica companheiro para assumir a braçadeira',{fisico:4,disciplina:2,reputacao:-4},{coachTrust:-1,readiness:3,visual:'rest'}),
  ]},
 {id:'dil-grupo-onibus',theme:'vestiario',category:'imagem',visual:'social',minAge:18,when:c=>c.year>=2,
  title:'Print da conversa do ônibus',story:'Uma conversa privada sobre a escalação aparece num perfil de futebol. Para tirar o foco de outro jogador, colegas pedem que você confirme a versão deles.',
  choices:[
   option('Recusar expor a conversa','Você protege o grupo e a confiança da comissão, mas deixa uma versão incompleta circular.','Elenco evita ampliar a exposição após vazamento',{disciplina:5,familia:2,reputacao:-3},{coachTrust:5,readiness:1,visual:'career'}),
   option('Corrigir só o que disseram de você','Você recupera parte da sua imagem, mas a explicação joga mais luz sobre a discussão interna.','Atleta esclarece seu papel após conversa circular nas redes',{reputacao:5,mental:-3,disciplina:-2},{coachTrust:-3,fame:4,readiness:-2,visual:'social'}),
   option('Buscar uma nota comum com o clube','A nota encerra parte dos boatos, mas você perde tempo e energia em reuniões antes da rodada.','Clube e jogadores alinham posição após vazamento',{mental:4,reputacao:3,fisico:-3},{coachTrust:2,readiness:-2,visual:'career'}),
  ]},
 {id:'dil-promessa-vestiario',theme:'vestiario',category:'campo',visual:'career',minAge:20,when:c=>waiting(c)&&(c.coachTrust??40)>=40,
  title:'Uma vaga que não saiu do papel',story:'O auxiliar tinha sinalizado minutos para você. Sai a escalação e seu nome não aparece nem entre os primeiros reservas.',
  choices:[
   option('Pedir critérios e uma nova avaliação','O treinador esclarece o que espera, mas sua cobrança põe um pouco mais de pressão no próximo treino.','Atleta busca critérios para conquistar espaço no elenco',{mental:5,disciplina:3,fisico:-2},{coachTrust:4,readiness:-1,visual:'career'}),
   option('Treinar com o sub-20 para ganhar ritmo','Você recupera toque de bola e fôlego, mas perde visibilidade no coletivo principal.','Jogador busca ritmo em treino com elenco de formação',{talento:5,fisico:3,reputacao:-3},{coachTrust:-1,readiness:2,visual:'training'}),
   option('Pedir ao empresário que pressione','Você ganha um aliado na cobrança, mas a comissão considera que a conversa deveria ser interna.','Representante cobra minutos e tensão chega à comissão',{mental:3,reputacao:2,disciplina:-5},{agentTrust:6,coachTrust:-8,readiness:-2,visual:'career'}),
  ]},
 {id:'dil-renovacao-minutos',theme:'contrato',category:'imagem',visual:'career',minAge:18,when:lastContractYear,
  title:'O futuro depende de minutos?',story:'Seu vínculo está perto do fim. A direção quer ouvir suas condições para seguir, mas o técnico não promete espaço no time.',
  choices:[
   option('Pedir um plano de minutos antes de decidir','Você ganha clareza sobre a carreira, mas a comissão não gosta de discutir escalação na negociação.','Atleta condiciona conversa de renovação a plano esportivo',{mental:5,disciplina:2,reputacao:-2},{coachTrust:-3,agentTrust:3,readiness:1,visual:'career'}),
   option('Mostrar interesse sem exigir vaga','O clube valoriza a postura, porém o empresário considera que você abriu mão de força para negociar.','Jogador sinaliza permanência sem exigir titularidade',{disciplina:5,familia:2,reputacao:-3},{coachTrust:6,agentTrust:-5,readiness:2,visual:'career'}),
   option('Adiar a resposta e confiar no campo','Você preserva opções, mas o vínculo indefinido pesa na semana.','Futuro do atleta segue em aberto perto do fim do vínculo',{disciplina:4,mental:-4,talento:3},{coachTrust:-2,agentTrust:2,readiness:-2,visual:'training'}),
  ]},
 {id:'dil-vitrine-sem-negocio',theme:'contrato',category:'imagem',visual:'career',minAge:19,when:c=>!!c.agent&&c.level<=2,
  title:'Vitrine longe de casa',story:'Seu representante encontrou um evento em que clubes observam atletas. Para ir, você perderia uma atividade do time.',
  choices:[
   option('Ir à avaliação e combinar reposição','Você amplia seus contatos, mas volta com menos tempo para se preparar para a rodada.','Atleta participa de vitrine fora da cidade',{reputacao:5,mental:2,fisico:-4},{agentTrust:6,coachTrust:-3,readiness:-4,visual:'training'}),
   option('Mandar vídeos de jogos completos','Você mantém a rotina e mostra seu trabalho, mas perde a conversa pessoal com os observadores.','Atleta apresenta jogos completos a observadores',{disciplina:4,mental:3,reputacao:-2},{agentTrust:2,coachTrust:2,readiness:2,visual:'career'}),
   option('Apostar só nos minutos do clube','O treinador gosta da escolha, mas o representante perde o espaço que havia organizado.','Jogador prioriza elenco e dispensa vitrine externa',{fisico:5,disciplina:2,reputacao:-4},{agentTrust:-5,coachTrust:5,readiness:3,visual:'rest'}),
  ]},
 {id:'dil-emprestimo-pai',theme:'contrato',category:'imagem',visual:'career',minAge:18,when:c=>!!c.loanParentClub,
  title:'O clube de origem quer ver serviço',story:'Emprestado, você recebe um pedido do seu clube de origem para testar outra função. O treinador atual prefere mantê-lo onde rende melhor.',
  choices:[
   option('Pedir um teste em apenas um coletivo','Você começa a aprender a função sem abandonar a rotina, mas a sessão dupla fatiga as pernas.','Atleta emprestado busca equilíbrio entre dois planos esportivos',{talento:5,mental:3,fisico:-3},{agentTrust:3,coachTrust:1,readiness:-2,visual:'training'}),
   option('Seguir exclusivamente o técnico atual','Você consolida espaço agora, mas perde a chance de mostrar adaptação ao clube de origem.','Jogador emprestado mantém papel no time atual',{disciplina:5,mental:2,talento:-2},{agentTrust:-3,coachTrust:6,readiness:3,visual:'training'}),
   option('Levar o pedido direto à direção','Você esclarece os objetivos do empréstimo, mas o treinador sente que a decisão passou por cima dele.','Direção discute futuro de atleta emprestado',{mental:5,reputacao:2,fisico:-2},{agentTrust:5,coachTrust:-6,readiness:-1,visual:'career'}),
  ]},
 {id:'dil-patroc-ct',theme:'contrato',category:'imagem',visual:'career',minAge:18,when:c=>!!c.sponsor,
  title:'Filmagem no centro de treinamento',story:'Seu patrocinador quer gravar dentro do CT justamente na semana em que o técnico fechou os treinos.',
  choices:[
   option('Gravar em outro local depois do treino','Você mantém a parceria e respeita a comissão, mas gasta mais tempo de deslocamento.','Atleta transfere gravação para respeitar treino fechado',{reputacao:5,disciplina:2,fisico:-4},{agentTrust:3,coachTrust:2,readiness:-2,visual:'social'}),
   option('Negociar uma gravação curta após a rodada','Você preserva a preparação, mas deixa o patrocinador sem o material para o lançamento.','Gravação de campanha é adiada para preservar concentração',{fisico:4,disciplina:4,reputacao:-3},{agentTrust:-2,coachTrust:5,readiness:3,visual:'career'}),
   option('Pedir uma exceção para filmar no CT','Você favorece o lançamento, porém o técnico reage mal à possibilidade de distrair o grupo.','Pedido para filmar no CT tensiona relação com comissão',{reputacao:6,mental:-3,disciplina:-2},{agentTrust:5,coachTrust:-7,readiness:-3,visual:'social'}),
  ]},
 {id:'dil-troca-de-funcao-contrato',theme:'contrato',category:'campo',visual:'career',minAge:22,when:c=>c.level>=3&&(c.agentTrust??45)>=50,
  title:'Seu empresário quer um especialista',story:'O empresário acha que sua carreira decola se você vender uma posição só. No clube, o técnico gosta da sua versatilidade.',
  choices:[
   option('Pedir mais tempo na função principal','A repetição melhora sua técnica e agrada o empresário, mas dá menos opções ao treinador.','Atleta pede sequência na posição de origem',{talento:6,mental:2,disciplina:-3},{agentTrust:5,coachTrust:-4,readiness:1,visual:'training'}),
   option('Continuar alternando conforme o jogo','A comissão ganha flexibilidade, mas o representante considera mais difícil apresentar seu perfil.','Jogador mantém versatilidade para seguir nos planos do técnico',{mental:5,disciplina:4,reputacao:-3},{agentTrust:-4,coachTrust:5,readiness:3,visual:'career'}),
   option('Investir num segundo fundamento específico','Você melhora uma ferramenta útil em duas funções, mas a carga extra toma parte do descanso.','Jogador trabalha fundamento para render em duas funções',{talento:5,disciplina:2,fisico:-4},{agentTrust:2,coachTrust:2,readiness:-2,visual:'training'}),
  ]},
 {id:'dil-treino-internacional',theme:'contrato',category:'imagem',visual:'career',minAge:19,when:c=>{const club=clubById(c.clubId??'');return !!club&&club.country!=='Brasil'},
  title:'Reunião de avaliação sem tradução',story:'No clube estrangeiro, a direção marcou uma avaliação no idioma local. O intérprete não pode ir, e o empresário acha melhor não remarcar.',
  choices:[
   option('Levar perguntas por escrito','Você reduz mal-entendidos e aumenta a confiança do clube, mas perde tempo de sono preparando o material.','Atleta prepara reunião para evitar ruídos de comunicação',{mental:5,disciplina:3,fisico:-3},{agentTrust:2,coachTrust:3,readiness:-2,visual:'career'}),
   option('Pedir data com intérprete','Você ganha clareza e evita prometer o que não entendeu, mas a avaliação do elenco segue sem sua contribuição.','Clube muda avaliação para garantir intérprete ao atleta',{mental:4,familia:2,reputacao:-3},{agentTrust:-3,coachTrust:1,readiness:2,visual:'career'}),
   option('Pedir que o capitão acompanhe','Você estreita os laços no elenco, mas compartilha com um colega assuntos que preferia tratar sozinho.','Capitão ajuda jogador estrangeiro em reunião com diretoria',{familia:5,mental:-2,disciplina:2},{coachTrust:2,agentTrust:-1,readiness:1,visual:'career'}),
  ]},
 {id:'dil-treino-escuro',theme:'campo',category:'campo',visual:'training',maxAge:20,when:waiting,
  title:'Treino com luz ruim antes da estreia',story:'Parte dos refletores falhou. Mesmo assim, a comissão abre um coletivo para os reservas disputarem uma vaga.',
  choices:[
   option('Jogar com passes curtos e seguros','Você mostra leitura sem forçar lances, mas tem menos chance de impressionar pela técnica.','Reserva adota jogo simples em coletivo com luz reduzida',{mental:5,disciplina:4,talento:-2},{coachTrust:4,readiness:2,visual:'training'}),
   option('Buscar finalizações de longe','Você mostra ousadia, mas a falta de referência aumenta o desgaste e o risco de errar.','Reserva arrisca para chamar atenção antes da estreia',{talento:6,reputacao:3,fisico:-4,disciplina:-2},{coachTrust:-1,readiness:-2,risk:.08,visual:'training'}),
   option('Pedir um coletivo reduzido em área iluminada','O grupo ganha uma alternativa mais segura, porém sua atuação individual aparece menos.','Atleta sugere treino reduzido para manter a atividade',{disciplina:5,fisico:3,reputacao:-3},{coachTrust:3,readiness:3,visual:'career'}),
  ]},
 {id:'dil-falta-ensaio',theme:'campo',category:'campo',visual:'training',minAge:18,
  title:'Falta na entrada da área',story:'O analista encontrou um espaço na barreira rival. O elenco decide entre chute direto, jogada ensaiada ou cruzamento.',
  choices:[
   option('Treinar o chute por cima da barreira','Seu gesto técnico melhora, mas a série de repetições aumenta a carga nas pernas.','Jogador ensaia cobrança direta para explorar a barreira',{talento:6,fisico:-3,mental:2},{coachTrust:2,readiness:-1,risk:.04,visual:'training'}),
   option('Preparar uma cobrança curta em dupla','Você ganha coordenação com o elenco, mas aparece menos como protagonista.','Dupla ensaia jogada curta de bola parada',{mental:4,disciplina:4,reputacao:-2},{coachTrust:4,readiness:3,visual:'training'}),
   option('Trabalhar cruzamento e rebote com o time','O grupo chega mais preparado, mas você perde uma sessão de finalização individual.','Elenco treina bola aérea e segunda jogada',{fisico:4,disciplina:3,talento:-2},{coachTrust:3,readiness:2,visual:'training'}),
  ]},
 {id:'dil-revezamento-vestuario',theme:'campo',category:'campo',visual:'health',minAge:20,when:c=>starting(c)&&c.stats.fisico<=79,
  title:'Três jogos e uma perna pesada',story:'Sua perna tem pesado nos minutos finais. Na sequência, o time enfrenta um rival direto e depois viaja para uma partida de mata-mata.',
  choices:[
   option('Pedir para sair mais cedo no primeiro jogo','Você recupera o físico para a segunda partida, mas abre mão de minutos num confronto direto.','Comissão planeja substituição para preservar atleta',{fisico:6,disciplina:2,reputacao:-3},{coachTrust:2,readiness:4,visual:'health'}),
   option('Assumir os dois jogos completos','Você ganha minutos e mantém a aposta do treinador, mas o desgaste pode cobrar caro.','Titular assume sequência de jogos apesar do cansaço',{talento:4,reputacao:4,fisico:-6},{coachTrust:3,readiness:-4,risk:.15,visual:'training'}),
   option('Pedir menos carga técnica entre as partidas','Você preserva a vaga e parte do físico, mas perde tempo com bola para ajustar a execução.','Preparação de titular é ajustada entre as partidas',{fisico:5,mental:2,talento:-3},{coachTrust:1,readiness:2,visual:'rest'}),
  ]},
 {id:'dil-dados-do-rival',theme:'campo',category:'campo',visual:'career',minAge:18,when:c=>c.level>=2&&c.year>=2,
  title:'O vídeo desmente a prancheta',story:'A comissão ensaiou pressão pelos lados. O vídeo novo mostra que o rival mudou para sair pelo meio.',
  choices:[
   option('Mostrar o vídeo antes do coletivo','O treinador pode adaptar a carga e o grupo ganha clareza, mas você abre mão de tempo técnico para revisar os lances.','Jogador leva observação do adversário à comissão',{mental:6,disciplina:2,talento:-2},{coachTrust:4,readiness:3,visual:'career'}),
   option('Ensaiar a adaptação com os colegas','Você desenvolve soluções na prática, mas pode atrapalhar o ensaio já combinado.','Jogadores testam resposta alternativa à saída rival',{talento:5,mental:3,disciplina:-4},{coachTrust:-3,readiness:1,visual:'training'}),
   option('Manter o plano e guardar uma opção de ajuste','Você passa segurança à comissão, mas prepara menos respostas para a variação do rival.','Atleta mantém plano e deixa mudança para o jogo',{disciplina:5,fisico:2,mental:-3},{coachTrust:3,readiness:1,visual:'training'}),
  ]},
 {id:'dil-ultima-oportunidade',theme:'campo',category:'campo',visual:'training',minAge:22,when:c=>waiting(c)&&underPressure(c),
  title:'Dez minutos para virar o jogo',story:'O auxiliar avisa que você deve entrar no fim se o placar continuar apertado. O time já se prepara para jogar com pouca posse.',
  choices:[
   option('Treinar a primeira ação em velocidade','Você fica pronto para aproveitar a primeira bola, mas força a carga antes de uma entrada incerta.','Reserva trabalha entrada rápida para os minutos finais',{talento:6,mental:2,fisico:-4},{coachTrust:2,readiness:4,risk:.07,visual:'training'}),
   option('Estudar para fechar o lado em que entrar','Você melhora a leitura defensiva, mas terá menos chance de buscar um lance vistoso.','Reserva prepara cobertura para entrar no fim do jogo',{mental:5,disciplina:4,reputacao:-2},{coachTrust:5,readiness:3,visual:'career'}),
   option('Pedir mais minutos antes da partida','Você expõe sua ambição, mas irrita o técnico num momento de pressão.','Pedido por mais minutos cria tensão antes da rodada',{reputacao:4,mental:-3,disciplina:-3},{coachTrust:-6,readiness:-2,visual:'career'}),
  ]},
 {id:'dil-final-descanso-viagem',theme:'campo',category:'campo',visual:'rest',minAge:23,when:c=>starting(c)&&c.stats.disciplina>=45,
  title:'Concentração no retorno da viagem',story:'A delegação retorna de madrugada. No dia seguinte há um treino aberto com torcedores, mas você tem outro jogo dois dias depois.',
  choices:[
   option('Fazer só a primeira parte com o grupo','Você participa e preserva parte da recuperação, mas abre mão da sessão técnica completa.','Elenco ajusta participação de titular no treino aberto',{fisico:4,disciplina:3,talento:-2},{coachTrust:3,readiness:3,visual:'health'}),
   option('Completar o treino para prestigiar a torcida','A torcida vê seu esforço, mas você volta a exigir demais do corpo.','Titular participa de treino aberto após noite de viagem',{reputacao:6,talento:3,fisico:-5},{fame:3,coachTrust:2,readiness:-4,visual:'training'}),
   option('Trocar o treino por descanso e vídeo','Você protege a recuperação e revê o jogo, mas decepciona quem foi ao CT para vê-lo.','Atleta segue plano de descanso após retorno de viagem',{fisico:5,mental:3,reputacao:-4},{coachTrust:2,readiness:4,visual:'rest'}),
  ]},
]
