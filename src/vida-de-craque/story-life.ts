import type { Dilemma, DilemmaTheme } from './dilemma-types.ts'
import type { Career, Choice, Event } from './engine.ts'

type StoryLifeEvent = Dilemma & { publicLife?: boolean }
type Effects = Choice['effects']
type LifeChoice = Choice & { fanImpact?:number; storyResult?:string }
type Extras = Partial<Pick<LifeChoice,'fame'|'money'|'readiness'|'coachTrust'|'agentTrust'|'relationship'|'visual'|'thread'|'fanImpact'|'storyResult'>>

const FAME_PUBLIC=75       // Faixa de fama 5/10; não depende de clube ou nacionalidade.
const FAME_PRESIDENT=120   // Faixa de fama 8/10.
const partnered=(c:Career)=>c.relationship==='namorando'||c.relationship==='casado'
const star=(c:Career)=>c.age>=18&&c.fame>=FAME_PUBLIC
const established=(c:Career)=>c.year>=3
const PRESIDENT='story-vida-publica-presidencia-pais'
export const STORY_LIFE_HIDDEN_EVENT='story-vida-publica-agenda-produtora'

// Texto publicado só depois de a escolha ser aplicada. Não é o que a opção promete.
const results:Record<string,string>={
 'Aparecer na campanha':'A campanha fictícia divulgou sua presença. Você ganhou projeção, mas a aparição ocupou parte da preparação e dividiu opiniões.',
 'Recusar o convite':'Você respondeu à mensagem recusando o convite. A preparação seguiu como planejada, e você abriu mão da exposição na campanha.',
 'Criticar o presidente em público':'Você criticou a declaração na entrevista. Funcionários repercutiram o apoio, mas a relação com a direção piorou.',
 'Não comentar a polêmica':'Você não entrou no debate. A rotina de trabalho foi preservada, embora parte do elenco esperasse seu apoio.',
 'Contrapor a diretoria em reunião interna':'Você levou os questionamentos à diretoria em particular. Os colegas valorizaram a posição e a reunião tomou parte do horário livre.',
 'Rebater com seus números':'Sua resposta com números voltou ao programa fictício. O debate deu exposição e tirou parte da concentração da próxima partida.',
 'Ficar em silêncio e trabalhar':'Você não respondeu ao programa e manteve a preparação no clube. A crítica continuou circulando sem uma réplica sua.',
 'Confrontar as críticas com palavras':'Você respondeu aos protestos verbalmente. A declaração aumentou a tensão e desgastou sua relação com a torcida.',
 'Pedir desculpas pela atuação do time':'O pedido foi recebido como um reconhecimento da fase ruim. Parte da torcida voltou a apoiar você, embora a cobrança pela próxima atuação aumentasse.',
 'Marcar um diálogo mediado pelo clube':'O clube mediou o diálogo. As partes saíram dispostas a conversar de novo e você perdeu parte do tempo de preparação.',
 'Aceitar a campanha de catálogo':'A marca fictícia pagou o cachê e divulgou a campanha de catálogo. As gravações tomaram parte dos horários de descanso.',
 'Recusar para proteger a agenda':'A peça publicitária seguiu sem você. Você preservou a recuperação e abriu mão do cachê e da exposição.',
 'Aceitar o encontro escondido':'O encontro veio a público nesta história fictícia. O acordo da relação foi rompido e o relacionamento terminou.',
 'Recusar e respeitar a relação':'O encontro não aconteceu. Seu relacionamento permaneceu como estava e você dispensou a exposição.',
 'Pedir correção com os registros do clube':'Os registros foram divulgados e o jornal fictício corrigiu a alegação. O tema voltou a circular por causa da retratação.',
 'Não responder à matéria':'Você manteve a rotina e não contestou a alegação falsa em público. A matéria continuou no ar.',
 'Processar o jornal no simulador':'A contestação foi iniciada dentro do jogo. Você gastou parte do caixa e da preparação; o simulador não declarou vencedor.',
 'Ver a apresentação inteira':'Você ficou até o fim da apresentação. Seu amigo valorizou a presença, mas você voltou mais tarde na véspera do treino.',
 'Mandar apoio e acompanhar de longe':'Você acompanhou à distância e manteve a hora de dormir. Seu amigo agradeceu a mensagem e sentiu falta da companhia.',
 'Ir só na abertura do show':'Você acompanhou a abertura e saiu antes do encerramento. O amigo gostou da presença, mas a saída apressada atrapalhou seu descanso.',
 'Acompanhar a cerimônia':'Você acompanhou a conquista da família. A sessão técnica opcional seguiu sem você.',
 'Manter a sessão e ajudar por chamada':'A sessão técnica aconteceu como planejado. Você participou da cerimônia por chamada, mas a família sentiu sua falta.',
 'Contribuir com parte do conserto':'Seu dinheiro entrou na reforma. A comunidade ganhou condições de iniciar o conserto mais cedo, e seu saldo diminuiu.',
 'Organizar uma visita com a comunidade':'A visita colocou a reforma em evidência. Sua folga ficou mais curta e a preparação sentiu a diferença.',
 'Ajudar apenas na divulgação':'A divulgação alcançou novos interessados. Você seguiu com a mesma agenda e não participou da visita esperada por parte do bairro.',
 'Pedir retirada e conversar em particular':'A loja retirou a coleção após a conversa. Você protegeu o apelido sem coletiva, mas houve reação de parte dos fãs.',
 'Transformar a coleção em parceria autorizada':'A coleção ganhou autorização e você recebeu pelo acordo. As tarefas de aprovação ocuparam parte da rotina.',
 'Deixar passar sem autorizar nova coleção':'A coleção atual continuou circulando sem nova autorização. Você evitou atrasar os treinos, mas a questão não foi resolvida com o empresário.',
 'Pedir uma versão sem o colega':'Foi publicada só a parte que o colega autorizava. O vídeo ficou mais curto e a edição tomou parte do seu tempo.',
 'Pedir que ninguém publique':'O vídeo ficou privado e o colega não foi exposto. Seu parente sentiu falta de uma versão que pudesse compartilhar.',
 'Fazer o curso inteiro agora':'As aulas deram novas formas de ler o jogo. O horário noturno reduziu a recuperação e parte do tempo em casa.',
 'Pedir acesso só às aulas gravadas':'Você absorveu a parte teórica sem perder as noites de descanso. As análises ao vivo ficaram de fora.',
 'Autorizar apenas suas próprias imagens':'O documentário usou só os materiais que você autorizou. A família ficou fora das gravações e o alcance foi menor.',
 'Convidar a família para decidir em conjunto':'A família discutiu o material antes de liberar qualquer trecho. A estreia atrasou e as escolhas ficaram mais equilibradas.',
 'Recusar para manter a história privada':'O material de infância ficou com a família. O documentário seguiu sem sua participação.',
 'Apresentar o projeto a contatos do clube':'Os contatos abriram espaço para sua amiga retomar os treinos. Você assumiu mais uma responsabilidade na semana.',
 'Ajudar com horários e manter seu treino':'Você ajudou a organizar horários sem alterar seus treinos. O acesso da sua amiga levou mais tempo para se resolver.',
 'Ajudar discretamente e respeitar o pedido':'O campeonato ganhou apoio sem expor o torcedor. Sua participação ocupou parte do dia livre.',
 'Encaminhar o projeto à equipe social do clube':'A equipe social recebeu o pedido e avaliou como acompanhar a atividade. Você manteve sua recuperação e ficou fora da organização direta.',
 'Pedir a revisão da legenda com o clube':'O clube publicou a legenda corrigida. A revisão recuperou parte da confiança do grupo, embora a versão antiga ainda circulasse.',
 'Gravar uma nova explicação em vídeo':'Seu vídeo esclareceu o trecho, mas levantou mais uma rodada de comentários e tirou tempo da preparação.',
 'Conversar só com os colegas':'O elenco ouviu sua versão em particular e a relação melhorou. A legenda pública continuou fora do seu controle.',
 'Doar a camisa da sua estreia':'A camisa entrou no leilão e atraiu atenção para a campanha. Você não guardou a lembrança da estreia.',
 'Oferecer uma camisa atual e um encontro':'A nova camisa entrou no leilão. Você preservou a lembrança da estreia, mas o encontro encurtou seu descanso.',
}
function action(label:string,description:string,headline:string,effects:Effects,extras:Extras={}):LifeChoice{
 return {label,description,headline,effects,storyResult:results[label],...extras}
}
const scene=(id:string,data:Omit<StoryLifeEvent,'id'>):StoryLifeEvent=>({id:'story-vida-publica-'+id,...data})
const presidentChoices=[
 action('Aparecer na campanha','A participação dá projeção nacional, mas a aparição ocupa tempo de treino e de família e pode dividir a torcida.','Atleta aparece em campanha presidencial fictícia',{reputacao:-4,mental:-5,familia:-3}, {fame:18,readiness:-7,coachTrust:-7,visual:'social'}),
 action('Recusar o convite','Você protege a preparação e o tempo em família, mas abre mão da exposição e decepciona quem esperava ver você na campanha.','Atleta recusa convite de campanha presidencial fictícia',{disciplina:6,familia:3,reputacao:-3},{readiness:4,coachTrust:3,visual:'career'}),
]

export const STORY_LIFE_EVENTS:readonly StoryLifeEvent[]=[
 scene('presidencia-pais',{
  title:'Candidato à Presidência mandou mensagem',category:'imagem',theme:'amizades',minAge:18,visual:'social',publicLife:true,
  when:c=>c.fame>=FAME_PRESIDENT,
  story:'Um candidato fictício à Presidência convida você a aparecer na campanha. É uma escolha do jogo, sem partidos nem candidatos reais.',
  choices:presidentChoices,
 }),
 scene('presidente-clube',{
  title:'A polêmica chegou à presidência do clube',category:'imagem',theme:'vestiario',minAge:18,visual:'career',publicLife:true,when:established,
  story:'Nesta história fictícia, declarações do presidente do clube sobre os funcionários geraram mal-estar. A imprensa quer ouvir o elenco. Os colegas também querem saber como você vai se posicionar.',
  choices:[
   action('Criticar o presidente em público','Você mostra solidariedade aos funcionários e ganha visibilidade, mas piora a relação com quem dirige o clube.','Atleta critica declaração da diretoria em polêmica fictícia',{reputacao:6,mental:-4,disciplina:-2},{fame:8,coachTrust:-5,fanImpact:3,visual:'social'}),
   action('Não comentar a polêmica','Fica mais fácil cumprir a rotina, mas parte do elenco entende seu silêncio como falta de apoio.','Atleta evita comentar a polêmica da diretoria',{disciplina:5,reputacao:-3,familia:-2},{readiness:2,fanImpact:-2,visual:'rest'}),
   action('Contrapor a diretoria em reunião interna','Você defende os funcionários sem jogar a discussão na imprensa. A conversa fortalece o vestiário, mas cobra tempo e preparo.','Atleta leva divergência com a diretoria a reunião interna',{mental:5,reputacao:3,fisico:-3},{coachTrust:4,readiness:-2,fanImpact:2,visual:'career'}),
  ],
 }),
 scene('jornalista-debate',{
  title:'Um jornalista diminui sua fase no futebol',category:'imagem',theme:'vestiario',minAge:18,visual:'social',publicLife:true,when:c=>c.year>=2,
  story:'Um comentarista diz em um programa fictício que sua boa fase não se sustenta em jogo grande. No treino seguinte, pedem uma resposta.',
  choices:[
   action('Rebater com seus números','Você dá sua versão e conquista atenção, mas alimentar o debate reduz o foco no próximo jogo.','Atleta responde a comentarista com os próprios números',{reputacao:5,mental:-3,fisico:-2},{fame:6,readiness:-3,visual:'social'}),
   action('Ficar em silêncio e trabalhar','Você evita aumentar a discussão e prepara a partida, mas a versão do comentarista segue sem resposta.','Atleta evita réplica e mantém a preparação',{disciplina:6,mental:3,reputacao:-2},{readiness:4,visual:'training'}),
  ],
 }),
 scene('organizada',{
  title:'A organizada quer ouvir você',category:'imagem',theme:'vestiario',minAge:18,visual:'career',publicLife:true,
  when:c=>established(c)&&(c.fanAffinity??50)<=70,
  story:'Um grupo de torcedores protesta verbalmente do lado de fora do treino. Eles criticam a postura do elenco e pedem uma conversa. A segurança mantém a distância e a situação é só verbal.',
  choices:[
   action('Confrontar as críticas com palavras','Você mostra firmeza, mas o tom duro faz parte da torcida se afastar e aumenta a pressão.','Resposta dura do atleta acirra debate com a organizada',{disciplina:3,reputacao:-5,mental:-4},{fame:6,coachTrust:-3,fanImpact:-7,visual:'social'}),
   action('Pedir desculpas pela atuação do time','Reconhecer a frustração ajuda a recuperar apoio. Você assume parte da cobrança e chama atenção para sua próxima atuação.','Atleta pede desculpas e reconhece frustração da torcida',{reputacao:5,disciplina:3,mental:-3},{coachTrust:2,fanImpact:5,visual:'social'}),
   action('Marcar um diálogo mediado pelo clube','A conversa estruturada melhora a relação com os torcedores e a comissão, mas ocupa parte da preparação.','Clube organiza conversa entre atleta e representantes da torcida',{reputacao:4,mental:3,fisico:-2},{coachTrust:4,readiness:-2,fanImpact:8,visual:'career'}),
  ],
 }),
 scene('marca-cuecas',{
  title:'Uma marca de cuecas quer você no catálogo',category:'imagem',theme:'contrato',minAge:18,visual:'fashion',publicLife:true,when:star,
  story:'A fictícia Linha de Base propõe uma campanha esportiva de cuecas com fotos de catálogo. Os ensaios cairiam em dias de recuperação.',
  choices:[
   action('Aceitar a campanha de catálogo','O cachê e a exposição ajudam a carreira comercial, mas os ensaios reduzem seu tempo de descanso.','Atleta fecha campanha de catálogo com marca fictícia',{reputacao:4,fisico:-5,familia:-2},{money:14000,fame:10,readiness:-3,visual:'fashion'}),
   action('Recusar para proteger a agenda','Treino e descanso ganham espaço, mas você perde a principal oportunidade comercial desta rodada.','Atleta dispensa campanha de catálogo para preservar a rotina',{disciplina:5,fisico:3,reputacao:-3},{readiness:3,visual:'rest'}),
  ],
 }),
 scene('trair-relacao',{
  title:'Um encontro que colocaria seu relacionamento em risco',category:'pessoal',theme:'familia',minAge:18,visual:'fashion',publicLife:true,
  when:c=>star(c)&&partnered(c),
  story:'Uma modelo adulta, personagem fictícia, chama você para um encontro. Sua relação atual é exclusiva e vocês não combinaram sair com outras pessoas.',
  choices:[
   action('Aceitar o encontro escondido','Você escolhe quebrar o acordo da relação. Se a história vier à tona, seu relacionamento e seu apoio fora de campo saem abalados.','Encontro vem a público e atleta termina o relacionamento',{reputacao:-6,familia:-11,mental:-5},{fame:5,relationship:'solteiro',readiness:-4,visual:'fashion'}),
   action('Recusar e respeitar a relação','Você preserva o acordo e o apoio em casa, mas abre mão da exposição de circular com uma pessoa conhecida.','Atleta recusa encontro e mantém seu relacionamento',{familia:7,disciplina:4,reputacao:-2},{readiness:2,visual:'home'}),
  ],
 }),
 scene('jornal-inventa',{
  title:'Um jornal inventou uma falta sua ao treino',category:'imagem',theme:'vestiario',minAge:18,visual:'social',publicLife:true,when:c=>c.year>=2,
  story:'Um jornal fictício publicou que você faltou sem avisar. Seus registros de presença contradizem a matéria. Você pode pedir correção, não responder ou contestar a publicação no simulador.',
  choices:[
   action('Pedir correção com os registros do clube','A nota com os registros ajuda a recuperar credibilidade, mas o assunto volta a circular.','Atleta contesta matéria fictícia com os registros de treino',{reputacao:7,mental:-3},{fame:3,coachTrust:3,fanImpact:4,visual:'social'}),
   action('Não responder à matéria','Você preserva a preparação e evita uma discussão pública, mas o boato segue sem correção.','Atleta opta pelo silêncio diante de matéria contestada',{disciplina:5,mental:3,reputacao:-5},{readiness:3,fanImpact:-3,visual:'rest'}),
   action('Processar o jornal no simulador','Você abre uma disputa no jogo, sem promessa de vitória. A reação dá visibilidade, mas exige tempo e dinheiro.','Atleta abre disputa contra jornal fictício no simulador',{reputacao:4,mental:-6},{money:-1200,fame:7,readiness:-3,fanImpact:-1,visual:'career'}),
  ],
 }),
 scene('agenda-produtora',{
  title:'Uma produtora quer fechar sua agenda',category:'pessoal',theme:'contrato',minAge:18,visual:'career',when:c=>c.year>=2&&c.money>=1500,
  story:'Uma produtora convida você para abrir um evento esportivo da cidade. A apresentação cabe entre dois treinos e a organização promete um cachê. Seu empresário está com outros contratos em análise.',
  choices:[
   {label:'Confirmar a participação',description:'Você reserva o horário e combina sua presença na abertura do evento.',effects:{reputacao:3,familia:-2},visual:'career'},
   {label:'Deixar o empresário conferir primeiro',description:'Você espera a conferência, mesmo que o horário possa ser dado a outro convidado.',effects:{disciplina:4,reputacao:-2},visual:'career'},
   {label:'Agradecer e manter a agenda do clube',description:'O treino tem prioridade e você deixa passar essa oportunidade de aparecer.',effects:{disciplina:4,reputacao:-3},readiness:2,visual:'rest'},
  ],
 }),
 scene('amigo-estreia',{
  title:'Seu amigo precisa de público no primeiro show',category:'pessoal',theme:'amizades',minAge:17,visual:'home',
  story:'Um amigo de infância vai fazer a primeira apresentação musical dele. Ele quer você na plateia, mas o retorno seria tarde na véspera de um treino físico.',
  choices:[
   action('Ver a apresentação inteira','Você fortalece a amizade e ganha confiança fora do clube, mas perde descanso antes do treino.','Atleta assiste à estreia musical de amigo de infância',{familia:6,mental:2,fisico:-4},{readiness:-4,visual:'home'}),
   action('Mandar apoio e acompanhar de longe','Você preserva o horário de descanso. Seu amigo recebe o apoio, mas sente falta da sua presença.','Atleta apoia amigo sem sair da rotina de treino',{disciplina:5,familia:-2},{readiness:2,visual:'rest'}),
   action('Ir só na abertura do show','Você aparece para dar força, mas sai antes do encerramento e perde parte de duas programações.','Atleta concilia abertura do show e preparação no clube',{familia:4,mental:-2},{readiness:-1,visual:'home'}),
  ],
 }),
 scene('familia-premiacao',{
  title:'A cerimônia da sua família mudou de horário',category:'pessoal',theme:'familia',minAge:16,visual:'home',
  story:'Uma pessoa da família receberá um prêmio que esperava há anos. A cerimônia foi antecipada e bate com uma sessão técnica opcional do clube.',
  choices:[
   action('Acompanhar a cerimônia','A família valoriza sua presença, mas você perde uma oportunidade de corrigir detalhes técnicos.','Atleta acompanha premiação de familiar antes da rodada',{familia:7,mental:2,talento:-3},{visual:'home'}),
   action('Manter a sessão e ajudar por chamada','Você aproveita o trabalho individual, mas a falta na cerimônia pesa em casa.','Atleta concilia treino técnico e apoio à família à distância',{talento:5,disciplina:2,familia:-4},{coachTrust:2,visual:'training'}),
  ],
 }),
 scene('projeto-quadra',{
  title:'A quadra da infância precisa de apoio',category:'pessoal',theme:'amizades',minAge:18,visual:'home',when:c=>c.money>=2000,
  story:'Um projeto do bairro onde você treinava quer reformar a quadra. Você pode bancar parte do conserto, organizar uma visita ou apoiar a divulgação.',
  choices:[
   action('Contribuir com parte do conserto','A ajuda agiliza a reforma e fortalece seu vínculo com a comunidade, mas diminui o dinheiro guardado.','Atleta contribui para reforma de quadra comunitária',{reputacao:6,familia:3,mental:-2},{money:-2000,visual:'home'}),
   action('Organizar uma visita com a comunidade','Sua presença movimenta o projeto, mas custa uma parte do descanso da semana.','Atleta volta à quadra da infância para apoiar projeto',{reputacao:4,familia:4,fisico:-3},{readiness:-3,visual:'home'}),
   action('Ajudar apenas na divulgação','Você amplia o alcance sem mexer na agenda, mas quem esperava ajuda presencial se frustra.','Atleta divulga reforma da quadra sem sair da rotina',{disciplina:4,reputacao:3,familia:-3},{readiness:1,visual:'social'}),
  ],
 }),
 scene('apelido-camisetas',{
  title:'Seu apelido apareceu em camisetas de fãs',category:'imagem',theme:'contrato',minAge:18,visual:'career',publicLife:true,
  when:c=>c.fame>=30,
  story:'Uma pequena loja começou a usar seu apelido em uma coleção. O empresário pergunta se você quer pedir que retire, conversar sobre parceria ou deixar passar.',
  choices:[
   action('Pedir retirada e conversar em particular','Você protege seu nome sem exposição pública. Parte dos torcedores, que já comprou a peça, acha a decisão dura.','Atleta pede retirada de coleção com seu apelido',{disciplina:5,mental:3,reputacao:-4},{agentTrust:4,visual:'career'}),
   action('Transformar a coleção em parceria autorizada','O acordo traz renda e aproxima os fãs, mas você ocupa tempo aprovando e divulgando as peças.','Atleta transforma coleção independente em parceria',{reputacao:5,fisico:-3,mental:-2},{money:3500,fame:3,readiness:-2,visual:'fashion'}),
   action('Deixar passar sem autorizar nova coleção','Você segue a preparação e evita atrito com o público, mas perde controle da campanha atual.','Atleta não amplia disputa sobre camisetas de fãs',{disciplina:4,reputacao:2,mental:-4},{agentTrust:-3,visual:'rest'}),
  ],
 }),
 scene('video-vestiario',{
  title:'Um parente quer postar seu dia no clube',category:'pessoal',theme:'familia',minAge:17,visual:'home',
  story:'Um parente gravou parte da sua chegada ao clube e quer mostrar o vídeo aos amigos. Um colega que aparece pediu para não sair em vídeos.',
  choices:[
   action('Pedir uma versão sem o colega','Você respeita a privacidade do colega e preserva a relação com a família, mas precisa dedicar tempo à edição.','Atleta ajusta vídeo para preservar a privacidade no clube',{familia:5,disciplina:3,fisico:-2},{coachTrust:2,readiness:-1,visual:'home'}),
   action('Pedir que ninguém publique','Você evita qualquer desconforto no elenco, mas seu parente fica chateado por perder a lembrança pública.','Atleta evita publicação de vídeo gravado na chegada ao treino',{disciplina:6,familia:-4},{coachTrust:4,visual:'career'}),
  ],
 }),
 scene('curso-analise',{
  title:'Abriu uma turma de análise de jogo à noite',category:'pessoal',theme:'campo',minAge:18,visual:'career',
  story:'A turma aprende a organizar lances e ler ajustes táticos. As aulas caem na mesma janela em que você costuma descansar ou ficar em casa.',
  choices:[
   action('Fazer o curso inteiro agora','Seu repertório e sua leitura melhoram, mas as aulas tomam noites de descanso.','Atleta investe em curso de leitura tática fora de campo',{mental:6,talento:4,fisico:-4,familia:-2},{readiness:-3,visual:'training'}),
   action('Pedir acesso só às aulas gravadas','Você mantém a preparação e aprende por conta própria, mas não participa das análises ao vivo.','Atleta estuda tática no próprio ritmo',{mental:4,disciplina:3,talento:-1},{readiness:2,visual:'career'}),
  ],
 }),
 scene('arquivo-infancia',{
  title:'Um documentário pede suas imagens da infância',category:'imagem',theme:'familia',minAge:18,visual:'home',when:c=>c.fame>=30,
  story:'Uma equipe fictícia quer contar como você chegou ao profissional. O material inclui familiares e colegas que nunca pediram exposição.',
  choices:[
   action('Autorizar apenas suas próprias imagens','Você conta sua história sem comprometer a privacidade da família, mas a produção perde parte do alcance.','Atleta autoriza só o próprio material em documentário',{reputacao:4,familia:4,mental:-2},{fame:3,visual:'home'}),
   action('Convidar a família para decidir em conjunto','A conversa leva tempo e pode atrasar a estreia, mas as pessoas participam das escolhas.','Família participa da decisão sobre documentário de atleta',{familia:7,mental:2,fisico:-2},{readiness:-2,visual:'home'}),
   action('Recusar para manter a história privada','Você preserva sua vida particular e evita entrevistas, mas perde uma chance de falar com novos torcedores.','Atleta mantém arquivo da infância fora de documentário',{disciplina:5,familia:3,reputacao:-3},{visual:'rest'}),
  ],
 }),
 scene('ajuda-amiga-atleta',{
  title:'Uma amiga do esporte busca espaço de treino',category:'pessoal',theme:'amizades',minAge:16,visual:'home',
  story:'Uma amiga de outra modalidade perdeu acesso à quadra em que treinava. Você pode apresentar o projeto a conhecidos ou ajudar na organização de horários.',
  choices:[
   action('Apresentar o projeto a contatos do clube','Isso abre portas e fortalece a amizade, mas vira uma responsabilidade a mais na sua semana.','Atleta conecta amiga de outra modalidade a projeto esportivo',{familia:6,reputacao:4,mental:-4},{agentTrust:2,visual:'career'}),
   action('Ajudar com horários e manter seu treino','Você oferece apoio prático sem misturar seu nome com o clube, mas a solução demora mais.','Atleta ajuda na organização de treinos de outra modalidade',{disciplina:4,familia:3,reputacao:-2},{readiness:2,visual:'home'}),
  ],
 }),
 scene('voz-selecionada',{
  title:'Um torcedor pede ajuda fora dos holofotes',category:'pessoal',theme:'amizades',minAge:16,visual:'home',
  story:'Depois de um treino aberto, um torcedor pede apoio para manter um campeonato amador inclusivo. A princípio ele prefere que a campanha não use seu rosto.',
  choices:[
   action('Ajudar discretamente e respeitar o pedido','Você fortalece o projeto sem usar o encontro como publicidade, mas o compromisso ocupa parte da folga.','Atleta apoia campeonato comunitário sem expor participantes',{familia:6,mental:3,fisico:-3},{readiness:-2,visual:'home'}),
   action('Encaminhar o projeto à equipe social do clube','Você mantém o horário de recuperação e ajuda a encontrar uma estrutura, mas não acompanha a atividade de perto.','Atleta encaminha campeonato amador à área social do clube',{disciplina:5,reputacao:3,familia:-2},{coachTrust:2,visual:'career'}),
  ],
 }),
 scene('entrevista-tradutor',{
  title:'A tradução da entrevista mudou seu sentido',category:'imagem',theme:'vestiario',minAge:18,visual:'social',publicLife:true,when:c=>c.year>=2&&c.fame>=25,
  story:'Uma entrevista sua circulou em tradução. Um trecho virou uma crítica aos companheiros que você não pretendia fazer. O clube pergunta se você quer revisar a legenda ou gravar outra resposta.',
  choices:[
   action('Pedir a revisão da legenda com o clube','Você corrige o sentido sem uma nova coletiva; a revisão toma tempo e não chega a todo mundo.','Atleta revisa tradução que gerou ruído no elenco',{mental:5,reputacao:3,fisico:-2},{coachTrust:3,visual:'career'}),
   action('Gravar uma nova explicação em vídeo','Você alcança quem só viu o trecho antigo, mas a resposta mantém o assunto nos holofotes.','Atleta grava explicação após erro de tradução',{reputacao:6,mental:-4},{fame:6,readiness:-2,visual:'social'}),
   action('Conversar só com os colegas','A relação no elenco melhora, mas quem viu a legenda não ouve sua correção.','Atleta esclarece tradução com elenco sem nova entrevista',{disciplina:5,familia:3,reputacao:-4},{coachTrust:4,visual:'career'}),
  ],
 }),
 scene('colecao-solidaria',{
  title:'Um leilão de camisas precisa de reposição',category:'pessoal',theme:'amizades',minAge:17,visual:'career',
  story:'A organização de um leilão solidário perdeu parte das doações e pede uma camisa que você gostaria de guardar como lembrança.',
  choices:[
   action('Doar a camisa da sua estreia','O item dá visibilidade à campanha e agrada à comunidade, mas você abre mão de uma peça importante da sua história.','Camisa da estreia do atleta vira peça de leilão solidário',{reputacao:6,familia:4,mental:-3},{visual:'career'}),
   action('Oferecer uma camisa atual e um encontro','Você preserva sua lembrança e segue ajudando, mas o encontro reduz o tempo de descanso.','Atleta oferece nova peça para leilão e participa de encontro',{familia:5,reputacao:3,fisico:-3},{readiness:-2,visual:'home'}),
  ],
 }),
]

const byId=new Map(STORY_LIFE_EVENTS.map(event=>[event.id,event]))
export const storyLifeTheme=(id:string):DilemmaTheme|undefined=>byId.get(id)?.theme

export function presidentialSide(seed:number):'esquerda'|'direita'{
 const mixed=(Math.imul((seed>>>0)^0xc21c86b7,0x85ebca6b)>>>0)
 return (mixed>>>31)===0?'esquerda':'direita'
}

function materialize(c:Career,event:StoryLifeEvent):StoryLifeEvent{
 if(event.id!==PRESIDENT)return event
 const side=presidentialSide(c.seed)
 return {...event,story:'Um candidato fictício à Presidência, de '+side+', mandou uma mensagem convidando você a aparecer na campanha. A agenda é perto de um treino importante. A história não usa partidos ou candidatos reais.'}
}

export function storyLifeEligible(c:Career,ready?:(event:Event)=>boolean):StoryLifeEvent[]{
 if(c.completed)return []
 const titles=new Set(c.history.map(item=>item.title))
 const ids=new Set((c.newsArchive??[]).map(item=>item.eventId))
 if(c.pendingNews)ids.add(c.pendingNews.eventId)
 return STORY_LIFE_EVENTS
  .filter(event=>!titles.has(event.title)&&!ids.has(event.id)&&c.age>=(event.minAge??0)&&c.age<=(event.maxAge??99)&&
   (event.when?.(c)??true)&&(ready?.(event)??true))
  .map(event=>materialize(c,event))
}

// Nunca use os valores abaixo na ficha de previsão: a revelação vem no resultado da escolha.
export function storyLifeResolveChoice(c:Career,event:Event,choice:Choice):LifeChoice{
 if(event.id!==STORY_LIFE_HIDDEN_EVENT)return choice
 if(choice.label==='Confirmar a participação'){
  return {...choice,
   storyResult:'O evento não existia. Você perdeu o custo da preparação e do deslocamento, e a viagem atrapalhou sua rotina. O clube orientou você a registrar a ocorrência.',
   headline:'Atleta descobre golpe depois de confirmar presença em evento fictício',
   effects:{reputacao:-3,mental:-6,fisico:-2},money:-Math.min(1500,c.money),readiness:-4}
 }
 if(choice.label==='Deixar o empresário conferir primeiro'){
  return {...choice,
   storyResult:'Seu empresário confirmou que o evento não existia. Você não perdeu dinheiro; a espera custou apenas o horário reservado.',
   headline:'Empresário descobre golpe fictício e evita prejuízo para o atleta',
   effects:{disciplina:5,mental:3,reputacao:-2},agentTrust:5}
 }
 return {...choice,
  storyResult:'O clube avisou depois que o evento não existia. Como não participou, você não perdeu dinheiro nem alterou o treino.',
  headline:'Clube alerta atleta sobre convite falso após recusa'}
}

