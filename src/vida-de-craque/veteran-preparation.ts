import type { Career, Choice, Event } from './engine.ts'

type Preparation=Event & {when?:(c:Career)=>boolean}
const option=(label:string,description:string,effects:Choice['effects'],extra:Partial<Choice>):Choice=>
 ({label,description,effects,...extra})
const scene=(id:string,title:string,story:string,choices:Choice[],when?:Preparation['when']):Preparation=>
 ({id:'veterano-preparo-'+id,title,story,choices,category:'campo',when,visual:'training'})
const recovering=(c:Career)=>!!(c.recovery?.gamesRemaining||c.injurySeasons)

// Essas escolhas mudam a preparação sem sobrescrever uma função tática já definida.
const scenes:Preparation[]=[
 scene('recuperacao','Como dosar a volta aos jogos?',
  'O departamento médico ainda acompanha sua recuperação. A comissão quer combinar o que você fará enquanto o calendário se aproxima.',[
  option('Preservar a recuperação e rever lances','Você cuida do preparo e ganha leitura, com menos repetições de bola.',{fisico:4,mental:4,talento:-3},{readiness:3,visual:'health',headline:'Veterano preserva a recuperação e volta ao vídeo'}),
  option('Ajudar a preparar quem vai jogar','O grupo ganha apoio, mas você abre mão de uma atividade técnica individual.',{disciplina:5,mental:3,talento:-3},{coachTrust:4,readiness:1,visual:'career',headline:'Veterano ajuda a preparar substituto durante afastamento'}),
  option('Trabalhar fundamentos sem acelerar a volta','Você recupera confiança técnica; a sessão exige energia e não adianta a liberação.',{talento:4,mental:3,fisico:-4},{readiness:-1,visual:'training',headline:'Atleta treina fundamentos sem antecipar liberação'}),
 ],recovering),
 scene('treino','Onde você põe a energia do treino?',
  'Você já decidiu como encarar o momento fora de campo. Falta ajustar os treinos para a primeira sequência da temporada.',[
  option('Poupar o corpo entre os coletivos','Preserva condição e preparação, mas reduz as repetições técnicas.',{fisico:6,disciplina:3,talento:-3},{readiness:4,visual:'health',headline:'Comissão dosa as cargas para preservar o veterano'}),
  option('Concentrar o trabalho nos fundamentos','Você afia a técnica, em troca de energia e tempo de recuperação.',{talento:7,mental:2,fisico:-5},{readiness:-2,risk:.13,visual:'training',headline:'Veterano faz treino extra para recuperar a técnica'}),
  option('Comandar a análise do adversário','Você ganha confiança da comissão e leitura, mas perde parte do treino em campo.',{mental:6,disciplina:4,talento:-3},{coachTrust:5,readiness:2,visual:'career',headline:'Veterano lidera análise antes da sequência de jogos'}),
 ]),
 scene('viagem','Como se preparar para a primeira viagem?',
  'A estreia do calendário será fora. O grupo pode chegar cedo, fazer uma preparação individual ou seguir com a delegação no horário normal.',[
  option('Ajustar minha rotina antes da viagem','Você trabalha o descanso e a concentração, mas tem menos tempo com bola.',{fisico:5,disciplina:3,talento:-3},{readiness:3,visual:'rest',headline:'Veterano ajusta horários antes da estreia fora'}),
  option('Fazer a revisão tática durante o trajeto','Você aumenta a leitura e leva o grupo junto, mas descansa menos.',{mental:6,disciplina:3,fisico:-4},{coachTrust:4,readiness:2,visual:'career',headline:'Delegação aproveita viagem para rever a estreia'}),
  option('Treinar com bola depois da chegada','Você repete gestos no novo gramado, mas troca parte da recuperação por carga extra.',{talento:7,fisico:-4,mental:-2},{readiness:-1,risk:.10,visual:'training',headline:'Atleta faz sessão com bola após chegar à cidade da estreia'}),
 ],c=>!recovering(c)),
 scene('grupo','Os mais jovens querem montar uma dupla',
  'Durante o treino, um jovem pede para ensaiar com você. O auxiliar quer saber quanto tempo reservar para o trabalho em dupla.',[
  option('Dividir o bloco com o jovem','Você ganha confiança do grupo, mas perde repetições na função principal.',{mental:5,disciplina:5,talento:-2},{coachTrust:5,readiness:2,visual:'career',headline:'Veterano ensaia em dupla para integrar jovem'}),
  option('Trabalhar o fundamento que ambos precisam','Você ganha ritmo técnico com o colega, mas aceita uma sessão mais intensa.',{talento:6,mental:3,fisico:-4},{readiness:1,risk:.08,visual:'training',headline:'Parceiros montam sessão técnica em dupla'}),
  option('Dar retorno em vídeo e preservar a carga','Você apoia o colega sem aumentar o desgaste, mas deixa o ensaio conjunto para depois.',{fisico:4,mental:5,talento:-3},{readiness:3,visual:'rest',headline:'Veterano orienta colega pelo vídeo e reduz a carga'}),
 ]),
 scene('tempo','O coletivo terminou mais cedo',
  'Uma mudança na agenda deixou um horário livre no centro de treinamento antes da primeira rodada. A comissão deixa a escolha com você.',[
  option('Repetir o gesto decisivo','Você trabalha precisão, ao custo de uma sessão mais exigente.',{talento:7,mental:3,fisico:-5},{readiness:-1,risk:.10,visual:'training',headline:'Veterano aproveita folga na agenda para treinar precisão'}),
  option('Recuperar antes do próximo coletivo','Você chega descansado, mas deixa passar um treino técnico a mais.',{fisico:6,disciplina:3,talento:-2},{readiness:4,visual:'health',headline:'Jogador reserva horário extra para recuperação'}),
  option('Treinar a comunicação sem bola','O bloco melhora a coordenação com o grupo, com menos repetições individuais.',{mental:5,disciplina:4,talento:-3},{coachTrust:4,readiness:2,visual:'career',headline:'Elenco usa horário livre para acertar a comunicação'}),
 ],c=>!recovering(c)),
 scene('previsao','Dois jogos grandes em poucos dias',
  'O início da temporada apertou. A preparação quer saber onde você precisa de mais flexibilidade antes de entrar numa sequência longa.',[
  option('Escolher uma sessão curta de manutenção','Você protege a condição física, mas tem menos tempo para afiar os fundamentos.',{fisico:7,disciplina:2,talento:-3},{readiness:3,visual:'health',headline:'Veterano reduz o treino para entrar bem na sequência'}),
  option('Usar tudo em ensaios de bola parada','Você refina a execução, mas a repetição custa descanso.',{talento:6,mental:2,fisico:-4},{readiness:0,risk:.09,visual:'training',headline:'Comissão aproveita o tempo curto para ensaiar bolas paradas'}),
  option('Rever com o treinador como dividir o esforço','Você ganha confiança e prepara a sequência, mas abre mão de parte da sessão técnica.',{mental:6,disciplina:3,talento:-3},{coachTrust:5,readiness:2,visual:'career',headline:'Treinador e veterano acertam como administrar a sequência'}),
 ]),
 scene('campo','O gramado da estreia é diferente',
  'O campo da estreia tem dimensões e piso diferentes. O analista oferece um treino dirigido para você se adaptar ao espaço.',[
  option('Praticar domínio em espaços menores','A técnica melhora, mas o exercício de repetição cansa.',{talento:6,mental:3,fisico:-4},{readiness:1,risk:.07,visual:'training',headline:'Veterano treina precisão para o gramado da estreia'}),
  option('Ensaiar linhas de passe com os colegas','Você ganha leitura e confiança com o grupo, mas pratica menos os duelos individuais.',{mental:6,disciplina:3,talento:-2},{coachTrust:4,readiness:3,visual:'career',headline:'Grupo adapta as linhas de passe antes de jogar fora'}),
  option('Chegar inteiro e rever os pontos em vídeo','Você preserva o corpo e a concentração, mas demora mais a testar o campo na prática.',{fisico:5,mental:3,talento:-4},{readiness:2,visual:'rest',headline:'Atleta usa vídeo para se adaptar e preserva a carga'}),
 ],c=>!recovering(c)),
 scene('legado','Quem fica com a próxima oportunidade?',
  'A comissão quer preparar a transição para um elenco mais jovem. Ainda há uma temporada pela frente e você pode escolher como ajudar.',[
  option('Treinar lado a lado com quem vai chegar','Você passa experiência e ganha leitura, mas reduz o tempo do seu trabalho individual.',{mental:7,disciplina:4,talento:-3},{coachTrust:6,readiness:2,visual:'career',headline:'Veterano abre espaço para preparar sucessor'}),
  option('Apostar no meu último bloco de fundamentos','Você fortalece a técnica, mas intensifica a carga num corpo que precisa recuperar bem.',{talento:7,fisico:-6,disciplina:-2},{risk:.16,readiness:-2,visual:'training',headline:'Veterano investe no último ciclo técnico da carreira'}),
  option('Proteger o físico e ajudar nas conversas','Você preserva condição e apoia o grupo, em troca de menos repetições com bola.',{fisico:5,mental:4,talento:-3},{coachTrust:3,readiness:3,visual:'health',headline:'Veterano atua nos bastidores e controla desgaste'}),
 ],c=>c.age>=37),
]

export function preparationEvents(c:Career,ready:(event:Event)=>boolean):Event[]{
 const eligible=scenes.filter(event=>ready(event)&&(event.when?.(c)??true))
 const recovery=eligible.find(event=>event.id==='veterano-preparo-recuperacao')
 return recovery?[recovery]:eligible
}
