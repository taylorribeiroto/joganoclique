export type PublicMetric='image'|'engagement'|'directors'|'heat'|'followers'|'coach'|'fans'|'family'|'mental'|'focus'|'fame'
export type PublicTag='romance'|'controversy'|'discretion'|'party'|'example'
export type PublicAction='flirt'|'private'|'announce'|'split'|'distance'|'familyDeal'|'viralDeal'|'declineOffer'|'affair'
export type PublicChoice={
 id:string;label:string;detail:string;changes:Partial<Record<PublicMetric,number>>;relationship?:number;
 tags?:PublicTag[];headline?:string;action?:PublicAction
}
export type PublicEvent={
 id:string;title:string;story:string;kind:'convite'|'romance'|'polemica'|'publi';fame?:number;heat?:number;contact?:number;
 relationship?:'flertando'|'privado'|'publico';family?:boolean;timed?:boolean;choices:PublicChoice[]
}
const option=(id:string,label:string,detail:string,changes:PublicChoice['changes'],extra:Omit<PublicChoice,'id'|'label'|'detail'|'changes'>={}):PublicChoice=>({id,label,detail,changes,...extra})
export const FICTIONAL_CELEBRITIES=[
 ['isadora-vilarte','Isadora Vilarte','Piloto de Fórmula 1','competitiva e reservada',53,'🏎️'],
 ['maia-norvale','Maia Norvale','Atriz de novela','curiosa e protetora da intimidade',30,'🎭'],
 ['cora-belmonte','Cora Belmonte Luz','Cantora pop','espontânea e fã de futebol',40,'🎤'],
 ['joca-verdan','Joca Verdan','Cantor sertanejo','bem-humorado e família',26,'🎸'],
 ['nina-alvorin','Nina Alvorin','Criadora de conteúdo','criativa e acelerada',18,'📱'],
 ['luma-portane','Luma Portane','Modelo','discreta e pontual',22,'📸'],
 ['dante-lumari','Dante Lumari','Apresentador de TV','provocador sem perder a cortesia',35,'🎙️'],
 ['kai-ravel','Kai Ravel Monte','Rapper','independente e brincalhão',28,'🎧'],
 ['clara-duvalin','Clara Duvalin','Jogadora de vôlei','disciplinada e prática',20,'🏐'],
 ['bento-altamar','Bento de Altamar','Empresário de tecnologia','estratégico e reservado',49,'💼'],
 ['iris-ventura','Íris Ventura Mar','Chef de cozinha','generosa e perfeccionista',14,'🍳'],
 ['luca-selvar','Luca Selvar','Ator de cinema','calmo e direto',34,'🎬'],
 ['noa-varedo','Noa Varedo','DJ e produtor musical','sociável e imprevisível',19,'🎛️'],
 ['elis-montelar','Elis Montelar','Jornalista cultural','atenta a contexto e privacidade',12,'📰'],
 ['tomas-solarte','Tomás Solarte Vidal','Apresentador de podcast','curioso e falante',16,'🎙️'],
 ['jade-rioalto','Jade Rioalto','Atleta de skate','ousada e leal',24,'🛹'],
 ['ana-telvani','Ana Telvani','Cantora e compositora','organizada e avessa a fofocas',36,'🎹'],
 ['leo-miraflo','Léo Miraflô','Comediante','irônico e expansivo',22,'🎟️'],
] as const
export type CelebrityId=typeof FICTIONAL_CELEBRITIES[number][0]
export const celebrityInfo=(id?:string)=>FICTIONAL_CELEBRITIES.find(x=>x[0]===id)
export const PUBLIC_EVENTS:readonly PublicEvent[]=[
 {
  id:'estreia-das-luzes',title:'Convite para a noite de estreia',kind:'convite',fame:6,
  story:'{nome} deixou seu nome na lista. O clube treina cedo amanhã, mas a entrada do evento vai ter câmeras.',
  choices:[
   option('ficar','Ir e ficar até o final','Você conhece gente do meio, mas volta com pouco tempo para dormir.',{followers:500,heat:8,coach:-3,focus:-4},{relationship:8,tags:['party'],headline:'{atleta} aparece na estreia ao lado de {nome}'}),
   option('limite','Passar cedo e sair discretamente','O encontro é agradável, sem tanta repercussão, e você mantém o horário combinado.',{followers:130,focus:-1,image:3,mental:2},{relationship:5,tags:['discretion']}),
   option('recusar','Recusar e explicar o treino','Você preserva o descanso, mas o convite não vira uma amizade.',{focus:4,coach:2,followers:-40},{relationship:-2,tags:['example']}),
  ],
 },
 {
  id:'camarote-e-amigos',title:'A última saída antes do treino',kind:'convite',fame:8,timed:true,
  story:'{nome} tem um lugar no camarote. Sua saída pode ser cedo ou só quando o evento acabar.',
  choices:[
   option('madrugada','Ficar até acabar','As fotos rendem nas redes e a concentração sofre.',{followers:690,engagement:7,heat:12,focus:-7,coach:-4},{relationship:7,tags:['party'],headline:'Saída tardia de {atleta} com {nome} vira assunto'}),
   option('sair','Combinar volta antes das câmeras','Você encontra a turma sem abrir mão de boa parte da noite de sono.',{followers:160,focus:-2,image:3},{relationship:4,tags:['discretion']}),
   option('treino','Ir direto descansar','O treinador ganha uma manhã tranquila, mas o grupo fica sem você.',{focus:5,coach:3,followers:-70},{relationship:-2,tags:['example']}),
  ],
 },
 {
  id:'viagem-bate-volta',title:'Uma viagem na única folga',kind:'convite',fame:15,
  story:'{nome} te chamou para uma cerimônia em outra cidade. O retorno seria no mesmo dia, mas justo para o próximo compromisso.',
  choices:[
   option('viajar','Aceitar o bate-volta','O encontro aproxima vocês e cansa mais que uma folga comum.',{followers:480,focus:-6,mental:2,family:-3},{relationship:6,tags:['party'],headline:'{atleta} viaja na folga a convite de {nome}'}),
   option('remarcar','Marcar algo na sua cidade','Você reduz deslocamento, mas perde o convite grande e parte da exposição.',{focus:4,image:2,followers:-80},{relationship:3,tags:['discretion']}),
  ],
 },
 {
  id:'projeto-solidario',title:'Uma tarde sem holofote',kind:'convite',fame:9,
  story:'{nome} organiza uma oficina gratuita para crianças. A organização pergunta se pode divulgar seu nome.',
  choices:[
   option('livre','Ajudar sem filmar as crianças','Sua participação existe mesmo com menos alcance; parte do descanso fica para depois.',{image:8,directors:5,focus:-3,followers:90},{relationship:7,tags:['example','discretion']}),
   option('publico','Participar do anúncio oficial','O projeto recebe atenção, mas a cobertura consome mais tempo de família.',{image:5,followers:650,engagement:3,family:-4},{relationship:5,tags:['example'],headline:'{nome} e {atleta} divulgam oficina comunitária'}),
  ],
 },
 {
  id:'mensagem-depois',title:'Uma mensagem que parece flerte',kind:'romance',fame:9,contact:4,
  story:'{nome} quer te encontrar sem a turma e sem câmeras. O convite parece pessoal.',
  choices:[
   option('flerte','Retribuir o flerte','A proximidade aumenta, mas sua vida pessoal pede limites mais claros.',{mental:5,focus:-3,heat:3},{relationship:12,tags:['romance'],action:'flirt'}),
   option('amizade','Deixar claro que é amizade','Vocês não alimentam rumor, mas o encontro perde o tom de romance.',{image:2,mental:1,followers:-45},{relationship:4,tags:['discretion'],action:'distance'}),
   option('sair','Recusar para preservar minha rotina','Você mantém a privacidade, mas diminui a proximidade.',{focus:4,mental:-2},{relationship:-5,tags:['discretion']}),
  ],
 },
 {
  id:'sem-fotos',title:'Namorar em segredo ou dar um passo público?',kind:'romance',fame:12,contact:10,relationship:'flertando',
  story:'O flerte com {nome} virou conversa séria. A pessoa quer saber como vocês vão lidar com a exposição.',
  choices:[
   option('reservar','Começar a namorar em privado','O vínculo ganha espaço sem espetáculo, mas guardar o segredo ocupa energia.',{mental:6,focus:-3,heat:-3},{relationship:9,tags:['romance','discretion'],action:'private'}),
   option('assumir','Assumir o namoro juntos','Vocês definem a versão pública, mas passam a lidar com mais cobrança.',{followers:1400,engagement:7,heat:5,family:-2,focus:-3},{relationship:8,tags:['romance'],action:'announce',headline:'{atleta} e {nome} assumem namoro'}),
   option('fim','Não seguir com o namoro','Você corta a especulação antes de crescer e sente o afastamento.',{focus:5,mental:-4,heat:-3},{relationship:-9,tags:['discretion'],action:'split'}),
  ],
 },
 {
  id:'album-do-casal',title:'A foto que confirma a relação',kind:'romance',contact:12,relationship:'privado',
  story:'{nome} quer falar do namoro em uma publicação que os dois podem aprovar. Você pode escolher permanecer em privado.',
  choices:[
   option('compartilhar','Publicar uma foto combinada','A confirmação dá visibilidade, mas a relação ganha uma plateia.',{followers:1900,engagement:7,image:3,focus:-4},{relationship:8,tags:['romance'],action:'announce',headline:'{atleta} confirma relação com {nome}'}),
   option('preservar','Preservar a relação em privado','Você cuida da intimidade, mas o desacordo esfria a conversa.',{heat:-6,image:3,followers:-190,mental:-1},{relationship:-4,tags:['discretion']}),
  ],
 },
 {
  id:'rotinas-diferentes',title:'Dois calendários que não se encaixam',kind:'romance',relationship:'publico',contact:12,
  story:'{nome} tem semanas de compromissos fora e você está numa sequência de viagens com o clube. A relação sente a distância.',
  choices:[
   option('combinar','Separar um dia para vocês','Você fortalece o vínculo, mas mexe no tempo de treino livre.',{mental:6,family:4,focus:-5},{relationship:9,tags:['romance']}),
   option('separar','Encerrar com respeito','A rotina fica mais simples, mas o fim da relação pesa.',{mental:-9,heat:5,focus:4},{relationship:-12,tags:['discretion'],action:'split',headline:'{nome} e {atleta} anunciam fim da relação'}),
   option('distancia','Tentar manter à distância','O futebol não para e a relação precisa de paciência.',{coach:3,focus:3,family:-5,mental:-4},{relationship:-4,tags:['discretion']}),
  ],
 },
 {
  id:'limite-da-confianca',title:'O convite passa dos limites?',kind:'romance',family:true,fame:16,
  story:'Você tem um relacionamento. {nome} faz um convite com intenção romântica e pede segredo. Qual é o seu limite?',
  choices:[
   option('esconder','Aceitar e esconder o encontro','O segredo aumenta o risco de rumor e abala a confiança em casa.',{followers:450,heat:18,engagement:6,mental:-8,family:-13,image:-10,focus:-4},{relationship:9,tags:['romance','controversy'],action:'affair'}),
   option('recusar','Recusar e conversar com minha parceira','A confiança em casa melhora, mas o contato com a celebridade se distancia.',{family:7,image:3,followers:-120},{relationship:-5,tags:['discretion','example']}),
   option('distancia','Deixar claro que é só um encontro em grupo','Você preserva a amizade, mas precisa lidar com especulação e agenda.',{family:2,followers:150,focus:-3,heat:3},{relationship:4,tags:['discretion']}),
  ],
 },
 {
  id:'campanha-sem-atalho',title:'Os dois lados da publicidade',kind:'publi',fame:12,
  story:'Seu agente reuniu ofertas de marcas fictícias. Uma valoriza confiança e a outra, repercussão. {nome} aparece na mesma rodada de campanhas.',
  choices:[
   option('familia','Assinar com Quintal de Lua','A marca familiar paga por uma temporada e exige boa imagem pública.',{image:6,directors:3,focus:-3},{tags:['example'],action:'familyDeal',headline:'Quintal de Lua anuncia campanha com {atleta}'}),
   option('alcance','Assinar com Fagulha Onda','A marca paga pela atenção do público. O contrato custa algumas horas de treino livre.',{followers:570,engagement:5,focus:-5,image:-3},{tags:['controversy'],action:'viralDeal',headline:'Fagulha Onda aposta em {atleta} para campanha de alcance'}),
   option('recusar','Não fechar campanha agora','Você preserva o calendário, mas não recebe o patrocínio.',{focus:4,mental:2,followers:-100},{tags:['discretion'],action:'declineOffer'}),
  ],
 },
]
const backlash=(id:string,title:string,story:string,publicTitle:string,severity=8):PublicEvent=>({
 id,title,kind:'polemica',fame:8,heat:severity>=12?12:0,story,
 choices:[
  option('explicar','Explicar o contexto e pedir desculpas pelo impacto','Você assume o que é seu sem confirmar boatos. A postagem cresce menos e recupera confiança.',{followers:150,image:5,directors:5,mental:-2,heat:-7,focus:-2},{tags:['example'],headline:'{atleta} comenta a repercussão: '+publicTitle}),
  option('silencio','Não alimentar o assunto','A conversa desacelera, mas os boatos não somem na hora.',{followers:-90,image:-2,mental:3,heat:-5,focus:4},{tags:['discretion']}),
  option('rebater','Rebater em público','A réplica rende audiência, mas aumenta a pressão e desgasta a imagem do atleta.',{followers:740+severity*28,engagement:6,heat:severity,image:-7,coach:-4,directors:-6,fans:-2,family:-3},{tags:['controversy'],headline:'Resposta de {atleta} amplia repercussão: '+publicTitle}),
 ],
})
export const CONTROVERSY_EVENTS:readonly PublicEvent[]=[
 backlash('foto-vazada','Foto vazada na saída da festa','Uma foto sua com {nome} circula sem o horário correto. O clube quer saber como você vai responder.','foto da saída da festa',6),
 backlash('flagra-dividido','Um flagra e duas versões','Uma imagem de {nome} conversando com você viraliza. Ela não prova um namoro, mas as legendas dizem que sim.','imagem com {nome}',9),
 backlash('discussao-baladinha','Uma discussão no salão','Uma discussão no salão foi filmada pela metade. A organização e {nome} já pediram para o assunto esfriar.','gravação de discussão fora de campo',13),
 backlash('post-rede','O post que dividiu a torcida','Uma frase sua foi lida como provocação. {nome} recebeu mensagens por ter comentado nela.','publicação nas redes',10),
 backlash('duelo-de-microfones','Farpas entre dois conhecidos','Você e {nome} deram versões diferentes de uma conversa. Um programa quer fazer do desacordo um espetáculo.','conversa com {nome}',13),
 backlash('audio-sem-comeco','Áudio sem começo nem fim','Um áudio de uma conversa com {nome} vazou em dois trechos. Tocar o arquivo cortado mudaria o sentido da frase.','trechos de áudio compartilhados fora de contexto',11),
 backlash('entrevista-recortada','A entrevista que virou outro assunto','Um corte com {nome} ganhou outra legenda. A frase completa era sobre o treino, não sobre a torcida.','corte de entrevista fora de contexto',8),
 backlash('ostentacao','O vídeo do objeto mais caro','O vídeo da compra apareceu na conta de {nome}. A torcida debate o preço e quem pagou, sem conhecer seus gastos.','vídeo de compra nas redes',11),
 {...backlash('ex-na-rede','Seu antigo relacionamento virou assunto','Uma conversa antiga com {nome} voltou a circular depois do fim da relação. Você não precisa revelar informações privadas de ninguém.','publicação sobre namoro antigo',14),contact:8},
 backlash('atraso-no-ct','Você chegou depois da equipe','A volta do evento com {nome} atrasou a chegada ao CT. O técnico quer tratar o caso junto com o clube.','atraso para o treino confirmado',10),
 {
  id:'noticia-inventada',title:'Publicaram uma história que não aconteceu',kind:'polemica',fame:14,heat:10,
  story:'Uma página inventou uma briga entre você e {nome}. Seu representante tem como mostrar que vocês nem estavam no mesmo local.',
  choices:[
   option('provas','Publicar uma correção sem expor terceiros','Você contesta o boato com contexto e protege a imagem, mas dedica tempo ao caso.',{image:8,directors:6,focus:-4,heat:-6,followers:190},{tags:['example'],headline:'{atleta} rebate relato não comprovado sobre {nome}'}),
   option('juridico','Pedir avaliação jurídica','A equipe registra a contestação e evita confronto público. O atleta perde tempo de preparação.',{image:5,mental:-3,focus:-4,heat:-7},{tags:['discretion']}),
   option('parodia','Fazer uma piada sem repetir a acusação','A resposta ganha seguidores, mas a atenção reabre o boato.',{followers:1300,engagement:9,heat:13,directors:-5,image:-3},{tags:['controversy'],headline:'Piada de {atleta} reacende debate sobre boato descartado'}),
  ],
 },
 {
  id:'vitrine-da-polemica',title:'Um convite para transformar repercussão em fama',kind:'polemica',fame:17,heat:32,
  story:'{nome} sugere falar de um assunto que já vinha esfriando. O prazo do clube vence amanhã.',
  choices:[
   option('usar','Dar entrevista e aproveitar a audiência','O público cresce, mas a diretoria e a família perdem confiança.',{followers:1680,engagement:13,heat:16,directors:-9,family:-6,image:-8,fame:5},{tags:['controversy'],headline:'Exposição de {atleta} cresce após entrevista sobre polêmica'}),
   option('virar','Trocar o assunto por um projeto positivo','A conversa sai da crise e atrai menos cliques imediatos.',{followers:-90,image:8,heat:-10,focus:-3,family:3},{tags:['example']}),
  ],
 },
]
