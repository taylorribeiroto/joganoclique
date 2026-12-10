import type { Career, Choice, Event } from './engine.ts'

export const HABIT_KEYS=['arrival','load','team','balance'] as const
export type HabitKey=typeof HABIT_KEYS[number]
export type HabitShift=Partial<Record<HabitKey,number>>
export type TrainingHabits={scores:Record<HabitKey,number>;count:number;lastYear:number;lastPhase:number;lastId:string}
export const HABITS:Record<HabitKey,{title:string;negative:string;neutral:string;positive:string}> = {
 arrival:{title:'Horário no CT',negative:'Fica no limite dos horários',neutral:'Sem rotina marcada',positive:'Chega cedo e se prepara'},
 load:{title:'Carga de treino',negative:'Prioriza recuperação',neutral:'Carga equilibrada',positive:'Busca trabalho extra'},
 team:{title:'Jeito de jogar',negative:'Gosta de decidir sozinho',neutral:'Alterna entre servir e decidir',positive:'Joga junto e ajuda o elenco'},
 balance:{title:'Fora do CT',negative:'Aceita mais noitadas',neutral:'Equilibra compromissos',positive:'Protege descanso e família'},
}
export const habitLabel=(k:HabitKey,v:number)=>v>=2?HABITS[k].positive:v<=-2?HABITS[k].negative:HABITS[k].neutral
export const habitPreview=(k:HabitKey,v:number)=>v>0?HABITS[k].positive:HABITS[k].negative
export function validTrainingHabits(value:unknown,c:Pick<Career,'year'|'phase'>){
 if(!value||typeof value!=='object')return false
 const q=value as TrainingHabits
 return typeof q.scores==='object'&&q.scores!==null&&HABIT_KEYS.every(k=>Number.isInteger(q.scores[k])&&Math.abs(q.scores[k])<=8)&&
  Number.isInteger(q.count)&&q.count>=1&&q.count<=30&&Number.isInteger(q.lastYear)&&q.lastYear>=0&&q.lastYear<=c.year&&
  Number.isInteger(q.lastPhase)&&q.lastPhase>=0&&q.lastPhase<=c.phase&&typeof q.lastId==='string'&&EVENT_IDS.has(q.lastId)
}
export function adjustTrainingHabits(c:Career,event?:Event,shift?:HabitShift):TrainingHabits|undefined{
 if(!shift||!event||!EVENT_IDS.has(event.id))return c.trainingHabits
 const before=c.trainingHabits
 const scores=Object.fromEntries(HABIT_KEYS.map(k=>[k,Math.max(-8,Math.min(8,(before?.scores[k]??0)+(shift[k]??0)))])) as Record<HabitKey,number>
 return {scores,count:Math.min(30,(before?.count??0)+1),lastYear:c.year,lastPhase:c.phase,lastId:event.id}
}

type Track='horario'|'carga'|'elenco'|'vida'
type Context={fit:boolean;age:number;role:Career['squadRole'];captain:boolean;habits?:TrainingHabits}
type TrainingEvent=Event&{track:Track;when?:(context:Context)=>boolean;minYear?:number}
const op=(label:string,description:string,habitShift:HabitShift,effects:Choice['effects'],headline:string,extra:Partial<Choice>={}):Choice=>
 ({label,description,habitShift,effects,headline,...extra})
const event=(key:string,track:Track,title:string,story:string,choices:Choice[],extra:Partial<TrainingEvent>={}):TrainingEvent=>
 ({id:'rotina-'+key,track,title,story,choices,category:'campo',visual:track==='vida'?'home':track==='elenco'?'career':'training',...extra})
export const TRAINING_EVENTS:TrainingEvent[]=[
 event('chegada','horario','Quem chega primeiro ao CT?',
  'O treino começa às 9h, mas o portão abre bem antes. A comissão vai observar quem está pronto quando a atividade começar.',[
   op('Chegar cedo e aquecer com calma','Tem tempo para ativação e vídeo, mas passa menos tempo com a família de manhã.',{arrival:2,load:1},{disciplina:5,mental:4,talento:3,fisico:3,familia:-2},'Atleta chega cedo e inicia aquecimento antes do elenco',{coachTrust:3,readiness:4,visual:'training'}),
   op('Chegar no horário combinado','Cumpre o combinado sem abrir mão do descanso, mas faz só a preparação coletiva.',{arrival:1,load:-1},{fisico:2,disciplina:1,talento:-1},'Atleta cumpre horário e faz a preparação coletiva',{readiness:2,visual:'rest'}),
   op('Chegar por último, no limite','Ganha um tempo em casa, mas entra em campo sem a ativação inteira.',{arrival:-2},{familia:2,disciplina:-3},'Atleta chega no limite e perde parte do aquecimento',{readiness:-5,coachTrust:-3,visual:'home'}),
  ]),
 event('dupla','elenco','O parceiro novo no coletivo',
  'Um garoto da base está errando o posicionamento. Você tem uma vaga para defender e só mais meia hora de coletivo.',[
   op('Orientar o garoto e fazer a dupla funcionar','O time encaixa melhor. Você usa parte da sessão ensinando em vez de treinar seus próprios lances.',{team:2},{mental:5,disciplina:3,familia:5,talento:-2},'Atleta orienta jovem da base no coletivo',{coachTrust:2,visual:'career'}),
   op('Disputar a vaga e focar no meu treino','Você ganha repetições na sua função, mas o colega precisa se adaptar sozinho.',{team:-2,load:1},{talento:4,mental:1,familia:-3},'Atleta prioriza a disputa por posição durante o coletivo',{readiness:2,visual:'training'}),
   op('Pedir que o auxiliar trabalhe com nós dois','A comissão ajusta a dupla, mas o treino perde alguns minutos de jogo livre.',{team:1},{mental:5,disciplina:3,fisico:-1},'Auxiliar trabalha posicionamento da dupla após pedido do atleta',{coachTrust:2,visual:'career'}),
  ]),
 event('saida','vida','O treino acabou. E agora?',
  'O coletivo obrigatório terminou. Quem quiser pode ficar para um extra; a família chamou para jantar, e os amigos marcaram uma festa mais tarde.',[
   op('Ficar até mais tarde treinando','Você trabalha fundamentos e ganha confiança da comissão, mas acumula cansaço e perde o jantar.',{load:2},{talento:5,fisico:-4,familia:-3},'Atleta estende treino de fundamentos após o coletivo',{coachTrust:3,risk:.08,visual:'training'}),
   op('Sair no horário para ficar com a família','Você cumpre todo o treino obrigatório, recupera energia e perde só o extra. Não é atraso nem falta.',{load:-1,balance:2},{familia:5,fisico:5,mental:3,talento:-2},'Atleta cumpre o coletivo e preserva a noite com a família',{readiness:3,visual:'home'}),
   op('Sair no horário e curtir a festa','Você cumpre o combinado no CT, mas dormir tarde reduz a recuperação para a próxima atividade.',{load:-1,balance:-2},{reputacao:3,fisico:-4,disciplina:-2},'Noite de festa encurta o descanso antes do próximo treino',{fame:3,readiness:-5,visual:'night'}),
   op('Fazer um extra curto e avisar a família','Você treina os fundamentos sem estender toda a sessão, chega ao jantar e abre mão da parte mais visível do treino extra.',{load:1,balance:1},{talento:4,familia:4,fisico:2,mental:3,disciplina:3,reputacao:-2},'Atleta encurta treino extra para conciliar os compromissos',{coachTrust:1,visual:'home'}),
  ],{when:x=>x.age>=18}),
 event('carga','carga','Mais carga ou pernas frescas?',
  'O preparador deixou uma sessão extra disponível entre dois jogos. Você pode pedir mais repetições ou ajustar a carga para chegar inteiro.',[
   op('Pedir uma sessão extra supervisionada','Ganha repetições e confiança, com desgaste maior se o calendário apertar.',{load:2},{talento:5,fisico:-4},'Atleta inclui sessão supervisionada em semana apertada',{coachTrust:2,readiness:-2,risk:.09,visual:'training'}),
   op('Fazer treino leve e recuperação','Preserva as pernas para a rodada, mas abre mão de acelerar a evolução técnica.',{load:-2,balance:1},{fisico:5,talento:-2},'Preparação mais leve preserva atleta para a próxima rodada',{readiness:5,visual:'health'}),
   op('Trocar corrida por fundamentos e vídeo','Você treina leitura de jogo sem aumentar a carga de corrida, mas faz menos trabalho físico.',{load:1},{mental:4,talento:2,fisico:-2},'Atleta troca carga de corrida por fundamentos e vídeo',{coachTrust:1,visual:'training'}),
  ],{when:x=>x.fit}),
 event('atraso','horario','O horário já virou assunto',
  'A comissão notou que você tem chegado no limite do treino. Ela quer saber como vai evitar perder a preparação outra vez.',[
   op('Mudar o trajeto e chegar antes','Você recupera a confiança com um compromisso prático, mas sai de casa mais cedo.',{arrival:3},{disciplina:4,familia:-2},'Atleta muda a rotina para chegar cedo ao CT',{coachTrust:5,readiness:4,visual:'training'}),
   op('Avisar e negociar uma carona com o elenco','O atraso não some hoje, mas você combina apoio e avisa a comissão em vez de sumir.',{arrival:1,team:2},{familia:3,disciplina:1,mental:-1},'Elenco organiza carona e atleta avisa a comissão',{coachTrust:2,visual:'career'}),
   op('Manter a rotina sem conversar','Você não mexe na agenda; a comissão segue insegura sobre sua preparação.',{arrival:-2},{familia:2,disciplina:-4},'Comissão volta a cobrar pontualidade no treino',{coachTrust:-5,readiness:-4,visual:'home'}),
  ],{when:x=>(x.habits?.scores.arrival??0)<=-2}),
 event('parceria','elenco','O elenco pediu sua ajuda',
  'Sua forma de apoiar os colegas chamou atenção. Um reserva quer ficar para treinar jogadas depois do coletivo, e você também tem seu treino planejado.',[
   op('Ficar e praticar as jogadas em dupla','A dupla melhora o entrosamento. Você perde parte do trabalho individual e sai mais cansado.',{team:3,load:1},{mental:4,familia:2,fisico:-3},'Parceiros de elenco treinam jogadas juntos após o coletivo',{coachTrust:2,readiness:2,visual:'training'}),
   op('Combinar outro horário e seguir meu plano','Você mantém o plano e propõe uma sessão em outro dia, com ganho menor de entrosamento.',{team:1,load:1},{talento:3,familia:-1},'Atleta encaixa treino em dupla sem mudar a rotina de hoje',{visual:'career'}),
   op('Fazer a sessão individual sem combinar','Você ganha repetições, mas o colega sai sem a ajuda que esperava.',{team:-2,load:1},{talento:4,mental:-2,familia:-2},'Atleta opta por sessão individual após o treino',{visual:'training'}),
  ],{when:x=>(x.habits?.scores.team??0)>=2}),
 event('coletivo','elenco','Chutar ou servir no coletivo?',
  'No último lance do treino, o placar está empatado. Você tem espaço para tentar decidir, mas um companheiro entra livre pelo lado.',[
   op('Servir o companheiro livre','Você valoriza a melhor posição e o entrosamento, mas não mostra sua finalização neste lance.',{team:2},{mental:4,talento:-1},'Passe no último lance do coletivo chama atenção da comissão',{coachTrust:2,visual:'training'}),
   op('Assumir o chute','Você mostra iniciativa para decidir. Se o time queria a jogada coletiva, terá de justificar a escolha.',{team:-2},{talento:4,reputacao:2,mental:-2},'Atleta assume a finalização decisiva do coletivo',{readiness:2,visual:'career'}),
   op('Segurar e chamar uma tabela','Você tenta criar outra opção de passe, mas pode dar tempo para a defesa voltar.',{team:1},{mental:3,disciplina:-1},'Tabela ensaiada muda o último lance do coletivo',{visual:'training'}),
  ],{when:x=>x.role!=='reserva'}),
 event('familia-viagem','vida','Compromisso de família antes da viagem',
  'Sua família marcou um encontro antes da viagem do clube. A atividade principal é obrigatória; o treino adicional é opcional.',[
   op('Pedir liberação só do treino extra','Você participa do encontro sem faltar à atividade principal, mas perde repetições.',{balance:2,load:-1},{familia:5,fisico:2,talento:-2},'Atleta combina com a comissão saída no horário antes de viajar',{visual:'home'}),
   op('Ficar no treino completo e remarcar','Você mantém a rotina do clube, mas a família precisa mudar o encontro.',{load:2},{talento:4,disciplina:2,familia:-3},'Atleta mantém treino extra antes da viagem do elenco',{coachTrust:2,visual:'training'}),
   op('Sair da atividade obrigatória sem avisar','Você chega cedo ao encontro, mas deixa o exercício sem a participação que o grupo esperava.',{arrival:-2,team:-1},{familia:3,disciplina:-5},'Comissão cobra saída antecipada de atividade obrigatória',{coachTrust:-5,readiness:-3,visual:'home'}),
  ]),
 event('recuperacao','carga','Como treinar durante a recuperação?',
  'Você ainda não está liberado para a carga do elenco. O departamento médico ofereceu atividades adaptadas enquanto os colegas voltam ao campo.',[
   op('Seguir o treino adaptado','Você mantém o ritmo possível e respeita a recuperação, sem correr para voltar.',{load:-2,balance:1},{fisico:3,disciplina:3,talento:-2},'Atleta segue treino adaptado do departamento médico',{coachTrust:2,visual:'health'}),
   op('Pedir treino de vídeo e fundamentos leves','Você treina leitura de jogo com a comissão, mas sai menos ativo fisicamente.',{load:-1},{mental:4,fisico:-1},'Atleta usa vídeo e fundamentos leves durante recuperação',{visual:'training'}),
  ],{when:x=>!x.fit}),
 event('capitao','elenco','O capitão divide a responsabilidade?',
  'Depois de uma derrota, o grupo precisa combinar ajustes no treino. Como capitão, você pode centralizar a conversa ou dividir espaço com os colegas.',[
   op('Ouvir o elenco e dividir a conversa','Mais jogadores participam; a decisão coletiva leva mais tempo.',{team:3},{mental:4,familia:3,reputacao:-2},'Capitão divide palavra com o elenco após derrota',{coachTrust:3,visual:'career'}),
   op('Assumir a conversa e apresentar meu plano','A reunião anda rápido; se o plano falhar, a cobrança cai mais sobre você.',{team:-2},{reputacao:4,disciplina:2,mental:-3},'Capitão assume a responsabilidade pelo plano do vestiário',{coachTrust:1,visual:'career'}),
  ],{when:x=>x.captain,minYear:5}),
 event('festa-reacao','vida','A noite pesou no aquecimento',
  'Depois de algumas noites mal dormidas, a comissão chama você para ajustar a rotina. O próximo coletivo vale espaço no time.',[
   op('Priorizar sono nas próximas rodadas','Você reorganiza os convites e chega mais inteiro ao treino.',{balance:3,arrival:1},{fisico:4,disciplina:3,reputacao:-2},'Atleta reorganiza noites antes de disputa por vaga',{coachTrust:2,readiness:5,visual:'rest'}),
   op('Manter a vida social e fazer ativação mais cedo','Você tenta compensar a noite com mais preparação, mas a falta de sono continua pesando.',{balance:-1,arrival:1},{reputacao:2,disciplina:1,fisico:-4},'Atleta mantém compromissos e chega mais cedo ao CT',{readiness:-3,visual:'training'}),
  ],{when:x=>x.age>=18&&(x.habits?.scores.balance??0)<=-2}),
 event('ultimo','horario','Treino antecipado em dia de chuva',
  'A comissão antecipou a atividade por causa da previsão de chuva. Quem chegar no último minuto pode perder parte da preparação em campo.',[
   op('Confirmar o horário e planejar chegar cedo','Você tem margem para se preparar, mas abre mão de parte da manhã livre.',{arrival:2},{disciplina:3,mental:2,familia:-1},'Atleta se antecipa a mudança no horário do treino',{readiness:4,coachTrust:2,visual:'training'}),
   op('Chegar no novo horário e aquecer com o grupo','Você cumpre o horário sem fazer preparação extra; o aquecimento fica mais curto.',{arrival:1},{disciplina:2,fisico:-1},'Atleta acompanha o novo horário do treino',{visual:'career'}),
   op('Manter o horário antigo mesmo sabendo da mudança','Você ganha tempo pessoal, mas perde a abertura da atividade.',{arrival:-3},{familia:2,disciplina:-4},'Atleta perde a abertura após mudança de horário',{coachTrust:-5,readiness:-5,visual:'home'}),
  ]),
]
const EVENT_IDS=new Set(TRAINING_EVENTS.map(e=>e.id))
const TRACK_BY_ID=new Map(TRAINING_EVENTS.map(e=>[e.id,e.track]))
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
export function trainingMoment(c:Career,ready:(e:Event)=>boolean,veteran=false):Event|undefined{
 if(c.phase<2||c.year<2)return
 const previous=c.trainingHabits
 const elapsed=previous?c.phase-previous.lastPhase:c.phase
 if(veteran?(c.year-(previous?.lastYear??0)<2):elapsed<(previous?3+(c.seed%2):2))return
 const cadence=hash(c.seed+'|rotina|'+c.phase+'|'+c.club)%100
 if(!veteran&&cadence>=(elapsed>=7?61:38))return
 const context:Context={fit:!c.recovery&&!c.injurySeasons,age:c.age,role:c.squadRole,captain:c.captainClub===c.club,habits:previous}
 const available=TRAINING_EVENTS.filter(x=>ready(x)&&c.year>=(x.minYear??0)&&(x.when?.(context)??true))
 const developments=available.filter(x=>['rotina-atraso','rotina-parceria','rotina-festa-reacao','rotina-recuperacao'].includes(x.id))
 const lastTrack=previous&&TRACK_BY_ID.get(previous.lastId)
 const tracks=available.filter(x=>x.track!==lastTrack)
 const first=(previous?.count??0)<2?available.filter(x=>x.id==='rotina-chegada'||x.id==='rotina-dupla'||x.id==='rotina-saida'):[]
 const roll=hash(c.seed+'|'+c.phase+'|'+c.year+'|'+c.club)
 const pool=developments.length&&(first.length===0?roll%5!==0:roll%3===0)?developments:first.length?first:tracks.length?tracks:available
 return pool[(roll>>>3)%pool.length]
}
