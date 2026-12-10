import { isFamilyAgent } from './engine.ts'
import type { Career, CareerVisual, Choice, Event } from './engine.ts'
import { clubById } from './clubs.ts'

type Context = 'base'|'campo'|'elenco'|'saude'|'pessoal'|'midia'|'mercado'|'veterano'
type Route = 'defesa'|'meio'|'ataque'|'goleiro'|'reserva'|'titular'|'lesionado'|'semLesao'|'familia'|'solteiro'|'casado'|'popular'|'patrocinado'|'exterior'|'europeu'|'emprestado'|'exAgente'|'naSelecao'
type Style = keyof typeof approaches

// Choices share effect profiles, not prompts. Each situation has distinct actions.
const approaches = {
 tecnica: {effects:{talento:8,disciplina:3,fisico:-3},readiness:-1,risk:.04,visual:'training',description:'Aprimora técnica e disciplina, mas gera fadiga.'},
 fisico: {effects:{fisico:8,talento:2,mental:-2},risk:.05,visual:'training',description:'Melhora a condição física, mas exige esforço mental.'},
 foco: {effects:{mental:7,disciplina:6,reputacao:-2},readiness:3,visual:'career',description:'Melhora foco e disciplina, com menos visibilidade.'},
 risco: {effects:{talento:10,mental:2,fisico:-5,disciplina:-2},readiness:-4,risk:.14,visual:'training',description:'Pode acelerar a evolução técnica, mas aumenta o cansaço e o risco de lesão.'},
 pausa: {effects:{fisico:7,mental:4,talento:-3},readiness:4,visual:'rest',description:'Recupera o corpo e a concentração, mas reduz o ritmo técnico.'},
 apoio: {effects:{familia:7,mental:5,disciplina:-2},visual:'home',description:'Fortalece os laços e a confiança, mas tira tempo da rotina.'},
 tecnico: {effects:{mental:5,disciplina:5,reputacao:-2},readiness:2,visual:'career',description:'Melhora a preparação, sem render tanto destaque.'},
 coletivo: {effects:{disciplina:6,mental:4,fisico:2,talento:-2},readiness:3,visual:'training',description:'Melhora a consistência em grupo, com menos treino individual.'},
 exposicao: {effects:{reputacao:7,mental:-5,disciplina:-3},fame:7,readiness:-5,visual:'social',description:'Ganha fama e alcance, mas perde foco para jogar.'},
 noite: {effects:{reputacao:6,familia:3,fisico:-6,mental:-4,disciplina:-4},fame:6,readiness:-6,visual:'night',description:'Ganha visibilidade, mas sacrifica recuperação, foco e disciplina.'},
 conversa: {effects:{mental:6,familia:4,reputacao:-2},visual:'home',description:'Alivia a pressão e fortalece vínculos, com menos repercussão pública.'},
 pressao: {effects:{reputacao:3,mental:-5,disciplina:-4},fame:4,readiness:-4,visual:'social',description:'Atrai atenção, mas aumenta a pressão e tira a concentração.'},
 negocio: {effects:{reputacao:4,fisico:-4,mental:-2},money:2800,fame:3,readiness:-3,visual:'career',description:'Rende dinheiro e exposição, mas aperta a agenda e custa descanso.'},
 prudencia: {effects:{mental:5,disciplina:4,reputacao:-3},visual:'career',description:'Dá mais controle sobre a preparação, com menos holofotes.'},
 tratamento: {effects:{fisico:6,disciplina:5,talento:-2},readiness:4,visual:'health',description:'Reforça o condicionamento e respeita a recuperação, com perda de ritmo técnico.'},
} satisfies Record<string, Omit<Choice,'label'>>

type Row = [id:string,title:string,story:string, options:string, route?:Route]
const chapters:Record<Context,{minAge?:number;maxAge?:number;category:Event['category'];visual:CareerVisual;rows:Row[]}> = {
 base:{maxAge:19,category:'campo',visual:'training',rows:[
 ['chuva','Peneira sob chuva','Uma chuva forte encharca o gramado no dia em que o auxiliar vai avaliar os novatos.','Encurtar os passes:coletivo|Arriscar no drible mesmo assim:risco|Observar como a bola corre antes de acelerar:foco'],
 ['amador','Convite da várzea','O time do bairro perdeu um jogador para a final. O jogo cai na véspera do treino da base.','Jogar a final inteira:risco|Ir só apoiar o time:apoio|Ficar na concentração:pausa'],
 ['sub20','Chamado do sub-20','Faltou gente no treino do sub-20. Você pode enfrentar os mais velhos pela primeira vez.','Disputar o treino inteiro:fisico|Pedir orientação ao capitão:tecnico|Arriscar jogadas para chamar atenção:risco'],
 ['torneio','Torneio em outra cidade','Um festival de clubes convida sua categoria. A viagem de madrugada coincide com a semana de avaliações.','Jogar todos os jogos:fisico|Combinar revezamento:coletivo|Fazer a avaliação e perder o torneio:foco'],
 ['prova','Prova no dia do treino','A escola troca a data de uma prova para o mesmo horário do coletivo que define o time.','Pedir reposição e jogar:tecnica|Dividir o dia com ajuda da família:apoio|Fazer a prova e rever o coletivo em vídeo:foco'],
 ['alojamento','Primeira noite no alojamento','O quarto divide opiniões: alguns querem jogar até tarde, outros têm treino cedo.','Pedir um horário de silêncio:tecnico|Ficar na conversa até tarde:noite|Procurar um canto mais tranquilo:pausa'],
 ['chuteira','Chuteira descolada','A sola descola antes do treino. Um colega oferece um par um número maior.','Adaptar o toque com o par emprestado:tecnica|Pedir para fazer só a parte física:fisico|Remendar o par e disputar tudo:risco'],
 ['campeonato','Final em campo sintético','A final da base mudou para o sintético. O quique é diferente do campo em que vocês treinam.','Treinar domínio na quadra:tecnica|Ensaiar passes de primeira com o grupo:coletivo|Reduzir a carga para chegar descansado:pausa'],
 ['duasposicoes','Testes em duas posições','O técnico quer aproveitar você em outra função, mas o time escolar conta com você na posição original.','Experimentar a função por um mês:tecnico|Treinar fundamentos das duas funções:tecnica|Manter a posição em que se sente seguro:foco'],
 ['boletim','Primeiro boletim do clube','A avaliação elogia seu talento, mas aponta atrasos nos treinos da manhã.','Combinar um novo trajeto até o treino:foco|Pedir ajuda de quem mora perto:apoio|Prometer recuperar tudo com sessões extras:risco'],
 ['capitao-base','Faixa na base','O capitão perdeu um jogo por suspensão e o treinador deixa a decisão da faixa com o elenco.','Organizar a conversa dos novatos:coletivo|Aceitar a faixa e falar com a torcida:exposicao|Indicar um colega mais experiente:tecnico'],
 ['familia-arquibancada','Barulho na arquibancada','Seus parentes discutem com a torcida enquanto você tenta ouvir as instruções do treino.','Conversar em casa depois do treino:conversa|Responder da beira do campo:pressao|Pedir ajuda ao coordenador:tecnico'],
 ]},
 campo:{minAge:18,category:'campo',visual:'training',rows:[
 ['saida','Pressão na saída de bola','O próximo adversário encurrala zagueiros na saída. A comissão oferece dois treinos para testar respostas.','Afiar o passe de primeira:tecnica|Ensaiar coberturas e apoios:coletivo|Tentar sair driblando da pressão:risco','defesa'],
 ['cruzamentos','Treino de cruzamentos','O rival enche a área de gente. O auxiliar quer melhorar decisões nas bolas aéreas.','Treinar tempo de saída pelo alto:tecnica|Rever com a zaga quem marca cada faixa:coletivo|Treinar reação na pequena área:fisico','goleiro'],
 ['angulo','A bola desvia na área','Os analistas descobriram que o adversário chuta muito por entre as pernas dos defensores.','Repetir defesas com visão bloqueada:tecnica|Estudar onde os chutes saem:tecnico|Combinar uma linha mais aberta:coletivo','goleiro'],
 ['entrelinhas','Espaço entre as linhas','O adversário deixa um buraco atrás dos volantes, mas chega duro em quem recebe girando.','Treinar o domínio já virado:tecnica|Combinar tabelas com os pontas:coletivo|Experimentar conduções sob contato:risco','meio'],
 ['recomposicao','O contra-ataque começa no meio','A comissão mostrou que o time perde cobertura quando os dois meias avançam juntos.','Ensaiar quem fica e quem sobe:coletivo|Treinar arrancadas de recomposição:fisico|Rever suas perdas de bola:foco','meio'],
 ['impedimento','Contra a linha alta','O rival sobe a defesa até o círculo central. Um bom tempo de corrida pode abrir o placar.','Treinar o tempo da arrancada:tecnica|Combinar o sinal com quem dá o passe:coletivo|Testar sprints extras depois do coletivo:risco','ataque'],
 ['pe-fraco','Finalização com o pé fraco','No vídeo, fica claro que os marcadores já conhecem o pé para o qual você corta.','Praticar chutes com o outro pé:tecnica|Treinar fintas e chutes sob pressão:risco|Variar a jogada com quem chega de trás:coletivo','ataque'],
 ['campo-curto','Dimensões apertadas','O estádio da rodada tem um campo mais curto. As segundas bolas devem decidir o jogo.','Treinar disputa e reação:fisico|Estudar o posicionamento para os rebotes:tecnico|Preparar alternativas em passe curto:coletivo'],
 ['vento','Bola parada com vento','A previsão é de vento forte atrás de um dos gols, o que muda as cobranças ensaiadas.','Ensaiar a trajetória com o pé dominante:tecnica|Trocar as bolas altas por jogadas coletivas:coletivo|Guardar energia e revisar as jogadas:foco'],
 ['pressao','A linha de cinco','O próximo rival marca com cinco e deixa pouco espaço perto da área.','Repetir passes que quebram a linha:tecnica|Treinar viradas com todo o grupo:coletivo|Testar chutes de longe sem descanso extra:risco'],
 ['altitude','Primeiro jogo na altitude','O clube vai jogar onde o ar é mais rarefeito. O preparador sugere adaptar a intensidade.','Controlar o ritmo no treino:tratamento|Chegar antes e ajustar o trabalho físico:fisico|Insistir na carga habitual:risco'],
 ['gramado','Gramado recém-trocado','Seu campo recebeu grama nova e a bola prende nos primeiros metros.','Treinar controle em espaço curto:tecnica|Ajustar o passe em dupla:coletivo|Dedicar o dia ao vídeo do rival:foco'],
 ]},
 elenco:{minAge:18,category:'campo',visual:'career',rows:[
 ['reserva-final','Um lugar no banco da final','O treinador avisa que o titular começa o jogo, mas pode precisar de você no fim.','Repetir as bolas que receberia no fim:tecnica|Estudar o adversário para entrar pronto:foco|Cobrar a vaga antes da final:pressao','reserva'],
 ['amistoso','Vaga no amistoso fechado','O auxiliar oferece minutos contra os reservas de outro clube para quem anda jogando pouco.','Usar o amistoso para ganhar ritmo:fisico|Combinar a função com os colegas:coletivo|Priorizar a recuperação para a rodada:pausa','reserva'],
 ['capitao','A faixa ficou vaga','O capitão saiu no intervalo e os companheiros querem que você organize a reação.','Reunir os setores e simplificar o plano:coletivo|Pedir apoio aos mais experientes:conversa|Prometer a virada para a imprensa:pressao','titular'],
 ['descanso','Rodízio em semana pesada','Com três partidas em oito dias, a comissão quer poupar alguém do time titular.','Aceitar descansar na primeira partida:pausa|Combinar divisão de minutos:coletivo|Insistir em jogar os três jogos:risco','titular'],
 ['treinador-novo','Treinador troca o esquema','O treinador que chegou nesta semana usa um sistema que ninguém no elenco conhece bem.','Pedir exemplos em vídeo:tecnico|Montar um treino reduzido em grupo:coletivo|Tentar aparecer improvisando:risco'],
 ['discussao','Discussão no coletivo','Dois companheiros discutem depois de uma dividida e a resenha se espalha pelo vestiário.','Juntar os dois para conversar:conversa|Pedir ao capitão uma mediação:tecnico|Tomar um lado nas redes:pressao'],
 ['capitao-veterano','Conselho do veterano','Um veterano quer emprestar seu caderno de adversários em troca de companhia nos treinos cedo.','Treinar e trocar anotações:coletivo|Usar o caderno para revisar sua função:foco|Focar no seu treino individual:tecnica'],
 ['integracao','Um reforço não fala português','Um reforço chegou de fora e ainda não entende os sinais do time nos treinos.','Criar sinais de campo com ele:coletivo|Ajudar fora do horário de treino:apoio|Treinar sua parte sem mexer na rotina:tecnica'],
 ['penalti','Disputa para cobrar pênalti','O cobrador saiu do clube. O treinador pediu a dois jogadores que proponham como escolher o substituto.','Fazer uma série técnica de cobranças:tecnica|Aceitar um teste com regras para os dois:coletivo|Anunciar que vai pegar a próxima bola:pressao'],
 ['analista','Vídeo do jogo vazou','Um recorte do treino circula sem contexto e faz parecer que você ignorou a instrução do técnico.','Rever o treino e conversar com a comissão:tecnico|Explicar com calma a sequência aos colegas:conversa|Responder no calor do momento:pressao'],
 ]},
 saude:{minAge:17,category:'campo',visual:'health',rows:[
 ['agenda-fisio','Dois horários na fisioterapia','A clínica abre uma vaga extra no horário em que os amigos vão se encontrar.','Manter a sessão e ajustar a carga:tratamento|Reagendar e pedir ajuda para organizar:apoio|Trocar por um treino leve individual:pausa','lesionado'],
 ['aparelho','Desconforto no exercício de retorno','O exercício novo da fisioterapia causa desconforto e o fisioterapeuta pede que você relate o que sente.','Relatar a dor e reduzir a carga:tratamento|Pedir outro exercício para manter a rotina:tecnico|Diminuir o volume naquele dia:pausa','lesionado'],
 ['treino-adaptado','De volta ao treino em grupo','A comissão liberou uma parte adaptada dos treinos. Você quer mostrar ao treinador que ainda tem ritmo.','Trabalhar só fundamentos autorizados:tecnica|Cumprir o plano da recuperação:tratamento|Acompanhar o coletivo e analisar o jogo:foco','lesionado'],
 ['sono','Hotel barulhento','O quarto da concentração fica perto do elevador e seu sono piorou durante a semana.','Pedir a troca do quarto:pausa|Montar outro horário de descanso:tecnico|Usar a noite para encontrar amigos:noite'],
 ['peso','Carga dividida no CT','Os preparadores oferecem um bloco de força, mas querem saber se você aceita trocar parte do treino com bola.','Escolher o bloco de força:fisico|Alternar força e fundamentos:coletivo|Manter fundamentos com uma sessão curta:tecnica','semLesao'],
 ['calor','O treino mais quente do ano','O termômetro subiu e a comissão encurtou o treino da tarde. Ainda há tempo livre pela manhã.','Transferir parte da carga para cedo:fisico|Fazer só o trabalho leve planejado:pausa|Usar o tempo para estudar o jogo:foco'],
 ['viagem','Conexão perdida','O time perdeu a conexão e voltou de madrugada. Seu cronograma já tinha academia pela manhã.','Trocar a academia por descanso:pausa|Fazer sessão curta e adaptada:tratamento|Tentar cumprir o treino completo:risco'],
 ['controle','Queda na avaliação de resistência','O último teste mostra queda nos minutos finais. A comissão quer mexer na rotina desta semana.','Priorizar exercícios aeróbicos:fisico|Rever descanso e distribuição de esforço:tratamento|Treinar decisões com a bola no fim do coletivo:tecnica'],
 ['ansiedade','Semana de cobrança','Você está se cobrando mais que de costume. A psicóloga do clube abriu espaço na agenda.','Conversar com a psicóloga:foco|Desabafar com alguém próximo:conversa|Disfarçar e procurar repercussão:exposicao'],
 ['alimentacao','Horários de refeição apertados','Os jogos à noite bagunçaram os horários de refeição. O clube pede sugestões para a concentração.','Ajustar os horários com a equipe:tratamento|Organizar com a família em casa:apoio|Manter a agenda e priorizar um ensaio técnico:tecnica'],
 ]},
 pessoal:{minAge:18,category:'pessoal',visual:'home',rows:[
 ['mudanca','Mudança no meio da temporada','A família encontrou um lugar maior, mas a mudança cai no seu único dia de folga.','Ajudar pessoalmente na mudança:apoio|Contratar ajuda e descansar:pausa|Reorganizar a agenda com antecedência:foco'],
 ['almoco','Almoço antes do clássico','A família marcou o primeiro almoço em meses na véspera do clássico. A concentração começa cedo.','Ir por um tempo e voltar:apoio|Participar por chamada:conversa|Priorizar o horário de descanso:pausa'],
 ['reconciliacao','Uma conversa pendente','Um parente acha que a fama mudou sua forma de aparecer nas reuniões de família.','Falar pessoalmente em casa:conversa|Marcar um dia sem celular:apoio|Evitar o assunto e seguir o plano de treino:foco'],
 ['fuga','Fim de semana de folga','Seus amigos planejam pegar a estrada à noite. Você pode voltar só na manhã do treino.','Embarcar na viagem inteira:noite|Encontrar todo mundo durante o dia:apoio|Ficar perto do CT para descansar:pausa'],
 ['aniversario','Dois aniversários no mesmo dia','Uma pessoa da família e um companheiro celebram no mesmo horário. O segundo evento deve virar notícia.','Ir à reunião da família:apoio|Ir à festa do companheiro:noite|Visitar os dois mais cedo:conversa'],
 ['convite-cafe','Convite para um encontro discreto','Uma pessoa que você conheceu por amigos convida para um café antes de começar a concentração.','Combinar um encontro de dia:conversa|Aceitar um evento público depois do café:exposicao|Sugerir uma data mais leve:pausa','solteiro'],
 ['agenda-casal','Planos mudam em casa','Seu cônjuge tem um compromisso importante no mesmo fim de semana do amistoso do clube.','Reservar tempo antes da partida:apoio|Conversar e dividir as tarefas:conversa|Manter a rotina de concentração:foco','casado'],
 ['negocio-familia','Sua família pede uma opinião','Um familiar quer abrir um negócio e pede que você apareça na inauguração para divulgar.','Comparecer e divulgar o negócio:exposicao|Ajudar nos bastidores sem aparecer:apoio|Discutir os limites em particular:conversa','familia'],
 ['voluntariado','Escola pede uma tarde com você','Uma escola pública convida você para um treino com alunos. A única data é no meio de uma semana cheia.','Ir e treinar com os alunos:apoio|Enviar um vídeo para a comunidade:exposicao|Remarcar para uma semana livre:prudencia'],
 ['futebol-video','Campeonato de videogame','O grupo do clube vai montar uma live à noite antes de uma viagem cedo.','Participar até o fim:noite|Entrar só para cumprimentar:conversa|Desligar cedo e descansar:pausa'],
 ]},
 midia:{minAge:18,category:'imagem',visual:'social',rows:[
 ['podcast','Podcast pede uma resposta','Um apresentador convida você para falar sobre a última polêmica do clube ao vivo.','Responder ao vivo:pressao|Combinar perguntas sobre futebol:prudencia|Deixar o assunto com o clube:tecnico'],
 ['radio','Rádio local convida para entrevista','Depois do treino, uma rádio comunitária quer saber como funciona a rotina de quem está na base.','Ir ao estúdio e contar bastidores:exposicao|Enviar respostas gravadas no CT:prudencia|Indicar o responsável da base:coletivo'],
 ['boato','Surgiu um boato no jornal','Um perfil publicou que você brigou com o treinador. Uma reportagem maior quer sua versão.','Ligar para o técnico e alinhar os fatos:tecnico|Fazer um desabafo em vídeo:pressao|Deixar uma nota curta após o treino:prudencia'],
 ['game','Convite para lançamento de jogo','Uma produtora quer sua presença no lançamento à noite, no meio da preparação para a rodada.','Ir ao lançamento com a equipe de imprensa:noite|Gravar um recado mais cedo:exposicao|Ficar no hotel e descansar:pausa'],
 ['fila','Fila de autógrafos após o treino','A torcida espera do lado de fora, mas o ônibus está prestes a sair para a concentração.','Ficar até atender todo mundo:exposicao|Combinar uma visita com horário:prudencia|Pedir a um colega para levar os recados:coletivo','popular'],
 ['documentario','Documentário quer entrar na sua rotina','Uma produtora oferece gravar sete dias, inclusive em casa. O clube autoriza só as áreas públicas.','Aceitar filmagens na parte permitida:negocio|Limitar tudo a uma entrevista curta:prudencia|Proteger a rotina de casa:conversa','popular'],
 ['destaque','Um drible viralizou','A internet espalhou seu drible, mas no vídeo completo o lance terminou em contra-ataque adversário.','Rever o lance com a comissão:tecnico|Publicar só o drible com provocação:pressao|Treinar uma saída sem perder a jogada:tecnica'],
 ['campo-comunitario','Campanha no seu bairro','Uma marca quer filmar um comercial no campo do seu bairro. Os moradores preferem preservar o acesso.','Participar da campanha completa:negocio|Negociar filmagem curta com horário combinado:prudencia|Conversar com os moradores antes:apoio','patrocinado'],
 ['camisa','Unboxing do seu uniforme','O patrocinador quer que você mostre a camisa nova antes da apresentação oficial do clube.','Gravar e publicar no horário da marca:exposicao|Pedir liberação formal para gravar depois:prudencia|Aguardar a apresentação com o grupo:coletivo','patrocinado'],
 ['comentarista','Um jornalista critica seu esforço','Um comentarista diz que você caminhou depois de perder a bola. A equipe de vídeo tem o lance completo.','Responder apenas com o trecho do vídeo:pressao|Rever a recomposição no treino:fisico|Discutir o lance com o técnico:tecnico'],
 ['coletiva','Microfones na saída','Os repórteres cercam o ônibus depois de uma rodada ruim. O capitão ainda não chegou.','Falar de improviso sobre a atuação:exposicao|Esperar e combinar uma posição com o capitão:tecnico|Agradecer e voltar à preparação:prudencia'],
 ['premio','Ensaio antes da premiação','Você foi convidado a entregar um prêmio. O ensaio noturno coincide com a preparação do clube.','Participar do ensaio e da cerimônia:noite|Ensaiar por vídeo e fazer só a entrega:prudencia|Indicar um representante da comunidade:apoio'],
 ]},
 mercado:{minAge:19,category:'imagem',visual:'career',rows:[
 ['mudanca-agente','Agência telefona em horário de treino','Um empresário com bons contatos quer uma reunião imediata, mesmo sabendo que seu treino ainda não acabou.','Ouvir a proposta depois do treino:prudencia|Ir à reunião para não perder o contato:negocio|Mostrar a proposta a alguém de confiança:conversa'],
 ['patrocinio-local','Comércio da cidade quer uma parceria','Uma loja de bairro pede sua presença todo sábado em troca de patrocinar uma ação local.','Assumir todos os encontros:negocio|Negociar uma participação por mês:prudencia|Apoiar a ação sem divulgar uma marca:apoio'],
 ['passagens','Passagens extras na negociação','Uma marca propõe trocar parte do pagamento por viagens que você mal teria tempo de fazer.','Aceitar o pacote como oferecido:negocio|Pedir menos deslocamentos e um acordo simples:prudencia|Deixar a agenda livre para os treinos:foco'],
 ['lingua','Entrevista no idioma do novo clube','A rádio do clube quer uma entrevista no idioma local. Você ainda trava quando precisa improvisar.','Fazer a coletiva ao vivo:exposicao|Preparar a entrevista com um tradutor:prudencia|Treinar o idioma em sessões curtas:foco','exterior'],
 ['casa-longe','Visita de casa em semana de jogo','A família comprou passagens para conhecer sua cidade nova, mas só chega na madrugada do jogo.','Buscar a família no aeroporto:apoio|Combinar uma recepção depois da rodada:conversa|Pedir ajuda ao clube e seguir a rotina:pausa','exterior'],
 ['documentos','Uma tarde para resolver documentos','Os documentos de residência precisam ser apresentados durante o horário de treino.','Negociar reposição do treino:tecnico|Pedir ajuda ao clube com a papelada:prudencia|Manter a agenda e fazer um turno técnico extra:risco','exterior'],
 ['clausula','Cláusula do clube de origem','Seu clube de origem pede uma conversa sobre o fim do empréstimo, mas o time atual quer silêncio até a rodada.','Ouvir ambos após o jogo:prudencia|Negociar agora e resolver tudo:negocio|Manter o foco no jogo e conversar mais tarde:foco','emprestado'],
 ['sotaque','Ação da liga em outra cidade','A liga europeia quer que você participe de uma ação com torcedores de vários países.','Aceitar um dia inteiro de gravação:negocio|Limitar a participação a uma janela curta:prudencia|Priorizar os treinos da semana:foco','europeu'],
 ['contatos-antigos','Seu ex-empresário reaparece','O antigo representante ficou sabendo de uma campanha e tenta voltar a negociar por você.','Agradecer e manter limites claros:conversa|Ouvir o plano comercial:negocio|Encaminhar tudo ao representante atual:prudencia','exAgente'],
 ['avaliacao','Reunião sobre metas de desempenho','O clube quer transformar metas de minutos e preparação em parte do seu próximo contrato.','Pedir números que façam sentido para sua função:prudencia|Prometer metas altas para atrair o clube:pressao|Revisar a carga junto com a comissão:tecnico'],
 ]},
 veterano:{minAge:27,category:'pessoal',visual:'trophy',rows:[
 ['mentor','Novato pede mentoria','O jogador mais novo do elenco pede ajuda para não se perder na primeira sequência de viagens.','Treinar as rotinas com o novato:coletivo|Ajudá-lo a organizar a vida fora do CT:apoio|Reservar tempo para sua própria recuperação:pausa'],
 ['selecao','Contagem regressiva para a convocação','A seleção vai anunciar a lista da próxima rodada. O clube quer você com energia para o fim de semana.','Manter uma rotina de foco:foco|Pedir ajustes de carga à comissão:tratamento|Falar em público sobre a lista:pressao','naSelecao'],
 ['reciclagem','Treino para mudar de função','Você perdeu parte da explosão dos primeiros anos e o técnico considera uma função com menos arrancadas.','Aprender a leitura tática da função:tecnico|Aumentar a força com o preparador:fisico|Apostar numa última sequência de treinos fortes:risco'],
 ['homenagem','Troféu no estádio antigo','Seu primeiro clube quer homenagear você na mesma noite da concentração do time atual.','Participar pessoalmente:exposicao|Falar por vídeo para a arquibancada:prudencia|Pedir uma data na próxima folga:pausa'],
 ['curso','Primeira aula do curso de treinador','Você foi aceito no curso, mas a primeira aula cai na semana de um jogo decisivo.','Fazer a aula e rever a preparação depois:tecnico|Pedir para acompanhar a gravação:foco|Adiar o início e cuidar do físico:pausa'],
 ['camisa-comemorativa','Camisa comemorativa no CT','O clube quer colocar seu nome numa camisa especial e pede duas tardes de fotos e entrevistas.','Assumir todas as gravações:negocio|Restringir as fotos a um treino leve:prudencia|Convidar ex-companheiros para dividir a ação:coletivo'],
 ['aposentadoria-familia','Qual é a hora de desacelerar?','Em casa, todo mundo quer saber se a próxima temporada será a última. Você ainda não tem certeza.','Conversar sem prometer uma data:conversa|Planejar aos poucos com a família:apoio|Seguir o plano físico antes de decidir:tratamento'],
 ['arquivo','A primeira final em vídeo','O clube achou o vídeo da sua primeira final. A comissão quer exibir trechos antes da decisão atual.','Usar os acertos e erros para orientar o time:coletivo|Contar os bastidores para a imprensa:exposicao|Deixar o vídeo para a reunião do elenco:prudencia'],
 ]},
}

export const VARIED_EVENTS = Object.entries(chapters).flatMap(([group,chapter]) =>
 chapter.rows.map(([id,title,story,options,route]) => ({
  id:'var-'+group+'-'+id,title,story,category:chapter.category,visual:chapter.visual,
  minAge:chapter.minAge,maxAge:chapter.maxAge,route,
  choices:options.split('|').map(option=>{
   const [label,style]=option.split(':') as [string,Style]
   return {...approaches[style],label,headline:title+': '+label}
  })
 }))) satisfies (Event & {route?:Route})[]

export function fitsTrajectory(event:Event & {route?:Route}, career:Career) {
 switch(event.route){
  case 'defesa': return /Zagueiro|Lateral|Defensor|Ala|Líbero/.test(career.position)
  case 'meio': return /Meia|Volante/.test(career.position)
  case 'ataque': return /Ponta|atacante|Atacante|Centroavante|Falso 9/.test(career.position)
  case 'goleiro': return career.position==='Goleiro'
  case 'reserva': return career.squadRole!=='titular'
  case 'titular': return career.squadRole==='titular'
  case 'lesionado': return !!(career.recovery||career.injurySeasons)
  case 'semLesao': return !(career.recovery||career.injurySeasons)
  case 'familia': return isFamilyAgent(career.agent)||career.stats.familia>=72
  case 'solteiro': return !career.relationship||career.relationship==='solteiro'
  case 'casado': return career.relationship==='casado'
  case 'popular': return career.fame>=32||career.stats.reputacao>=50
  case 'patrocinado': return !!career.sponsor
  case 'exterior': return career.clubId!==undefined && careerClubCountry(career.clubId)!==undefined && careerClubCountry(career.clubId)!==career.nationality
  case 'europeu': return career.clubId!==undefined && ['Portugal','Espanha','Inglaterra','Itália','França','Alemanha','Países Baixos'].includes(careerClubCountry(career.clubId)||'')
  case 'emprestado': return !!career.loanParentClub
  case 'exAgente': return (career.agentConflicts??0)>0&&career.agent==='independente'
  case 'naSelecao': return !!career.nationalCaps
  default:return true
 }
}

const careerClubCountry=(id:string)=>clubById(id)?.country
