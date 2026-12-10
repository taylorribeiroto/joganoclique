import type { Career, Choice, Event } from './engine.ts'

export const LOCKER_MEDICINE_ID='dil-saude-comprimido-vestiario'
export const LOCKER_MEDICINE_FOLLOWUP_ID='dil-saude-avaliacao-vestiario'
type Response='prescricao'|'aceitou'|'avisou'
export type LockerMedicineStory={response:Response;stage:'followup'|'done';year:number;club:string}
type MedicineChoice=Choice&{lockerMedicine?:Response|'close'}

const responses=['prescricao','aceitou','avisou'] as const
const op=(label:string,description:string,headline:string,storyResult:string,effects:Choice['effects'],lockerMedicine:MedicineChoice['lockerMedicine'],extra:Partial<Choice>={}):MedicineChoice=>
 ({label,description,headline,storyResult,effects,lockerMedicine,visual:'health',...extra})
const hash=(value:string)=>{let h=2166136261;for(const ch of value)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h^(h>>>16))>>>0}

export function medicalLockerChoice(choice:Choice):boolean{
 return !!(choice as MedicineChoice).lockerMedicine
}
export const lockerMedicineId=(id:string)=>id===LOCKER_MEDICINE_ID||id===LOCKER_MEDICINE_FOLLOWUP_ID

export function validLockerMedicineStory(value:unknown,year:number):value is LockerMedicineStory{
 if(!value||typeof value!=='object')return false
 const rec=value as Partial<LockerMedicineStory>
 return responses.includes(rec.response as Response)&&(rec.stage==='followup'||rec.stage==='done')&&
  Number.isInteger(rec.year)&&rec.year!>=0&&rec.year!<=year&&typeof rec.club==='string'&&rec.club.length>0&&rec.club.length<=80
}

export function applyLockerMedicine(c:Career,event:Pick<Event,'id'>,choice:Choice):LockerMedicineStory|undefined{
 const decision=(choice as MedicineChoice).lockerMedicine
 if(event.id===LOCKER_MEDICINE_ID&&!c.lockerMedicine&&responses.includes(decision as Response))
  return {response:decision as Response,stage:'followup',year:c.year,club:c.club}
 if(event.id===LOCKER_MEDICINE_FOLLOWUP_ID&&c.lockerMedicine?.stage==='followup'&&decision==='close')
  return {...c.lockerMedicine,stage:'done'}
 return c.lockerMedicine
}

function offer(c:Career):Event {
 const past=c.seasonHistory?.at(-1)
 const evidence=c.stats.fisico<=48
  ?'Sua condição física está baixa nesta fase da carreira.'
  :past&&typeof past.minutes==='number'&&past.minutes>=2550
   ?'Você somou '+past.minutes.toLocaleString('pt-BR')+' minutos no último calendário e sente a carga.'
   :'A carga de treino e a preparação recente já estão pesando.'
 return {id:LOCKER_MEDICINE_ID,title:'Um colega oferece um comprimido no vestiário',category:'pessoal',visual:'health',minAge:18,
  story:evidence+' Depois do treino, um colega oferece um comprimido sem identificação e sem orientação médica. O departamento médico não participou da conversa.',
  choices:[
   op('Usar só o que o médico do clube prescrever','Você não aceita a oferta e mantém a orientação do clube. A fadiga ainda precisa ser avaliada.',
    'Atleta recusa comprimido sem orientação médica','Você não tomou o comprimido oferecido. Seu plano de recuperação ficou com o departamento médico e o cansaço será avaliado.',
    {disciplina:5,mental:2},'prescricao',{coachTrust:2}),
   op('Aceitar e tomar sem orientação','Na história fictícia, tomar o comprimido desconhecido prejudica a condição física e a disciplina. Não melhora sua preparação.',
    'Atleta sente mal-estar após tomar comprimido desconhecido','Na simulação, você tomou o comprimido sem orientação e passou mal. A preparação e a disciplina pioraram; o departamento médico vai avaliar como você está.',
    {fisico:-6,disciplina:-7,mental:-3},'aceitou',{coachTrust:-4,readiness:-6}),
   op('Contar ao médico do clube','Você não aceita o comprimido e conta o que aconteceu em particular. A conversa ajuda o clube a organizar o atendimento.',
    'Atleta relata ao médico oferta de comprimido desconhecido','Você deixou o comprimido de lado e contou ao médico do clube em particular. A equipe vai orientar o elenco sem divulgar seu relato.',
    {disciplina:6,mental:3},'avisou',{coachTrust:4}),
  ]}
}

function followup(state:LockerMedicineStory):Event{
 const common={id:LOCKER_MEDICINE_FOLLOWUP_ID,category:'pessoal' as const,visual:'health' as const}
 if(state.response==='aceitou')return {...common,title:'O departamento médico avalia seu mal-estar',
  story:'Depois do mal-estar registrado no vestiário, a equipe médica quer acompanhar sua volta à rotina. Você não ganhou nenhum benefício esportivo com o comprimido.',
  choices:[
   op('Seguir a revisão médica e reduzir a carga','O acompanhamento recupera parte da confiança e ajuda seu físico; você abre mão de intensidade antes do jogo.',
    'Atleta reduz a carga após avaliação de mal-estar','O departamento médico ajustou sua participação. Você voltou à rotina com menos carga e sem recuperar imediatamente o tempo de preparação perdido.',
    {fisico:3,disciplina:4,talento:-2},'close',{coachTrust:3,readiness:-2}),
   op('Aceitar avaliação reservada com o clube','Você aborda o mal-estar com a equipe responsável e evita nova exposição no vestiário. A preparação continua limitada.',
    'Atleta mantém o acompanhamento médico em particular','O acompanhamento ficou entre você e a equipe. A decisão preservou sua privacidade, mas os ajustes de preparação permanecem.',
    {mental:3,disciplina:3,reputacao:-2},'close',{coachTrust:2,readiness:-1}),
  ]}
 if(state.response==='avisou')return {...common,title:'O clube organiza uma orientação ao elenco',
  story:'Depois do relato feito em particular, o departamento médico prepara uma conversa geral sobre cuidado e orientação profissional. Ele não vai citar seu nome nem fazer acusações.',
  choices:[
   op('Apoiar a orientação com o departamento médico','Você ajuda o grupo a conhecer os canais de saúde. O encontro ocupa parte da janela de preparação.',
    'Atleta apoia orientação de saúde no vestiário','O elenco recebeu orientação de saúde sem identificar seu relato. A comissão valorizou sua postura e o encontro ocupou parte da preparação.',
    {disciplina:5,mental:3,fisico:-2},'close',{coachTrust:4,readiness:-2}),
   op('Manter o relato em particular','O clube dá a orientação sem sua participação direta. Você guarda o assunto e mantém a agenda.',
    'Departamento médico conduz orientação sem expor atleta','O clube seguiu com a orientação sem divulgar o relato. Você não precisou participar publicamente e preservou sua rotina.',
    {mental:4,disciplina:2,reputacao:-1},'close',{readiness:2}),
  ]}
 return {...common,title:'Seu cansaço entra na avaliação do clube',
  story:'Você recusou a oferta do vestiário. O departamento médico avaliou a carga recente e combinou a rotina com a comissão.',
  choices:[
   op('Priorizar recuperação com orientação do clube','Você troca um bloco de intensidade por descanso acompanhado e ganha condição física.',
    'Atleta alivia a carga com orientação do clube','Você seguiu a orientação de recuperação e recuperou parte da condição física. O bloco intenso ficou de fora.',
    {fisico:4,disciplina:3,talento:-2},'close',{coachTrust:2,readiness:2}),
   op('Seguir a rotina liberada pelo médico','A equipe libera apenas a rotina habitual. Você mantém seu trabalho de campo, sem acelerar o calendário.',
    'Atleta mantém a rotina liberada pelo departamento médico','Você manteve a rotina habitual aprovada pelo clube. A preparação seguiu com menos margem de recuperação do que numa pausa extra.',
    {disciplina:4,talento:2,fisico:-2},'close',{coachTrust:2}),
  ]}
}

/** Once per career for the offer; the result is prioritised on the next free decision. */
export function lockerMedicineEvent(c:Career,slot:number,allowOffer=true):Event|undefined{
 if(c.healthStoryVersion!==1||c.completed)return
 if(c.lockerMedicine?.stage==='followup')return followup(c.lockerMedicine)
 if(!allowOffer||c.lockerMedicine||c.age<18||c.age>=39||c.year<3||c.recovery||c.injurySeasons)return
 const last=c.seasonHistory?.at(-1)
 const fatigue=c.stats.fisico<=54||(c.nextMatchReadiness??0)<=-6||
  (c.trainingHabits?.scores.load??0)>=3||((last?.minutes??0)>=2550&&c.stats.fisico<=70)
 if(!fatigue)return
 if(c.stats.fisico<=40||hash([c.seed,c.year,c.phase,slot,'locker-medicine'].join('|'))%4===0)return offer(c)
}
