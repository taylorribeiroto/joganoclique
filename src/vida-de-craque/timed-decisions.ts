import type { Event } from './engine.ts'

// Situações que fazem sentido em qualquer clube, já na base e sem exigir fama ou patrocínio.
export const EVERYDAY_TIMED_DECISIONS:Event[]=[
 {id:'relampago-chuteira',title:'A chuteira abriu no aquecimento',story:'O roupeiro tem um par reserva que você nunca usou. Ainda dá tempo de ajustar o seu antes de entrar.',category:'campo',quick:true,visual:'career',choices:[
  {label:'Trocar pelo par reserva',description:'Você termina o aquecimento no horário, mas precisa adaptar o toque à chuteira nova.',effects:{disciplina:3,talento:-2},readiness:4,visual:'training',headline:'Rouparia resolve contratempo de última hora no aquecimento'},
  {label:'Ajustar sua chuteira',description:'Mantém a familiaridade com o próprio material, mas perde parte do aquecimento.',effects:{mental:3,fisico:-2},readiness:-3,visual:'career',headline:'Atleta insiste no próprio material e chega mais tarde ao aquecimento'},
 ]},
 {id:'relampago-posicao',title:'Mudança na escalação',story:'Um colega sentiu o aquecimento. O treinador pergunta se você topa mudar de função para manter o esquema do time.',category:'campo',quick:true,visual:'training',choices:[
  {label:'Cobrir a função do colega',description:'Ganha a confiança da comissão, mas entra menos preparado para a nova função.',effects:{disciplina:4,mental:-2},coachTrust:4,readiness:-3,visual:'training',headline:'Atleta aceita função improvisada às vésperas do jogo'},
  {label:'Pedir para manter sua função',description:'Entra mais seguro no que treinou, mas o técnico precisa remontar a escalação.',effects:{mental:4,disciplina:-2},coachTrust:-2,readiness:4,visual:'career',headline:'Comissão remonta escalação para preservar funções treinadas'},
 ]},
 {id:'relampago-video',title:'Última chamada da análise de vídeo',story:'O analista conseguiu imagens novas do adversário. Você só tem alguns minutos antes da rotina de descanso.',category:'campo',quick:true,visual:'career',choices:[
  {label:'Revisar os lances agora',description:'Ajuda a reconhecer padrões do adversário, mas reduz o tempo de recuperação.',effects:{mental:5,fisico:-2},readiness:5,visual:'training',headline:'Atleta revisa o adversário no último bloco da preparação'},
  {label:'Pedir três pontos para amanhã',description:'Preserva o descanso, mas perde o contexto do vídeo completo.',effects:{fisico:4,mental:-2},readiness:1,visual:'rest',headline:'Atleta mantém o descanso e pede resumo da análise'},
 ]},
 {id:'relampago-carona',title:'Carona cancelada na saída do treino',story:'Um familiar ficou sem como voltar para casa. Você pode ajudar agora, mas está perto da hora da recuperação no clube.',category:'pessoal',quick:true,visual:'home',choices:[
  {label:'Ajudar pessoalmente',description:'Você fica do lado da família, mas encurta a recuperação.',effects:{familia:6,fisico:-2},readiness:-3,visual:'home',headline:'Atleta ajusta a rotina para ajudar alguém da família'},
  {label:'Organizar outra carona por telefone',description:'Cumpre seu horário no clube, mas não acompanha o familiar.',effects:{disciplina:4,familia:-2},readiness:3,visual:'career',headline:'Atleta organiza ajuda sem atrasar a recuperação'},
 ]},
 {id:'relampago-microfone',title:'Microfone no caminho do vestiário',story:'A rádio do clube pede uma fala curta sobre o jogo. Se parar agora, sobra menos tempo para conversar com o elenco.',category:'imagem',quick:true,visual:'social',choices:[
  {label:'Falar rápido com a rádio',description:'Aproxima você da torcida, mas deixa menos tempo para ouvir o elenco.',effects:{reputacao:4,mental:-2},readiness:-1,visual:'social',headline:'Torcida ouve o atleta antes de ele entrar no vestiário'},
  {label:'Falar só depois da conversa',description:'Preserva o foco da equipe, mas perde a entrada ao vivo.',effects:{mental:4,reputacao:-2},readiness:3,visual:'rest',headline:'Atleta deixa entrevista para depois da conversa com o elenco'},
 ]},
 {id:'relampago-sala',title:'Mudou a sala da reunião tática',story:'A sala foi trocada e um colega ainda está esperando no lugar antigo. A comissão já está chamando o grupo para entrar.',category:'campo',quick:true,visual:'career',choices:[
  {label:'Buscar o colega no corredor',description:'O colega não perde a reunião, mas você chega depois da primeira orientação.',effects:{familia:5,disciplina:-2},readiness:-2,visual:'home',headline:'Atleta ajuda colega a localizar a reunião tática'},
  {label:'Mandar mensagem e entrar',description:'Você ouve a orientação completa, mas não garante que a mensagem seja vista.',effects:{mental:4,familia:-2},readiness:3,visual:'career',headline:'Atleta acompanha instruções desde o início da reunião'},
 ]},
]
