import { NORTH_AMERICAN_CLUB_COUNTRIES } from './clubs.ts'
import { careerClub } from './brazil-divisions.ts'
import type { DilemmaTheme } from './dilemma-types.ts'
import type { Career, Choice, Event } from './engine.ts'

const EUROPE = new Set(['Portugal','Países Baixos','França','Itália','Espanha','Inglaterra','Alemanha'])
const GULF = new Set(['Arábia Saudita','Catar','Emirados Árabes Unidos'])
const EAST_ASIA = new Set(['Japão','Coreia do Sul'])
export type ContextTier='serie-b'|'serie-a'|'gigante-br'|'europa'|'gigante-eu'|'argentina'|'golfo'|'asia'|'mls'|'outros'
type ClubIdentity=Pick<Career,'clubId'|'club'|'level'|'brazilDivisions'>
export function clubContext(c:ClubIdentity):ContextTier{
 const club=careerClub(c)
 if(!club)return 'outros'
 if(club.country==='Brasil'){
  if(club.league==='Série B')return 'serie-b'
  return club.tier>=4?'gigante-br':'serie-a'
 }
 if(EUROPE.has(club.country))return club.tier>=5?'gigante-eu':'europa'
 if(club.country==='Argentina')return 'argentina'
 if(GULF.has(club.country))return 'golfo'
 if(EAST_ASIA.has(club.country))return 'asia'
 if(NORTH_AMERICAN_CLUB_COUNTRIES.includes(club.country))return 'mls'
 return 'outros'
}

export function canGetCelebrityInvite(c:Career):boolean{
 const context=clubContext(c)
 return c.age>=21 && c.fame>=75 && c.stats.reputacao>=42 && (context==='gigante-br'||context==='gigante-eu')
}

type Topic='imprensa'|'treino'|'lideranca'|'vestiario'|'rotina'|'mercado'|'noite'|'celebridade'
export type ContextEvent=Event & { topic:Topic;contexts?:readonly ContextTier[];when?:(career:Career)=>boolean;theme:DilemmaTheme }
const themes:Record<Topic,DilemmaTheme>={
 imprensa:'vestiario',treino:'campo',lideranca:'vestiario',vestiario:'vestiario',
 rotina:'campo',mercado:'contrato',noite:'amizades',celebridade:'amizades',
}
const injury=(c:Career)=>!!(c.recovery?.gamesRemaining||c.injurySeasons)
const canTrain=(c:Career)=>!injury(c)
const waiting=(c:Career)=>c.squadRole!=='titular'
const leadership=(c:Career)=>c.age>=21&&(c.coachTrust??0)>=55&&c.squadRole!=='reserva'
type Impact=Pick<Choice,'coachTrust'|'agentTrust'|'fame'|'readiness'|'visual'|'risk'|'money'|'footballPlan'>
const ch=(label:string,description:string,headline:string,effects:Choice['effects'],more:Impact={}):Choice=>
 ({label,description,headline,effects,...more})
type EventOptions=Pick<ContextEvent,'when'|'minAge'|'maxAge'|'visual'>
function evt(id:string,context:ContextTier|'qualquer'|readonly ContextTier[],topic:Topic,title:string,story:string,choices:Choice[],options:EventOptions={}):ContextEvent{
 const contexts=context==='qualquer'?undefined:typeof context==='string'?[context]:context
 const category:Event['category']=topic==='noite'||topic==='celebridade'?'pessoal':topic==='imprensa'||topic==='mercado'?'imagem':'campo'
 const visual=topic==='noite'?'night':topic==='treino'?'training':topic==='rotina'?'rest':topic==='celebridade'?'social':'career'
 return {id:'ctx-'+id,title,story,choices,topic,theme:themes[topic],contexts,visual,category,minAge:18,...options}
}

export const CONTEXT_EVENTS:ContextEvent[]=[
 // Série B: logística apertada, imprensa regional, oportunidade real de jogar.
 evt('b-podcast','serie-b','imprensa','O microfone da rádio local','Um podcast da cidade convida você para comentar a briga pelo acesso. A gravação coincide com o horário da análise do adversário.',[
  ch('Contar os bastidores ao vivo','A torcida local se aproxima, mas você perde parte da análise e a comissão não gosta da exposição.','Podcast da cidade repercute bastidores da briga pelo acesso',{reputacao:5,mental:-3,disciplina:-2},{fame:3,coachTrust:-3,readiness:-2}),
  ch('Gravar só depois da análise','Você protege a preparação, mas o episódio perde a sessão ao vivo com a torcida.','Atleta pede gravação após atividade tática',{disciplina:5,reputacao:-2},{coachTrust:3,readiness:2}),
  ch('Levar um colega e falar do coletivo','Você divide o reconhecimento, mas o trajeto e a gravação roubam tempo de recuperação.','Elenco ganha voz em podcast regional',{mental:4,reputacao:3,fisico:-3},{fame:2,readiness:-1}),
 ]),
 evt('b-rodoviaria','serie-b','rotina','A madrugada de ônibus','O ônibus da delegação só chega pouco antes do primeiro treino. Parte do elenco quer compensar com uma atividade pesada; o auxiliar oferece uma sessão curta.',[
  ch('Pedir recuperação antes do treino','Você preserva o físico e a preparação da rodada, mas perde repetições com bola.','Comissão encurta atividade depois da viagem de ônibus',{fisico:7,disciplina:3,talento:-3},{readiness:4,footballPlan:'minutos'}),
  ch('Completar um coletivo curto','Você dá ritmo e ganha atenção da comissão, mas dorme menos que o planejado.','Elenco faz coletivo reduzido no retorno da estrada',{talento:5,disciplina:3,fisico:-4},{coachTrust:3,readiness:1,footballPlan:'ritmo'}),
  ch('Emendar um treino pesado','Você ganha repetição, mas a falta de recuperação aumenta bastante o risco de lesão.','Carga extra após viagem preocupa preparação física',{talento:6,fisico:-8,disciplina:-4},{risk:.15,readiness:-3,coachTrust:-2}),
 ],{when:canTrain}),
 evt('b-vaga','serie-b','treino','A vaga do domingo está aberta','O treinador perdeu um titular. Para o jogo da rodada, ele precisa de alguém na sua função ou de um reserva que cubra dois setores.',[
  ch('Disputar a vaga na posição de origem','Você ganha ritmo e refina o fundamento principal, mas abre mão de outras chances de entrar.','Reserva disputa vaga na função de origem',{talento:7,mental:2,fisico:-2},{coachTrust:4,readiness:2,footballPlan:'ritmo'}),
  ch('Oferecer cobertura em duas funções','O treinador ganha alternativas de escalação, mas você divide o treino de fundamentos.','Reserva vira opção para dois setores na rodada',{mental:6,disciplina:3,talento:-3},{coachTrust:5,readiness:2,footballPlan:'polivalencia'}),
  ch('Cobrar a vaga antes do coletivo','A cobrança chama a atenção, mas a comissão vê pressão e sua preparação fica pior.','Pedido por titularidade gera ruído antes do coletivo',{reputacao:4,mental:-3,disciplina:-4},{coachTrust:-7,readiness:-3}),
 ],{when:waiting}),
 evt('b-amigo-bairro','serie-b','noite','A festa no bairro antes da rodada','Um amigo antigo organiza uma festa no bairro na véspera do jogo. Sua família espera que você apareça, mas o time sai cedo.',[
  ch('Aparecer só no começo','Você mantém o vínculo e ainda dorme, mas perde parte do ritual de concentração.','Atleta faz visita breve antes da concentração',{familia:5,fisico:-2,disciplina:-2},{readiness:-1}),
  ch('Ficar até o fim','Você se aproxima dos amigos, mas volta cansado e perde confiança no clube.','Noite longa chega aos ouvidos da comissão',{familia:7,fisico:-7,disciplina:-5},{readiness:-5,coachTrust:-5}),
  ch('Encontrar todo mundo após o jogo','Você chega mais pronto, mas a ausência chateia quem já contava com você.','Atleta adia reencontro para preservar a rodada',{fisico:5,disciplina:4,familia:-4},{readiness:3,coachTrust:2}),
 ]),
 evt('b-gramado','serie-b','treino','O campo de treino está encharcado','Depois de muita chuva, o campo principal ficou interditado. Resta um espaço pequeno e há pouco tempo para ensaiar a próxima partida.',[
  ch('Adaptar o treino para passes curtos','Você ganha precisão em espaço apertado, mas perde parte das corridas de jogo.','Treino curto vira trabalho de passe sob pressão',{talento:6,mental:3,fisico:-2},{coachTrust:2,footballPlan:'criacao'}),
  ch('Ensaiar cobertura sem bola','O time organiza a defesa e a comissão aprecia a leitura, mas sua produção ofensiva tende a cair.','Elenco usa campo reduzido para acertar coberturas',{disciplina:6,mental:3,talento:-3},{coachTrust:4,footballPlan:'cobertura'}),
  ch('Fazer a carga física em local seco','Você sustenta a minutagem, mas perde os ensaios coletivos com bola.','Preparação física mantém carga em piso seco',{fisico:6,talento:-3,mental:-2},{readiness:2,footballPlan:'ritmo'}),
 ],{when:canTrain}),
 evt('b-credibilidade','serie-b','imprensa','O jornal diz que falta vontade','A coluna esportiva local diz que o elenco deixou de acreditar no acesso. A repórter oferece espaço para ouvir seu lado.',[
  ch('Responder com metas e números','Você muda parte da conversa, mas se coloca sob pressão para entregar.','Atleta rebate coluna e assume metas diante da torcida',{reputacao:5,mental:-3,disciplina:-2},{fame:3,readiness:-1}),
  ch('Pedir pela versão de todo o grupo','A resposta coletiva protege o vestiário, mas pode demorar e virar nota curta.','Elenco prefere resposta conjunta à crítica de jornal',{mental:4,disciplina:3,reputacao:-3},{coachTrust:4}),
  ch('Responder só com o próximo jogo','Você preserva foco e recuperação, mas a crítica continua circulando.','Jogador evita réplica e prioriza preparação da rodada',{fisico:4,disciplina:4,reputacao:-3},{readiness:3}),
 ]),
 // Série A regular: vitrine nacional, metas concretas e menos margem para gastar minutos.
 evt('a-coluna','serie-a','imprensa','Uma manchete te chama de aposta errada','Um jornal nacional atribui seus números à falta de adaptação ao ritmo da Série A. A reportagem quer uma resposta antes da publicação.',[
  ch('Dar entrevista e assumir uma meta','Você recupera espaço na narrativa, mas aumenta a pressão sobre suas próximas atuações.','Atleta responde ao jornal e assume meta de rendimento',{reputacao:6,mental:-4},{fame:4,readiness:-2}),
  ch('Explicar a função com o analista','Você ajuda a mostrar seu papel tático, mas divide os méritos e precisa de tempo para preparar a resposta.','Analista e atleta explicam mudança de função ao jornal',{mental:6,disciplina:2,fisico:-2},{coachTrust:3,readiness:1}),
  ch('Pedir correção sem dar entrevista','Você reduz a exposição e preserva concentração, mas a manchete segue com menos contraponto.','Assessoria responde sem expor rotina de vestiário',{disciplina:5,reputacao:-3},{coachTrust:4,readiness:2}),
 ]),
 evt('a-podcast-analise','serie-a','imprensa','Ao vivo com comentaristas táticos','Um podcast nacional quer analisar os seus lances com você. O clima é bom, mas os apresentadores também querem que você explique uma falha recente do time.',[
  ch('Mostrar o seu erro e como corrigiu','Você assume responsabilidade e ganha credibilidade, mas fica no centro do debate.','Atleta explica próprio erro em análise tática ao vivo',{mental:4,reputacao:5,fisico:-2},{fame:4,readiness:-1}),
  ch('Falar de tática sem abrir o vestiário','Você protege o grupo e o treinador, mas o programa perde o assunto que mais renderia.','Jogador dá entrevista sem expor conversas internas',{disciplina:5,reputacao:-3},{coachTrust:4,readiness:1}),
  ch('Adiar até fechar a sequência','Você guarda energia para a tabela apertada, mas o convite pode ir para outro jogador.','Atleta adia podcast para focar na sequência de jogos',{fisico:4,disciplina:3,reputacao:-3},{readiness:3}),
 ]),
 evt('a-chegada-repeticao','serie-a','treino','Vale um segundo turno de treino?','A comissão oferece um bloco extra para ajustar o fundamento que mais te faz perder a bola. Você já completou a carga da manhã.',[
  ch('Fazer uma série curta com supervisão','Você ganha técnica sem estourar a carga prevista, mas perde um pouco de recuperação.','Atleta faz técnica extra com controle de carga',{talento:7,mental:2,fisico:-3},{coachTrust:2,readiness:1,footballPlan:'ritmo'}),
  ch('Dobrar o treino para impressionar','Mais repetições ajudam o gesto, mas você termina fatigado e exposto a lesão.','Dobradinha de treino acende alerta de desgaste',{talento:8,fisico:-8,disciplina:-4},{risk:.17,readiness:-4,coachTrust:-3}),
  ch('Trocar a segunda sessão por vídeo','A leitura melhora e o corpo descansa, mas você adia as repetições com bola.','Trabalho de vídeo substitui segunda sessão física',{mental:7,fisico:3,talento:-3},{coachTrust:3,readiness:2}),
 ],{when:canTrain}),
 evt('a-revezamento','serie-a','vestiario','Copa ou briga na tabela?','A comissão quer poupar jogadores na copa. O grupo prefere tentar avançar com os titulares e pede que você leve o pedido ao técnico.',[
  ch('Apoiar o rodízio do treinador','Você protege o calendário e ganha confiança na comissão, mas parte do elenco se sente pouco ouvida.','Atleta apoia rodízio e prioriza condição para a liga',{disciplina:5,fisico:4,familia:-3},{coachTrust:7,readiness:3,footballPlan:'minutos'}),
  ch('Defender os titulares na copa','O grupo reconhece sua postura, mas a carga aumenta e a comissão perde confiança.','Pedido por força máxima na copa divide o vestiário',{mental:4,reputacao:3,fisico:-5},{coachTrust:-6,readiness:-2,footballPlan:'ritmo'}),
  ch('Propor minutagem combinada','Você abre espaço para os dois objetivos, mas a reunião toma parte da sessão técnica.','Comissão avalia dividir minutos entre copa e liga',{mental:6,disciplina:3,talento:-2},{coachTrust:3,readiness:2,footballPlan:'polivalencia'}),
 ],{minAge:20}),
 evt('a-dupla','serie-a','vestiario','Disputa pela bola parada','Um companheiro começou a cobrar as bolas paradas que eram suas no treino. Os reservas cobraram uma decisão sobre quem bate nos jogos.',[
  ch('Propor um teste com critérios','Você refina o fundamento e deixa o treinador decidir, mas fica sob pressão pelo resultado.','Comissão mede aproveitamento dos cobradores',{talento:6,mental:-2,disciplina:3},{coachTrust:4,footballPlan:'criacao'}),
  ch('Cobrar a prioridade na frente do grupo','Você defende seu espaço, mas a discussão atrapalha a relação com o parceiro e a preparação.','Disputa por cobranças cria ruído no treino',{reputacao:4,mental:-4,disciplina:-4},{coachTrust:-5,readiness:-3}),
  ch('Combinar cobranças por distância','Você treina uma divisão clara e ajuda o coletivo, mas perde algumas chances de aparecer.','Dupla divide bolas paradas conforme a distância',{mental:6,disciplina:3,reputacao:-2},{coachTrust:3,readiness:2,footballPlan:'polivalencia'}),
 ],{when:c=>c.position!=='Goleiro'}),
 evt('a-empresa','serie-a','mercado','Uma campanha de TV regional','Uma marca de material esportivo quer usar sua história numa peça para a praça local. A campanha paga cachê, mas exige duas tardes numa semana apertada.',[
  ch('Gravar as duas tardes','Você ganha dinheiro e exposição, mas devolve ao time um atleta menos descansado.','Campanha regional coloca jogador em evidência',{reputacao:6,fisico:-5,disciplina:-2},{money:4200,fame:5,readiness:-3}),
  ch('Negociar só uma tarde','O cachê cai e seu empresário perde margem, mas você protege parte da preparação.','Atleta reduz horas de gravação para preservar treino',{reputacao:3,disciplina:3,fisico:-2},{money:2200,fame:2,coachTrust:2,agentTrust:-1,readiness:1}),
  ch('Adiar para a folga longa','Você guarda energia, mas pode perder a campanha para outro atleta.','Campanha é adiada por causa da tabela do clube',{fisico:5,disciplina:3,reputacao:-3},{coachTrust:3,readiness:3}),
 ]),
 // Grandes brasileiros: a escala muda, com torcida nacional, pressão de título e elenco profundo.
 evt('br-torcida-clube','gigante-br','imprensa','A pergunta atravessa o país','Depois de um clássico, a principal pergunta da coletiva é se a camisa pesa mais do que o esquema. Uma resposta sua pode virar manchete nacional.',[
  ch('Defender o esquema com um exemplo','Você explica sua função e ganha confiança da comissão, mas nem todo torcedor quer ouvir tática agora.','Atleta defende plano de jogo após clássico',{mental:5,disciplina:3,reputacao:-3},{coachTrust:7,readiness:2}),
  ch('Admitir que o time errou junto','A sinceridade rende apoio, mas o grupo passa a ser cobrado por suas palavras.','Resposta franca amplia cobrança após clássico',{reputacao:7,mental:-4},{fame:6,readiness:-2}),
  ch('Levar a conversa para o vestiário','Você protege o elenco, mas abre mão de disputar a narrativa pública.','Atleta fecha coletiva sem apontar culpados',{disciplina:6,reputacao:-4},{coachTrust:4,readiness:3}),
 ]),
 evt('br-reforco-vaga','gigante-br','treino','Chegou um reforço para a sua vaga','A contratação mais cara da janela é para o seu setor. O treinador diz que há espaço para quem se adaptar melhor ao time.',[
  ch('Disputar a vaga no mano a mano','Você ganha lapidação técnica, mas assume a pressão de competir sem margem para erro.','Atleta intensifica disputa por vaga com recém-chegado',{talento:7,mental:-3,fisico:-2},{coachTrust:3,footballPlan:'ritmo'}),
  ch('Treinar outra função ao lado dele','Você abre mais caminhos para entrar no time, mas dedica menos tempo à posição original.','Novo esquema testa o reforço e seu concorrente juntos',{mental:7,disciplina:3,talento:-3},{coachTrust:6,footballPlan:'polivalencia'}),
  ch('Reclamar de preferência na imprensa','O desabafo dá visibilidade, mas cria atrito com o técnico e com o reforço.','Disputa por vaga ganha contorno público',{reputacao:5,disciplina:-6,mental:-3},{fame:6,coachTrust:-9,readiness:-3}),
 ]),
 evt('br-copa-voz','gigante-br','vestiario','Quem manda no plano da final?','Na véspera de uma final, a comissão ensaia saída curta. Veteranos preferem bola longa e querem que você fale em nome do elenco.',[
  ch('Manter a ideia do treinador','Você reforça a confiança da comissão e treina a saída, mas a divergência interna continua.','Comissão mantém saída curta para a final',{disciplina:5,talento:3,mental:-3},{coachTrust:7,readiness:1,footballPlan:'criacao'}),
  ch('Defender os veteranos no coletivo','O grupo se sente ouvido, mas você coloca o comando do treinador em xeque.','Atleta defende mudança de plano antes da final',{mental:5,reputacao:3,disciplina:-5},{coachTrust:-7,readiness:-2,footballPlan:'transicao'}),
  ch('Ensaiar uma saída para cada pressão','Você aprende a alternar respostas, mas tem menos tempo para repetir um só mecanismo.','Comissão testa plano com dois caminhos para sair da pressão',{mental:7,disciplina:2,talento:-3},{coachTrust:4,footballPlan:'polivalencia'}),
 ],{minAge:22}),
 evt('br-capitao',['gigante-br','gigante-eu'],'lideranca','Uma faixa sob holofotes','O capitão deixa a vaga em aberto. Você pode se candidatar, mas representar um elenco estrelado não depende só de vontade.',[
  ch('Pedir a braçadeira ao treinador','Você se coloca na disputa e fica mais exposto à cobrança. A decisão é da comissão.','Atleta conversa com a comissão sobre a braçadeira',{mental:4,reputacao:3,disciplina:-2},{readiness:-1}),
  ch('Organizar a conversa sem pedir a faixa','Você ganha espaço como referência entre colegas, mas deixa o posto oficial para outro.','Jogador assume liderança informal antes de definição da faixa',{mental:6,disciplina:3,reputacao:-2},{coachTrust:4,readiness:2}),
  ch('Esperar a escolha do elenco','Você preserva foco e dá espaço aos companheiros, mas perde a chance de colocar seu nome na discussão.','Atleta prefere esperar decisão interna sobre capitão',{fisico:4,disciplina:3,reputacao:-3},{readiness:2}),
 ],{when:c=>leadership(c)&&c.captainClub!==c.club}),
 evt('br-desfile','gigante-br','noite','O evento da moda cai na véspera','Um desfile grande da cidade quer você na primeira fila. A presença rende holofotes, mas a concentração já está marcada.',[
  ch('Ir ao desfile até o encerramento','Sua fama cresce, mas o horário pesa no corpo e na relação com a comissão.','Atleta vira assunto em desfile às vésperas da rodada',{reputacao:7,fisico:-7,disciplina:-5},{fame:8,coachTrust:-6,readiness:-5}),
  ch('Passar rápido antes da concentração','Você aproveita o encontro sem faltar ao compromisso, mas ainda perde tempo de descanso.','Atleta comparece por pouco tempo antes de se concentrar',{reputacao:4,fisico:-3,disciplina:-2},{fame:4,readiness:-2}),
  ch('Manter a concentração e recusar','Você chega melhor para o jogo, mas deixa passar a oportunidade de exposição.','Jogador recusa desfile para manter preparação',{fisico:5,disciplina:4,reputacao:-3},{coachTrust:4,readiness:4}),
 ],{minAge:22,when:c=>c.fame>=45,visual:'fashion'}),
 // Europa: adaptação ao clube, língua e calendário; convites caros só na elite.
 evt('eu-coletiva-idioma','europa','imprensa','A primeira entrevista sem tradução','A rádio que cobre seu clube pede uma fala no idioma local. Você já entende as perguntas, mas ainda não confia no próprio vocabulário.',[
  ch('Responder sozinho e admitir a dificuldade','Você se aproxima da torcida, mas a tensão rouba um pouco de energia da preparação.','Atleta tenta primeira entrevista no idioma local',{reputacao:5,mental:-3,disciplina:2},{fame:3,readiness:-2}),
  ch('Alternar com um intérprete','Você mantém a precisão e se prepara melhor, mas perde espontaneidade no ar.','Entrevista combina falas do jogador e intérprete',{mental:5,disciplina:3,reputacao:-2},{readiness:2}),
  ch('Levar um companheiro local','Você fortalece o vínculo no elenco, mas divide o tempo de resposta e os holofotes.','Companheiro ajuda atleta estrangeiro em entrevista local',{familia:4,mental:3,reputacao:-2},{coachTrust:3}),
 ]),
 evt('eu-mata-mata','europa','treino','O calendário abre uma brecha na copa','A copa nacional aparece como chance de jogar. O treinador testa meias e laterais fora de posição e promete revisar a rotação depois da partida.',[
  ch('Pedir sequência no papel de origem','Você aumenta ritmo e minutos previstos, mas ensaia menos saídas para entrar em outros setores.','Comissão avalia sequência na principal função do atleta',{fisico:6,talento:3,mental:-2},{coachTrust:2,footballPlan:'ritmo'}),
  ch('Aprender uma função de emergência','Você passa a cobrir um segundo lugar na escalação, mas divide tempo de treino específico.','Atleta vira alternativa de rotação para a copa',{mental:7,disciplina:3,talento:-3},{coachTrust:5,footballPlan:'polivalencia'}),
  ch('Priorizar a liga e pedir carga menor','Você preserva físico e ganha leitura por vídeo, mas abre mão de minutos na vitrine da copa.','Clube dosará a carga do atleta entre copa e liga',{fisico:5,mental:3,reputacao:-4},{readiness:2,footballPlan:'minutos'}),
 ]),
 evt('eu-piso-frio','europa','rotina','Mudou o piso, mudou a carga','O próximo jogo será em superfície diferente da que você costuma treinar. A preparação precisa escolher entre ajustar calçado, repetir movimentos ou aliviar impacto.',[
  ch('Testar calçado e mudanças de direção','Você melhora o controle, mas a adaptação custa energia e um bloco técnico.','Atleta adapta o trabalho de mudança de direção',{talento:6,mental:2,fisico:-3},{readiness:2,footballPlan:'ritmo'}),
  ch('Treinar com carga dividida','Você protege a recuperação, mas entra num plano de minutos mais curtos.','Comissão reduz impacto na semana de adaptação',{fisico:6,disciplina:4,talento:-3},{readiness:3,footballPlan:'minutos'}),
  ch('Repetir as ações em velocidade máxima','Você ganha explosão específica, mas aumenta o risco de se machucar num piso pouco familiar.','Treino intenso em piso diferente preocupa preparador',{talento:6,fisico:-7,mental:-2},{risk:.15,readiness:-3,footballPlan:'transicao'}),
 ],{when:canTrain}),
 evt('eu-empresario-idioma','europa','mercado','Aprender o idioma ou investir na técnica?','Você recebe um desconto para estudar o idioma à noite. O horário disputa espaço com aulas extras de técnica e tempo com a família.',[
  ch('Pagar aulas no idioma do clube','Você ganha clareza nas orientações e confiança, mas gasta dinheiro e reduz espaço de treino extra.','Atleta investe no idioma para ganhar autonomia no clube',{mental:6,disciplina:3,talento:-2},{money:-1100,coachTrust:4}),
  ch('Trabalhar técnica com o auxiliar','O fundamento melhora, mas a adaptação fora do clube fica mais lenta.','Atleta usa noites livres para trabalhar fundamentos',{talento:7,disciplina:2,familia:-4},{readiness:-1}),
  ch('Deixar as noites com a família','Você se sente mais apoiado e descansado, mas demora mais a acompanhar reuniões sem ajuda.','Rotina em família ganha espaço durante adaptação',{familia:7,fisico:3,mental:-3},{readiness:2}),
 ]),
 evt('eu-marca-grande','gigante-eu','mercado','A campanha é global, a agenda é do clube','Uma campanha quer gravar em dois países na mesma semana de um mata-mata europeu. Seu empresário diz que talvez seja a maior proposta do ano.',[
  ch('Aceitar as duas viagens','Você recebe um cachê alto e ganha fama, mas terá menos condição para o calendário.','Campanha internacional ocupa semana de decisão europeia',{reputacao:8,fisico:-7,disciplina:-4},{money:11000,fame:9,agentTrust:5,coachTrust:-6,readiness:-5}),
  ch('Negociar gravação na cidade do clube','Você ganha menos e pressiona o agente, mas evita deslocamento e protege o trabalho no CT.','Atleta negocia produção local para preservar preparação',{reputacao:4,disciplina:3,fisico:-2},{money:5500,fame:4,agentTrust:-2,coachTrust:3,readiness:1}),
  ch('Recusar durante o mata-mata','Você chega mais pronto e reforça a relação com o treinador, mas abre mão de exposição e do cachê.','Jogador prioriza mata-mata e deixa campanha global',{fisico:5,disciplina:5,reputacao:-4},{coachTrust:6,agentTrust:-4,readiness:4}),
 ],{minAge:22,when:c=>c.fame>=50}),
 evt('eu-elenco-folha','gigante-eu','vestiario','A escalação vazou antes do treino','Um canal esportivo publica uma lista que te deixa no banco. Um colega quer que você defenda o time e diga que a formação divulgada está errada.',[
  ch('Deixar o técnico responder pela lista','Você preserva confiança e foco, mas não rebate a história de que perdeu espaço.','Atleta deixa decisões de escalação com a comissão',{disciplina:6,reputacao:-3},{coachTrust:6,readiness:2}),
  ch('Defender o colega sem confirmar a lista','Você mantém o grupo unido, mas a entrevista aumenta a atenção sobre o vestiário.','Jogador defende companheiros sem confirmar lista vazada',{mental:5,reputacao:4,disciplina:-3},{fame:4,coachTrust:-2,readiness:-1}),
  ch('Pedir um coletivo para comparar funções','Você briga por minutos sem dar munição à imprensa, mas o treino extra cobra desgaste.','Atleta pede teste esportivo após notícia de que irá ao banco',{talento:6,fisico:-4,mental:2},{coachTrust:3,footballPlan:'polivalencia'}),
 ]),
 evt('eu-rodizio-elite','gigante-eu','treino','O banco também tem estrelas','O treinador quer poupar titulares antes do jogo continental. Você pode ser a primeira opção em duas posições ou tentar garantir mais minutos em apenas uma.',[
  ch('Apostar numa função e defender minutos','Você ganha técnica e ritmo, mas diminui as alternativas de entrada na partida.','Jogador pede minutos constantes em sua função principal',{talento:7,mental:2,disciplina:-2},{coachTrust:2,footballPlan:'ritmo'}),
  ch('Treinar o papel do colega poupado','Você tem mais caminhos para ser escalado, mas renuncia a um bloco técnico individual.','Elenco estrelado ensaia juventude e rodízio em duas funções',{mental:6,disciplina:4,talento:-3},{coachTrust:6,footballPlan:'polivalencia'}),
  ch('Oferecer minutos curtos nas duas partidas','Você protege o físico e continua no grupo, mas não deve jogar um tempo inteiro.','Comissão define minutos controlados nos dois jogos',{fisico:6,disciplina:3,reputacao:-3},{readiness:3,footballPlan:'minutos'}),
 ]),
 evt('eu-podcast-linguas','gigante-eu','imprensa','O estúdio tem audiência em três países','Um podcast internacional oferece entrevista em dois idiomas. O vídeo deve abrir com a pergunta: seu treinador muda o esquema para esconder problemas?',[
  ch('Explicar os ajustes com os seus lances','Você mostra leitura e ganha reconhecimento, mas a preparação da entrevista consome tempo livre.','Atleta mostra em vídeo por que o esquema mudou',{mental:6,reputacao:5,fisico:-3},{fame:5,coachTrust:3,readiness:-1}),
  ch('Aceitar e rebater a pergunta no ar','A fala circula mais longe, mas o tom duro aumenta a pressão na comissão técnica.','Resposta em podcast internacional esquenta debate sobre o esquema',{reputacao:6,mental:-4,disciplina:-3},{fame:8,coachTrust:-5,readiness:-2}),
  ch('Falar só do trabalho individual','Você protege a conversa do grupo, mas não aproveita toda a visibilidade.','Entrevista internacional evita crise de bastidores',{disciplina:6,reputacao:-3},{coachTrust:5,readiness:2}),
 ],{when:c=>c.fame>=40}),
 evt('ar-classico','argentina','vestiario','A semana do clássico começou cedo','Depois de um treino aberto, um companheiro responde a uma provocação do rival e pede que você repita a resposta. O auxiliar quer silêncio até a rodada.',[
  ch('Comprar a provocação junto','Você anima parte da torcida, mas aumenta a pressão e perde confiança no treinador.','Atletas elevam o tom antes de clássico argentino',{reputacao:6,mental:-5,disciplina:-3},{fame:5,coachTrust:-6,readiness:-2}),
  ch('Defender o colega em particular','Você fortalece o vestiário, mas parte da torcida interpreta o silêncio como falta de personalidade.','Jogador protege colega sem aumentar provocação',{mental:6,disciplina:3,reputacao:-3},{coachTrust:3,readiness:2}),
  ch('Transformar a energia em treino fechado','Você ganha ritmo dentro do grupo, mas gasta recuperação além do programado.','Elenco leva a concentração do clássico para o treino',{talento:6,disciplina:3,fisico:-4},{footballPlan:'ritmo',readiness:1}),
 ]),
 evt('ar-segunda-bola','argentina','treino','O jogo anda pela segunda bola','O adversário disputa a bola aérea para pegar o rebote. O técnico quer que você escolha entre disputar, proteger a sobra ou acelerar a saída.',[
  ch('Ajudar na disputa principal','Você melhora o gesto aéreo, mas o choque e a repetição pesam no físico.','Treino reforça duelo pela primeira bola',{talento:6,disciplina:3,fisico:-4},{footballPlan:'ritmo'}),
  ch('Controlar o espaço da sobra','Você ganha leitura e favorece a escalação, mas participa menos das finalizações.','Comissão define referência para a segunda bola',{mental:7,disciplina:3,talento:-3},{coachTrust:4,footballPlan:'cobertura'}),
  ch('Acelerar após recuperar','O time ganha transição vertical, mas sua carga de arrancadas aumenta.','Atleta ensaia contra-ataques após disputa aérea',{talento:5,mental:3,fisico:-5},{risk:.06,footballPlan:'transicao'}),
 ],{when:c=>c.position!=='Goleiro'}),
 evt('golfo-horario','golfo','rotina','O treino mudou para depois do pôr do sol','Com o calor, a comissão passou a treinar mais tarde. Seu sono e os encontros de família agora precisam de outro horário.',[
  ch('Reorganizar sono e refeições','O corpo se adapta e seu condicionamento melhora, mas a rotina de casa perde estabilidade.','Atleta ajusta rotina após mudança de horário do treino',{fisico:7,disciplina:3,familia:-3},{readiness:3,footballPlan:'ritmo'}),
  ch('Dividir carga entre sessões mais curtas','Você protege o físico, mas passa a ter minutos mais controlados.','Comissão escolhe carga curta para noite de treino',{fisico:5,mental:3,talento:-3},{readiness:2,footballPlan:'minutos'}),
  ch('Manter todos os compromissos','Você atende a família e o grupo, mas acumula cansaço por tentar manter os horários antigos.','Rotina apertada dificulta adaptação do atleta',{familia:6,fisico:-6,disciplina:-3},{coachTrust:-2,readiness:-4}),
 ]),
 evt('golfo-legendas','golfo','imprensa','O vídeo precisa de duas versões','A TV local quer uma entrevista para dois públicos. A primeira versão tem espaço para falar do clube; a segunda quer focar na sua mudança de país.',[
  ch('Gravar as duas conversas completas','Você ganha exposição, mas perde tempo de preparação e descanso.','Entrevista bilíngue amplia alcance do atleta',{reputacao:6,fisico:-4,mental:-2},{fame:5,readiness:-2}),
  ch('Gravar uma versão com legendas','Você reduz o tempo e se prepara melhor, mas entrega menos material exclusivo.','Jogador escolhe versão legendada para encurtar gravação',{disciplina:5,mental:3,reputacao:-3},{readiness:2}),
  ch('Levar alguém do elenco como coentrevistado','Você divide a exposição e fortalece a adaptação no grupo, mas a produção toma parte da folga.','Companheiro participa de entrevista sobre adaptação ao clube',{familia:5,reputacao:3,fisico:-3},{coachTrust:2,fame:2}),
 ]),
 evt('asia-canais','asia','treino','Os comandos precisam sair no tempo certo','A intensidade do treino aumentou, e dois comandos do treinador chegam tarde para você. O auxiliar oferece vídeo e sinais combinados com o grupo.',[
  ch('Praticar os comandos com o analista','Você lê o jogo mais cedo, mas deixa para depois um trabalho de técnica individual.','Atleta acelera adaptação aos comandos durante o treino',{mental:7,disciplina:3,talento:-3},{coachTrust:5,footballPlan:'polivalencia'}),
  ch('Combinar sinais com o setor','Você ganha conexão com o grupo, mas a comunicação depende de prática extra.','Jogadores combinam sinais para diminuir erros de ajuste',{mental:5,disciplina:4,fisico:-2},{coachTrust:3,footballPlan:'cobertura'}),
  ch('Aprender apenas no coletivo','Você mantém ritmo com bola, mas a demora para interpretar comandos custa confiança.','Adaptação segue no ritmo dos coletivos',{talento:5,mental:-3,disciplina:-2},{coachTrust:-3,footballPlan:'ritmo'}),
 ]),
 evt('asia-trem','asia','rotina','O jogo fora muda o domingo em família','A delegação viaja de trem na manhã de um encontro importante da família. As passagens podem ser trocadas, mas sair depois significa perder a reunião tática.',[
  ch('Embarcar com o grupo','Você chega preparado e reforça confiança, mas perde o encontro de casa.','Atleta mantém viagem com o elenco apesar de compromisso familiar',{disciplina:6,mental:3,familia:-5},{coachTrust:4,readiness:3}),
  ch('Combinar um encontro curto antes da viagem','Você preserva o vínculo, mas a correria reduz o descanso.','Jogador encaixa encontro familiar antes do embarque',{familia:6,fisico:-4,disciplina:2},{readiness:-2}),
  ch('Pedir para viajar no horário seguinte','Você ganha mais tempo em casa, mas perde a reunião e precisa pedir reposição.','Embarque separado tira atleta da reunião tática',{familia:7,disciplina:-5,mental:-3},{coachTrust:-5,readiness:-3}),
 ]),
 evt('mls-fuso','mls','rotina','A rodada cruza fusos horários','O próximo jogo exige viagem longa. A preparação quer ajustar sono e minutagem, mas há um treino com torcedores logo na chegada.',[
  ch('Dormir no horário planejado','Você protege a recuperação e joga com carga controlada, mas aparece menos para os torcedores.','Comissão monta plano de sono e carga para viagem longa',{fisico:6,disciplina:4,reputacao:-3},{readiness:3,footballPlan:'minutos'}),
  ch('Ir ao treino e reduzir a sessão de bola','Você aparece para a torcida e protege parte do físico, mas tem menos tempo de ajuste tático.','Treino aberto tem presença breve do atleta após viagem',{reputacao:5,disciplina:2,talento:-3},{fame:3,readiness:1}),
  ch('Completar a atividade aberta','Você ganha exposição e repetição, mas o fuso deixa a recuperação para trás.','Atleta faz treino aberto completo após cruzar fusos',{reputacao:6,talento:3,fisico:-6},{fame:4,readiness:-4,risk:.08}),
 ],{when:canTrain}),
 evt('mls-microfone','mls','imprensa','O estádio quer gravar sua rotina por dentro','Uma equipe de vídeo pede autorização para acompanhar parte do seu dia de jogo. A comissão permite o vestiário só se o elenco inteiro concordar.',[
  ch('Autorizar só o lado de fora do estádio','Você divide um pouco da rotina, mas protege o vestiário e oferece menos material de destaque.','Bastidores de dia de jogo ficam fora do vestiário',{disciplina:5,reputacao:3,mental:-2},{fame:3,coachTrust:3}),
  ch('Levar o pedido a voto no elenco','A decisão respeita o grupo, mas a discussão toma tempo de concentração.','Elenco decide em conjunto se aceita gravação interna',{mental:6,disciplina:2,fisico:-3},{coachTrust:2,readiness:-2}),
  ch('Recusar gravação no dia de jogo','Você reduz distrações, mas perde chance de se aproximar de quem acompanha o clube.','Atleta preserva rotina de jogo sem câmeras',{disciplina:6,fisico:3,reputacao:-4},{readiness:3}),
 ]),
 // Transversais: o que pode acontecer em clubes de qualquer tamanho, sem celebridades grátis.
 evt('elenco-capitao','qualquer','lideranca','Quem vai representar o elenco?','A faixa ficará vaga. Seus companheiros discutem o próximo capitão, mas você ainda precisa convencer a comissão de que está pronto.',[
  ch('Pedir para disputar a braçadeira','O treinador avalia sua candidatura. Você mostra iniciativa, mas também assume cobrança.','Jogador apresenta candidatura à faixa de capitão',{mental:4,reputacao:2,disciplina:-2},{readiness:-1}),
  ch('Liderar sem pedir a faixa','Você se firma como apoio para os colegas, mas abre mão da disputa oficial.','Atleta assume responsabilidades sem disputar a braçadeira',{mental:5,disciplina:4,reputacao:-2},{coachTrust:4,readiness:2}),
  ch('Esperar a decisão da comissão','Você preserva tempo de preparação, mas deixa de influenciar a escolha.','Atleta opta por esperar decisão sobre a braçadeira',{fisico:4,disciplina:2,reputacao:-3},{readiness:2}),
 ],{when:c=>leadership(c)&&c.captainClub!==c.club&&!['gigante-br','gigante-eu'].includes(clubContext(c))}),
 evt('treinador-elenco','qualquer','vestiario','Dois lados depois de um treino ruim','Após uma atividade ruim, o treinador pede para repetir o coletivo imediatamente. O grupo considera a carga alta e quer cancelar.',[
  ch('Ficar do lado do treinador','Você reforça sua relação com a comissão e treina de novo, mas o corpo e o clima no vestiário sentem a carga.','Atleta apoia repetição de coletivo após treino criticado',{talento:5,disciplina:3,fisico:-5},{coachTrust:7,readiness:-2,footballPlan:'ritmo'}),
  ch('Ficar do lado do elenco','Você preserva o físico e defende a posição do grupo, mas o treinador vê um questionamento direto à ordem.','Grupo pede fim da carga e perde apoio da comissão',{fisico:6,mental:3,disciplina:-4},{coachTrust:-7,readiness:2,footballPlan:'minutos'}),
  ch('Propor repetir só o que deu errado','Você preserva parte do trabalho, mas precisa se desdobrar para mediar as duas posições.','Treinador aceita repetir apenas blocos do coletivo',{mental:7,disciplina:2,fisico:-3},{coachTrust:3,readiness:1}),
 ],{when:canTrain}),
 evt('colega-erro-video','qualquer','vestiario','O colega colocou o erro na sua conta','Ao rever um gol sofrido, um companheiro diz que você tinha de fazer a cobertura. O vídeo não mostra claramente de quem era a responsabilidade.',[
  ch('Rever o lance a dois','Vocês ganham referências para a próxima rodada, mas você perde uma parte da atividade individual.','Dupla revê lance para acertar responsabilidade na cobertura',{mental:7,disciplina:3,talento:-3},{coachTrust:4,readiness:2,footballPlan:'cobertura'}),
  ch('Rebater na frente do grupo','Você defende sua imagem e ganha espaço na discussão, mas a tensão pega mal e atrapalha o treino.','Discussão sobre gol sofrido divide o vestiário',{reputacao:5,mental:-4,disciplina:-4},{coachTrust:-6,readiness:-3}),
  ch('Pedir ao auxiliar que defina o encaixe','Você ganha clareza tática, mas o colega fica chateado por levar a conversa à comissão.','Auxiliar explica responsabilidades após revisão do vídeo',{mental:6,disciplina:4,familia:-3},{coachTrust:3,readiness:2}),
 ]),
 evt('noite-time','qualquer','noite','A comemoração que não acaba','O elenco comemora uma vitória. Alguns colegas vão estender a noite, embora a comissão tenha marcado regenerativo cedo.',[
  ch('Estender a noite com o grupo','Você sai mais próximo dos colegas, mas perde sono, físico e confiança.','Comemoração prolongada pesa no treino regenerativo',{familia:5,fisico:-7,disciplina:-5},{coachTrust:-5,readiness:-5,risk:.06}),
  ch('Ficar no jantar e ir embora','Você aproveita a convivência, mas sacrifica um pouco do descanso.','Atleta participa do jantar sem estender comemoração',{familia:4,fisico:-2,mental:2},{readiness:-1}),
  ch('Voltar cedo e propor encontro na folga','Você preserva a recuperação e ganha confiança da comissão, mas não participa da comemoração.','Atleta prioriza recuperação e adia comemoração',{fisico:5,disciplina:4,familia:-3},{coachTrust:3,readiness:3}),
 ]),
 evt('veterano-proteger','qualquer','rotina','Seu lugar no jogo como veterano','O técnico quer manter sua influência, mas os testes mostram que a recuperação entre jogos ficou mais lenta. O novo plano pode tirar minutos ou exigir outra função.',[
  ch('Dosar minutos para jogar mais rodadas','Você protege o corpo, mas cede parte dos minutos por partida e dos holofotes.','Veterano aceita minutagem programada para alongar sequência',{fisico:7,disciplina:4,reputacao:-4},{coachTrust:3,readiness:3,footballPlan:'minutos'}),
  ch('Trocar intensidade por posicionamento','Você ganha leitura e utilidade tática, mas reduz as ações de ataque.','Veterano ajusta função para depender menos de corridas longas',{mental:7,disciplina:3,talento:-3},{coachTrust:4,footballPlan:'cobertura'}),
  ch('Insistir em treinar para jogar os 90','Você ganha técnica e fica disponível para mais tempo, mas força um corpo que já mostra fadiga.','Veterano mantém carga alta apesar de alerta físico',{talento:5,fisico:-8,disciplina:-3},{risk:.16,readiness:-3,footballPlan:'ritmo'}),
 ],{minAge:31,when:canTrain}),
 evt('piloto-f1',['gigante-br','gigante-eu'],'celebridade','Um convite para o paddock','Caio Valença, piloto fictício de Fórmula 1, convida você para visitar o paddock. A agenda bate com o único dia livre antes de uma partida importante.',[
  ch('Ir ao fim de semana inteiro','Você ganha fama fora do futebol, mas a viagem atrapalha seu descanso e a comissão estranha a escolha.','Atleta circula no paddock e vira notícia fora do futebol',{reputacao:8,fisico:-7,disciplina:-5},{fame:11,coachTrust:-5,readiness:-5,visual:'racing'}),
  ch('Ir só à visita de abertura','Você aproveita parte do encontro e limita o desgaste, mas perde tempo de recuperação.','Visita rápida ao paddock chama atenção de fãs',{reputacao:5,fisico:-3,disciplina:-2},{fame:5,readiness:-2,visual:'racing'}),
  ch('Agradecer e deixar para outra data','Você chega melhor ao jogo, mas deixa passar um encontro de grande exposição.','Jogador recusa viagem em semana de decisão',{fisico:5,disciplina:4,reputacao:-4},{coachTrust:4,readiness:3,visual:'rest'}),
 ],{when:canGetCelebrityInvite,visual:'racing'}),
 evt('atriz-novela',['gigante-br','gigante-eu'],'celebridade','Uma atriz de novela te chama para a estreia','Lia Montenegro, atriz fictícia de novela, convida você para a festa de lançamento. A produção promete fotos no tapete vermelho, mas a saída é tarde.',[
  ch('Ficar até o fim da festa de lançamento','Você ganha exposição para além do esporte, mas volta com pouco sono e perde preparação.','Jogador vira assunto em lançamento de novela com atriz',{reputacao:8,fisico:-7,disciplina:-4},{fame:10,coachTrust:-5,readiness:-5,visual:'fashion'}),
  ch('Fazer só uma visita no lançamento','Você aparece no início do evento, mas encurta o descanso antes do treino.','Atleta faz aparição breve em lançamento de novela',{reputacao:5,fisico:-3,disciplina:-2},{fame:5,readiness:-2,visual:'fashion'}),
  ch('Recusar por causa dos treinos','Você preserva o físico e a comissão valoriza a postura, mas perde visibilidade fora de campo.','Atleta prioriza treinos e recusa tapete vermelho',{fisico:5,disciplina:4,reputacao:-3},{coachTrust:4,readiness:3,visual:'rest'}),
 ],{when:canGetCelebrityInvite,visual:'fashion'}),
]

export const CAPTAIN_CONTEXT_IDS:ReadonlySet<string>=new Set(['ctx-br-capitao','ctx-elenco-capitao'])
const byId=new Map(CONTEXT_EVENTS.map(event=>[event.id,event]))
export function contextualEventTheme(id:string):DilemmaTheme|undefined{return byId.get(id)?.theme}

export function contextualCandidates(c:Career):ContextEvent[]{
 if(c.completed)return []
 const tier=clubContext(c)
 const seen=new Set((c.newsArchive??[]).map(item=>item.eventId))
 const titles=new Set(c.history.map(item=>item.title))
 return CONTEXT_EVENTS.filter(event=>!seen.has(event.id)&&!titles.has(event.title)&&
  (!event.contexts||event.contexts.includes(tier))&&c.age>=(event.minAge??18)&&c.age<=(event.maxAge??99)&&
  (!c.footballPlan||event.choices.every(choice=>!choice.footballPlan))&&(event.when?.(c)??true))
}

// Alterna assuntos, preserva o contexto atual, e muda o sorteio mesmo quando phase não avança (veteranos).
export function selectContextualEvent(c:Career):ContextEvent|undefined{
 const all=contextualCandidates(c)
 if(!all.length)return
 const last=(c.newsArchive??[]).map(n=>byId.get(n.eventId)?.topic).filter(Boolean).slice(-2)
 const diff=all.filter(event=>!last.includes(event.topic))
 const pool=diff.length?diff:all
 const specific=pool.filter(event=>event.contexts)
 let hash=2166136261
 for(const char of [c.seed,c.phase,c.year,c.age,c.clubId??c.club,'contexto-v1'].join('|'))
   hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0
 // A maioria das vezes o clube define a pauta, mas as situações compartilhadas também têm vez.
 const draw=specific.length&&hash%5!==0?specific:pool
 const mixed=Math.imul(hash^(hash>>>16),2246822507)>>>0
 return draw[mixed%draw.length]
}
