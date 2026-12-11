import type {OfficeEffect} from './professional-arc-events.ts'

/**
 * Histórias ficcionais de autoria própria. Os números são variações de pontos,
 * não percentuais. A carteira usa múltiplos do salário mensal vigente, positivos
 * ou negativos, em vez de valores fixos. O motor é responsável pelos limites.
 */
export type LifeMetric='mental'|'morale'|'condition'|'form'|'discipline'|'friendships'|'family'|'image'|'adaptation'|'coach'|'training'|'fans'|'fame'
export type LifePerson='father'|'mother'|'sibling'|'partner'|'friend'|'agent'|'coach'|'rival'|'journalist'
export type LifeTag='party'|'professional'|'leadership'|'family'|'media'|'unstable'|'promise'|'saved'|'overspent'|'risk'|'support'|'familyPlanning'|'coachConflict'|'rivalConflict'
export type LifeTrait=Extract<LifeTag,'party'|'professional'|'leadership'|'family'|'media'|'unstable'>
export type LifeMarital='solteiro'|'namorando'|'casado'|'separado'
export type LifeHome='sozinho'|'familia'|'parceiro'|'propria'|'mansao'
export type LifeAction='requestRaise'|'requestLoan'|'requestExit'|'refuseRenewal'|'playThroughPain'|'restFromPain'|'refuseReserve'|'acceptCaptaincy'|'declineCaptaincy'
export type LifeEffects=Partial<Record<LifeMetric,number>>
export type LifeRequirement={
 minAge?:number; min?:LifeEffects; max?:LifeEffects; hobby?:string[]; personality?:string[]
 tags?:Partial<Record<LifeTag,number>>; traits?:LifeTrait[]; excludesTraits?:LifeTrait[]; marital?:LifeMarital[]; maxChildren?:number; minChildren?:number; engaged?:boolean; home?:LifeHome[]
 relationMin?:number; relationMax?:number; abroad?:boolean; injured?:boolean
 role?:('titular'|'rotacao'|'reserva')[]; minSeasons?:number; captain?:boolean; minInjuryGames?:number; maxInjuryGames?:number; ripeInjuryReview?:boolean; minCourses?:number; maxCourses?:number
}
export type LifeChoice={
 id:string; label:string; detail:string; impacts:LifeEffects; relation?:number; tags?:LifeTag[]; news?:string
 office?:OfficeEffect
 marital?:LifeMarital; children?:number; home?:LifeHome; cashMonths?:number; action?:LifeAction; engaged?:boolean; coachCourses?:number; medicalReview?:'integral'|'adiantada'|'controlada'
 planChild?:boolean; familyDeclined?:boolean; property?:boolean; splitProperty?:boolean; followers?:number; childRelation?:number; romance?:'leve'|'encerrar'
}
export type LifeEvent={
 id:string; title:string; description:string; set?:'marcos'; kind:'pessoal'|'profissional'|'misto'; person?:LifePerson
 when?:LifeRequirement; choices:LifeChoice[]
}

export const LIFE_CAST={
 father:{name:'Davi',label:'Pai',icon:'👨'},
 mother:{name:'Helena',label:'Mãe',icon:'👩'},
 sibling:{name:'Caio',label:'Irmão',icon:'🧑'},
 partner:{name:'Luna',label:'Parceira',icon:'💛'},
 friend:{name:'Ícaro',label:'Melhor amigo',icon:'🤝'},
 agent:{name:'Teresa',label:'Representante',icon:'📋'},
 coach:{name:'Mauro',label:'Técnico',icon:'🧢'},
 rival:{name:'Fabrício',label:'Rival no elenco',icon:'👟'},
 journalist:{name:'Nina',label:'Jornalista',icon:'🎙️'},
} as const satisfies Record<LifePerson,{name:string;label:string;icon:string}>

const pick=(id:string,label:string,detail:string,impacts:LifeEffects,extra:Omit<LifeChoice,'id'|'label'|'detail'|'impacts'>={}):LifeChoice=>({id,label,detail,impacts,...extra})

export const LIFE_EVENTS:readonly LifeEvent[]=[
 {
  id:'vida-plantao-do-pai',kind:'misto',person:'father',title:'O telefone toca na concentração',when:{minAge:18,minSeasons:2},
  description:'{father} foi internado para observação e sua família pede companhia. O time viaja esta noite. Há tempo para avisar a comissão.',
  choices:[
   pick('voltar','Pedir liberação e acompanhar meu pai','Você ganha tempo com ele, mas perde a preparação coletiva.',{family:9,mental:3,form:-4,coach:-2},{relation:10,tags:['family']}),
   pick('acordo','Combinar visita e embarcar depois','Seu pai te vê, mas você terá menos descanso no próximo jogo.',{family:5,condition:-5,discipline:2},{relation:6,tags:['family','professional']}),
   pick('jogar','Jogar e fazer uma chamada','Você mantém o compromisso com o time, mas fica preocupado à distância.',{coach:4,discipline:3,mental:-6,family:-4},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-casa-da-mae',kind:'pessoal',person:'mother',title:'Uma reforma que não pode esperar',when:{minAge:18},
  description:'Uma infiltração está estragando a casa de {mother}. Ela te mostra dois orçamentos e quer resolver sem fazer uma dívida longa.',
  choices:[
   pick('pagar','Pagar o serviço completo','O caixa aperta agora, mas o assunto deixa de pesar na cabeça.',{family:7,mental:4,training:-1},{relation:8,cashMonths:-0.42,tags:['family']}),
   pick('porpartes','Pagar primeiro o conserto urgente','Você protege a reserva, mas vai ter de acompanhar a obra em fases.',{family:4,mental:-2,discipline:2},{relation:4,cashMonths:-0.16,tags:['family','saved']}),
   pick('negociar','Ajudar a negociar um orçamento menor','Você segura o dinheiro, mas as conversas tomam parte do descanso.',{family:2,condition:-2,discipline:4},{relation:1,tags:['saved']}),
  ],
 },
 {
  id:'vida-irmao-trabalho',kind:'misto',person:'sibling',title:'O irmão quer um empurrão',when:{minAge:18},
  description:'{sibling} perdeu o emprego e pensa em trabalhar com você. Um contato no clube pode ajudar, mas misturar família e trabalho tem um preço.',
  choices:[
   pick('curso','Pagar um curso e manter papéis separados','Você apoia o irmão sem levar a questão ao clube, mas gasta do próprio caixa.',{family:6,mental:2,discipline:-1},{relation:6,cashMonths:-0.18,tags:['family','support']}),
   pick('contato','Apresentá-lo ao clube sem pedir favor','Ele ganha uma chance; a diretoria pode desconfiar da proximidade.',{family:4,coach:-3,image:-2},{relation:5,tags:['family']}),
   pick('reserva','Ajudar só a revisar o currículo','Você preserva seu dinheiro e a relação com o time, mas ele esperava mais.',{discipline:3,mental:1,family:-3},{relation:-3,tags:['saved']}),
  ],
 },
 {
  id:'vida-encontro-sem-camera',kind:'pessoal',person:'partner',title:'Um encontro longe dos holofotes',when:{minAge:18,marital:['solteiro','separado']},
  description:'{partner}, que você conheceu fora do ambiente do clube, quer te rever. A semana tem jogo fora e uma folga curta.',
  choices:[
   pick('namorar','Assumir que quero começar a namorar','O vínculo faz bem, mas sua agenda de descanso perde espaço.',{mental:4,family:4,condition:-2},{relation:9,marital:'namorando',tags:['family']}),
   pick('calma','Marcar um encontro sem compromisso','Você preserva o tempo, mas fica com menos clareza sobre os dois.',{friendships:4,condition:2,mental:-2},{relation:3}),
   pick('recusar','Dizer que agora não é um bom momento','Você mantém a rotina antes da viagem, mas deixa passar a aproximação.',{form:3,discipline:3,mental:-3},{relation:-4,tags:['professional']}),
  ],
 },
 {
  id:'vida-morar-juntos',kind:'misto',person:'partner',title:'Duas agendas e uma chave',when:{minAge:18,marital:['namorando','casado'],relationMin:55},
  description:'{partner} propõe dividir uma casa mais perto do centro de treinamento. A localização ajuda, mas a mudança pesa no orçamento.',
  choices:[
   pick('junto','Morar juntos perto do CT','Menos trânsito melhora sua rotina, mas a mudança custa dinheiro.',{family:6,condition:3,training:2,mental:-2},{relation:6,home:'parceiro',cashMonths:-0.38,tags:['family']}),
   pick('sozinho','Continuar morando sozinho por enquanto','Você protege o descanso e o caixa; a outra pessoa sente o adiamento.',{condition:4,discipline:2,family:-4},{relation:-4,home:'sozinho',tags:['saved']}),
   pick('familia','Ficar com minha família e adiar o plano','Os gastos caem, mas a distância do CT pesa na preparação.',{family:4,mental:2,condition:-4},{relation:-2,home:'familia',tags:['family','saved']}),
  ],
 },
 {
  id:'vida-casar',kind:'pessoal',person:'partner',title:'A conversa sobre casar',when:{minAge:20,marital:['namorando'],engaged:true,relationMin:62},
  description:'{partner} quer planejar o próximo passo. Uma cerimônia pequena cabe na folga; uma festa maior exige tempo e dinheiro.',
  choices:[
   pick('intimo','Casar numa cerimônia pequena','Vocês assumem o compromisso, apesar de parte da família esperar uma celebração maior.',{family:7,mental:5,friendships:-2,condition:-1},{relation:10,marital:'casado',cashMonths:-0.22,tags:['family','saved']}),
   pick('festa','Casar com uma festa para os amigos e a família','O dia aproxima gente importante, mas a festa custa e encurta sua folga.',{family:7,friendships:7,mental:3,condition:-5},{relation:8,marital:'casado',cashMonths:-0.65,tags:['family','overspent']}),
   pick('adiar','Esperar até a próxima janela da carreira','Você ganha fôlego e conserva o orçamento, mas frustra quem já contava com a data.',{condition:3,discipline:3,family:-5},{relation:-6,tags:['saved']}),
  ],
 },
 {
  id:'vida-planejar-filho',kind:'misto',person:'partner',title:'O espaço para mais alguém',when:{minAge:20,marital:['namorando','casado'],relationMin:59,maxChildren:2,minSeasons:2},
  description:'{partner} quer saber se vocês devem aumentar a família. Você tem vontade de ter filhos, mas a próxima temporada pode trazer viagens e mudança de clube.',
  choices:[
   pick('planejar','Decidir ter um filho e planejar a chegada','Vocês constroem um plano em comum; parte do tempo livre passa a ter outro destino.',{family:7,mental:4,training:-3,adaptation:-2},{relation:7,tags:['family','familyPlanning']}),
   pick('adiar','Adiar a decisão até depois da temporada','Você abre espaço para o futebol e a recuperação, mas o casal fica sem uma definição.',{condition:4,training:3,family:-4,mental:-2},{relation:-4,tags:['professional']}),
  ],
 },
 {
  id:'vida-chegada-filho',kind:'misto',person:'partner',title:'A chegada de um filho',when:{minAge:20,marital:['namorando','casado'],relationMin:58,maxChildren:2,minSeasons:3,tags:{familyPlanning:1}},
  description:'A chegada do bebê está prevista para a semana do clássico. Você e {partner} precisam combinar quem estará presente e como avisar o clube.',
  choices:[
   pick('folga','Pedir folga e acompanhar em casa','Você se dedica à chegada do bebê, mas abre mão de parte da preparação.',{family:10,mental:5,form:-4,coach:-2},{relation:10,children:1,cashMonths:-0.2,tags:['family']}),
   pick('flexivel','Combinar uma escala flexível com a comissão','Você divide responsabilidades, mas passa uma semana com sono irregular.',{family:7,coach:2,condition:-6},{relation:6,children:1,cashMonths:-0.15,tags:['family','leadership']}),
   pick('rede','Jogar e organizar uma rede de apoio','A família fica assistida e o clube conta com você; o parceiro sente sua ausência.',{family:1,coach:5,mental:-4,discipline:2},{relation:-4,children:1,cashMonths:-0.25,tags:['professional']}),
  ],
 },
 {
  id:'vida-relacao-por-um-fio',kind:'pessoal',person:'partner',title:'Uma conversa que vocês vinham adiando',when:{minAge:18,marital:['namorando','casado'],relationMax:40},
  description:'{partner} diz que não dá mais para empurrar a vida a dois entre treinos e viagens. A discussão não vai se resolver sozinha.',
  choices:[
   pick('tentar','Tentar reconstruir a relação','Vocês marcam tempo a dois e reduzem compromissos de divulgação.',{family:6,mental:4,image:-2,training:-3},{relation:12,tags:['family','support']}),
   pick('fim','Conversar e encerrar a relação','Acaba a indefinição, mas a mudança mexe com seu rendimento por um tempo.',{family:-7,mental:-6,form:-4,discipline:3},{relation:-10,marital:'separado',home:'sozinho',tags:['unstable']}),
  ],
 },
 {
  id:'vida-festa-antes-jogo',kind:'misto',person:'friend',title:'O último carro para a festa',when:{minAge:18},
  description:'{friend} consegue lugar no carro de volta da festa. O problema é que ele só sai de madrugada, antes do jogo mais importante do mês.',
  choices:[
   pick('ir','Ficar até o último carro','Você fortalece a amizade, mas perde sono, condição e confiança.',{friendships:8,mental:2,condition:-10,form:-6,discipline:-5,coach:-5},{relation:7,tags:['party','risk','unstable'],news:'Fotos mostram atleta saindo tarde na véspera de jogo importante'}),
   pick('rapido','Aparecer cedo e voltar por conta própria','Você marca presença sem virar a noite, mas ainda perde um pouco de descanso.',{friendships:5,condition:-3,form:1},{relation:4,cashMonths:-0.02,tags:['party']}),
   pick('transferir','Convidar o grupo para depois do jogo','Você protege o desempenho, mas o amigo acha que está ficando para trás.',{condition:4,form:3,coach:2,friendships:-4},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-video-de-madrugada',kind:'misto',person:'journalist',title:'Um vídeo de madrugada cai na imprensa',when:{minAge:18,tags:{party:2}},
  description:'{journalist} pede seu lado antes de publicar um vídeo de uma saída recente. A comissão já ouviu falar do assunto.',
  choices:[
   pick('assumir','Admitir o desgaste e explicar a mudança','A comissão ganha sinal de responsabilidade, mas sua imagem sofre no curto prazo.',{coach:5,discipline:4,image:-5,mental:-2},{relation:4,tags:['professional'],news:'Atleta admite desgaste após saída e promete ajustar a rotina'}),
   pick('apagar','Pedir que tirem o vídeo do ar sem entrevista','Você posterga a exposição, mas a imprensa e o clube ficam desconfiados.',{mental:2,image:1,coach:-5,discipline:-3},{relation:-6,tags:['unstable','risk']}),
   pick('resposta','Reagir com uma postagem pública','A resposta amplia a repercussão e irrita o clube; a torcida se divide.',{fame:6,image:4,coach:-8,fans:-5,mental:-4},{relation:-7,tags:['media','unstable'],news:'Resposta do atleta a vídeo de uma festa divide a torcida'}),
  ],
 },
 {
  id:'vida-reuniao-diretoria',kind:'profissional',person:'coach',title:'A diretoria chama para conversar',when:{minAge:18,tags:{party:2,risk:2},traits:['party']},
  description:'{coach} recebeu queixas sobre os horários fora do CT. O clube não quer uma promessa vaga: quer saber o que muda nesta semana.',
  choices:[
   pick('plano','Negociar uma rotina verificável','Você recupera a confiança em troca de menos liberdade social.',{coach:7,discipline:6,form:2,friendships:-6,mental:-2},{relation:7,tags:['professional','promise']}),
   pick('limite','Defender a folga e aceitar acompanhamento','Sua autonomia vale algo, mas a direção dá menos crédito imediato.',{friendships:4,mental:2,coach:-6,discipline:-3},{relation:-5,tags:['unstable']}),
  ],
 },
 {
  id:'vida-festeiro-camarote',kind:'misto',person:'friend',title:'Um camarote com seu nome',when:{minAge:18,personality:['festeiro']},
  description:'{friend} consegue um camarote para comemorar uma boa fase. O organizador quer divulgar seu nome, e o treino começa cedo.',
  choices:[
   pick('anfitriao','Aceitar como anfitrião','Aumenta a exposição, mas a noite cobra físico, sono e atenção.',{fame:6,image:4,friendships:5,condition:-8,coach:-4},{relation:6,tags:['party','media','risk'],news:'Presença em camarote coloca atleta entre os assuntos da noite'}),
   pick('semnome','Ir brevemente, sem divulgar meu nome','Você revê os amigos e abre mão do alcance, mas dorme menos.',{friendships:4,condition:-3,image:-2},{relation:3,tags:['party']}),
   pick('tarde','Trocar o convite por um almoço na folga','Mantém energia para treinar, mas perde a chance de aparecer.',{training:3,condition:4,image:-4,friendships:-2},{relation:-1,tags:['professional']}),
  ],
 },
 {
  id:'vida-fe-sala-aberta',kind:'misto',person:'mother',title:'Uma sala aberta no bairro',when:{personality:['religioso']},
  description:'{mother} pede ajuda com a distribuição de alimentos organizada pela sua comunidade de fé. É no último dia livre antes de uma viagem.',
  choices:[
   pick('trabalhar','Ajudar pessoalmente sem chamar câmera','Você volta com mais ânimo, mas passa a folga inteira de pé.',{family:5,mental:6,condition:-5,training:-1},{relation:7,tags:['family','support']}),
   pick('doar','Ajudar com os custos sem ir ao encontro','O projeto ganha recursos e você descansa; a família sente sua falta.',{condition:4,mental:2,family:-3},{relation:-2,cashMonths:-0.12,tags:['support']}),
   pick('remarcar','Propor outra data com o grupo','Você protege o treino; a equipe do bairro precisa se virar hoje.',{discipline:4,training:3,mental:-3},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-hobby-cartas',kind:'pessoal',person:'friend',title:'Cartas até tarde',when:{minAge:18,hobby:['poquer','poquer-compulsivo']},
  description:'{friend} chama você para jogar cartas. Não há dinheiro na mesa, mas a turma costuma perder a noção da hora.',
  choices:[
   pick('comhora','Ir com horário combinado para sair','Você vê o grupo e mantém algum limite, mas encurta o sono.',{friendships:5,discipline:3,condition:-3},{relation:4,tags:['professional']}),
   pick('fechar','Aceitar ficar até a última rodada','A roda fica mais próxima, mas a manhã no CT perde intensidade.',{friendships:8,condition:-7,form:-3,discipline:-4},{relation:6,tags:['risk','unstable']}),
   pick('mudar','Propor outro encontro sem cartas','Você recupera espaço mental, mas alguns amigos não gostam da mudança.',{mental:6,condition:2,friendships:-4},{relation:-2,tags:['support']}),
  ],
 },
 {
  id:'vida-quadra-voluntaria',kind:'misto',person:'sibling',title:'A quadra precisa de mais do que uma foto',when:{hobby:['voluntariado']},
  description:'{sibling} diz que o projeto do bairro precisa de alguém para orientar os jovens durante um mês. Só uma visita não resolve.',
  choices:[
   pick('assumir','Assumir uma aula semanal','Você cria vínculo com os jovens, mas perde uma janela de treino extra.',{mental:5,friendships:5,fans:4,training:-5},{relation:6,tags:['support','leadership']}),
   pick('equipe','Pagar um educador e aparecer quando der','A quadra ganha continuidade, mas o compromisso sai do seu caixa.',{family:4,fans:3,discipline:3,mental:-2},{relation:4,cashMonths:-0.13,tags:['support']}),
   pick('fimano','Ajudar só depois da temporada','Seu plano esportivo ganha atenção, mas o projeto perde uma ajuda no momento crítico.',{training:4,condition:3,mental:-3},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-turno-das-cameras',kind:'misto',person:'journalist',title:'Um dia inteiro nos bastidores',when:{personality:['reservado','comunicativo']},
  description:'{journalist} quer gravar o caminho do treino até sua casa. Você pode aceitar só uma parte da pauta ou recusar.',
  choices:[
   pick('ct','Abrir o CT, mas não a porta de casa','Você aparece na imprensa sem expor a família; a pauta fica menor.',{image:5,fans:3,mental:-2,fame:2},{relation:3,tags:['media'],news:'Atleta abre bastidores do treino sem mostrar sua casa'}),
   pick('casa','Mostrar a rotina completa','A cobertura ganha alcance, mas a privacidade e a concentração diminuem.',{fame:7,image:5,family:-5,mental:-4},{relation:6,tags:['media','risk'],news:'Reportagem acompanha rotina do atleta dentro e fora do CT'}),
   pick('nao','Recusar com uma nota curta','Você preserva a rotina, mas perde a oportunidade de explicar seu lado.',{mental:5,condition:2,fans:-2,image:-3},{relation:-4}),
  ],
 },
 {
  id:'vida-treino-aniversario',kind:'misto',person:'mother',title:'A mesa posta no dia do treino extra',when:{personality:['focado']},
  description:'{mother} já preparou seu aniversário, e {coach} oferece uma hora com o analista de desempenho no mesmo horário.',
  choices:[
   pick('ct','Ficar no CT e chegar depois','Você trabalha uma fraqueza real, mas perde a parte mais importante da festa.',{training:7,coach:4,condition:-3,family:-6},{relation:-6,tags:['professional']}),
   pick('vir','Ir embora no horário e estar na festa','Você cuida do vínculo, mas abre mão de uma sessão difícil de repetir.',{family:8,mental:4,training:-4,coach:-2},{relation:8,tags:['family']}),
   pick('curto','Pedir uma sessão curta e chegar na sobremesa','Avança nos dois lados, mas não consegue estar inteiro em nenhum.',{training:3,family:3,condition:-3,mental:-1},{relation:2,tags:['professional','family']}),
  ],
 },
 {
  id:'vida-musica-ensaio',kind:'pessoal',person:'friend',title:'O ensaio que virou apresentação',when:{hobby:['musica']},
  description:'A banda de {friend} perdeu um integrante na semana de um show pequeno. Você sabe o repertório, mas tem treino na manhã seguinte.',
  choices:[
   pick('tocar','Tocar só na primeira parte','Você mantém a promessa e relaxa um pouco, mas perde horas de descanso.',{mental:5,friendships:5,condition:-4},{relation:6,tags:['support']}),
   pick('emprestar','Emprestar o instrumento e ficar em casa','Você chega descansado ao clube, mas sente falta de estar com o grupo.',{condition:5,training:2,mental:-3},{relation:1,tags:['professional']}),
  ],
 },
 {
  id:'vida-bastidor-fotografado',kind:'misto',person:'rival',title:'Uma foto no vestiário',when:{hobby:['fotografia']},
  description:'Você tirou uma foto forte antes da partida, e {rival} aparece ao fundo em um momento ruim. A torcida pede bastidores.',
  choices:[
   pick('cortar','Pedir permissão e publicar só um recorte','Você publica sem expor o colega, mas a imagem perde parte da força.',{image:3,fans:3,mental:-2},{relation:5,tags:['media','leadership']}),
   pick('apagar','Guardar a foto no arquivo pessoal','Você poupa o colega, mas perde o momento de falar com a torcida.',{mental:3,discipline:2,image:-3,fans:-2},{relation:4,tags:['professional']}),
   pick('postar','Publicar a foto inteira antes de esfriar','A foto circula, mas esfria o vestiário e incomoda o treinador.',{fame:5,image:4,coach:-5,mental:-3},{relation:-8,tags:['media','risk'],news:'Foto de bastidores repercute e causa mal-estar no vestiário'}),
  ],
 },
 {
  id:'vida-corrida-analista',kind:'profissional',person:'coach',title:'O replay mostra um espaço que você perdeu',
  description:'{coach} quer rever três lances com você depois do treino. Sua recuperação de hoje ainda não está completa.',
  choices:[
   pick('video','Ficar para a análise e adiar minha saída','Você ajusta leitura de jogo, mas perde parte do tempo reservado à família.',{training:6,coach:5,form:3,family:-4,mental:-2},{relation:6,tags:['professional']}),
   pick('amanha','Levar os vídeos e rever amanhã','Você preserva o descanso, mas o treinador esperava reação imediata.',{condition:5,mental:2,coach:-4,training:-1},{relation:-2,tags:['saved']}),
  ],
 },
 {
  id:'vida-treino-em-dobro',kind:'misto',person:'partner',title:'O segundo turno virou rotina',when:{tags:{professional:3},traits:['professional']},
  description:'Você tem ficado mais tempo no CT. {partner} diz que é difícil fazer planos porque nunca sabe a hora que você chega.',
  choices:[
   pick('dobrar','Manter as sessões extras por mais um mês','Seu treinador nota o esforço, mas a rotina pesa em casa e no corpo.',{training:7,coach:5,condition:-6,family:-7,mental:-3},{relation:-8,tags:['professional','risk']}),
   pick('limitar','Fixar dois dias de treino extra por semana','Você cumpre acordos em casa, mas perde parte do volume de trabalho.',{family:6,mental:4,condition:3,training:-4},{relation:7,tags:['family','promise']}),
   pick('juntos','Trocar um treino extra por atividade leve a dois','Ganha descanso e presença; deixa de trabalhar um detalhe técnico.',{family:6,mental:3,condition:3,form:-2,training:-3},{relation:6,tags:['family']}),
  ],
 },
 {
  id:'vida-capitanear',kind:'profissional',person:'coach',title:'A braçadeira ficou na mesa',when:{minAge:19,minSeasons:3,tags:{professional:3},traits:['professional'],excludesTraits:['unstable'],min:{discipline:60,coach:65},role:['titular'],captain:false},
  description:'{coach} vai conversar com o elenco sobre liderança e pergunta se você aceita virar referência nos momentos ruins, não só tirar foto com a braçadeira.',
  choices:[
   pick('assumir','Assumir e organizar conversas do elenco','Seu peso no clube aumenta, mas cresce a responsabilidade nas derrotas.',{coach:8,fans:5,morale:4,mental:-5,condition:-2},{relation:8,tags:['leadership','promise'],action:'acceptCaptaincy',news:'Atleta aceita a braçadeira após conversa com a comissão'}),
   pick('dividir','Pedir liderança dividida com os veteranos','A equipe fica mais unida, mas você perde o protagonismo individual.',{coach:4,friendships:5,mental:3,fame:-3},{relation:5,tags:['leadership','professional']}),
   pick('recusar','Preferir liderar sem cargo','Você preserva a concentração em campo, mas a comissão perde uma opção.',{mental:6,form:2,coach:-5},{relation:-3,tags:['professional'],action:'declineCaptaincy'}),
  ],
 },
 {
  id:'vida-rival-disputa-bola',kind:'profissional',person:'rival',title:'Dois cobradores para a mesma falta',
  description:'{rival} ficou no campo para bater faltas e viu que você recebeu a responsabilidade da próxima. Ele propõe um treino de desempate.',
  choices:[
   pick('treino','Disputar no treino e respeitar o resultado','Você trabalha sob pressão, mas o teste custa energia e pode mudar o clima.',{training:5,condition:-4,coach:2,mental:-2},{relation:1,tags:['professional']}),
   pick('dividir','Dividir as cobranças por lado e distância','A dupla rende mais, mas você perde algumas chances de aparecer.',{friendships:5,coach:3,fame:-3,form:2},{relation:7,tags:['leadership']}),
   pick('impor','Usar a atribuição do treinador e não discutir','Você mantém a vitrine, mas o companheiro fica isolado no vestiário.',{fame:3,morale:2,friendships:-5,mental:-2},{relation:-8,tags:['unstable']}),
  ],
 },
 {
  id:'vida-ajudar-rival',kind:'misto',person:'rival',title:'Quem te disputa a vaga pede ajuda',when:{relationMax:70},
  description:'{rival} tem dificuldade num exercício de posicionamento que você domina. Ele pede dez minutos a mais de campo, sem câmeras.',
  choices:[
   pick('ajudar','Mostrar os movimentos e treinar em dupla','O elenco ganha uma parceria, mas você fortalece alguém que disputa seus minutos.',{friendships:6,coach:4,condition:-3,training:3},{relation:8,tags:['leadership','professional']}),
   pick('direcionar','Encaminhar ao analista e manter meu plano','Você preserva a sessão individual, mas o colega nota a falta de disponibilidade.',{condition:4,training:3,friendships:-4},{relation:-4,tags:['professional']}),
  ],
 },
 {
  id:'vida-renovacao-curta',kind:'profissional',person:'agent',title:'Renovar ou deixar a janela aberta',when:{minAge:19,minSeasons:3},
  description:'{agent} diz que a direção quer conversar sobre continuidade. Fechar cedo traz estabilidade, mas limita seu poder de conversar com outros clubes.',
  choices:[
   pick('abrir','Pedir que as conversas de renovação parem','Você protege sua liberdade na janela, mas o clube entende o recado.',{mental:3,adaptation:2,coach:-6,fans:-3},{relation:3,action:'refuseRenewal',tags:['risk']}),
   pick('ouvir','Ouvir a proposta sem prometer assinar','Os canais continuam abertos; a negociação ocupa energia e tempo.',{coach:3,fans:2,mental:-3,training:-2},{relation:5,tags:['professional']}),
  ],
 },
 {
  id:'vida-aumento-vitrine',kind:'profissional',person:'agent',title:'Números melhores, o mesmo contracheque',when:{minAge:18,minSeasons:2,role:['titular','rotacao']},
  description:'{agent} vê margem para pedir um aumento. O clube diz que só conversa se o jogador topar assumir mais obrigações públicas.',
  choices:[
   pick('pedir','Pedir aumento com o representante','Você defende seu valor, mas aumenta a cobrança do clube por desempenho.',{morale:4,image:3,mental:-4,coach:-3},{relation:6,action:'requestRaise',tags:['risk','professional']}),
   pick('esperar','Esperar a próxima avaliação da temporada','Você mantém o ambiente estável, mas a diferença salarial continua por enquanto.',{coach:5,discipline:3,morale:-5},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-emprestimo-minutos',kind:'profissional',person:'agent',title:'Vale descer um degrau para jogar?',when:{minAge:18,role:['reserva','rotacao'],minSeasons:2},
  description:'{agent} acha que um empréstimo poderia devolver seus minutos. O clube atual tem mais estrutura, mas ainda não te oferece uma sequência.',
  choices:[
   pick('sair','Pedir empréstimo com um plano de utilização','Você busca campo, mas o treinador atual perde confiança no projeto de manter você.',{morale:6,training:2,coach:-6,mental:-2},{relation:6,action:'requestLoan',tags:['professional','risk']}),
   pick('banco','Disputar a vaga e não pedir empréstimo','Você mantém a aposta no clube, mas sente o desgaste de começar no banco.',{coach:5,discipline:4,morale:-5,mental:-2},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-forcar-saida',kind:'profissional',person:'agent',title:'O empresário quer saber até onde você vai',when:{minAge:18,minSeasons:2,max:{coach:57}},
  description:'{agent} tem conversas com outros clubes, sem oferta garantida. Forçar uma saída pode abrir portas ou fechar de vez a atual.',
  choices:[
   pick('forcar','Pedir transferência formal','Você acelera a busca, mas abala o vestiário e a confiança da comissão.',{morale:4,adaptation:3,coach:-8,fans:-4},{relation:5,action:'requestExit',tags:['risk','unstable'],news:'Atleta comunica ao clube que deseja negociar uma transferência'}),
   pick('bastidor','Manter as conversas em privado','Você preserva o ambiente, mas aceita viver mais um tempo na incerteza.',{coach:3,discipline:3,mental:-5},{relation:2,tags:['professional']}),
  ],
 },
 {
  id:'vida-fuso',kind:'misto',person:'father',title:'Quando a família acorda, seu treino já começou',when:{abroad:true,minAge:18},
  description:'{father} tenta encaixar ligações, mas o fuso e a nova rotina quase não deixam vocês conversar. O corpo ainda está se ajustando.',
  choices:[
   pick('horario','Proteger uma hora semanal para a família','O vínculo melhora, mas você perde parte do convívio com os colegas novos.',{family:8,mental:5,adaptation:-3,friendships:-2},{relation:7,tags:['family','promise']}),
   pick('saldo','Guardar a folga para se adaptar à cidade','Você domina melhor a rotina local, mas aumenta a distância em casa.',{adaptation:7,condition:3,training:2,family:-5},{relation:-5,tags:['professional']}),
   pick('viagem','Ajudar a pagar uma visita','A visita dá ânimo, mas compromete o orçamento e parte da preparação.',{family:7,mental:5,condition:-3,training:-1},{relation:7,cashMonths:-0.25,tags:['family']}),
  ],
 },
 {
  id:'vida-novo-idioma',kind:'misto',person:'rival',title:'A orientação no campo chega tarde',when:{abroad:true,max:{adaptation:76}},
  description:'Você entende o treinador, mas perde tempo processando as instruções. {rival} se oferece para praticar frases de jogo no caminho para o CT.',
  choices:[
   pick('carona','Treinar o idioma na carona','Você melhora a leitura do jogo e ganha um vínculo, mas perde privacidade na rotina.',{adaptation:9,friendships:3,form:2,mental:-2},{relation:6,tags:['professional','support']}),
   pick('aula','Contratar aulas particulares','A solução cabe na rotina esportiva, mas sai do bolso e aproxima menos o colega.',{adaptation:7,discipline:4,condition:-2},{relation:-1,cashMonths:-0.12,tags:['professional']}),
  ],
 },
 {
  id:'vida-classico-dor',kind:'profissional',person:'coach',title:'O clássico não espera a recuperação',when:{minAge:18,injured:true,minInjuryGames:1,maxInjuryGames:6,ripeInjuryReview:true},
  description:'{coach} pergunta se você quer antecipar a volta. A comissão médica confirmou que ainda há risco de piorar a lesão.',
  choices:[
   pick('arriscar','Pedir para voltar sob avaliação da comissão','Seu compromisso ganha atenção, mas a preparação física fica mais arriscada.',{coach:6,fans:4,condition:-8,form:-3,mental:-2},{relation:4,action:'playThroughPain',medicalReview:'adiantada',tags:['risk'],news:'Atleta se coloca à disposição para clássico sob avaliação médica'}),
   pick('esperar','Ficar fora até a reavaliação','A condição melhora e diminui a pressa, mas o time precisa de outro nome.',{condition:7,mental:4,coach:-3,fans:-2},{relation:2,action:'restFromPain',medicalReview:'integral',tags:['professional','support']}),
  ],
 },
 {
  id:'vida-entrevista-corte',kind:'profissional',person:'journalist',title:'O corte da entrevista',when:{minSeasons:2},
  description:'{journalist} mostra um corte que circulou fora de contexto. Você pode esclarecer em nova entrevista ou falar diretamente com a torcida.',
  choices:[
   pick('explicar','Explicar na íntegra sem atacar ninguém','Parte da torcida entende; você reabre uma exposição que já cansou.',{image:6,fans:4,mental:-4,coach:2},{relation:7,tags:['media','leadership'],news:'Em nova entrevista, atleta responde a corte que circulou nas redes'}),
   pick('live','Fazer uma transmissão em tom de confronto','A repercussão cresce, mas a comissão desaprova e parte da torcida se afasta.',{fame:7,image:4,coach:-7,fans:-5,mental:-4},{relation:-8,tags:['media','unstable'],news:'Transmissão do atleta sobre entrevista gera atrito com o clube'}),
   pick('silencio','Parar de alimentar a discussão','A concentração melhora, mas a sua versão fica sem espaço público.',{mental:5,training:3,image:-5,fans:-2},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-marqueteiro-patrocinador',kind:'misto',person:'agent',title:'Uma campanha quer mais que seu rosto',when:{minAge:18,tags:{media:2},traits:['media']},
  description:'{agent} recebeu um convite para produzir conteúdo às vésperas de uma viagem. Há dinheiro envolvido, mas a comissão não quer gravação no CT.',
  choices:[
   pick('vitrine','Fechar gravação fora do clube','Entra dinheiro e a campanha ganha alcance, mas o descanso e a confiança sofrem.',{image:6,fame:5,condition:-6,coach:-5},{relation:6,cashMonths:0.48,tags:['media','risk'],news:'Atleta fecha campanha e grava fora do centro de treinamento'}),
   pick('adiar','Propor data após a rodada','A equipe aprova; a marca reduz o pagamento pelo atraso.',{coach:5,condition:3,image:-3,mental:-2},{relation:3,cashMonths:0.2,tags:['professional']}),
   pick('negar','Recusar a campanha','Você protege a rotina esportiva, mas não recebe o cachê nem o alcance.',{training:4,mental:3,fame:-3},{relation:-4,tags:['professional']}),
  ],
 },
 {
  id:'vida-imagem-pagamento',kind:'misto',person:'agent',title:'Um atalho para cobrir as prestações',when:{minAge:18,tags:{overspent:1}},
  description:'{agent} encontrou uma campanha que paga rápido, mas exige que você apareça em várias ações. A outra opção é reorganizar o orçamento.',
  choices:[
   pick('contrato','Aceitar a campanha de pagamento rápido','Entra dinheiro agora, em troca de agenda, sono e desgaste de imagem.',{condition:-6,training:-4,image:-3,fame:4},{relation:3,cashMonths:0.72,tags:['media','risk'],news:'Atleta fecha campanha em meio a agenda apertada de jogos'}),
   pick('cortar','Cancelar parte dos gastos e manter o treino','Você abre espaço para treinar e recuperar o caixa, mas precisa rever compromissos sociais.',{training:4,discipline:6,friendships:-5,mental:-2},{relation:2,cashMonths:0.16,tags:['saved','professional']}),
  ],
 },
 {
  id:'vida-carro-luxo',kind:'pessoal',person:'friend',title:'A chave no bolso do vendedor',when:{minAge:18,minSeasons:2},
  description:'{friend} acompanha você na loja. O carro caro cabe no salário de hoje, mas ninguém garante que ele caiba no contrato seguinte.',
  choices:[
   pick('comprar','Comprar agora','Você ganha destaque no círculo social, mas compromete uma fatia grande da renda.',{image:5,friendships:5,mental:-4,discipline:-3},{relation:5,cashMonths:-3.6,tags:['overspent','risk'],news:'Carro novo do atleta chama atenção na chegada ao centro de treinamento'}),
   pick('mes','Esperar um mês e guardar dinheiro','Você descansa sem a preocupação da prestação, mas o grupo perde a novidade.',{discipline:5,mental:4,friendships:-3,image:-2},{relation:-1,tags:['saved']}),
   pick('trocar','Procurar um modelo discreto e usado','Você resolve o transporte sem a mesma exposição, mas precisa pagar a entrada.',{condition:3,discipline:2,image:-3},{relation:1,cashMonths:-0.65,tags:['saved']}),
  ],
 },
 {
  id:'vida-poupanca-veterano',kind:'misto',person:'agent',title:'O que sobra sem o próximo contrato?',when:{minAge:29,minSeasons:3},
  description:'{agent} sugere rever os gastos antes da próxima janela. O clube ainda não decidiu se quer renovar.',
  choices:[
   pick('reserva','Montar um orçamento para um ano sem clube','Você ganha segurança e foco, mas corta gastos que uniam o grupo.',{mental:6,discipline:5,friendships:-4,image:-2},{relation:5,tags:['saved','professional']}),
   pick('manter','Manter o padrão e apostar em outro contrato','Seus compromissos sociais ficam de pé, mas a incerteza começa a pesar.',{friendships:5,image:3,mental:-6,discipline:-3},{relation:-4,cashMonths:-0.9,tags:['overspent','risk']}),
  ],
 },
 {
  id:'vida-familia-projeto',kind:'misto',person:'sibling',title:'As contas da escolinha do bairro',when:{minAge:22,minSeasons:3},
  description:'{sibling} quer abrir uma escolinha comunitária sem depender só do seu nome. Você precisa decidir quanto tempo e dinheiro colocar no projeto.',
  choices:[
   pick('parceria','Entrar como parceiro e acompanhar a criação','Você começa um projeto de pós-carreira, mas terá menos folga e dinheiro disponível.',{family:7,mental:4,fans:3,condition:-4},{relation:7,cashMonths:-0.65,tags:['support','family','leadership']}),
   pick('bolsas','Pagar algumas bolsas sem assumir a gestão','O projeto ganha alunos, mas você abre mão de definir os rumos.',{family:5,fans:2,discipline:3,mental:-2},{relation:4,cashMonths:-0.27,tags:['support']}),
   pick('agora-nao','Recusar e guardar a reserva','Você protege o futuro imediato, mas o vínculo com o projeto fica mais frio.',{discipline:5,training:3,family:-5},{relation:-5,tags:['saved']}),
  ],
 },
 {
  id:'vida-amigo-rede',kind:'pessoal',person:'friend',title:'Seu amigo quer postar o grupo fechado',
  description:'{friend} acha que um vídeo da resenha faria sucesso. No fundo da gravação dá para reconhecer colegas do clube que não aprovaram a postagem.',
  choices:[
   pick('limites','Pedir autorização e esperar','Você protege os colegas e o clube, mas o amigo sente que perdeu o momento.',{coach:4,discipline:4,friendships:-3},{relation:-2,tags:['leadership','professional']}),
   pick('campanha','Postar só a sua própria parte','Você ganha alcance sem expor o grupo, mas ainda gasta energia com comentários.',{image:5,fans:3,mental:-3},{relation:4,tags:['media']}),
   pick('apoio','Apoiar a postagem sem pedir autorização','A turma se anima, mas a confiança no vestiário cai.',{friendships:6,fame:4,coach:-5,discipline:-4},{relation:6,tags:['media','unstable'],news:'Vídeo de resenha divulgado nas redes incomoda parte do elenco'}),
  ],
 },
 {
  id:'vida-rodizio-pressao',kind:'profissional',person:'coach',title:'A semana tem dois jogos e uma vaga',when:{role:['rotacao','reserva']},
  description:'{coach} tem duas partidas em quatro dias. Você pode disputar os dois jogos na preparação ou pedir uma rota mais clara para conquistar minutos.',
  choices:[
   pick('lutar','Mostrar intensidade nas duas sessões','Sua forma sobe, mas o cansaço pode atrapalhar quando a oportunidade chegar.',{form:6,training:5,coach:3,condition:-5},{relation:4,tags:['professional','risk']}),
   pick('perguntar','Pedir um plano de minutos e poupar as pernas','Você ganha clareza e recuperação, mas impressiona menos no treino.',{mental:5,condition:4,form:-2,training:-3},{relation:4,tags:['professional']}),
  ],
 },
 {
  id:'vida-mentoria-base',kind:'misto',person:'coach',title:'O garoto ficou sozinho no aquecimento',when:{minAge:24},
  description:'{coach} deixa um jovem recém-promovido treinando com você. O garoto quer conselhos, enquanto você precisa preparar o seu jogo.',
  choices:[
   pick('mentorar','Separar quinze minutos para orientar o jovem','O clube vê liderança e o garoto ganha confiança, mas você perde parte da preparação.',{coach:6,friendships:5,morale:3,training:-3},{relation:6,tags:['leadership','support']}),
   pick('forma','Compartilhar uma dica e seguir o plano pessoal','Você protege sua forma, mas deixa passar uma chance de se unir ao garoto.',{training:5,form:3,friendships:-3,image:-2},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-fim-microfone',kind:'misto',person:'journalist',title:'Comentar jogo ainda como jogador?',when:{minAge:31},
  description:'{journalist} convida você para uma participação como comentarista na folga. O programa quer uma opinião sobre rivais e colegas de profissão.',
  choices:[
   pick('tatico','Aceitar e comentar só o que aconteceu em campo','Você testa um caminho para depois da carreira, mas usa parte da recuperação.',{image:6,fame:3,mental:2,condition:-4},{relation:7,cashMonths:0.12,tags:['media','professional'],news:'Atleta participa como comentarista e analisa a rodada'}),
   pick('chamar','Aceitar e dar opiniões fortes','A transmissão ganha audiência, mas irrita o clube e pode dividir a torcida.',{fame:7,image:4,coach:-5,fans:-3,mental:-3},{relation:7,cashMonths:0.2,tags:['media','risk'],news:'Críticas de atleta em programa esportivo repercutem no clube'}),
   pick('depois','Combinar só depois da aposentadoria','Você recupera energia, mas perde uma oportunidade para testar a transição.',{condition:5,training:3,image:-3},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-lesao-papo-casa',kind:'misto',person:'mother',title:'Reabilitação sem esconder a preocupação',when:{injured:true},
  description:'{mother} percebe que você evita falar sobre a lesão. Você pode abrir espaço para ajuda ou insistir em tocar a rotina sozinho.',
  choices:[
   pick('aberto','Pedir ajuda com a rotina de recuperação','Você se sente amparado; a agenda de treino opcional fica mais curta.',{family:7,mental:6,condition:3,training:-3},{relation:8,tags:['family','support']}),
   pick('sozinho','Manter o tratamento reservado','Você tem controle sobre os horários, mas a preocupação fica só com você.',{discipline:4,training:3,family:-4,mental:-5},{relation:-5,tags:['professional']}),
  ],
 },
 {
  id:'vida-faixa-promessa',kind:'misto',person:'journalist',title:'A torcida cobra a promessa antiga',when:{tags:{promise:2},max:{fans:75}},
  description:'{journalist} lembrou que você já prometeu mudar a rotina. A torcida agora quer saber o que de fato foi feito, não ouvir outra frase de efeito.',
  choices:[
   pick('mostrar','Explicar o que já deu para mudar','A transparência ajuda a recuperar apoio, mas traz de volta os erros antigos.',{fans:7,discipline:3,mental:-3,image:-2},{relation:5,tags:['leadership'],news:'Atleta revisita promessas e explica mudanças na própria rotina'}),
   pick('reservar','Evitar nova fala e mostrar no treinamento','A comissão nota foco, mas a torcida demora mais a entender sua posição.',{coach:5,training:4,fans:-4,image:-2},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-virada-treinador',kind:'profissional',person:'coach',title:'A diretoria gostou da sua ideia',when:{minAge:31,tags:{leadership:2},traits:['leadership']},
  description:'{coach} pergunta se você quer acompanhar uma reunião da comissão técnica. É uma oportunidade de aprender, não uma promessa de cargo.',
  choices:[
   pick('assistir','Acompanhar e anotar sem me meter no plano','Você aprende sobre o trabalho de técnico, mas passa mais tempo no CT.',{training:5,coach:5,mental:2,condition:-4,family:-2},{relation:6,tags:['leadership','professional']}),
   pick('futuro','Deixar a experiência para depois da temporada','Você protege a preparação atual, mas adia a construção do próximo passo.',{condition:5,family:3,coach:-3},{relation:-3,tags:['family']}),
  ],
 },
 {
  id:'vida-noivado-janela',set:'marcos',kind:'misto',person:'partner',title:'Noivado antes da janela?',when:{minAge:19,minSeasons:1,marital:['namorando'],engaged:false,relationMin:58},
  description:'{partner} quer saber se vocês planejam um futuro juntos. Há rumores de mudança de clube; marcar o noivado agora aproxima vocês, mas exige encaixar duas agendas.',
  choices:[
   pick('noivar','Pedir em casamento, sem anunciar','Vocês ficam noivos em particular. Planejar o próximo passo toma parte da sua folga.',{family:8,mental:4,condition:-2,training:-2},{relation:8,engaged:true,tags:['family']}),
   pick('esperar','Conversar, mas esperar o fim da janela','A decisão fica para depois; você ganha sossego para negociar, mas deixa o futuro em aberto.',{discipline:4,training:3,family:-3,morale:-2},{relation:-3,tags:['professional']}),
   pick('manter','Dizer que prefere continuar namorando','Você não promete um prazo; a rotina de clube fica mais simples, mas a relação esfria.',{adaptation:3,mental:2,family:-5},{relation:-5}),
  ],
 },
 {
  id:'vida-encerra-noivado',set:'marcos',kind:'pessoal',person:'partner',title:'O anel ficou guardado',when:{minAge:19,marital:['namorando'],engaged:true,relationMax:56},
  description:'{partner} não quer definir uma data enquanto vocês só se veem entre viagens. O noivado não vai se sustentar no automático.',
  choices:[
   pick('cuidar','Propor um período com mais tempo a dois','Você abre espaço para reconstruir a confiança, mas treina menos por conta própria.',{family:7,mental:4,training:-4,form:-2},{relation:8,tags:['family']}),
   pick('cancelar','Encerrar o noivado e manter o namoro','Você tira a pressão da data; a outra pessoa sente o recuo.',{mental:5,discipline:2,family:-5},{relation:-5,engaged:false}),
   pick('fim','Encerrar a relação','Você retoma o controle dos horários, mas a separação pesa nos próximos treinos.',{discipline:3,mental:-7,form:-4,family:-6},{relation:-12,engaged:false,marital:'separado',home:'sozinho',tags:['unstable']}),
  ],
 },
 {
  id:'vida-casar-acordo-viagens',set:'marcos',kind:'misto',person:'partner',title:'Casamento com malas na porta',when:{minAge:20,marital:['namorando'],engaged:true,relationMin:60},
  description:'{partner} propõe casar agora, sem festa grande. Antes da cerimônia vocês precisam negociar se vão viver juntos ou manter duas casas perto do trabalho de cada um.',
  choices:[
   pick('mesmacasa','Casar e dividir a casa perto do clube','Vocês dividem o dia a dia, mas a mudança usa dinheiro e uma folga inteira.',{family:8,mental:3,adaptation:3,condition:-4},{relation:8,marital:'casado',home:'parceiro',cashMonths:-.25,tags:['family']}),
   pick('duascasas','Casar e manter endereços separados por ora','Vocês assumem o compromisso sem deslocar o trabalho de ninguém, mas terão menos tempo juntos.',{family:5,discipline:3,condition:-3,adaptation:-2},{relation:5,marital:'casado',home:'sozinho',cashMonths:-.14,tags:['family']}),
   pick('temporada','Deixar o casamento para depois do campeonato','Você mantém o descanso e os custos baixos; o plano do casal fica suspenso.',{condition:5,mental:-3,family:-4,training:3},{relation:-4,tags:['professional']}),
  ],
 },
 {
  id:'vida-prazo-do-aluguel',set:'marcos',kind:'misto',person:'mother',title:'Recusar ou renovar o aluguel?',when:{minAge:18,home:['sozinho','parceiro']},
  description:'{mother} oferece um quarto na casa da família depois que o aluguel subiu. É mais longe do CT, mas pode dar um respiro no orçamento.',
  choices:[
   pick('voltar','Voltar para a casa da família','Você reduz o gasto e recupera convivência, mas o transporte ocupa parte do descanso.',{family:7,mental:3,condition:-5,training:-2},{relation:7,home:'familia',tags:['family','saved']}),
   pick('ficar','Renovar e manter o trajeto atual','O treino segue perto, mas pagar a renovação aperta as contas.',{condition:4,training:3,mental:-4,family:-2},{relation:-2,cashMonths:-.26,tags:['professional']}),
  ],
 },
 {
  id:'vida-divorcio-acordo',set:'marcos',kind:'pessoal',person:'partner',title:'Uma separação, dois endereços',when:{minAge:20,marital:['casado'],relationMax:50},
  description:'{partner} trouxe à mesa divórcio, moradia e organização das despesas. Você tem jogo no fim da semana: a decisão não precisa virar assunto da imprensa.',
  choices:[
   pick('divorciar','Concordar com o divórcio e arcar com a mudança','Você reduz a incerteza, mas reorganizar a vida custa dinheiro e tira foco do treino.',{discipline:3,mental:-7,morale:-5,form:-4},{relation:-8,marital:'separado',home:'sozinho',cashMonths:-.21,tags:['unstable']}),
   pick('mediacao','Propor conversas e um prazo antes de decidir','Vocês mantêm o vínculo e ganham orientação, em troca de deslocamento e menos treino extra.',{family:7,mental:4,condition:-3,training:-3},{relation:9,cashMonths:-.08,tags:['family','support']}),
  ],
 },
 {
  id:'vida-filho-primeira-escola',set:'marcos',kind:'misto',person:'partner',title:'A primeira reunião na escola',when:{minAge:21,minChildren:1},
  description:'A primeira reunião na escola do seu filho caiu no horário da análise de jogo. {partner} pede que vocês dividam a tarefa sem esperar a próxima folga.',
  choices:[
   pick('escola','Pedir licença e ir à escola','Você constrói presença em casa e perde uma parte da preparação coletiva.',{family:9,mental:4,form:-4,coach:-3},{relation:7,tags:['family']}),
   pick('dividir','Dividir as reuniões e cumprir esta sessão','O clube conta com você neste jogo; o casal precisa fazer um novo acordo para equilibrar as tarefas.',{coach:4,training:3,family:-3,mental:-2},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-filho-semanas-alternadas',set:'marcos',kind:'misto',person:'partner',title:'O calendário de quem cuida',when:{minAge:21,minChildren:1,marital:['separado']},
  description:'Você e {partner} precisam acertar como dividir a rotina de cuidado do seu filho durante os jogos fora. Sem um plano, a criança fica à mercê da tabela.',
  choices:[
   pick('calendario','Combinar semanas e pedir antecedência ao clube','A rotina da criança ganha estabilidade, mas você abre mão de algumas folgas livres.',{family:9,mental:4,condition:-3,training:-2},{relation:6,tags:['family','promise']}),
   pick('apoio','Pagar ajuda de confiança para as viagens','Você consegue se concentrar nos jogos, mas o cuidado extra pesa nas contas.',{family:5,coach:3,mental:-3},{relation:3,cashMonths:-.13,tags:['support']}),
  ],
 },
 {
  id:'vida-salario-contracheque',set:'marcos',kind:'profissional',person:'agent',title:'A revisão que não veio no contracheque',when:{minAge:18,minSeasons:2,role:['titular'],min:{coach:62}},
  description:'Seu tempo de jogo aumentou e {agent} achou uma cláusula de revisão a discutir. A direção pode aceitar, recusar ou esperar a janela.',
  choices:[
   pick('pegar','Pedir aumento com os números de minutos','Seu pedido vai para a próxima negociação. A comissão vai acompanhar de perto seu desempenho.',{morale:5,discipline:2,coach:-3,mental:-2},{relation:5,action:'requestRaise',tags:['professional','risk']}),
   pick('manter','Não pedir aumento nesta janela','O clube percebe estabilidade, mas você adia uma chance de melhorar a renda.',{coach:4,mental:3,morale:-4,image:-1},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-licenca-para-negociar',set:'marcos',kind:'profissional',person:'agent',title:'Treinar à parte para forçar a saída?',when:{minAge:18,minSeasons:2,max:{coach:65}},
  description:'{agent} pode pedir autorização formal para negociar. Fazer barulho pode acelerar a conversa, mas não pula o contrato nem garante proposta.',
  choices:[
   pick('forcar','Pedir transferência e avisar que não quer ficar','O mercado pode abrir; a comissão e parte da torcida sentem o ultimato.',{morale:5,adaptation:2,coach:-9,fans:-5},{relation:4,action:'requestExit',tags:['risk','unstable'],news:'Atleta formaliza pedido de transferência'}),
   pick('fechar','Voltar ao treino e negociar sem ultimato','Você protege o ambiente, mas segue com uma situação que não o satisfaz.',{coach:5,condition:3,morale:-4,mental:-2},{relation:-3,tags:['professional']}),
  ],
 },
 {
  id:'vida-recusa-banco',set:'marcos',kind:'profissional',person:'coach',title:'Não quero passar outra temporada no banco',when:{minAge:18,role:['reserva'],minSeasons:1},
  description:'{coach} fala em mais uma temporada como reserva. Você pode aceitar um plano de minutos, recusar o papel e procurar empréstimo, ou cobrar uma chance no treino.',
  choices:[
   pick('recusar','Recusar a reserva e pedir empréstimo','O representante procura espaço para jogar. Até aparecer uma proposta, você ainda pertence ao clube.',{morale:7,training:2,coach:-7,mental:-4},{relation:-6,action:'refuseReserve',tags:['risk']}),
   pick('plano','Aceitar papel provisório com revisão na janela','Você aceita o banco agora e mantém uma ponte com a comissão, mas o tempo de jogo segue limitado.',{coach:5,discipline:3,form:-3,morale:-4},{relation:6,tags:['professional','promise']}),
   pick('campo','Pedir avaliação no treino aberto','O foco volta ao seu desempenho, mas a sessão extra cobra recuperação.',{form:5,training:6,condition:-6,mental:-2},{relation:3,tags:['professional']}),
  ],
 },
 {
  id:'vida-treinador-atrito',set:'marcos',kind:'profissional',person:'coach',title:'Uma bronca no corredor do CT',when:{relationMax:70},
  description:'{coach} critica sua recomposição na frente do elenco. Você não concorda com o tom e precisa decidir se confronta ali ou procura outra forma de conversar.',
  choices:[
   pick('bateboca','Rebater no corredor, na frente do elenco','Você descarrega a frustração e tem apoio de alguns colegas, mas perde confiança.',{morale:4,friendships:3,discipline:-5,coach:-9},{relation:-10,tags:['coachConflict','unstable']}),
   pick('paz','Procurar o técnico em particular e fazer as pazes','A relação melhora, mas aceitar sua parte na discussão custa orgulho e energia.',{coach:6,discipline:4,mental:-3,morale:-2},{relation:9,tags:['professional']}),
   pick('observar','Pedir os vídeos antes de responder','Você ganha foco para treinar o problema e adia a reconciliação.',{training:5,form:3,mental:-2,coach:-2},{relation:-2,tags:['professional']}),
  ],
 },
 {
  id:'vida-treinador-aperto-mao',set:'marcos',kind:'profissional',person:'coach',title:'Depois da bronca, a porta ficou aberta',when:{tags:{coachConflict:1},relationMax:65},
  description:'{coach} ofereceu uma conversa antes do treino depois do atrito. Dá para negociar limites claros ou continuar o confronto.',
  choices:[
   pick('reconciliar','Pedir desculpas pelo tom e combinar limites','A relação se recupera, mas você precisa aceitar uma avaliação mais de perto.',{coach:9,discipline:5,mental:-3,training:-2},{relation:13,tags:['professional','leadership']}),
   pick('brigar','Manter a discussão aberta e pedir reunião com a direção','Você defende sua posição, mas arrisca perder minutos enquanto a situação não se resolve.',{morale:5,adaptation:2,coach:-9,form:-4},{relation:-9,tags:['unstable','risk']}),
  ],
 },
 {
  id:'vida-rival-dividida',set:'marcos',kind:'profissional',person:'rival',title:'Uma dividida que não acabou no treino',
  description:'Um lance mais forte com {rival} esquentou a discussão na frente da comissão. O problema não é ganhar a briga, é o que ela faz com o time na próxima rodada.',
  choices:[
   pick('brigar','Discutir na frente do grupo','Você marca sua posição, mas a tensão racha o treino e derruba a confiança.',{morale:4,fame:2,friendships:-7,coach:-5,discipline:-4},{relation:-12,tags:['rivalConflict','unstable']}),
   pick('paz','Pedir desculpas pelo tom e seguir o treino','Você recompõe o grupo, mas abre mão de exigir uma retratação imediata.',{friendships:7,coach:4,mental:2,morale:-3},{relation:9,tags:['leadership','professional']}),
  ],
 },
 {
  id:'vida-rival-aperto-mao',set:'marcos',kind:'misto',person:'rival',title:'O almoço depois da discussão',when:{tags:{rivalConflict:1},relationMax:65},
  description:'{rival} chamou você para conversar sem o resto do elenco. A paz pode melhorar a parceria em campo; você não precisa fingir que a disputa pela vaga acabou.',
  choices:[
   pick('fazer-paz','Aceitar conversar e fazer as pazes','A dupla volta a se falar; um pouco do tempo de preparação individual fica pelo caminho.',{friendships:8,mental:4,form:2,training:-4},{relation:13,tags:['leadership','support']}),
   pick('distancia','Manter distância e disputar a vaga em silêncio','Você protege seu foco individual, mas deixa a relação do vestiário esfriar.',{training:5,discipline:3,friendships:-5,morale:-3},{relation:-6,tags:['professional']}),
  ],
 },
 {
  id:'vida-capitania-decisao',set:'marcos',kind:'profissional',person:'coach',title:'Aceitar ou recusar a braçadeira?',when:{minAge:20,minSeasons:2,captain:false,role:['titular'],min:{coach:68,discipline:58}},
  description:'{coach} quer saber se você aceita ser capitão do time a partir do próximo jogo. Receber a faixa traz voz e também obrigação de representar o grupo nas derrotas.',
  choices:[
   pick('aceitar','Aceitar ser capitão','Você representa o time; a cobrança reduz o tempo livre e eleva a pressão.',{coach:7,fans:5,morale:3,mental:-5,condition:-2},{relation:7,action:'acceptCaptaincy',tags:['leadership','promise'],news:'Jogador aceita a braçadeira do clube'}),
   pick('recusar','Recusar sem abandonar o papel de liderança','Você preserva espaço mental e descanso, mas a comissão precisa procurar outro nome.',{mental:6,condition:3,coach:-5,fans:-2},{relation:-4,action:'declineCaptaincy',tags:['professional']}),
  ],
 },
 {
  id:'vida-reavaliacao-lesao',set:'marcos',kind:'profissional',person:'coach',title:'Ainda dói antes do jogo',when:{minAge:18,injured:true,minInjuryGames:1,maxInjuryGames:6,ripeInjuryReview:true},
  description:'A reabilitação já está em curso. {coach} pergunta o que você pretende levar ao médico depois de sentir dor no aquecimento. A liberação não cabe ao treinador.',
  choices:[
   pick('arriscar','Pedir avaliação para voltar mesmo sentindo dor','Se houver liberação pode encurtar a espera. Se a tentativa piorar a lesão, o boletim aumenta o prazo.',{coach:4,fans:3,condition:-7,mental:-4},{relation:4,medicalReview:'adiantada',tags:['risk']}),
   pick('esperar','Manter o afastamento e focar na recuperação','O prazo fica igual; a comissão precisa se planejar sem você.',{condition:6,mental:4,coach:-3,fans:-2},{relation:2,medicalReview:'integral',tags:['professional','support']}),
  ],
 },
 {
  id:'vida-fisio-teste-de-campo',set:'marcos',kind:'profissional',person:'coach',title:'O fisioterapeuta tirou sua chuteira da mochila',when:{minAge:18,injured:true,minInjuryGames:2,ripeInjuryReview:true},
  description:'O boletim ainda aponta afastamento, e {coach} quer saber se pode contar com você para ajudar no vídeo. O fisioterapeuta só autoriza exercícios controlados.',
  choices:[
   pick('controle','Manter reabilitação e ajudar no vídeo','Você fica perto da preparação sem entrar em jogo; a ausência atrapalha seu ritmo.',{training:5,coach:4,condition:3,form:-4},{relation:5,medicalReview:'controlada',tags:['professional']}),
   pick('fora','Usar o horário para focar só na recuperação','Você recupera fôlego e cabeça, mas se afasta da preparação tática.',{condition:8,mental:4,training:-4,coach:-2},{relation:2,medicalReview:'integral',tags:['support']}),
  ],
 },
 {
  id:'vida-curso-treinador-entrada',set:'marcos',kind:'misto',person:'coach',title:'Primeiro curso de treinador',when:{minAge:25,minCourses:0,maxCourses:0},
  description:'{coach} indicou um curso introdutório para quem pretende treinar um time depois de se aposentar. Há atividades em parte da sua folga.',
  choices:[
   pick('cursar','Fazer o curso introdutório','Você conclui 1 de 2 etapas de formação. O curso custa dinheiro e consome um pedaço do descanso.',{training:5,discipline:5,condition:-4,family:-2},{relation:4,coachCourses:1,cashMonths:-.11,tags:['professional','leadership']}),
   pick('recusar','Passar esta turma e preservar a folga','Você recupera as pernas, mas não avança na formação de técnico.',{condition:5,family:3,training:-4,morale:-2},{relation:-2,tags:['family']}),
  ],
 },
 {
  id:'vida-curso-treinador-campo',set:'marcos',kind:'profissional',person:'coach',title:'Formação prática de treinador',when:{minAge:29,minCourses:1,maxCourses:1},
  description:'A escola oferece a etapa prática da formação. {coach} libera uma atividade com jovens na folga, desde que a carga não invada o treino principal.',
  choices:[
   pick('cursar','Completar a etapa prática do curso','Você conclui 2 de 2 etapas. Preparar os exercícios toma tempo e dinheiro, mas conta para o pós-carreira.',{training:5,discipline:4,condition:-4,family:-3},{relation:5,coachCourses:1,cashMonths:-.15,tags:['professional','leadership']}),
   pick('recusar','Recusar e guardar energia para competir','Você protege a recuperação, mas a formação de treinador continua incompleta.',{condition:6,morale:3,training:-4,coach:-2},{relation:-2,tags:['professional']}),
  ],
 },
]

/** Substitui nomes por carreira, preservando todos os demais trechos originais. */
export function fillLifeNames(text:string,names?:Partial<Record<LifePerson,string>>):string{
 return text.replace(/\{(father|mother|sibling|partner|friend|agent|coach|rival|journalist)\}/g,(_token,role:LifePerson)=>names?.[role]??LIFE_CAST[role].name)
}
