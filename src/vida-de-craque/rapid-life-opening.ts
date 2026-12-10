import type { Career,Choice,Event } from './engine.ts'
import { canGetCelebrityInvite } from './contextual-events.ts'
import { varietyHash } from './career-variety.ts'

const yes=(label:string,description:string,headline:string,effects:Choice['effects'],fame=0):Choice=>
 ({label,description,headline,effects,fame})
const scene=(id:string,title:string,story:string,visual:Event['visual'],choices:Choice[]):Event=>
 ({id:'rapido-vida-'+id,title,story,visual,category:'pessoal',choices})

// A base usa situações adequadas à idade e ao alcance local do jogador.
export const RAPID_LIFE_OPENERS:readonly Event[]=[
 scene('festa-colegas','Uma festa na véspera do treino','O pessoal do bairro marcou uma festa de aniversário. Seus amigos querem que você fique até o fim, mas amanhã tem treino cedo.','night',[
  yes('Ir e ficar até mais tarde','Você ficou para a festa e chegou com menos descanso ao treino.','Noite com amigos pesa na preparação da base',{familia:5,fisico:-6,disciplina:-5}),
  yes('Aparecer e ir embora cedo','Você viu os amigos e voltou para casa antes de ficar tarde.','Jovem concilia compromisso com amigos e treino',{familia:3,mental:3,fisico:-2}),
  yes('Recusar e dormir cedo','Você não foi à festa e priorizou o descanso.','Jovem dispensa festa na véspera do treino',{fisico:4,disciplina:5,familia:-2}),
 ]),
 scene('encontro','Um convite para sair','Uma garota da sua idade com quem você já conversa chamou você para sair. Tem colega querendo postar sobre vocês, mas ela quer combinar isso com você antes.','social',[
  {...yes('Aceitar e manter em particular','Vocês combinaram um encontro sem exposição. Ninguém publicou sobre vocês.','Jovem mantém encontro longe das redes',{familia:6,mental:2,disciplina:-2}),visual:'social'},
  yes('Aceitar, mas sugerir outro dia','Vocês remarcaram para a folga. Você mantém a rotina de treino, mas adia o encontro.','Agenda da base muda os planos do atleta',{disciplina:4,mental:2,familia:-2}),
  yes('Recusar com respeito','Você explicou que prefere não sair agora. Não houve encontro.','Jovem prefere esperar antes de sair com alguém',{mental:4,disciplina:3,familia:-3}),
 ]),
 scene('criadora-local','Uma criadora conhecida na cidade te chamou','Uma criadora de conteúdo que cobre futebol na sua cidade quer gravar um vídeo com você. O roteiro brinca com a chance de tomar a vaga de outro jogador da base.','social',[
  yes('Participar do vídeo original','Você gravou a brincadeira. O vídeo circulou na cidade e gerou atrito no elenco.','Vídeo sobre disputa por vaga repercute no elenco de base',{reputacao:5,mental:-4,disciplina:-4},7),
  yes('Aceitar se mudarem o roteiro','Vocês gravaram sobre a sua rotina sem citar nenhum colega. O tema rendeu menos comentários.','Criadora local mostra bastidores da rotina de um atleta',{reputacao:3,disciplina:2,mental:-2},3),
  yes('Recusar a participação','Você ficou fora do vídeo e evitou transformar a disputa por vaga em assunto público.','Jovem não participa de vídeo sobre disputa por vaga',{disciplina:5,mental:2,reputacao:-3}),
 ]),
 scene('festa-video','Querem filmar você na festa','Na comemoração de um amigo, alguém quer postar um vídeo em que você comenta a escalação. O grupo pressiona para você topar, mesmo sem o colega estar lá.','night',[
  yes('Aparecer no vídeo e dar sua opinião','Você apareceu no vídeo e opinou sobre a escalação. A publicação circulou entre os colegas.','Vídeo sobre escalação divide opiniões na base',{reputacao:5,mental:-4,disciplina:-5},7),
  yes('Ficar na festa sem entrar no vídeo','Você ficou com os amigos, mas não falou sobre a escalação e não apareceu na gravação.','Jovem fica fora de vídeo sobre escalação',{familia:4,disciplina:2,fisico:-3}),
  yes('Sair da festa sem gravar','Você foi embora cedo sem falar da escalação. Alguns amigos sentiram a sua saída.','Jovem deixa festa cedo sem participar do vídeo',{fisico:4,mental:2,familia:-3}),
 ]),
 scene('boato-encontro','Inventaram um namoro nas redes','Um perfil local insinuou que você está namorando depois de uma foto com uma garota da sua idade. Vocês não assumiram namoro e ela não quer virar assunto.','social',[
  yes('Publicar um esclarecimento sem citar o nome dela','Você desmentiu o namoro publicamente sem identificar a garota. A postagem também deu visibilidade ao boato.','Jovem desmente boato de namoro nas redes',{reputacao:4,mental:-4,familia:2},7),
  yes('Pedir a remoção da foto em particular','Você falou com o perfil sem levar a conversa a público. O boato não virou anúncio de namoro.','Atleta pede retirada de foto em particular',{familia:5,disciplina:2,mental:-3}),
  yes('Ignorar a publicação','Você não comentou nem confirmou nada. O assunto ficou sem resposta.','Atleta não comenta boato de namoro',{disciplina:4,mental:-2,reputacao:-2}),
 ]),
 scene('mural-atleta','Um ex-jogador conhecido te convidou','Um ex-jogador respeitado na cidade vai visitar a escolinha. Ele chamou você para uma conversa com os alunos; a gravação é opcional.','social',[
  yes('Ir e aparecer no vídeo da escolinha','Você participou e autorizou a gravação. O encontro foi divulgado e ocupou parte da folga.','Ex-jogador recebe atleta da base em ação local',{reputacao:5,familia:4,fisico:-3},4),
  yes('Ajudar fora das câmeras','Você encontrou os alunos sem aparecer no vídeo. Ganhou proximidade com a comunidade, mas não a mesma exposição.','Jovem participa de ação local fora das câmeras',{familia:5,mental:3,fisico:-2}),
  yes('Recusar para manter o treino','Você agradeceu e não foi ao encontro. O treino seguiu como previsto.','Jovem mantém treino e não participa de encontro local',{disciplina:4,fisico:2,reputacao:-3}),
 ]),
]

export function rapidOpeningLife(c:Career):Event|undefined{
 if(c.mode!=='rapido'||c.decisionLimit!==17||c.completed||c.phase>1||c.year>1||
    c.pendingNews||c.pendingMarket||c.pendingFixture||c.pendingRoleDecision||c.pendingGoalMoment||
    c.history.some(item=>RAPID_LIFE_OPENERS.some(event=>event.title===item.title))||
    c.newsArchive?.some(item=>item.eventId.startsWith('rapido-vida-')))return
 // Same offer when returning to an undecided save, with varied openings between careers.
 return RAPID_LIFE_OPENERS[varietyHash(c.seed+'|vida-rapida-abertura')%RAPID_LIFE_OPENERS.length]
}

const adultParty=scene('festa-pos-jogo','A festa vai até de manhã','Um amigo chamou você para comemorar depois do jogo. O grupo quer virar a noite, mas amanhã tem recuperação no clube.','night',[
 yes('Aceitar e ficar até o fim','Você virou a noite com os amigos. A falta de descanso pesou na recuperação.','Noitada pesa na recuperação do jogador',{familia:5,fisico:-7,disciplina:-5}),
 yes('Ir só para cumprimentar os amigos','Você apareceu na comemoração e saiu cedo para recuperar as pernas.','Atleta passa rapidamente pela comemoração',{familia:4,mental:3,fisico:-2}),
 yes('Recusar e focar na recuperação','Você não saiu e priorizou a recuperação. Os amigos sentiram sua ausência.','Atleta abre mão de festa para descansar',{fisico:5,disciplina:4,familia:-3}),
])
const adultDate=scene('encontro-restaurante','Ela quer sair com você','Uma mulher com quem você já saiu algumas vezes chamou você para jantar. Ela quer saber se vocês vão continuar se conhecendo ou começar a namorar. A decisão fica entre vocês.','social',[
 yes('Aceitar e sair discretamente','Vocês jantaram em particular, sem anunciar um relacionamento.','Jogador mantém encontro em particular',{familia:6,mental:4,disciplina:-3}),
 {...yes('Aceitar e começar a namorar','Vocês jantaram e decidiram começar um namoro, sem anúncio público. Isso muda a sua vida pessoal, não o seu contrato.','Jogador começa namoro longe das câmeras',{familia:7,mental:3,disciplina:-4}),relationship:'namorando'},
 yes('Recusar o encontro','Você recusou com respeito. Não houve jantar nem relacionamento.','Jogador prefere não marcar encontro',{mental:3,disciplina:3,familia:-3}),
])
const starInvite=scene('famosa-premiacao','Uma atriz te convidou para a estreia','Uma atriz conhecida chamou você para a estreia de uma série. A produção quer fotos e entrevistas no tapete vermelho na véspera de um treino importante.','social',[
 yes('Aceitar e aparecer no tapete vermelho','Você foi à estreia e falou com a imprensa. O evento tomou parte do tempo de descanso.','Jogador aparece ao lado de atriz em estreia',{reputacao:7,mental:-3,fisico:-5},12),
 yes('Ir, mas recusar as entrevistas','Você assistiu à estreia sem passar pelo tapete vermelho. A visita foi mais discreta.','Atleta vai à estreia sem dar entrevistas',{familia:4,reputacao:2,fisico:-3},4),
 yes('Recusar o convite','Você agradeceu à atriz e não foi à estreia. Protegeu o descanso antes do treino.','Atleta recusa convite para estreia de série',{fisico:5,disciplina:4,reputacao:-3}),
])
export function rapidAdultLife(c:Career):Event[]{
 if(c.age<18)return []
 return [adultParty,...(!c.relationship||c.relationship==='solteiro'?[adultDate]:[]),
  ...(canGetCelebrityInvite(c)?[starInvite]:[])]
}
