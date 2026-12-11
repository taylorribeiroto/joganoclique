import { clubById,clubByName } from './clubs.ts'
import type { Career } from './engine.ts'
import { footballRole } from './football-decisions.ts'

export type ProfessionalCategory='treino'|'elenco'|'saude'|'vida-pessoal'|'imprensa'|'clube'|'mercado'|'carreira'
export type RoutineImpact={readiness?:number;trust?:number;exposure?:number;discipline?:number;cost?:number;condition?:number;morale?:number}
const ROUTINES={
 treino:{readiness:2,discipline:1,exposure:-1},
 carga:{readiness:-2,discipline:1,trust:2},
 descanso:{readiness:3,trust:-1,exposure:-1},
 coletivo:{readiness:1,trust:2,discipline:1},
 tecnico:{readiness:2,trust:-1,discipline:1},
 bastidor:{trust:2,discipline:1,exposure:-1},
 vitrine:{exposure:3,readiness:-2,trust:-1},
 limite:{readiness:1,discipline:2,exposure:-1},
 apoio:{discipline:1,readiness:1,trust:-1},
 choque:{exposure:2,trust:-2,discipline:-1},
 privado:{trust:1,discipline:1,exposure:-1},
 custo:{readiness:2,trust:1,exposure:-1,cost:1},
 negociar:{discipline:2,trust:1,readiness:-1},
 leve:{readiness:2,discipline:1,exposure:-1},
 extra:{readiness:-2,discipline:2,trust:2},
 grupo:{readiness:1,trust:2,exposure:-1},
 prudencia:{trust:1,readiness:2,exposure:-1},
 investir:{cost:2,readiness:3,discipline:1},
 pausaAcolher:{condition:-2,morale:3},
 pausaDormir:{condition:3,morale:-1},
 pausaReorganizar:{condition:1,morale:1},
} satisfies Record<string,RoutineImpact>

type Approach=keyof typeof ROUTINES
type SceneChoice=[label:string,profile:Approach]
type Audience='academia'|'adulto'|'veterano'|'fora'|'brasil'|'interior'|'goleiro'|'zaga'|'lado'|'meio'|'ataque'|'reserva'|'titular'
type Scene={
 id:string;category:ProfessionalCategory;title:string;context:string;
 options:[SceneChoice,SceneChoice,SceneChoice];audience?:Audience;safe?:boolean
}
const S=(id:string,category:ProfessionalCategory,title:string,context:string,options:Scene['options'],audience?:Audience,safe=true):Scene=>
 ({id,category,title,context,options,audience,safe})

// Estas são cenas distintas; o texto de cada uma e seus compromissos são escritos à mão.
// Assuntos e perguntas mudam com calendário, clube, idade, função e decisões já vistas.
export const PROFESSIONAL_ROUTINES:readonly Scene[]=[
 S('largura','treino','Espaço curto no coletivo','O auxiliar reduziu o campo. Sua equipe precisa achar saída antes de a zona central lotar.',[
  ['Abrir a primeira linha de passe','coletivo'],['Encarar o marcador num toque','tecnico'],['Pedir nova repetição no fim','extra']],undefined,false),
 S('perna-fraca','treino','O passe sai sempre com a mesma perna','O analista viu que o rival fecha seu pé dominante. Há um bloco extra para ajustar esse fundamento.',[
  ['Treinar a perna não dominante','tecnico'],['Pedir repetição com marcação viva','carga'],['Afastar a pressão com apoio curto','coletivo']],undefined,false),
 S('entrada','treino','A primeira ação depois de entrar','No simulado, o auxiliar dá a cada atleta só uma jogada para se acostumar ao ritmo.',[
  ['Preparar o domínio orientado','treino'],['Ensaiar passe de primeira em dupla','coletivo'],['Fazer ativação curta e observar','leve']],undefined,false),
 S('revisao','treino','Seu vídeo ou o jogo inteiro?','O analista tem meia hora livre. Você precisa decidir quais imagens rever antes de voltar ao campo.',[
  ['Estudar meus três lances mais difíceis','tecnico'],['Rever como o setor se movimentou','grupo'],['Levar uma pergunta específica ao auxiliar','prudencia']]),
 S('bola-rapida','treino','O adversário acelera a reposição','No treino de transições, uma bola parada pode voltar rapidamente pelo mesmo lado.',[
  ['Marcar a linha de passe mais curta','coletivo'],['Ensaiar a reação no espaço aberto','carga'],['Trabalhar a comunicação da volta','bastidor']],undefined,false),
 S('passe-terceiro','treino','O passe que não chega direto','A defesa está bloqueando o companheiro mais adiantado. O técnico quer uma solução em três toques.',[
  ['Receber e devolver para o terceiro homem','tecnico'],['Organizar uma triangulação com o grupo','coletivo'],['Pedir vídeo antes de ensaiar','prudencia']],undefined,false),
 S('gramado-molhado','treino','O gramado vai estar rápido','A previsão no jogo indica que a bola vai correr mais. O clube oferece uma atividade curta para adaptar o primeiro toque.',[
  ['Ajustar a força dos próprios passes','treino'],['Repetir domínio sob pressão','carga'],['Reduzir a carga e estudar o piso','leve']],undefined,false),
 S('revezar-colete','treino','Dois coletes para a mesma posição','O treinador quer olhar sua execução com dois grupos diferentes no coletivo.',[
  ['Começar no grupo que mais pressiona','carga'],['Pedir um grupo para cada bloco','coletivo'],['Focar a função já treinada','tecnico']],undefined,false),
 S('placar-simulado','treino','Últimos cinco minutos no treino','No exercício, o time vence por um gol. A comissão quer ver como cada setor administra a vantagem.',[
  ['Ficar perto para oferecer um passe','coletivo'],['Manter a bola na faixa mais segura','limite'],['Tentar o lance que fecha o jogo','tecnico']],undefined,false),
 S('duas-velocidades','treino','Mudar o ritmo sem gastar uma corrida','O auxiliar quer que você encontre um jeito de acelerar a jogada antes de acelerar o corpo.',[
  ['Praticar o passe vertical no tempo certo','tecnico'],['Chamar um parceiro para tabelas','coletivo'],['Ensaiar por vídeo e poupar pernas','leve']],undefined,false),
 S('gravacao-treino','treino','Um vídeo de quinze segundos','A comissão gravou um gesto técnico em câmera lenta. Dá para corrigir postura ou rever o que aconteceu antes do lance.',[
  ['Corrigir o gesto no treino individual','tecnico'],['Observar o movimento de quem ofereceu apoio','grupo'],['Pedir retorno com um único ponto de ajuste','prudencia']]),
 S('debate-goleiro','treino','A bola parada chega no seu espaço','Seu setor precisa ajustar onde o goleiro vai sair e em qual zona os defensores se protegem.',[
  ['Praticar a saída no primeiro pau','treino'],['Combinar uma chamada com os zagueiros','coletivo'],['Treinar só reação com apoio leve','leve']],'goleiro',false),
 S('defesa-cruzada','treino','A última linha quer trocar a cobertura','O ajudante viu que você e seu parceiro saltam para disputar a mesma bola.',[
  ['Trabalhar a sobra em profundidade','treino'],['Organizar as trocas com o parceiro','coletivo'],['Rever qual gatilho abre a disputa','prudencia']],'zaga',false),
 S('faixa-troca','treino','Você encontra um corredor só no fim','Na sua faixa, o rival fecha por dentro e deixa espaço perto da linha lateral depois do passe.',[
  ['Variar cruzamento curto e longo','tecnico'],['Combinar o avanço com a cobertura','coletivo'],['Ensaiar a entrada por fora no coletivo extra','carga']],'lado',false),
 S('ritmo-meia','treino','O meio tem uma pausa de um segundo','Quando você recebe de costas, o adversário espera o primeiro toque antes de pressionar.',[
  ['Girar só após olhar o ombro','tecnico'],['Combinar um apoio de primeira','coletivo'],['Rever momentos de acelerar e segurar','prudencia']],'meio',false),
 S('atacante-rebote','treino','A sobra sempre cai atrás de você','No treino de finalização, a bola desviada vem para uma zona diferente da primeira chance.',[
  ['Praticar o segundo movimento na área','tecnico'],['Dividir a primeira e a segunda bola com a dupla','coletivo'],['Fazer uma sessão extra com cansaço controlado','carga']],'ataque',false),

 S('gestao-banco','elenco','O auxiliar quer saber onde você entra','A escalação provável está pronta. Sua primeira função saindo do banco ainda não foi decidida.',[
  ['Pedir uma função para preparar melhor','tecnico'],['Oferecer cobertura para dois setores','coletivo'],['Rever os sinais de substituição','bastidor']],'reserva'),
 S('conversa-titular','elenco','Como dividir a cobrança de titular?','O técnico espera que você ajude a manter a organização mesmo quando o jogo sair do plano inicial.',[
  ['Dividir comandos com outro titular','coletivo'],['Concentrar minhas orientações num setor','tecnico'],['Levar pontos de dúvida ao capitão','bastidor']],'titular'),
 S('veterano-envio','elenco','O jovem pede um retorno mais direto','Um atleta da base quer entender por que a comissão confia em você nos momentos apertados.',[
  ['Rever uma jogada difícil com ele','grupo'],['Mostrar meus erros antigos e como corrigi','coletivo'],['Dar uma dica curta e proteger o tempo de treino','leve']],'veterano'),
 S('colete-perdido','elenco','O colega perdeu o espaço no coletivo','Um companheiro quer falar sobre a chance que acabou nas suas mãos. Vocês precisam voltar ao campo em dez minutos.',[
  ['Explicar o que o auxiliar pediu','privado'],['Oferecer treino junto após a sessão','carga'],['Discutir o papel diante do grupo','choque']]),
 S('reuniao-capitao','elenco','O capitão quer uma pessoa de cada setor','A comissão pediu um retorno breve do elenco sobre a organização da rotina, sem transformar isso numa cobrança pública.',[
  ['Levar só os pontos do meu setor','bastidor'],['Ouvir um colega que fala pouco','grupo'],['Pedir uma reunião aberta com todos','negociar']]),
 S('colega-novo','elenco','Uma pessoa nova sentou ao seu lado','O recém-chegado recebeu instruções diferentes no clube anterior e não entendeu o exercício de posicionamento.',[
  ['Explicar antes de a atividade começar','coletivo'],['Apresentá-lo ao auxiliar da posição','bastidor'],['Treinar normalmente e conversar depois','leve']]),
 S('folga-coletiva','elenco','O grupo discute como usar a folga','Alguns colegas querem uma atividade coletiva para aliviar a pressão. Outros preferem descansar sem agenda obrigatória.',[
  ['Propor um encontro realmente opcional','grupo'],['Preservar a folga para recuperação','descanso'],['Sugerir uma atividade curta no clube','bastidor']]),
 S('erro-marcacao','elenco','Dois jogadores pediram a mesma cobertura','No vídeo, a falha veio de duas instruções que se contradizem. Cada colega acha que seguiu a determinação correta.',[
  ['Pedir que o auxiliar dê um só comando','bastidor'],['Ensaiar uma palavra de troca com o parceiro','coletivo'],['Debater quem tomou a decisão no lance','choque']]),
 S('roda-semfala','elenco','O vestiário está em silêncio','A comissão saiu depois da atividade e deixou o grupo sozinho por alguns minutos. Ninguém sabe se é hora de falar ou de descansar.',[
  ['Perguntar o que os colegas precisam','grupo'],['Focar na recuperação enquanto o clima esfria','descanso'],['Assumir uma conversa curta e objetiva','negociar']]),
 S('apoio-base','elenco','Convite para ajudar um treino da base','A comissão do clube gostaria que um atleta acompanhasse a primeira parte do trabalho dos mais jovens.',[
  ['Participar na parte de comunicação','bastidor'],['Preparar um exercício com outro atleta','coletivo'],['Recusar para seguir minha própria rotina','leve']]),
 S('rodizio-debate','elenco','A reserva quer a mesma minutagem','Um companheiro perguntou se vocês podem levar ao treinador uma ideia de rodízio, sem prometer escalação.',[
  ['Propor critérios em vez de minutos fixos','negociar'],['Treinar uma função complementar','coletivo'],['Deixar o assunto para a comissão','privado']]),

 S('sono-viagem','saude','A delegação chega tarde','A volta da viagem encurtou o intervalo entre a chegada e a atividade do dia seguinte. A preparação aceita ajustar a rotina individual.',[
  ['Priorizar o sono antes do regenerativo','descanso'],['Rever lances num intervalo curto','leve'],['Combinar uma ativação com a comissão','prudencia']]),
 S('medicao','saude','O relatório mostra carga acumulada','A preparação do clube apresentou dados de desgaste, não um diagnóstico. O objetivo é chegar inteiro à próxima sequência.',[
  ['Informar o cansaço e revisar a carga','prudencia'],['Preservar o sono e eliminar o extra','descanso'],['Pedir acompanhamento individual do clube','negociar']]),
 S('folga-digital','saude','O corpo descansou, a cabeça não','Mesmo em dia sem treino obrigatório, mensagens sobre escalação e partidas deixaram sua noite agitada.',[
  ['Desligar notificações até o despertar','limite'],['Combinar um horário para falar com o clube','bastidor'],['Responder à imprensa antes de dormir','vitrine']]),
 S('jetlag','saude','O relógio do destino é diferente','A delegação precisa atravessar mais de um fuso. O preparador ofereceu orientações de rotina para os horários da viagem.',[
  ['Acompanhar a adaptação planejada pelo clube','prudencia'],['Ajustar horários e avisar a família','apoio'],['Aceitar gravação após a chegada','vitrine']],'fora'),
 S('dormitorio','saude','O quarto não está silencioso','O clube pode trocar seu quarto no hotel. Resolver hoje custa tempo antes de dormir, mas protege a próxima manhã.',[
  ['Pedir uma troca discreta à logística','prudencia'],['Ajustar a rotina junto com o colega','grupo'],['Descansar antes da viagem e evitar outro compromisso','limite']]),
 S('rotina-restaurante','saude','O jantar do elenco vai começar tarde','A equipe marcou uma conversa depois do jantar. A comissão aceita organizar descanso sem obrigar todo mundo a ficar.',[
  ['Jantar cedo e conversar por vídeo','limite'],['Participar só da conversa do grupo','grupo'],['Ficar até o fim para apoiar os colegas','carga']]),
 S('avaliacao-fisio','saude','A comissão oferece uma avaliação extra','A equipe médica do simulador abriu um horário para rever como você reagiu à última sequência de jogos.',[
  ['Aceitar a avaliação do clube','prudencia'],['Reduzir compromissos e guardar recuperação','descanso'],['Combinar avaliação e conversa com o auxiliar','negociar']]),
 S('registro-carga','saude','Anotar o que pesou na semana','O preparador pediu um relato curto para separar cansaço de treino, deslocamento e compromissos de fora do clube.',[
  ['Relatar só os pontos que consigo medir','privado'],['Conversar sobre a carga com o setor','negociar'],['Proteger a primeira manhã livre','descanso']]),
 S('folga-ginasio','saude','Há um horário livre no centro de treino','O clube reservou o espaço de preparação individual para quem precisa de um bloco sem imprensa.',[
  ['Reservar só um bloco de recuperação','leve'],['Usar o horário para a atividade prevista','prudencia'],['Pagar o acompanhamento opcional autorizado no jogo','investir']]),
 S('calor','saude','O horário da atividade mudou pelo clima','A comissão antecipou o horário da preparação. Seu descanso, a logística e a conversa com o setor precisam se encaixar.',[
  ['Ajustar a agenda antes da mudança','limite'],['Pedir que a equipe confirme os detalhes','bastidor'],['Ficar apenas na preparação prevista','leve']]),
 S('veterano-intervalo','saude','Uma pausa que também é treino','A sequência do calendário exige que você escolha o que conservar no período sem jogo. A comissão pediu uma proposta de rotina.',[
  ['Priorizar a recuperação entre as rodadas','descanso'],['Separar um bloco de vídeo sem aumentar carga','prudencia'],['Proteger a rotina e orientar um colega','grupo']],'veterano'),

 S('escola-dever','vida-pessoal','Uma entrega coincide com o coletivo','Seu orientador de estudos marcou uma entrega na mesma semana da atividade longa no clube.',[
  ['Dividir o trabalho em blocos menores','limite'],['Conversar sobre um novo prazo','negociar'],['Fazer a apresentação com a turma','apoio']],'academia'),
 S('educacao-tutor','vida-pessoal','Convite para revisão de estudos','O clube oferece um orientador. A conversa pode melhorar a organização das duas rotinas sem mexer na escalação.',[
  ['Planejar a semana com o orientador','limite'],['Pedir ajuda para a matéria mais difícil','privado'],['Manter estudo com a turma','apoio']],'academia'),
 S('casa-volta','vida-pessoal','A família quer escolher um fim de semana','Sua família procura um horário que não concorra com viagem ou concentração. O próximo calendário ainda pode mudar.',[
  ['Reservar o dia de folga no calendário','limite'],['Marcar um encontro curto perto do clube','apoio'],['Esperar a tabela para confirmar','prudencia']]),
 S('tempolivre','vida-pessoal','Uma tarde para sair da rotina','Seu círculo de amigos quer te ver fora do clube. A comissão já confirmou o horário da atividade seguinte.',[
  ['Combinar encontro que termina cedo','apoio'],['Guardar a tarde para recuperar energia','descanso'],['Aceitar aparecer num evento social','vitrine']]),
 S('idioma-cafe','vida-pessoal','A conversa de café em outro idioma','Você entende as instruções no campo, mas ainda depende de ajuda para resolver compromissos do dia a dia.',[
  ['Praticar o vocabulário com alguém do clube','grupo'],['Separar um pequeno orçamento para aulas','custo'],['Planejar as dúvidas antes de sair','limite']],'fora'),
 S('bairro-passeio','vida-pessoal','O bairro pede sua presença','Uma atividade comunitária perto da casa da família quer a presença do atleta. A pauta não envolve publicidade paga.',[
  ['Participar por pouco tempo','apoio'],['Convidar um colega para dividir a presença','grupo'],['Marcar para outro dia com mais margem','limite']],'brasil'),
 S('visita-escola','vida-pessoal','A escolinha quer ouvir sobre sua rotina','Os alunos querem conhecer alguém da base ou do elenco. A visita pode ser curta para não atrapalhar o preparo.',[
  ['Fazer perguntas e respostas por vídeo','privado'],['Participar de uma conversa presencial','vitrine'],['Propor visita numa data sem jogo','limite']]),
 S('parente-remarcar','vida-pessoal','A agenda da família mudou','Um compromisso importante mudou de horário. Você pode organizar uma alternativa sem faltar à atividade obrigatória.',[
  ['Falar cedo e combinar outro horário','limite'],['Levar uma mensagem em vídeo à família','apoio'],['Pedir para sair só do bloco opcional','negociar']]),
 S('planejamento-conta','vida-pessoal','Que despesa cabe neste mês?','Você pode guardar dinheiro, pagar uma atividade de preparação opcional ou falar com alguém de confiança antes de decidir.',[
  ['Guardar a verba para o calendário seguinte','limite'],['Pagar uma atividade já planejada','custo'],['Organizar os compromissos antes de gastar','privado']],'adulto'),
 S('domingo-silencio','vida-pessoal','Uma folga sem notificações','A folga chegou sem entrevista marcada. Seus amigos e família ainda não sabem se você quer sair ou descansar.',[
  ['Avisar que vai tirar um dia tranquilo','descanso'],['Combinar um almoço simples','apoio'],['Organizar contato com quem mora longe','privado']]),
 S('voluntario-material','vida-pessoal','Uma campanha quer organizar material esportivo','Um grupo da cidade reúne material para a base. Você pode apoiar sem assumir as funções da organização.',[
  ['Ajudar numa etapa curta da triagem','apoio'],['Oferecer uma pequena contribuição do caixa','custo'],['Pedir ao clube para indicar um horário','negociar']],'adulto'),

 S('studio-analise','imprensa','A pergunta da rádio é sobre sua função','O programa quer entender o que você faz sem a bola. Há tempo para uma resposta, não para avaliar o trabalho dos colegas.',[
  ['Explicar uma jogada em termos simples','vitrine'],['Responder só sobre minha função','privado'],['Deixar o clube levar um vídeo tático','bastidor']]),
 S('imagem-bastidor','imprensa','Onde termina o bastidor?','A equipe de fotografia quer registrar a preparação da rodada, mas a comissão pediu que a entrada no vestiário seja decidida pelo elenco.',[
  ['Autorizar só o espaço em comum','privado'],['Levar a solicitação aos companheiros','grupo'],['Oferecer uma foto antes do treino','vitrine']]),
 S('manchete-critica','imprensa','A manchete fala em falta de intensidade','O jornal quer uma resposta sobre a sua própria atuação. Assumir um compromisso público pode aumentar a cobrança.',[
  ['Explicar o ajuste que está fazendo','vitrine'],['Responder sem comentar a escalação','privado'],['Preservar foco e falar depois da rodada','limite']]),
 S('podcast-dupla','imprensa','A mesa do podcast quer a dupla completa','A produção convidou você e um companheiro para falar de como as duas funções se ajudam.',[
  ['Participar ao lado do colega','vitrine'],['Gravar uma resposta curta com o auxiliar','bastidor'],['Combinar de ir em outra semana','limite']]),
 S('time-midia','imprensa','O clube quer apresentar um projeto','A assessoria quer uma fala sobre a base, mas a gravação também pode chamar atenção para sua rotina de treino.',[
  ['Falar do trabalho de formação','vitrine'],['Indicar alguém da base para falar primeiro','grupo'],['Gravar uma nota curta fora do treino','privado']]),
 S('coletiva-pergunta','imprensa','A coletiva termina com pergunta difícil','O repórter quer saber se o técnico deveria mudar o time. Você pode falar da sua preparação sem prometer o que não controla.',[
  ['Responder com o que o time treina','bastidor'],['Assumir a própria responsabilidade','vitrine'],['Não entrar na discussão de escalação','limite']]),
 S('fotos-assessor','imprensa','O ensaio pode usar sua tarde livre','Um trabalho de mídia do próprio clube precisa de uma imagem, mas não precisa ocupar toda a folga.',[
  ['Aceitar a sessão completa','vitrine'],['Pedir uma foto curta depois do coletivo','negociar'],['Proteger a folga e sugerir outro horário','descanso']]),
 S('jornal-perfil','imprensa','Um perfil sobre sua trajetória','A redação quer saber onde você aprendeu o fundamento que mais usa. Ela pode entrevistar seu primeiro orientador também.',[
  ['Contar a história com crédito a quem ajudou','vitrine'],['Pedir que a redação ouça o orientador primeiro','grupo'],['Enviar uma resposta por escrito','privado']]),
 S('grupo-sereno','imprensa','Quem responde pela preparação?','A comissão quer manter as decisões internas fora dos programas de rádio. A imprensa só precisa confirmar a rotina pública.',[
  ['Falar só da programação divulgada','privado'],['Indicar contato da assessoria','bastidor'],['Explicar como eu me preparo sem citar colegas','vitrine']]),

 S('acesso-arquibancada','clube','A torcida cobra sinais de reação','O clube oferece um contato breve antes do treino, longe da reunião do elenco sobre a tabela.',[
  ['Cumprimentar e ouvir sem prometer resultado','grupo'],['Explicar como o setor se prepara','vitrine'],['Dar prioridade à atividade do dia','limite']],'interior'),
 S('autografo-base','clube','Chegou um grupo de torcedores jovens','A visita ao centro de treinamento é organizada. Você pode falar depois da atividade ou combinar um contato curta duração.',[
  ['Assinar itens depois da atividade','vitrine'],['Pedir que o clube divida a presença entre colegas','grupo'],['Combinar um encontro no dia de folga','limite']]),
 S('campo-treino','clube','O CT reservou outro campo','A logística mudou a entrada da equipe. O ajuste envolve horário e deslocamento, não conteúdo do treino.',[
  ['Conferir trajeto e avisar o grupo','bastidor'],['Confirmar a entrada com a preparação','privado'],['Chegar com margem para me organizar','limite']]),
 S('uniforme-viagem','clube','A mala de viagem mudou de peso','O roupeiro pediu que cada atleta leve menos itens. Você pode rever o material de treino antes do embarque.',[
  ['Separar só os materiais de treino','limite'],['Confirmar o que o clube vai fornecer','bastidor'],['Combinar a divisão de equipamentos em dupla','grupo']]),
 S('cambio-visto','clube','Chegou uma orientação sobre a viagem','A direção resumiu documentos e horários de embarque. A checagem pode ser individual ou coletiva.',[
  ['Confirmar meus documentos com a logística','prudencia'],['Rever a lista junto com outro atleta','grupo'],['Pedir à assessoria um resumo no idioma local','privado']],'fora'),
 S('apoio-memoria','clube','O clube quer ouvir um jogador mais antigo','A direção vai explicar a história da equipe aos novos atletas. Sua participação pede preparação, não fala improvisada.',[
  ['Levar um relato curto sobre o elenco','vitrine'],['Convidar alguém do clube para dividir a história','grupo'],['Gravar uma nota e preservar o horário do treino','privado']],'veterano'),
 S('bonde-reserva','clube','A logística está dividindo os carros','O clube abriu dois horários de saída para uma atividade. O treinador vai receber a lista para planejar o aquecimento.',[
  ['Ir mais cedo e manter margem','limite'],['Organizar carona com o setor','grupo'],['Confirmar o horário alinhado com a comissão','bastidor']]),
 S('porta-aberta','clube','O treino aberto tem público limitado','O clube quer evitar concentração de gente na saída. A comissão decidiu que cada setor pode indicar um momento para conversar com torcedores.',[
  ['Ficar alguns minutos depois da saída','vitrine'],['Dividir a presença com os colegas','grupo'],['Combinar fotos só no horário sinalizado','privado']]),
 S('banco-dados','clube','O analista quer um retorno sobre os exercícios','Você recebeu um formulário curto sobre o bloco de atividades. Pode comentar sozinho ou juntar dados do setor.',[
  ['Registrar o que funcionou para mim','bastidor'],['Dividir observações sem citar pessoas','grupo'],['Pedir que o auxiliar esclareça uma instrução','prudencia']]),
 S('acolher-estreante','clube','O clube apresentou uma nova equipe técnica','O grupo recebeu orientações diferentes para as próximas atividades. O calendário precisa acomodar a adaptação.',[
  ['Confirmar as instruções com a comissão','bastidor'],['Levar dúvidas compartilhadas pelo elenco','grupo'],['Focar no que já está previsto no dia','limite']]),
 S('envio-material','clube','O material pode chegar depois do treino','A logística avisou que a entrega atrasou. O clube tem opções para adaptar a sessão sem afetar o calendário.',[
  ['Planejar com o material disponível','prudencia'],['Ajudar o roupeiro a dividir os itens','grupo'],['Pedir um bloco menor sem mudar o trabalho','leve']]),
 S('tabela-rodagem','clube','Mudou um treino antes da rodada','A equipe remarcou uma atividade por causa de deslocamento. Você precisa decidir como usar o tempo que ficou livre.',[
  ['Proteger recuperação antes da rodada','descanso'],['Rever em dupla os lances do rival','grupo'],['Atualizar minha rotina com o auxiliar','bastidor']]),
 S('volta-comitiva','clube','O clube precisa alinhar quem sai primeiro','Após um evento oficial, jogadores e participantes têm horários diferentes. A preparação avisou quais atrasos podem reduzir margem de descanso.',[
  ['Seguir o horário de retorno da equipe','limite'],['Ajudar novos atletas a encontrar a equipe','grupo'],['Aceitar responder à produção antes de sair','vitrine']]),
]

const country=(c:Career)=>(clubById(c.clubId??'')??clubByName(c.club))?.country
export function routineApplies(s:Scene,c:Career,recovering:boolean){
 if(recovering&&!s.safe)return false
 switch(s.audience){
  case 'academia':return c.age<19
  case 'adulto':return c.age>=18
  case 'veterano':return c.age>=31
  case 'reserva':return c.squadRole!=='titular'
  case 'titular':return c.squadRole==='titular'
  case 'fora':return !!country(c)&&country(c)!==(c.nationality??'Brasil')
  case 'brasil':return country(c)==='Brasil'
  case 'interior':return country(c)==='Brasil'&&c.level<=3
  case 'goleiro':case 'zaga':case 'lado':case 'meio':case 'ataque':return footballRole(c.position)===s.audience
  default:return true
 }
}
export const routineImpact=(profile:Approach):RoutineImpact=>ROUTINES[profile]
// Reserva quando as escolhas do bloco normal já atingiram seus limites.
export const PROFESSIONAL_ROUTINE_RESERVES:readonly Scene[]=[
 S('pausa-ultimos-minutos','saude','A folga ficou sem programação','A comissão liberou o fim da tarde. Você pode descansar mais ou usar a janela para cuidar do convívio.',[
  ['Ligar para quem me apoia e encurtar a pausa','pausaAcolher'],['Proteger a pausa inteira para dormir','pausaDormir'],['Dividir o tempo entre descanso e uma conversa curta','pausaReorganizar']]),
 S('pausa-retorno-a-equipe','saude','A concentração termina mais cedo','O elenco ganhou uma pausa depois da reunião. Dá para responder aos amigos ou chegar mais descansado ao hotel.',[
  ['Conversar com a turma antes de voltar','pausaAcolher'],['Voltar direto e aproveitar o silêncio','pausaDormir'],['Combinar uma conversa curta e voltar cedo','pausaReorganizar']]),
]
export const ROUTINE_IDS=new Set([...PROFESSIONAL_ROUTINES,...PROFESSIONAL_ROUTINE_RESERVES].map(x=>x.id))
