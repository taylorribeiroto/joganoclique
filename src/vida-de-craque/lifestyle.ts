import type { Career, Choice, Event } from './engine.ts'

export const PERSONALITIES = [
 {id:'equilibrado',label:'Equilibrado',icon:'⚖️',detail:'Segue a carreira sem uma linha de personalidade especial.'},
 {id:'religioso',label:'Religioso',icon:'🕊️',detail:'A fé faz parte da rotina. Surgem convites da sua comunidade.'},
 {id:'festeiro',label:'Festeiro',icon:'🎉',detail:'Convites para festas colocam sua vida social e seu descanso em jogo.'},
 {id:'focado',label:'Focado',icon:'🎯',detail:'O treino vem primeiro, mas a família também precisa de você.'},
 {id:'reservado',label:'Reservado',icon:'🎧',detail:'Você valoriza a privacidade. Nem toda câmera precisa entrar.'},
 {id:'comunicativo',label:'Comunicativo',icon:'🎙️',detail:'Podcasts e projetos com a torcida abrem espaço para a sua voz.'},
] as const
export const HOBBIES = [
 {id:'nenhum',label:'Sem hobby definido',icon:'➖',detail:'Você pode seguir sem escolher um passatempo.'},
 {id:'poquer',label:'Pôquer casual',icon:'♠️',detail:'Encontros com amigos e cartas sem apostas, a partir dos 18.'},
 {id:'poquer-compulsivo',label:'Pôquer compulsivo',icon:'🛑',detail:'Uma história sobre compulsão, limites e apoio, a partir dos 18. Não há apostas no jogo.'},
 {id:'games',label:'Videogames',icon:'🎮',detail:'Amigos e torneios online disputam espaço com o futebol.'},
 {id:'musica',label:'Música',icon:'🎸',detail:'Ensaios e shows trazem convites fora do campo.'},
 {id:'leitura',label:'Leitura',icon:'📚',detail:'Livros podem aproximar você da torcida e da comunidade.'},
 {id:'cozinha',label:'Culinária',icon:'🍳',detail:'Receitas, amizades e encontros com gente do clube.'},
 {id:'fotografia',label:'Fotografia',icon:'📷',detail:'Você decide o que mostrar dos bastidores do futebol.'},
 {id:'voluntariado',label:'Voluntariado',icon:'🤝',detail:'Projetos no bairro precisam do seu tempo, não só do seu nome.'},
] as const

export type Personality=typeof PERSONALITIES[number]['id']
export type Hobby=typeof HOBBIES[number]['id']
export type Lifestyle={personality:Personality;hobby:Hobby}
export const DEFAULT_LIFESTYLE:Lifestyle={personality:'equilibrado',hobby:'nenhum'}
export function validLifestyle(value:unknown):value is Lifestyle{
 if(!value||typeof value!=='object')return false
 const a=value as Partial<Lifestyle>
 return PERSONALITIES.some(x=>x.id===a.personality)&&HOBBIES.some(x=>x.id===a.hobby)
}
export function chooseLifestyle(c:Career,value:Lifestyle):Career{
 return !c.lifestyle&&!c.completed&&validLifestyle(value)?{...c,lifestyle:{...value},lifestyleChosenPhase:c.phase,lifestyleChosenYear:c.year}:c
}

const choice=(label:string,description:string,effects:Choice['effects'],headline:string,extra:Partial<Choice>={}):Choice=>({label,description,effects,headline,...extra})
const story=(id:string,title:string,description:string,visual:Event['visual'],choices:Choice[],minAge?:number):Event=>({id:'perfil-'+id,title,story:description,category:'pessoal',visual,choices,minAge})
const personalityStories:Record<Exclude<Personality,'equilibrado'>,Event[]> = {
 religioso:[
  story('fe-encontro','Um encontro com sua comunidade','Sua comunidade de fé convidou você para um encontro na véspera da viagem do clube. Como encaixar os dois compromissos?','home',[
   choice('Participar por pouco tempo','Você mantém o contato, mas volta mais tarde para casa.',{mental:4,fisico:-2},'Atleta visita comunidade antes da viagem',{readiness:-2}),
   choice('Combinar depois do jogo','Você protege o descanso e mantém o compromisso para outra data.',{fisico:3,familia:-1},'Atleta remarca encontro com sua comunidade'),
  ]),
  story('fe-entrevista','Falar de fé na entrevista?','Depois do jogo, uma repórter pergunta como sua fé faz parte da rotina. A conversa é sobre você, não sobre o elenco inteiro.','career',[
   choice('Contar minha experiência','Você se abre com a torcida, mas fica mais exposto.',{reputacao:3,mental:-2},'Atleta fala sobre o papel da fé na sua rotina'),
   choice('Manter a fé em particular','Você preserva sua intimidade e leva a conversa de volta ao jogo.',{mental:3,reputacao:-1},'Atleta preserva sua intimidade e fala do jogo'),
  ]),
 ],
 festeiro:[
  story('festa-amigos','Festa na véspera da concentração','Seus amigos te chamam para uma festa na noite anterior à concentração do clube. A lista de convidados já vazou.','night',[
   choice('Ir até o fim','Você ganha exposição, mas perde sono e chega pior ao clube.',{reputacao:4,fisico:-5,disciplina:-3},'Atleta é flagrado em festa na véspera da concentração',{fame:5,readiness:-8}),
   choice('Passar cedo e ir embora','Você vê os amigos sem virar a noite, mas dorme menos.',{familia:3,fisico:-2},'Atleta faz visita rápida à festa dos amigos',{readiness:-2}),
   choice('Marcar para depois da rodada','Você descansa sem abrir mão de ver os amigos.',{fisico:3,disciplina:2,reputacao:-2},'Atleta adia festa para priorizar a partida',{readiness:4}),
  ],18),
  story('festa-folga','Aniversário na folga','É aniversário de um amigo e o clube deu folga. A comemoração pode ir até tarde; amanhã tem treino cedo.','night',[
   choice('Comemorar no almoço','Você mantém o encontro sem comprometer o sono.',{familia:4,reputacao:-2},'Atleta reúne amigos no almoço da folga'),
   choice('Esticar a comemoração','A noite rende fotos, mas você chega cansado ao treino.',{reputacao:4,fisico:-3,disciplina:-2},'Fotos de aniversário movimentam as redes',{fame:3,readiness:-5}),
  ],18),
 ],
 focado:[story('foco-familia','Treino extra ou almoço em família?','O clube deixou o campo livre para treino opcional no mesmo horário do almoço que sua família marcou.','training',[
  choice('Treinar e remarcar o almoço','Você ganha ritmo, mas deixa a família esperando.',{talento:4,disciplina:2,familia:-3},'Atleta faz treino extra para ganhar ritmo',{coachTrust:3}),
  choice('Ir ao almoço e manter o treino regular','Você fortalece os laços e abre mão da sessão extra.',{familia:4,mental:2,talento:-2},'Atleta usa folga para rever a família'),
 ])],
 reservado:[story('reserva-camera','Câmeras na sua rotina?','O clube quer gravar um dia da sua vida para as redes. Você pode negociar o que fica fora das câmeras.','home',[
  choice('Filmar só no CT','Mostra seu trabalho e preserva a vida de casa.',{reputacao:3,mental:-2},'Atleta autoriza gravação só no centro de treinamento'),
  choice('Não participar','Você preserva sua rotina e perde uma oportunidade de aparecer.',{mental:4,reputacao:-2},'Atleta recusa bastidores e preserva a rotina'),
 ])],
 comunicativo:[story('voz-podcast','Microfone aberto no podcast','Um podcast local quer que você conte como é disputar espaço no time. O elenco vai ouvir também.','career',[
  choice('Falar da minha experiência','A torcida conhece seu lado, mas trechos podem circular fora de contexto.',{reputacao:4,mental:-3},'Entrevista de atleta repercute entre torcedores',{fame:4}),
  choice('Levar um colega e falar do time','Você divide a exposição e fortalece a relação com o elenco.',{familia:3,disciplina:2,reputacao:-1},'Colegas de clube dividem o microfone'),
 ])],
}
const hobbyStories:Record<Exclude<Hobby,'nenhum'>,Event[]> = {
 poquer:[story('cartas-amigos','Noite de cartas com amigos','O grupo marcou uma noite de cartas sem dinheiro em jogo. O encontro pode ir até tarde, e amanhã tem treino cedo.','home',[
   choice('Jogar algumas rodadas e voltar cedo','Você vê os amigos, mas encurta um pouco o descanso.',{familia:3,fisico:-1},'Atleta passa a noite de folga com amigos'),
   choice('Sugerir outro dia','Você preserva o descanso e espera a próxima folga.',{fisico:3,familia:-2},'Atleta remarca encontro para preservar descanso'),
  ],18)],
 'poquer-compulsivo':[
  story('poquer-limites','Quando o pôquer começa a pesar','As noites de pôquer já estão atrapalhando seu sono. Um amigo pergunta se você consegue fazer uma pausa.','home',[
   choice('Dar uma pausa e buscar apoio','Você reorganiza o descanso e conversa com alguém de confiança.',{mental:5,fisico:3,reputacao:-2},'Atleta revê rotina para voltar a descansar',{readiness:4}),
   choice('Conversar com um amigo e estabelecer limites','Você evita virar a noite, mas ainda precisa lidar com a pressão do grupo.',{disciplina:3,familia:3,mental:-2},'Atleta reorganiza compromissos fora do clube'),
   choice('Ignorar o alerta','As noites continuam longas e prejudicam sua preparação.',{fisico:-5,mental:-4,disciplina:-3},'Comissão percebe sinais de cansaço no treino',{readiness:-8,coachTrust:-3}),
  ],18),
  story('poquer-pressao','O convite para voltar à mesa','Os amigos querem reunir o grupo. Você percebe que o pôquer tem ocupado mais espaço do que gostaria.','social',[
   choice('Trocar o encontro por outra atividade','Você mantém o vínculo e evita a pressão da mesa.',{mental:4,familia:3,reputacao:-2},'Atleta combina novo programa com amigos'),
   choice('Conversar em particular e pedir ajuda','Você assume o problema para alguém de confiança, sem expor sua intimidade.',{mental:5,disciplina:3,familia:-1},'Atleta abre espaço para reorganizar sua rotina',{readiness:4}),
  ],18),
 ],
 games:[story('games-live','Final online depois do treino','Seu grupo de videogame chegou à final à noite. Amanhã você precisa chegar cedo ao CT.','rest',[
  choice('Jogar só a primeira partida','Você apoia o grupo, mas encurta um pouco o descanso.',{familia:3,fisico:-2},'Atleta divide tempo entre amigos e preparação',{readiness:-2}),
  choice('Passar a vaga para outro amigo','Você dorme cedo e deixa a final para o grupo.',{fisico:4,disciplina:2,familia:-2},'Atleta prioriza descanso antes do treino'),
 ])],
 musica:[story('musica-palco','Palco no dia da viagem','Sua banda recebeu convite para tocar. A saída do ônibus do clube é logo depois do show.','social',[
  choice('Tocar só a abertura','Você participa, mas tem uma noite corrida antes da viagem.',{mental:4,fisico:-3},'Atleta toca com amigos antes de viajar',{readiness:-2}),
  choice('Gravar uma participação e viajar cedo','Você ajuda de longe e preserva a rotina do clube.',{disciplina:4,familia:-2},'Atleta concilia música e preparação para a rodada'),
 ])],
 leitura:[story('leitura-biblioteca','Clube de leitura do bairro','Uma biblioteca vai abrir um clube de leitura e chamou você para o primeiro encontro. Você tem reunião tática no mesmo dia.','home',[
  choice('Chegar depois da reunião','Você preserva o compromisso com o time, mas fica menos tempo no encontro.',{mental:3,familia:2,fisico:-2},'Atleta visita biblioteca depois de atividade do clube'),
  choice('Mandar o livro e ir no próximo','Você se poupa nesta semana, mas pode frustrar quem esperava a visita.',{fisico:3,reputacao:-2},'Atleta envia livro para projeto de leitura'),
 ])],
 cozinha:[story('cozinha-elenco','Jantar feito por você','O elenco quer provar sua receita. A festa seria na noite anterior ao jogo.','home',[
  choice('Cozinhar na folga seguinte','Você organiza o encontro para depois do jogo.',{familia:4,disciplina:2,reputacao:-2},'Elenco marca jantar em dia de folga'),
  choice('Preparar o jantar hoje','O grupo se aproxima, mas você dorme mais tarde.',{familia:5,fisico:-3},'Atleta abre a cozinha para os colegas',{readiness:-3}),
 ])],
 fotografia:[story('foto-bastidores','Uma foto vale o bastidor?','Sua melhor foto mostra um colega no vestiário. Ele ainda não sabe que ela pode sair nas suas redes.','career',[
  choice('Pedir autorização antes de publicar','Você respeita o colega, mas perde o momento da postagem.',{familia:4,disciplina:2,reputacao:-2},'Atleta pede autorização antes de publicar bastidores'),
  choice('Postar só uma foto da arquibancada','O retrato do clube chega à torcida sem expor o elenco.',{reputacao:3,mental:-2},'Torcida compartilha retrato das arquibancadas',{fame:3}),
 ])],
 voluntariado:[story('voluntariado-ct','Ajuda no bairro no dia de treino','Um projeto do bairro precisa de ajuda na tarde do seu treino opcional. Quem organiza quer presença, não publicidade.','social',[
  choice('Ajudar presencialmente','Você tem um papel no projeto, mas perde tempo extra de treino.',{mental:4,familia:4,talento:-3},'Atleta ajuda projeto comunitário na folga'),
  choice('Reorganizar a visita com o projeto','Você mantém a sessão de treino e combina uma data mais útil para o grupo.',{disciplina:3,reputacao:-2},'Atleta combina nova data para ação no bairro'),
 ])],
}

export function lifestyleMoment(c:Career,ready:(e:Event)=>boolean,veteran=false):Event|undefined{
 if(!c.lifestyle)return
 const {personality,hobby}=c.lifestyle
 const p=personality==='equilibrado'?[]:personalityStories[personality]
 const h=hobby==='nenhum'?[]:hobbyStories[hobby]
 const order=((c.seed>>>0)%2===0?[p,h]:[h,p]).filter(pool=>pool.length)
 if(veteran){
  // Depois dos 30, use o segundo dilema do ano, sem substituir a escolha rápida.
  if(c.year<((c.lifestyleChosenYear??0)+1)||c.year%2!==c.seed%2)return
  const items=order.flatMap(pool=>pool.filter(ready))
  return items[0]
 }
 const started=c.lifestyleChosenPhase??0, streak=c.phase-started
 // Primeira história alterna por semente; a seguinte tem espaço próprio.
 const start=4+(c.seed>>>0)%2
 if(streak<start)return
 const first=(pool:Event[])=>pool.slice(0,1).filter(ready)
 const buckets=streak<start+3?order.slice(0,1).map(first):streak<start+7?order.slice().reverse().map(first):order.map(x=>x.filter(ready))
 return buckets.find(list=>list.length)?.[0]
}
