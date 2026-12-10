import type { Choice } from './engine.ts'
import type { Dilemma } from './dilemma-types.ts'

const choice=(label:string,description:string,effects:Choice['effects'],details:Partial<Choice>={}):Choice=>
 ({label,description,effects,...details})
const life=(theme:'familia'|'amizades',id:string,title:string,story:string,choices:Choice[],rules:Partial<Pick<Dilemma,'minAge'|'maxAge'|'when'>>={}):Dilemma=>
 ({id:'dil-'+id,title,story,choices,theme,category:'pessoal',visual:'home',...rules})

export const LIFE_DILEMMAS:Dilemma[]=[
 life('familia','familia-critica-clube','Desabafo da família ganha as redes',
  'Após um jogo em que você teve menos espaço do que esperava, alguém da sua família publica que o clube não respeita seu trabalho. A postagem circula entre torcedores e chega à comissão. O que você faz?',[
   choice('Ficar do lado da minha família','Você mostra apoio em público, mas endurece o clima com o treinador.',{familia:9,reputacao:-6,mental:-3},{visual:'social',coachTrust:-8,fame:5,thread:'familia',headline:'Atleta apoia desabafo da família e aumenta atrito com a comissão'}),
   choice('Defender o clube na entrevista','A comissão vê lealdade, mas quem fez o desabafo se sente deixado de lado.',{disciplina:4,familia:-9,reputacao:2},{visual:'career',coachTrust:7,thread:'familia',headline:'Atleta toma partido do clube após crítica pública de familiar'}),
   choice('Mediar longe dos holofotes','Você conversa com a família e a direção separadamente. O assunto toma tempo do treino, mas abre espaço para um acordo.',{familia:4,mental:3,talento:-2},{visual:'home',readiness:-2,coachTrust:2,thread:'familia',headline:'Atleta procura família e direção para baixar a temperatura da crise'}),
  ],{minAge:17}),
 life('familia','trajeto-base','A última van não espera',
  'A van de volta para casa sai quinze minutos antes do fim do treino. Sua família não tem como buscar você todos os dias.',[
   choice('Revezar caronas com outra família','Você fica em todos os treinos, mas passa a depender do horário de outras pessoas.',{disciplina:6,talento:3,mental:-4},{visual:'career',coachTrust:3}),
   choice('Fazer parte do treino em outro horário','Você ganha previsibilidade, mas deixa de participar do coletivo no fim da atividade.',{mental:6,familia:3,talento:-3},{visual:'training',coachTrust:-2}),
   choice('Usar a ajuda de custo no transporte','Você ganha autonomia para treinar até o fim, mas sobra menos dinheiro.',{disciplina:4,mental:2,familia:-2},{visual:'home',money:-600,readiness:2}),
  ],{maxAge:19}),
 life('familia','cerimonia-escolar','Formatura no dia da viagem',
  'Seu irmão vai se formar. A cerimônia começa pouco antes da saída do ônibus para uma partida fora.',[
   choice('Ir à entrega do diploma e viajar depois','Sua presença importa para a família, mas você chega mais cansado à concentração.',{familia:8,fisico:-4,disciplina:-2},{visual:'trophy',coachTrust:-3,readiness:-5}),
   choice('Pedir lugar na primeira fila por vídeo','Você acompanha um pedaço sem atrasar o time, mas não divide a noite de perto.',{familia:3,disciplina:4,mental:-2},{visual:'home',readiness:2}),
   choice('Organizar uma comemoração na volta','Você preserva a preparação e assume o trabalho de juntar a família depois.',{mental:3,disciplina:5,familia:-3},{visual:'career',money:-400,coachTrust:2}),
  ],{minAge:16,maxAge:26}),
 life('familia','renda-irregular','O mês apertou em casa',
  'A renda da família caiu. Um parente pede ajuda para as despesas, mas você acabou de começar a guardar dinheiro para morar perto do treino.',[
   choice('Cobrir as despesas deste mês','Você alivia o aperto em casa e adia sua própria reserva.',{familia:9,mental:-4},{visual:'home',money:-2800}),
   choice('Combinar um valor fixo por três meses','A ajuda fica previsível para os dois lados, mas pede uma conversa que ninguém queria ter.',{familia:4,disciplina:5,mental:-2},{visual:'career',money:-1100}),
   choice('Manter a reserva e ajudar na busca por renda','Você protege seu plano e dá apoio de outro jeito, mas a família queria ajuda imediata.',{disciplina:6,mental:2,familia:-6},{visual:'home',readiness:-2}),
  ],{minAge:18}),
 life('familia','cuidado-rotina','Sem quem cuide durante a tarde',
  'A pessoa que costuma ficar com a criança da família não pode mais ajudar. Alguns dias coincidem com suas folgas de recuperação.',[
   choice('Assumir duas tardes por semana','Sua presença ajuda a casa, mas duas tardes deixam de ser só de descanso.',{familia:8,mental:2,fisico:-5},{visual:'home',readiness:-3}),
   choice('Organizar uma escala com parentes','A rotina fica dividida; nem todos conseguem o horário que preferiam.',{familia:4,disciplina:5,mental:-3},{visual:'career',readiness:1}),
   choice('Pagar parte de uma solução local','Você preserva o descanso, mas aumenta os gastos e participa menos.',{fisico:4,disciplina:2,familia:-3},{visual:'rest',money:-2200}),
  ],{minAge:22,when:c=>c.stats.familia>=35}),
 life('familia','negocio-sem-rosto','A família quer abrir uma padaria',
  'Um familiar planeja abrir uma padaria e quer saber se você participa. Ele pede uma resposta antes de acertar o aluguel.',[
   choice('Ajudar na montagem sem pôr meu nome','Você oferece tempo e apoio sem misturar sua imagem com o negócio.',{familia:7,mental:3,fisico:-4},{visual:'home',readiness:-3}),
   choice('Ceder minha imagem para a inauguração','O negócio ganha atenção, mas mensagens e pedidos passam a chegar pela sua conta.',{familia:5,reputacao:5,mental:-5},{visual:'social',fame:5}),
   choice('Recusar sociedade e ajudar só no fim de semana','Você põe limites na parceria, mas decepciona quem contava com seu envolvimento financeiro.',{disciplina:5,mental:3,familia:-5},{visual:'career'}),
  ],{minAge:20}),
 life('familia','mudar-de-cidade','A mudança que divide a casa',
  'Sua família cogita se mudar para acompanhar você. Uma pessoa teria de sair do emprego de que gosta para fazer isso.',[
   choice('Incentivar a mudança agora','A proximidade ajuda na adaptação, mas a responsabilidade pela decisão pesa.',{familia:8,mental:-5},{visual:'home',money:-1800}),
   choice('Testar visitas longas antes de decidir','Você mantém as duas opções abertas, mas viajar para visitar a família rouba parte das folgas.',{familia:4,disciplina:4,fisico:-3},{visual:'career',readiness:-2}),
   choice('Apoiar a permanência na outra cidade','Você respeita a carreira de quem ficaria para trás, mas sente a distância na rotina.',{mental:4,disciplina:3,familia:-4},{visual:'rest'}),
  ],{minAge:18}),
 life('familia','arquivo-de-casa','As primeiras imagens da carreira',
  'Um familiar encontra gravações do seu primeiro torneio e quer digitalizá-las. Um perfil de torcedores também pede acesso ao material.',[
   choice('Publicar só um trecho combinado','Você mostra a origem sem expor tudo, mas ainda precisa lidar com a atenção nas redes.',{reputacao:6,familia:4,mental:-3},{visual:'social',fame:6}),
   choice('Guardar o material para a família','Vocês preservam a lembrança sem exposição, mas abrem mão de contar a história ao público.',{familia:6,mental:3,reputacao:-2},{visual:'home'}),
   choice('Doar cópias para o memorial do bairro','A comunidade ganha um registro. Você investe tempo de folga para organizar o acervo.',{reputacao:4,familia:4,fisico:-3},{visual:'trophy',money:-450,readiness:-1}),
  ],{minAge:26,when:c=>c.fame>=15}),
 life('familia','filho-no-futebol','Seu sobrenome na peneira',
  'Uma criança da família quer jogar na base e pede que você a indique. O clube teme que qualquer convite pareça favorecimento.',[
   choice('Acompanhar uma avaliação aberta','A família se sente apoiada, mas o passeio cai no dia de recuperação.',{familia:7,disciplina:3,fisico:-4},{visual:'training',readiness:-3}),
   choice('Pedir uma indicação transparente ao clube','Você tenta abrir uma porta sem pedir vaga, mas vira assunto nos corredores.',{familia:6,reputacao:-4,mental:-2},{visual:'career',coachTrust:-2}),
   choice('Procurar um projeto longe do seu clube','Você preserva a independência dela, mas frustra quem sonhava com a sua camisa.',{mental:5,disciplina:4,familia:-4},{visual:'home'}),
  ],{minAge:25}),
 life('familia','mudanca-sem-volta','A casa da infância vai mudar de mãos',
  'Seus parentes precisam esvaziar a casa em que você cresceu. A entrega das chaves coincide com uma semana carregada no clube.',[
   choice('Reservar uma tarde para me despedir','Você compartilha a despedida, mas troca uma sessão extra de treino por tempo em casa.',{familia:8,mental:4,talento:-3},{visual:'home',readiness:-2}),
   choice('Separar poucas lembranças por chamada','Você segue sua rotina e preserva alguns objetos. A despedida acontece à distância.',{disciplina:5,mental:2,familia:-3},{visual:'career',readiness:2}),
   choice('Assumir o custo de guardar os objetos','A família ganha tempo para decidir o que manter, mas você passa a arcar com o armazenamento.',{familia:5,mental:-2,disciplina:2},{visual:'home',money:-1600}),
  ],{minAge:27}),
 life('amizades','dupla-de-peneira','O amigo que ficou de fora',
  'Você e seu melhor amigo tentaram a mesma peneira. Você passou, ele não. Agora ele pede companhia para treinar antes de tentar em outro lugar.',[
   choice('Treinar com ele no meu tempo livre','Você ajuda o amigo e repete fundamentos, mas chega com menos energia à semana.',{familia:7,talento:4,fisico:-5},{visual:'training',readiness:-3}),
   choice('Ajudar a rever os lances sem treinar junto','Ele recebe retorno sobre a peneira, enquanto você preserva o corpo.',{mental:5,familia:4,talento:-2},{visual:'home',readiness:2}),
   choice('Manter o foco e indicar outro parceiro','Você protege sua rotina na base, mas o amigo esperava ajuda direta.',{disciplina:6,fisico:2,familia:-6},{visual:'career',coachTrust:2}),
  ],{maxAge:19}),
 life('amizades','oficina-de-curriculo','Seu melhor amigo quer trocar de área',
  'Um amigo que deixou o futebol quer voltar a estudar. Ele te chama para escrever, juntos, sobre o que vocês aprenderam na base.',[
   choice('Marcar um horário semanal de estudo','Você melhora a concentração e fortalece a amizade, com menos horas de treino extra.',{mental:7,familia:5,talento:-4},{visual:'home'}),
   choice('Montar um encontro único com a turma','Mais pessoas dão ideias, mas você não acompanha o plano toda semana.',{reputacao:3,familia:4,mental:-2},{visual:'social',readiness:-1}),
   choice('Indicar o programa de formação do clube','O apoio fica com quem tem mais experiência, mas o amigo sente falta da sua participação.',{disciplina:5,mental:3,familia:-4},{visual:'career',coachTrust:1}),
  ],{minAge:18}),
 life('amizades','adesivo-da-camisa','Um desenho por trás do gol',
  'Uma amiga artista fez um desenho para a torcida levar ao estádio. A obra ficou popular e estão usando a imagem sem colocar o nome dela.',[
   choice('Dar crédito à artista em público','Seu gesto fortalece a amizade, embora traga discussão para a sua conta.',{familia:6,reputacao:5,mental:-4},{visual:'social',fame:4}),
   choice('Pedir reconhecimento por meio da torcida','Você ajuda nos bastidores e evita a exposição, mas a resposta não vem na hora.',{familia:4,disciplina:3,reputacao:-2},{visual:'home'}),
   choice('Desenvolver uma nova arte com crédito de saída','Abre uma nova colaboração, em troca de tempo e dinheiro para produzir.',{familia:5,reputacao:4,fisico:-2},{visual:'trophy',money:-950,readiness:-2}),
  ],{minAge:18}),
 life('amizades','campo-iluminado','As luzes do campinho apagaram',
  'O campinho em que você jogava com os amigos perdeu a iluminação. Eles querem fazer um mutirão para reabrir o espaço à noite.',[
   choice('Ajudar a custear a manutenção','A comunidade ganha apoio e você preserva a rotina, mas mexe nas economias.',{familia:5,reputacao:6,mental:-2},{visual:'home',money:-2400}),
   choice('Participar pessoalmente do mutirão','A presença fortalece os laços, mas toma o horário de recuperação.',{familia:8,reputacao:4,fisico:-5},{visual:'training',readiness:-4}),
   choice('Abrir espaço para o grupo falar com o clube','Você cria um contato sem assumir o projeto. Parte dos amigos contava com mais que isso.',{reputacao:3,disciplina:4,familia:-3},{visual:'career',coachTrust:1}),
  ],{minAge:19}),
 life('amizades','amizade-fora-da-bolha','Um amigo cansou de falar só de futebol',
  'Uma amizade antiga vem se desgastando: toda conversa gira em torno da sua carreira. Seu amigo sente que quase nunca é ouvido.',[
   choice('Reservar uma tarde para ouvir sem celular','Você fortalece a amizade, mas abre mão de uma sessão individual planejada.',{familia:8,mental:3,talento:-4},{visual:'home',readiness:-1}),
   choice('Combinar um horário fixo para vocês','Você dá espaço para a amizade sem soltar a rotina, mas o contato fica menos espontâneo.',{familia:4,disciplina:5,mental:-2},{visual:'career'}),
   choice('Pedir distância por uma semana','Você ganha espaço antes da rodada, mas aumenta a sensação de afastamento.',{mental:4,disciplina:3,familia:-6},{visual:'rest',readiness:2}),
  ],{minAge:18}),
 life('amizades','viajar-sem-credencial','Amigos querem acesso ao vestiário',
  'Um grupo veio de longe para ver seu jogo e quer entrar no vestiário. O clube só liberou o acesso para pessoas credenciadas.',[
   choice('Pedir autorização à comissão','Você tenta receber os amigos sem furar regra, mas a comissão precisa cuidar de um pedido a mais.',{familia:5,mental:-2,reputacao:2},{visual:'career',coachTrust:-2}),
   choice('Marcar um encontro depois da partida','Você mantém os limites do vestiário, mas o grupo precisa ajustar o horário da volta.',{disciplina:5,familia:2,fisico:-2},{visual:'home',coachTrust:4}),
   choice('Agradecer na arquibancada e voltar à concentração','Você reconhece o esforço de quem viajou, sem dar o acesso que eles esperavam.',{disciplina:5,reputacao:3,familia:-5},{visual:'social',readiness:3}),
  ],{minAge:18}),
 life('amizades','amizade-em-outro-idioma','Primeiro amigo no elenco novo',
  'Um companheiro de outro país se oferece para praticar o idioma com você. O único horário em comum fica depois do treino individual.',[
   choice('Praticar toda semana com o companheiro','A convivência ajuda na comunicação, mas encurta o tempo de treino individual.',{mental:6,familia:5,talento:-4},{visual:'home',coachTrust:2}),
   choice('Trocar somente mensagens curtas','Você melhora devagar sem mexer no treino. A aproximação presencial fica para depois.',{mental:4,disciplina:4,familia:-2},{visual:'career'}),
   choice('Montar uma dupla de exercícios de campo','Os dois treinam comunicação e fundamentos, mas a carga extra custa descanso.',{talento:5,mental:4,fisico:-5},{visual:'training',readiness:-3}),
  ],{minAge:21,when:c=>(c.clubPath?.length??1)>1}),
 life('amizades','lanche-para-a-equipe','A cozinha que sustenta o time do bairro',
  'Quem preparava os lanches do futebol do bairro precisa parar. Seus amigos querem manter o lanche para as crianças sem depender de uma pessoa só.',[
   choice('Bancar os ingredientes enquanto o grupo se organiza','Você garante o início da transição, mas usa parte da própria reserva.',{familia:6,reputacao:4,mental:-2},{visual:'home',money:-1900}),
   choice('Fazer uma escala junto com os amigos','A solução fica coletiva. Coordenar as trocas exige tempo em semanas de jogo.',{familia:7,disciplina:4,fisico:-3},{visual:'career',readiness:-2}),
   choice('Apresentar o projeto ao fornecedor do clube','O grupo ganha outro caminho para conseguir apoio, mas você aparece menos nos encontros.',{reputacao:4,disciplina:5,familia:-3},{visual:'career',coachTrust:2}),
  ],{minAge:23}),
 life('amizades','recomeco-em-campo','A primeira pelada desde a despedida',
  'Um ex-companheiro que largou o futebol te chama para ajudar a organizar uma partida de reencontro. Parte da turma não se fala há anos.',[
   choice('Montar os times e jogar poucos minutos','Você ajuda a turma a voltar a se ver, mas abre mão de parte do descanso.',{familia:8,reputacao:3,fisico:-4},{visual:'training',readiness:-3}),
   choice('Ajudar fora do campo para preservar o corpo','Você participa da reaproximação, mas não atende quem esperava jogar com você.',{fisico:4,familia:3,reputacao:-2},{visual:'home',money:-550}),
   choice('Adiar até o fim da temporada','Você mantém a preparação, mas seus amigos podem não conseguir outra data.',{disciplina:5,mental:3,familia:-5},{visual:'rest',readiness:3}),
  ],{minAge:28}),
 life('amizades','apoio-projeto-de-bairro','Um projeto sem seu sobrenome',
  'Seus amigos idealizaram uma escolinha gratuita. Um apoiador quer que o projeto leve seu nome, mas quem toca o dia a dia teme ficar em segundo plano.',[
   choice('Apoiar sem dar nome ao projeto','Você preserva o protagonismo do bairro, com menos visibilidade para puxar apoiadores.',{familia:8,reputacao:2,mental:-3},{visual:'home',money:-1650}),
   choice('Aparecer na apresentação ao lado dos responsáveis','Você divulga a iniciativa sem rebatizá-la; a agenda de gravação cobra descanso.',{familia:4,reputacao:7,fisico:-4},{visual:'social',fame:7,readiness:-3}),
   choice('Sair da campanha e oferecer seus contatos','O projeto mantém autonomia, mas alguns amigos queriam sua presença na largada.',{disciplina:5,mental:4,familia:-5},{visual:'career',coachTrust:1}),
  ],{minAge:27}),
]
