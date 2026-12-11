export type PublicMetric='image'|'engagement'|'directors'|'heat'|'followers'|'coach'|'fans'|'family'|'mental'|'focus'|'fame'
export type PublicTag='romance'|'controversy'|'discretion'|'party'|'example'
export type PublicAction='flirt'|'casual'|'private'|'announce'|'split'|'distance'|'familyDeal'|'viralDeal'|'declineOffer'|'affair'|'reconcile'|'endCommitment'|'partyPublic'|'partyPrivate'|'partyTogether'|'partyDrink'|'partySober'
export type PublicChoice={
 id:string;label:string;detail:string;changes:Partial<Record<PublicMetric,number>>;relationship?:number;
 tags?:PublicTag[];headline?:string;action?:PublicAction;cost?:'legalWages'|'clubFineWages'|'repairWages'
}
export type PublicEvent={
 id:string;title:string;story:string;kind:'convite'|'romance'|'polemica'|'publi';fame?:number;heat?:number;contact?:number;
 relationship?:'flertando'|'privado'|'publico';family?:boolean;timed?:boolean;choices:PublicChoice[];
 minAge?:number;arc?:'romance-invite'|'crisis'|'party-invite'|'party-follow-up';party?:string;host?:RegExp;needs?:PublicTag;avoids?:PublicTag;incident?:'party'|'purchase'|'media'|'training'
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
 ['lorena-vilaroz','Lorena Vilaroz','Atriz de novela','bem-humorada e próxima da família',29,'🎬'],
 ['teca-novaris','Teca Novaris','Cantora pop','expansiva, mas cuidadosa com o trabalho',32,'🎤'],
 ['dalia-rosavel','Dália Rosavel','Pilota de Fórmula 1','persistente e avessa a holofotes fora da pista',52,'🏎️'],
 ['kiara-montecim','Kiara Montecim','Influenciadora','criativa e impaciente com boatos',17,'📱'],
 ['eva-jardelis','Eva Jardelis','Modelo','prática e reservada',20,'📸'],
 ['mila-douraven','Mila Douraven','Apresentadora de TV','espontânea e cuidadosa com convidados',24,'🎙️'],
 ['noemi-feltraz','Noemi Feltraz','Atriz de novela','observadora e competitiva',22,'🎭'],
 ['gaia-norvel','Gaia Norvel','Cantora pop','curiosa e boa de improviso',19,'🎤'],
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
  id:'mensagem-depois',title:'Uma mensagem que parece flerte',kind:'romance',arc:'romance-invite',fame:9,contact:4,
  story:'{nome} quer te encontrar sem a turma e sem câmeras. O convite parece pessoal.',
  choices:[
   option('flerte','Retribuir o flerte','A proximidade aumenta, mas sua vida pessoal pede limites mais claros.',{mental:5,focus:-3,heat:3},{relationship:12,tags:['romance'],action:'flirt'}),
   option('amizade','Deixar claro que é amizade','Vocês não alimentam rumor, mas o encontro perde o tom de romance.',{image:2,mental:1,followers:-45},{relationship:4,tags:['discretion'],action:'distance'}),
   option('sair','Recusar para preservar minha rotina','Você mantém a privacidade, mas diminui a proximidade.',{focus:4,mental:-2},{relationship:-5,tags:['discretion']}),
   option('leve','Viver um romance discreto, sem compromisso','Vocês combinam algo leve e privado. O encontro melhora seu ânimo, mas usa tempo da folga.',{mental:5,focus:-4,heat:-1},{relationship:12,action:'casual',tags:['discretion']}),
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
  id:'limite-da-confianca',title:'O convite passa dos limites?',kind:'romance',arc:'romance-invite',family:true,fame:16,
  story:'Você tem um relacionamento. {nome} faz um convite com intenção romântica e pede segredo. Qual é o seu limite?',
  choices:[
   option('esconder','Aceitar e esconder o encontro','O flerte fica em segredo por enquanto. Existe risco de descoberta e esconder o encontro pesa na preparação.',{heat:3,mental:-5,focus:-4},{relationship:9,action:'affair'}),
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
  option('silencio','Não alimentar o assunto','A conversa desacelera, mas os boatos não somem na hora.',{followers:-90,image:-2,mental:3,heat:-5,focus:4},{tags:['discretion'],headline:'{atleta} não comenta repercussão: '+publicTitle}),
  option('rebater','Rebater em público','A réplica rende audiência, mas aumenta a pressão e desgasta a imagem do atleta.',{followers:740+severity*28,engagement:6,heat:severity,image:-7,coach:-4,directors:-6,fans:-2,family:-3},{tags:['controversy'],headline:'Resposta de {atleta} amplia repercussão: '+publicTitle}),
 ],
})
export const CONTROVERSY_EVENTS:readonly PublicEvent[]=[
 backlash('foto-vazada','Foto vazada na saída da festa','Uma foto sua com {nome} circula sem o horário correto. O clube quer saber como você vai responder.','foto da saída da festa',6),
 backlash('flagra-dividido','Um flagra e duas versões','Uma imagem de {nome} conversando com você viraliza. Ela não prova um namoro, mas as legendas dizem que sim.','imagem com {nome}',9),
 backlash('flagra-confirmado','O encontro escondido foi descoberto','Um registro do encontro de vocês saiu na imprensa.','encontro que foi revelado',12),
 {...backlash('discussao-baladinha','Uma discussão no salão','Uma discussão no salão foi filmada pela metade. A organização e {nome} já pediram para o assunto esfriar.','gravação de discussão fora de campo',13),incident:'party'},
 backlash('post-rede','O post que dividiu a torcida','Uma frase sua foi lida como provocação. {nome} recebeu mensagens por ter comentado nela.','publicação nas redes',10),
 backlash('duelo-de-microfones','Farpas entre dois conhecidos','Você e {nome} deram versões diferentes de uma conversa. Um programa quer fazer do desacordo um espetáculo.','conversa com {nome}',13),
 backlash('audio-sem-comeco','Áudio sem começo nem fim','Um áudio de uma conversa com {nome} vazou em dois trechos. Tocar o arquivo cortado mudaria o sentido da frase.','trechos de áudio compartilhados fora de contexto',11),
 backlash('entrevista-recortada','A entrevista que virou outro assunto','Um corte com {nome} ganhou outra legenda. A frase completa era sobre o treino, não sobre a torcida.','corte de entrevista fora de contexto',8),
 {...backlash('ostentacao','O vídeo do objeto mais caro','O vídeo da compra apareceu na conta de {nome}. A torcida debate o preço e quem pagou, sem conhecer seus gastos.','vídeo de compra nas redes',11),incident:'purchase'},
 {...backlash('ex-na-rede','Seu antigo relacionamento virou assunto','Uma conversa antiga com {nome} voltou a circular depois do fim da relação. Você não precisa revelar informações privadas de ninguém.','publicação sobre namoro antigo',14),contact:8},
 {...backlash('atraso-no-ct','Você chegou depois da equipe','A volta do evento com {nome} atrasou a chegada ao CT. O técnico quer tratar o caso junto com o clube.','atraso para o treino confirmado',10),incident:'training'},
 {
  id:'noticia-inventada',title:'Publicaram uma história que não aconteceu',kind:'polemica',fame:14,heat:10,
  story:'Uma página inventou uma briga entre você e {nome}. Seu representante tem como mostrar que vocês nem estavam no mesmo local.',
  choices:[
   option('provas','Publicar uma correção sem expor terceiros','Você contesta o boato com contexto e protege a imagem, mas dedica tempo ao caso.',{image:8,directors:6,focus:-4,heat:-6,followers:190},{tags:['example'],headline:'{atleta} rebate relato não comprovado sobre {nome}'}),
   option('juridico','Pedir avaliação jurídica','A equipe registra a contestação e evita confronto público. O atleta paga assessoria e perde tempo de preparação.',{image:5,mental:-3,focus:-4,heat:-7},{tags:['discretion'],cost:'legalWages',headline:'Equipe de {atleta} apresenta contestação a relato inventado'}),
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

type Invitation = {id:string;title:string;story:string;engage:string;result:string;fame:number;family?:boolean;needs?:PublicTag;avoids?:PublicTag;timed?:boolean;minAge?:number}
const invitation=(a:Invitation):PublicEvent=>({
 id:a.id,title:a.title,story:a.story,kind:'romance',arc:'romance-invite',fame:a.fame,family:a.family,needs:a.needs,avoids:a.avoids,timed:a.timed,minAge:a.minAge,
 choices:[
  option('aceitar',a.engage,a.result,a.family?
    {heat:3,mental:-4,focus:-5,engagement:2}:{mental:5,focus:-4,engagement:2},
   {action:a.family?'affair':'flirt',relationship:10}),
  option('amistoso','Sugerir um encontro em grupo','Você mantém a amizade, sem o flerte. Com mais gente, fica difícil preservar o horário de descanso.',
   {image:3,focus:-2,followers:60},{relationship:3,tags:['discretion']}),
  option('nao','Agradecer e recusar','Você protege a rotina de treino, mas a pessoa pode interpretar a recusa como falta de interesse.',
   {focus:5,coach:2,mental:-2},{relationship:-4,tags:['discretion']}),
  ...(!a.family?[option('leve','Aceitar um romance sem compromisso','Vocês aceitam se ver sem chamar de namoro. O tempo a dois melhora sua moral, mas reduz o descanso.',
   {mental:5,focus:-4,heat:-1},{relationship:12,action:'casual',tags:['discretion']})]:[]),
 ],
})
export const NEW_ROMANCE_INVITES:readonly PublicEvent[]=[
 invitation({id:'autodromo-fechado',title:'Uma volta no autódromo fora do expediente',
  story:'Depois de um evento no autódromo, {nome} te chamou para ver os boxes e depois jantar a sós.',
  engage:'Aceitar o jantar e retribuir o flerte',result:'Vocês criam intimidade longe das arquibancadas, mas a viagem deixa menos tempo para se recuperar.',fame:25}),
 invitation({id:'ensaio-de-estreia',title:'Um ingresso reservado na plateia',
  story:'{nome} reservou um ingresso para a estreia e te chamou para conversar a sós no fim da noite. O treino de amanhã é cedo.',
  engage:'Ir à estreia e ficar para conversar',result:'O flerte ganha espaço, mas você volta mais tarde do que planejava.',fame:11,timed:true}),
 invitation({id:'mesa-cantinho',title:'Um convite à mesa do canto',
  story:'{nome} quer te conhecer num lugar sem flashes e sugere uma mesa isolada depois do expediente.',
  engage:'Aceitar o encontro reservado',result:'Dá para se conhecer sem anunciar nada. O encontro ocupa parte de uma noite de descanso.',fame:10,needs:'discretion'}),
 invitation({id:'festival-rival',title:'O convite no intervalo do festival',
  story:'{nome} te chamou para assistir juntos ao último show. Os convidados costumam ir embora bem depois do fim.',
  engage:'Ficar para ver o show e retribuir o flerte',result:'Vocês ficam mais próximos; você perde parte da noite que dormiria antes da viagem.',fame:13,needs:'party'}),
 invitation({id:'correio-da-premiacao',title:'Um convite de bastidor depois da premiação',
  story:'Você já tem um compromisso amoroso. {nome} te manda um convite com segundas intenções e propõe um encontro escondido.',
  engage:'Aceitar o encontro em segredo',result:'O encontro acontece sem anúncio. Remorso e falta de descanso pesam, e um registro pode aparecer depois.',fame:10,family:true}),
 invitation({id:'mensagem-na-concentracao',title:'Um convite no celular na hora de concentrar',
  story:'Você está comprometido. {nome} sugere um encontro discreto durante a viagem, longe do hotel do clube.',
  engage:'Sair escondido para o encontro',result:'Você se aproxima de {nome}, mas fura o próprio planejamento de descanso. Existe chance de o segredo vazar.',fame:19,family:true,timed:true}),
 invitation({id:'apoio-na-galeria',title:'Encontro depois da exposição',
  story:'{nome} te chamou para ver uma exposição e tomar um café quando a galeria esvaziar. O convite tem clima de primeiro encontro.',
  engage:'Aceitar o café e responder ao flerte',result:'A conversa aproxima vocês, mas toma parte da folga reservada para recuperar o corpo.',fame:8}),
 invitation({id:'convite-na-radio-local',title:'O convite depois da rádio local',
  story:'Depois de uma pauta sobre o clube na rádio local, {nome} te procurou. Vocês já se cruzaram na cidade e o convite para um café parece pessoal.',
  engage:'Tomar o café e retribuir o interesse',result:'Vocês passam a se falar mais. O encontro toma um pouco da sua folga com o clube.',fame:6}),
 invitation({id:'convite-depois-do-encontro',title:'Um convite pessoal após o evento comunitário',
  story:'{nome} te chamou para conversar a sós depois de um evento na cidade. Você já tem um relacionamento e a intenção parece romântica.',
  engage:'Ir ao encontro em segredo',result:'O encontro acontece sem anúncio. Esconder a escolha pode pesar na próxima folga e no seu relacionamento.',fame:6,family:true}),
 invitation({id:'depois-do-homenagem',title:'Um convite depois da homenagem',minAge:33,
  story:'Vocês se cruzaram durante uma homenagem à sua trajetória. {nome} sugeriu jantar longe da imprensa e conversar sobre o que vem depois do futebol.',
  engage:'Aceitar e descobrir se há algo sério',result:'Vocês abrem espaço para um vínculo, mas a viagem aperta a agenda de recuperação.',fame:8}),
 invitation({id:'convite-na-despedida',title:'A vida depois do último contrato',minAge:33,
  story:'{nome} convida você para uma caminhada após o evento da cidade. A conversa não é sobre seu próximo contrato, e sim sobre vocês.',
  engage:'Aceitar e conversar com calma',result:'Vocês descobrem interesses em comum. A folga rende uma história nova, mas menos descanso.',fame:8}),
 invitation({id:'som-passagem',title:'Convite para a passagem de som',
  story:'{nome} te chamou para encontrar a equipe na passagem de som, com tempo reservado para conversar a sós no final.',
  engage:'Aceitar e ficar para conversar',result:'A conversa abre espaço para um romance, mas você volta tarde para a rotina do clube.',fame:17,avoids:'discretion'}),
]
type Crisis = {id:string;title:string;story:string;subject:string;fourth:'legal'|'humor'|'audience';incident?:PublicEvent['incident'];heat?:number;needs?:PublicTag;avoids?:PublicTag}
function extraCrisis(a:Crisis):PublicEvent{
 const extra=a.fourth==='legal'?
  option('processar','Acionar o jurídico e avaliar processo','Você preserva as provas e deixa a resposta formal com advogados. A defesa custa dinheiro e tempo de preparação.',
   {image:6,directors:4,heat:-6,focus:-4,mental:-2,followers:-100},{cost:'legalWages',tags:['discretion'],headline:'{atleta} leva repercussão ao jurídico: '+a.subject}):
  a.fourth==='humor'?
  option('piada','Responder com uma piada','O tom leve aumenta o alcance, mas parte da torcida entende a resposta como falta de seriedade.',
   {followers:990,engagement:10,image:-5,fans:-4,directors:-4,heat:7,mental:3},{tags:['controversy'],headline:'Piada de {atleta} amplifica '+a.subject}):
  option('monetizar','Usar a repercussão para ganhar seguidores','A transmissão aumenta sua audiência, mas atrapalha o descanso e distancia patrocinadores familiares e o clube.',
   {followers:1690,engagement:14,image:-10,directors:-8,coach:-4,family:-4,heat:14,focus:-5},{tags:['controversy'],headline:'{atleta} aproveita a repercussão: '+a.subject})
 return {
  ...backlash(a.id,a.title,a.story,a.subject,a.heat??9),
  incident:a.incident,needs:a.needs,avoids:a.avoids,
  choices:[...backlash(a.id,a.title,a.story,a.subject,a.heat??9).choices,extra],
 }
}
export const NEW_SCANDALS:readonly PublicEvent[]=[
 extraCrisis({id:'fila-do-festival',title:'O vídeo da fila do festival',
  story:'Um vídeo mostra discussão na saída do festival de {nome}. O trecho que rodou não mostra quem começou a conversa.',
  subject:'vídeo da discussão na saída do festival',fourth:'legal',incident:'party',heat:12}),
 extraCrisis({id:'perfil-imitado',title:'Um perfil copiou seu nome',
  story:'Uma conta que usa seu nome inventou uma discussão com {nome}. O clube pergunta se você quer registrar a contestação formalmente.',
  subject:'relato de uma conta falsa',fourth:'legal'}),
 extraCrisis({id:'mensagem-no-telao',title:'A piada que parou no telão',
  story:'{nome} reagiu à sua brincadeira no evento. Uma filmagem isolada caiu na página da torcida e dividiu opiniões.',
  subject:'filmagem de brincadeira no telão',fourth:'humor',incident:'media'}),
 extraCrisis({id:'entrega-virou-vitrine',title:'Da entrega do carro para as redes',
  story:'Um vídeo do seu gasto recente foi repostado por uma página seguida por {nome}. Parte da torcida diz que o valor mostrado está exagerado.',
  subject:'vídeo sobre seu gasto recente',fourth:'audience',incident:'purchase'}),
 extraCrisis({id:'tema-fora-do-ar',title:'Um trecho de conversa fora do ar',
  story:'Um trecho de áudio com {nome} circula sem identificar quem está no microfone. Dá para responder sem divulgar a conversa inteira.',
  subject:'trecho de áudio sem contexto',fourth:'legal'}),
 extraCrisis({id:'aniversario-demais',title:'A hora marcada que virou manchete',
  story:'A volta de um evento com {nome} atrasou sua chegada ao treino. O atraso consta no CT e a equipe quer encerrar o assunto.',
  subject:'atraso confirmado no centro de treinamento',fourth:'audience',incident:'training'}),
 extraCrisis({id:'camisa-em-story',title:'A provocação que não era para o rival',
  story:'O post com {nome} parecia brincadeira entre amigos, mas quem acompanha o clássico leu como deboche. Sua resposta pode esfriar ou esticar a discussão.',
  subject:'post lido como provocação no clássico',fourth:'humor'}),
 extraCrisis({id:'resposta-na-premiacao',title:'O desacordo chegou ao palco',
  story:'Você e {nome} discordaram publicamente sobre a cobertura da premiação. Um canal convidou os dois a estender a discussão.',
  subject:'divergência pública na premiação',fourth:'audience',avoids:'discretion',heat:13}),
 extraCrisis({id:'resposta-em-serie',title:'A imprensa quer sua terceira resposta',
  story:'Depois de várias respostas públicas, {nome} virou parte de uma discussão que o agente prefere encerrar.',
  subject:'nova rodada de respostas no noticiário',fourth:'audience',needs:'controversy',heat:13}),
 extraCrisis({id:'retrato-tirado-do-contexto',title:'Uma foto de arquivo na capa de hoje',
  story:'Uma foto sua de meses atrás, em um evento de {nome}, foi publicada como se fosse de ontem. O assunto chegou à diretoria.',
  subject:'foto de arquivo apresentada fora de contexto',fourth:'legal'}),
 {...extraCrisis({id:'rumor-da-feirinha',title:'A história que saiu da feira do bairro',
  story:'Uma página da cidade publicou que você recusou atender torcedores. {nome} estava na feira: a organização é que encerrou a sessão.',
  subject:'publicação local sobre sessão de autógrafos',fourth:'legal'}),fame:6},
 {...extraCrisis({id:'frase-da-radio-local',title:'A frase que a rádio local repetiu',
  story:'Num programa local, {nome} ouviu você falar de uma semana pesada. Um corte nas redes fez parecer que você reclamava do clube.',
  subject:'trecho de entrevista à rádio local',fourth:'humor'}),fame:6},
 {...extraCrisis({id:'pedido-do-bairro',title:'Confundiram seu pedido com ostentação',
  story:'{nome} apresentou uma campanha para renovar a quadra do bairro. As fotos fizeram parte da torcida supor, sem prova, que a obra era para você.',
  subject:'rumor local sobre a reforma da quadra do bairro',fourth:'legal'}),fame:6},
]
export const PUBLIC_CRISIS_FOLLOWUPS:readonly PublicEvent[]=[
 {
  id:'conversa-apos-flagra',title:'O encontro descoberto chegou em casa',kind:'romance',arc:'crisis',family:true,
  story:'Depois que a imprensa revelou o encontro com {nome}, sua parceira pediu uma conversa sobre continuar ou terminar.',
  choices:[
   option('recompor','Assumir o erro e tentar reconstruir a relação','Você abre tempo para conversar e recuperar a confiança devagar. Isso não apaga a repercussão nem garante reconciliação.',
    {family:9,mental:4,image:2,focus:-4,heat:-7},{action:'reconcile',cost:'repairWages',tags:['example']}),
   option('encerrar','Encerrar a relação com respeito','O término traz alívio para a rotina e impacto emocional. Se houver casamento, a separação também divide bens.',
    {family:-9,mental:-12,image:-4,focus:3,heat:5},{action:'endCommitment',headline:'Relação de {atleta} chega ao fim depois de encontro revelado'}),
   option('adiar','Pedir espaço antes de tomar uma decisão','Você evita falar de cabeça quente, mas adiar a conversa deixa a relação ainda mais frágil.',
    {family:-6,mental:-4,focus:3,heat:-3},{tags:['discretion']}),
  ],
 },
]

export const NEW_ROMANCE_FOLLOWUPS:readonly PublicEvent[]=[
 {
  id:'proximo-do-mesmo-lugar',title:'O que vocês querem construir juntos?',kind:'romance',relationship:'flertando',contact:10,
  story:'Vocês voltaram a se ver. {nome} propôs definir se é amizade, namoro privado ou uma relação que os dois topam assumir.',
  choices:[
   option('tentar-a-dois','Começar o namoro em privado','Vocês ganham companhia e espaço para se conhecer. Proteger o tempo a dois exige dividir a agenda.',
    {mental:6,focus:-4,heat:-3},{relationship:8,tags:['discretion'],action:'private'}),
   option('assumir-a-dois','Assumir o relacionamento juntos','Confirmar em conjunto reduz mal-entendidos, mas traz interesse da imprensa e menos tempo livre.',
    {followers:1000,engagement:6,heat:7,focus:-3,mental:3},{relationship:9,action:'announce',headline:'{atleta} e {nome} confirmam namoro em nota conjunta'}),
   option('mudar-de-ideia','Não seguir com o romance','Ficar só na amizade deixa a agenda mais simples, mas o afastamento dói.',
    {focus:4,mental:-4,heat:-2},{relationship:-7,tags:['discretion'],action:'split'}),
   option('leve','Seguir sem compromisso','Vocês mantêm o vínculo leve e falam com clareza. Ainda assim, a folga fica mais curta.',
    {mental:4,focus:-3,heat:-2},{relationship:5,tags:['discretion'],action:'casual'}),
  ],
 },
 {
  id:'responder-no-show',title:'Pediram para confirmar o namoro no evento',kind:'romance',relationship:'privado',contact:10,
  story:'{nome} quer saber se vocês respondem juntos quando a imprensa perguntar. O vínculo já existe, mas ainda não é público.',
  choices:[
   option('falar-juntos','Confirmar juntos, sem expor a intimidade','Vocês controlam o que fica público. A confirmação aumenta a exposição e toma parte do tempo livre.',
    {image:4,followers:1400,engagement:8,heat:4,focus:-4},{relationship:8,action:'announce',headline:'{nome} e {atleta} assumem namoro e pedem privacidade'}),
   option('manter-discreto','Combinar que a relação segue privada','Vocês combinam limites claros. O público perde interesse, mas a conversa exige energia.',
    {mental:-2,focus:3,heat:-5,followers:-110},{relationship:2,tags:['discretion']}),
   option('fim-reservado','Encerrar sem expor o relacionamento','O fim é combinado em particular, poupando as redes. A rotina se reorganiza e a moral cai.',
    {focus:4,mental:-8,heat:-3},{relationship:-12,action:'split',tags:['discretion']}),
  ],
 },
 {
  id:'planos-diferentes',title:'Vocês querem coisas diferentes',kind:'romance',relationship:'publico',contact:10,
  story:'{nome} tem novos compromissos fora da cidade e você não quer expor cada detalhe da vida a dois. Chegou a hora de conversar.',
  choices:[
   option('rever-agenda','Manter a relação e revisar a agenda','Você encontra mais tempo para a relação, mas precisa abrir mão de parte do treino opcional.',
    {family:7,mental:5,focus:-4,heat:-3},{relationship:8,tags:['example']}),
   option('fechar-capitulo','Terminar e dar uma declaração breve','Vocês encerram com clareza, sem provocação. O fim abre espaço na agenda, mas afeta a moral.',
    {mental:-10,focus:4,heat:3,image:2},{relationship:-12,action:'split',headline:'{atleta} e {nome} confirmam fim do relacionamento sem trocar acusações'}),
  ],
 },
]


type PartyPlan={id:string;title:string;detail:string;host:RegExp;fame:number;timed?:boolean}
const partyPlans:readonly PartyPlan[]=[
 {id:'estreia-em-festa',title:'A festa depois da estreia',detail:'A festa depois da estreia continua até perto da madrugada.',host:/Atriz|Ator|Apresentad/,fame:8},
 {id:'show-na-folga',title:'Convite para a confraternização depois do show',detail:'A equipe reservou uma sala depois do último show da turnê.',host:/Cantor|DJ|Rapper/,fame:8,timed:true},
 {id:'viagem-paddock',title:'Uma festa depois do fim de semana no autódromo',detail:'O encontro é na cidade vizinha, depois dos compromissos no autódromo.',host:/Fórmula 1/,fame:35},
 {id:'festa-dos-criadores',title:'Uma festa com conhecidos das redes',detail:'O evento reúne criadores e amigos da cidade; alguns pretendem gravar trechos.',host:/Influenciadora|Criadora|Modelo/,fame:7,timed:true},
 {id:'convidados-da-galeria',title:'Uma noite depois da abertura da galeria',detail:'A inauguração termina cedo, mas um grupo menor quer continuar a comemoração.',host:/Modelo|Jornalista|Atriz/,fame:8},
 {id:'festa-da-equipe-de-tv',title:'Festa de encerramento do programa',detail:'A equipe de TV vai se reunir depois da gravação para marcar o fim da temporada.',host:/Apresentad/,fame:9},
]
export const PARTY_INVITATIONS:readonly PublicEvent[]=partyPlans.map(a=>({
 id:a.id,title:a.title,kind:'convite',arc:'party-invite',host:a.host,fame:a.fame,timed:a.timed,
 story:'{nome} deixou seu nome na lista. '+a.detail+' Seu clube tem jogo nesta semana.',
 choices:[
  option('publico','Ir publicamente, sem esconder o convite','Você estreita amizades e aceita aparecer nos registros do evento. Sobra menos tempo para descansar.',
   {mental:3,focus:-3,followers:160,heat:4},{action:'partyPublic',relationship:7,tags:['party'],headline:'{atleta} participa de evento a convite de {nome}'}),
  option('privado','Ir discretamente, sem postar nas redes','Você encontra o grupo com menos exposição. Mesmo sem câmera, a saída encurta seu descanso.',
   {mental:3,focus:-3,heat:-3},{action:'partyPrivate',relationship:5,tags:['party','discretion']}),
  option('junto','Ir com minha parceira','Vocês aproveitam a noite juntos. A programação de treino continua a mesma e a folga fica mais curta.',
   {family:4,mental:2,focus:-3,heat:-2},{action:'partyTogether',relationship:4,tags:['party']}),
  option('recusar','Agradecer e não ir','Você protege o descanso e o próximo treino, mas perde a oportunidade de estar com o grupo.',
   {focus:4,coach:2,mental:-1},{relationship:-2,tags:['discretion']}),
 ],
}))
export const PARTY_FOLLOWUPS:readonly PublicEvent[]=partyPlans.map(a=>({
 id:a.id+'-na-festa',title:'Na festa: beber ou não beber?',kind:'convite',arc:'party-follow-up',party:a.id,
 story:'Você chegou ao evento de {nome}. Na roda, oferecem bebida alcoólica. Há treino cedo e jogo nesta semana.',
 choices:[
  option('beber','Beber','A escolha atrapalha o sono e a recuperação. Pode haver registro da noite, cobrança no clube ou uma conversa difícil em casa.',
   {focus:-9,coach:-5,directors:-3,image:-2,mental:-2},{action:'partyDrink'}),
  option('nao-beber','Não beber','Você fica no encontro sem comprometer tanto a preparação. Sem se expor, a noite rende menos nas redes.',
   {focus:4,image:3,coach:2,followers:-20},{action:'partySober',tags:['example']}),
 ],
}))
