import {validVeteranRole,veteranRoleActionValid,veteranRoleImpact,type VeteranRole,type VeteranRoleAction} from './veteran-role.ts'
import {type ReturnLoadChoice} from './return-load.ts'
import {weeksForGames} from './career-evolution.ts'
import {EVOLUTION_BALANCE as B} from './evolution-balance.ts'
import {healthCalendarEnabled,INJURY_CARE_EVENT,injuryDescription,injuryForCalendar,injuryForChoice,injuryName,severityLabel,type InjuryKind,type InjuryMechanism,type InjurySeverity} from './injury-care.ts'
import {transferMoney} from './transfer-currency.ts'
import type { Career, Choice, Event } from './engine.ts'
import { footballRole } from './football-decisions.ts'

export type PlayingStyle='forte'|'tecnico'|'agressivo'
export type FreeKickFocus='direta'|'levantamento'
export type SportingState={style?:PlayingStyle;freeKicks?:FreeKickFocus;coachUntil?:number;veteranRole?:VeteranRole}
export type SportingDecision={style?:PlayingStyle;freeKicks?:FreeKickFocus;outsideCoach?:true;veteranRole?:VeteranRoleAction}
export type RecoveryApproach='integral'|'adiantada'|'controlada'|'segunda-opiniao'|'conservadora'|'cirurgia'
export type FootballStoryStage='regular'|'veteran-opening'|'veteran-training'

const STYLES:Record<PlayingStyle,{selection:number;minutes:number;goals:number;assists:number;wear:number}>={
 forte:{selection:.012,minutes:4,goals:1,assists:.97,wear:.94},
 tecnico:{selection:0,minutes:0,goals:.98,assists:1.14,wear:.96},
 agressivo:{selection:.026,minutes:-3,goals:1.10,assists:.98,wear:1.29},
}
const NEUTRAL={selection:0,minutes:0,goals:1,assists:1,wear:1}
export function validSportingState(value:unknown,year:number,position?:string){
 if(!value||typeof value!=='object')return false
 const s=value as SportingState
 return (s.style===undefined||Object.hasOwn(STYLES,s.style))&&
  (s.freeKicks===undefined||s.freeKicks==='direta'||s.freeKicks==='levantamento')&&
  (s.veteranRole===undefined||validVeteranRole(s.veteranRole,year,position))&&
  (s.coachUntil===undefined||(Number.isInteger(s.coachUntil)&&s.coachUntil>=1&&s.coachUntil<=year+2))
}
export function applySportingDecision(c:Career,decision?:SportingDecision):SportingState|undefined{
 if(!decision)return c.sportingState
 return {...c.sportingState,
  ...(decision.style?{style:decision.style}:{}),
  ...(decision.freeKicks?{freeKicks:decision.freeKicks}:{}),
  ...(decision.outsideCoach?{coachUntil:c.year+2}:{}),
  ...(decision.veteranRole!==undefined&&!c.sportingState?.veteranRole&&c.age>=30&&c.age<=37&&
   veteranRoleActionValid(decision.veteranRole,c.position)?{veteranRole:{action:decision.veteranRole,season:c.year+1}}:{}),
 }
}
export function sportingModifiers(
 c:Pick<Career,'position'|'age'>,season:number,trust:number,talent:number,state?:SportingState,
){
 const base=state?.style?STYLES[state.style]:NEUTRAL
 const coachActive=(state?.coachUntil??0)>=season
 const role=veteranRoleImpact(c,season,state)
 const freeKick=trust>=52&&c.position!=='Goleiro'?state?.freeKicks:undefined
 return {
  ...base,
  selection:base.selection+role.selection,goals:base.goals*role.goals,assists:base.assists*role.assists,
  wear:base.wear*role.wear*(coachActive?.73:1)*(c.age>=31&&state?.style==='agressivo'?1.07:1),
  minutes:base.minutes+role.minutes+(coachActive?1:0),
  goalBonus:freeKick==='direta'?.032+talent*.00055:0,
  assistBonus:freeKick==='levantamento'?.04+talent*.00051:0,
  coachActive,
 }
}

type Scene=Event&{when?:(c:Career)=>boolean}
const op=(label:string,description:string,headline:string,effects:Choice['effects'],extra:Partial<Choice>={}):Choice=>
 ({label,description,headline,effects,...extra})
const scene=(id:string,title:string,story:string,choices:Choice[],when?:Scene['when']):Scene=>
 ({id:'story-campo-'+id,title,story,choices,category:'campo',visual:'training',when})
const fit=(c:Career)=>!c.recovery&&!c.injurySeasons
const hasCoach=(c:Career)=>(c.sportingState?.coachUntil??0)>c.year
const canLead=(c:Career)=>c.age>=21&&c.squadRole!=='reserva'&&(c.coachTrust??0)>=54&&c.captainClub!==c.club
export const SPORTING_CAPTAIN_EVENT_ID='story-campo-bracadeira'
export const RETURN_TO_PLAY_ID='story-campo-volta-medica'
export const RETURN_LOAD_EVENT_ID='story-campo-volta-minutos'

function optionsForStyle(c:Career):Scene{
 const role=footballRole(c.position)
 const version={
  goleiro:{area:'a área',strong:'Ganhar presença nas bolas aéreas',technical:'Virar uma saída de passe para o time',aggressive:'Antecipar nas costas da zaga'},
  zaga:{area:'a defesa',strong:'Vencer duelos no corpo e pelo alto',technical:'Conduzir e melhorar o primeiro passe',aggressive:'Saltar na pressão e antecipar'},
  lado:{area:'o corredor',strong:'Segurar contato e sustentar a faixa',technical:'Trabalhar drible e cruzamento',aggressive:'Pressionar alto e atacar em transição'},
  meio:{area:'o meio-campo',strong:'Proteger a bola nos duelos',technical:'Cadenciar e melhorar o último passe',aggressive:'Morder na pressão e acelerar'},
  ataque:{area:'o ataque',strong:'Ganhar no corpo e fazer o pivô',technical:'Trabalhar domínio e combinação curta',aggressive:'Atacar a profundidade em velocidade'},
 }[role]
 const older=c.age>=30
 return scene('perfil-'+role,'Que tipo de jogador você quer ser?',
  `A comissão quer que você defina sua identidade em ${version.area}. ${older?'Seu corpo já exige mais controle da carga.':'Uma especialidade construída agora pode acompanhar você por toda a carreira.'}`,[
   op(version.strong,'Prioriza força e constância. O físico aumenta e você tende a sustentar mais minutos, mas cede parte das repetições de criação.',
    'Jogador direciona o trabalho a duelos e resistência',{fisico:6,disciplina:3,talento:-3},
    {sporting:{style:'forte'},coachTrust:1,readiness:2}),
   op(version.technical,role==='goleiro'?'Especializa a saída de bola e a leitura. A comissão vê um goleiro mais técnico, mas o foco tira parte do treino de força.':'Ganha técnica e leitura. Seu estilo tende a aumentar as assistências por 90 minutos, em troca de treinar menos força.',
    'Treino técnico vira marca do atleta',{talento:6,mental:4,fisico:-3},
    {sporting:{style:'tecnico'},coachTrust:2,readiness:1}),
   op(version.aggressive,role==='goleiro'?'A postura adiantada aumenta as chances de entrar no jogo, mas a intensidade cobra desgaste.':'A intensidade abre mais chances de entrar e finalizar, mas cobra desgaste e aumenta o risco de lesões por carga.',
    'Atleta adota estilo de pressão e antecipação',{mental:4,talento:3,disciplina:-4,fisico:-4},
    {sporting:{style:'agressivo'},readiness:-2,risk:older?.12:.065}),
 ],c=>fit(c)&&!c.sportingState?.style)
}
function outsideCoach(c:Career):Scene{
 const price=Math.min(18000,Math.max(4500,Math.round((c.monthlySalary??5000)*.3/100)*100))
 const formatted=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(price)
 return scene('preparador','Confiar no plano do clube ou contratar ajuda?',
  'A comissão acredita que você precisa treinar mais. Você não está convencido: a carga das últimas semanas atrapalhou sua recuperação. Um preparador particular propõe acompanhar seu calendário por duas temporadas.',[
   op('Contratar preparador particular',
    `Custa ${formatted} no caixa, uma só vez. O apoio reduz o desgaste em duas temporadas, mas a comissão não gosta de saber que ficou de fora do plano.`,
    'Atleta contrata preparador particular após desacordo sobre a carga',{fisico:5,mental:3,familia:-2},
    {money:-price,coachTrust:-8,readiness:2,sporting:{outsideCoach:true},visual:'health'}),
   op('Pedir uma revisão com o preparador do clube',
    'Você não gasta dinheiro e reconstrói parte da confiança. Em troca, ajusta a carga apenas para a temporada que vem, com menos minutos.',
    'Atleta e clube concordam em rever a carga de trabalho',{disciplina:5,fisico:4,talento:-3},
    {coachTrust:6,readiness:3,footballPlan:'minutos',visual:'career'}),
   op('Seguir a carga proposta sem contestar',
    'A comissão valoriza que você aceite a agenda. A carga extra mantém ritmo, mas pesa no físico e pode causar um afastamento.',
    'Atleta mantém plano original apesar do desgaste',{talento:5,disciplina:3,fisico:-6},
    {coachTrust:4,readiness:-2,risk:.12,footballPlan:'ritmo'}),
 ],c=>c.age>=24&&fit(c)&&!hasCoach(c)&&c.money>=price&&(c.coachTrust??45)<68&&(c.age>=30||c.stats.fisico<=67))
}
const freeKickScene=scene('faltas','A bola parada ficou sem dono',
 'O principal cobrador deixou o clube. O treinador vai definir quem fica com as faltas diretas e quem prepara os levantamentos.',[
  op('Treinar e pedir faltas diretas','Você melhora sua finalização e vira opção para faltas diretas. Com a confiança da comissão, isso aumenta a chance real de marcar. O treino extra pesa nas pernas.',
   'Comissão inclui atleta na disputa pelas faltas diretas',{talento:6,disciplina:2,fisico:-4},
   {sporting:{freeKicks:'direta'},coachTrust:2,readiness:-1}),
  op('Assumir os cruzamentos de falta','Você trabalha a entrega na área. Quando a comissão confia no seu trabalho, a especialidade aumenta suas chances de assistência, mas não os chutes diretos.',
   'Atleta passa a ensaiar cruzamentos de bola parada',{talento:4,mental:4,fisico:-3},
   {sporting:{freeKicks:'levantamento'},coachTrust:3,readiness:1}),
  op('Deixar as cobranças para o companheiro','Você mantém foco na sua função e ganha condição para jogar. Abre mão das faltas e da exposição que elas podem dar.',
   'Jogador escolhe manter seu papel e deixa a bola parada para o elenco',{fisico:5,disciplina:3,reputacao:-3},{coachTrust:2,readiness:3}),
 ],c=>fit(c)&&c.age>=19&&c.position!=='Goleiro'&&c.squadRole!=='reserva'&&(c.coachTrust??0)>=48&&!c.sportingState?.freeKicks)
const captainScene=scene('bracadeira','Quem disputa a braçadeira?',
 'O treinador vai ouvir candidatos antes de nomear a liderança. Para levar a faixa, é preciso estar entre os titulares e ter disciplina e confiança no clube.',[
  op('Conversar com o treinador e pedir a faixa','Você coloca seu nome na disputa. O resultado depende da sua trajetória e da confiança da comissão, não só da conversa.',
   'Atleta se candidata à braçadeira',{mental:4,reputacao:3,disciplina:-2},{readiness:-1,visual:'career'}),
  op('Apoiar o outro nome e orientar o elenco','Você aumenta sua confiança com a comissão e lidera sem oficializar a faixa, mas abre mão do destaque público.',
   'Jogador apoia outro candidato e assume papel no vestiário',{mental:5,disciplina:4,reputacao:-3},{coachTrust:5,readiness:2,visual:'career'}),
  op('Não disputar e focar na minha vaga','Você preserva a preparação, mas fica fora da conversa de liderança desta vez.',
   'Atleta prefere manter foco na vaga em vez de disputar a faixa',{fisico:4,disciplina:2,reputacao:-3},{readiness:3,visual:'rest'}),
 ],canLead)
const veteranTempo=scene('ritmo-veterano','Fôlego ou inteligência de jogo?',
 'Você já não precisa correr cada metro para mandar no jogo. A comissão quer medir a carga e escolher o que você vai priorizar na próxima temporada.',[
  op('Investir no físico e sustentar minutos','Você fortalece o corpo e tende a jogar mais. A carga custa um pouco de técnica e de descanso depois do treino.',
   'Veterano reforça o físico para sustentar a minutagem',{fisico:7,disciplina:3,talento:-4},{footballPlan:'ritmo',readiness:1,coachTrust:2}),
  op('Afiar a técnica e cadenciar o jogo','Menos corridas e mais controle de bola. A criação ganha espaço, mas você participa de menos chegadas para finalizar e trabalha menos força.',
   'Veterano troca intensidade por passe e controle de ritmo',{talento:5,mental:6,fisico:-3},{footballPlan:'criacao',readiness:2,coachTrust:2}),
  op('Administrar carga e pedir minutos limitados','Você preserva o corpo para a sequência e reduz desgaste, mas sai de campo mais cedo.',
   'Comissão programa minutos mais curtos para o veterano',{fisico:5,mental:2,talento:-2},{footballPlan:'minutos',readiness:3,visual:'health'}),
 ],c=>c.age>=30&&fit(c))
const mentorship=scene('mentor-ou-vaga','Ensinar ou defender sua vaga?',
 'Um jogador da base subiu na sua posição. O treinador quer que você decida entre ajudar na transição ou disputar cada minuto de treino com ele.',[
  op('Ser mentor do talento da base','Você ganha leitura e confiança da comissão. Divide os ensaios e parte dos minutos com o jovem, em vez de jogar sempre até o fim.',
   'Veterano vira referência para jovem da base',{mental:7,disciplina:3,talento:-3},{footballPlan:'minutos',coachTrust:7,readiness:2,visual:'career'}),
  op('Disputar a vaga com força total','Você reforça os fundamentos e busca mais minutos. O esforço extra pesa no corpo e aumenta o risco de lesão.',
   'Veterano decide brigar por cada minuto com a promessa',{talento:7,mental:2,fisico:-6},{footballPlan:'ritmo',readiness:-2,risk:.14}),
  op('Combinar funções diferentes no coletivo','Você propõe dividir o campo sem dividir a mesma vaga. Mais opções para entrar, menos tempo treinando sua função de origem.',
   'Treinador ensaia jovem e veterano em funções complementares',{mental:5,disciplina:3,talento:-3},{footballPlan:'polivalencia',coachTrust:4,readiness:1}),
 ],c=>c.age>=30&&fit(c))

function mix(s:string){
 let v=2166136261
 for(const ch of s)v=Math.imul(v^ch.charCodeAt(0),16777619)>>>0
 return v>>>0
}
export function storyFootballEvent(c:Career,ready:(event:Event)=>boolean,stage:FootballStoryStage):Event|undefined{
 if(c.completed)return
 const style=optionsForStyle(c)
 const coach=outsideCoach(c)
 const draw=mix([c.seed,c.phase,c.year,c.club,stage,'story-campo'].join('|'))
 const pool=stage==='veteran-training'?[veteranTempo,coach,style,freeKickScene]:
   stage==='veteran-opening'?[mentorship,captainScene,coach,style,freeKickScene]:
   [style,freeKickScene,captainScene,coach,veteranTempo,mentorship]
 const eligible=pool.filter(e=>ready(e)&&(e.when?.(c)??true)&&(!c.footballPlan||e.choices.every(ch=>!ch.footballPlan)))
 if(stage==='regular'){
  if(c.year<1)return
  const justPlayed=(c.newsArchive??[]).slice(-5).some(n=>n.eventId.startsWith('story-campo-'))
  if(justPlayed||draw%100>=(c.age>=30?46:33))return
 }else if(draw%100>=(stage==='veteran-training'?64:44))return
 if(!eligible.length)return
 const starvingStyle=eligible.find(x=>x.id===style.id)
 if(stage==='regular'&&c.age<=19&&starvingStyle)return starvingStyle
 const personalCoach=eligible.find(x=>x.id===coach.id)
 if(personalCoach&&draw%3!==0)return personalCoach
 return eligible[(draw>>>8)%eligible.length]
}

// Reuse the same recovery decision for a new diagnosis or a saved active injury.
export const MEDICAL_RETURN_CHOICES:Choice[]=[
 op('Esperar ficar 100%','Você mantém o prazo indicado pelo departamento médico. Protege a recuperação e volta sem abreviar a reabilitação.',
  'Atleta prioriza recuperação integral',{disciplina:5,fisico:3,reputacao:-2},{recoveryApproach:'integral',coachTrust:2,visual:'health'}),
 op('Aceitar uma volta adiantada','Se o teste de retorno na simulação der certo, você perde menos jogos. Uma recaída, porém, pode prolongar o afastamento e afetar seu geral.',
  'Atleta tenta antecipar a volta com acompanhamento médico',{reputacao:4,disciplina:-4,mental:-2},
  {recoveryApproach:'adiantada',coachTrust:-2,visual:'health'}),
 op('Voltar com minutos controlados','Você não antecipa a liberação. Depois de voltar, entra por períodos mais curtos para controlar a carga.',
  'Atleta combina retorno com minutos controlados',{mental:5,fisico:2,talento:-2},
  {recoveryApproach:'controlada',footballPlan:'retorno',coachTrust:3,visual:'health'}),
]
const secondOpinion=op('Pedir segunda opinião a um fisioterapeuta',
 'Um fisioterapeuta trabalha com o médico do clube e reavalia o prazo. Na simulação, a avaliação pode reduzir a previsão de afastamento; a volta continua gradual.',
 'Atleta busca segunda opinião antes de voltar aos jogos',{mental:5,disciplina:2,fisico:-2},
 {recoveryApproach:'segunda-opiniao',footballPlan:'retorno',coachTrust:1,visual:'health'})
export const seriousRecovery=(recovery:MedicalRecovery)=>recovery.gamesRemaining>=7||recovery.overallPenalty>=5

const requiresPlan=(r:MedicalRecovery)=>(r.severity==='moderada'||r.severity==='grave')&&!!r.kind&&r.kind!=='concussion'
const recoveryWindow=(games:number)=>games+' '+(games===1?'jogo':'jogos')+' (cerca de '+weeksForGames(games)+' sem.)'
function specialistChoice(c:Career,recovery:MedicalRecovery):Choice|undefined{
 const s=B.injury.specialist
 const fee=Math.round(Math.min(s.maxFee,Math.max(s.baseFee,(c.monthlySalary??0)*s.salaryShare))/100)*100
 if(c.money<fee)return
 return { ...secondOpinion,label:'Consultar um especialista · '+transferMoney(fee),money:-fee,
  footballPlan:c.footballPlan?undefined:'retorno',
  description:recovery.kind==='concussion'?
   'Avaliação especializada e protocolo de retorno, sem abreviar a liberação. Você paga '+transferMoney(fee)+' pela consulta.':
   'Uma avaliação independente pode revisar a previsão, mas não arrisca uma volta com dor. Você paga '+transferMoney(fee)+' pela consulta.'}
}
export function medicalDiagnosisChoices(c:Career,recovery:MedicalRecovery):Choice[]{
 const specialist=healthCalendarEnabled(c)?specialistChoice(c,recovery):undefined
 if(requiresPlan(recovery)){
  const surgical=B.injury.surgery
  const fee=Math.round(Math.min(surgical.maxFee,Math.max(surgical.minFee,(c.monthlySalary??0)*surgical.feeMonths))/100)*100
  const portion=Math.round(fee*surgical.patientShare)
  const copay=Math.max(0,Math.min(c.money,portion))
  const costText=copay>0?' Sua parte do custo: '+transferMoney(copay)+'.':' O clube cobre o custo por falta de saldo.'
  return [
   op('Seguir o tratamento conservador','Você evita a cirurgia e o custo inicial. A lesão tem maior chance de recair durante a reabilitação e ampliar o afastamento.','Jogador inicia tratamento conservador',{disciplina:3,reputacao:-2}, {recoveryApproach:'conservadora',visual:'health'}),
   op('Fazer cirurgia','Acrescenta '+surgical.extraGames+' jogos à previsão inicial, mas reduz a chance de recaída durante a reabilitação.'+costText,'Jogador inicia recuperação após cirurgia',{mental:3,fisico:-2}, {recoveryApproach:'cirurgia',visual:'health',money:copay?-copay:undefined}),
   ...(recovery.severity==='moderada'?[{...MEDICAL_RETURN_CHOICES[1]!,label:'Tentar voltar mesmo com dor',description:'Só volta se passar pelo teste. Pode perder menos jogos ou agravar a lesão e ficar mais tempo fora.'}]:[]),
   ...(specialist?[specialist]:healthCalendarEnabled(c)?[op('Pedir avaliação pelo clube','Sem custo pessoal. A reavaliação do clube pode orientar o plano sem antecipar a volta.','Atleta pede reavaliação no clube',{mental:1}, {recoveryApproach:'segunda-opiniao',visual:'health'})]:[]),
  ]
 }
 if(healthCalendarEnabled(c)){
  const [wait,early,control]=MEDICAL_RETURN_CHOICES
  const controlled={...control,label:'Voltar por até 20 minutos',description:'Só depois da liberação. A primeira entrada tem limite de 20 minutos e existe risco residual de recaída, maior com carga alta ou condição baixa.',
   returnLoad:'vinte' as const,footballPlan:c.footballPlan?undefined:'retorno' as const}
  const waitExtra={...wait,label:'Esperar mais uma rodada após a liberação',description:'Troca um jogo a mais de recuperação por uma volta sem o limite especial de 20 minutos. A lesão não recai nesta fase de retorno.',
   returnLoad:'esperar' as const}
  // Concussão não oferece retorno enquanto houver sintomas, mesmo em um jogo importante.
  if(recovery.kind==='concussion')return [
   {...wait,label:'Cumprir o protocolo do clube',description:'Afastamento integral até liberação. Preserva a recuperação, mesmo com o time desfalcado.'},
   {...controlled,label:'Planejar uma volta gradual',description:'Cumpre o mesmo afastamento. Só depois da liberação, a primeira entrada dura no máximo 20 minutos.'},
   ...(specialist?[specialist]:[]),
  ]
  const risk={...early,label:'Tentar voltar mesmo com dor',description:'Você aceita um retorno antecipado só se passar pelo teste. Pode perder menos jogos ou agravar a mesma lesão e ficar mais tempo fora.'}
  return [waitExtra,risk,controlled,...(specialist?[specialist]:[])]
 }
 if(c.healthStoryVersion!==1||!seriousRecovery(recovery))return MEDICAL_RETURN_CHOICES
 if(c.footballPlan){
  const {footballPlan:_,...option}=secondOpinion
  return [...MEDICAL_RETURN_CHOICES.slice(0,2),{...option,description:'Um fisioterapeuta reavalia o prazo junto do médico do clube. Na simulação, isso pode reduzir o afastamento sem trocar o plano que você já escolheu.'}]
 }
 return [...MEDICAL_RETURN_CHOICES.slice(0,2),secondOpinion]
}

export function medicalReturnEvent(c:Career):Event|undefined{
 if(c.completed)return
 const base=c.recovery??(c.injurySeasons?{gamesRemaining:c.injurySeasons*4,overallPenalty:c.injurySeasons*2}:undefined)
 if(!base){
  const forecast=injuryForCalendar(c)
  if(!forecast)return
  const diagnosed=injuryForChoice(c,forecast.kind,forecast.severity,forecast.mechanism)
  return {id:INJURY_CARE_EVENT,injuryKind:forecast.kind,injurySeverity:forecast.severity,injuryMechanism:forecast.mechanism,
   title:injuryName(forecast.kind,forecast.severity)+' · '+severityLabel(forecast.severity),
   story:injuryDescription(forecast.kind,forecast.mechanism)+' Afastamento previsto: '+recoveryWindow(diagnosed.gamesRemaining)+'. Qual é o plano?',
   choices:medicalDiagnosisChoices(c,diagnosed),visual:'health',category:'campo'}
 }
 if(c.recovery?.approach){
  if(!healthCalendarEnabled(c)||!c.recovery.returnPlanPending||c.recovery.returnLoad||c.recovery.kind==='concussion'||
   (c.recovery.approach!=='conservadora'&&c.recovery.approach!=='cirurgia'&&c.recovery.approach!=='segunda-opiniao'))return
  return {id:RETURN_LOAD_EVENT_ID,title:'Depois do tratamento: como será a primeira volta?',
   story:'Seu tratamento já foi definido. A volta só acontece quando o clube liberar. A comissão quer planejar seus primeiros minutos.',
   choices:[
    {...MEDICAL_RETURN_CHOICES[2],label:'Voltar por até 20 minutos',description:'A primeira entrada é no segundo tempo, com no máximo 20 minutos. Carga alta e condição baixa aumentam o risco residual de recaída.',returnLoad:'vinte',footballPlan:undefined},
    {...MEDICAL_RETURN_CHOICES[0],label:'Esperar mais uma rodada após a liberação',description:'Fique fora uma rodada adicional; depois volta sem o limite especial de minutos.',returnLoad:'esperar'}
   ],visual:'health',category:'campo'}
 }
 if(requiresPlan(base))return {id:RETURN_TO_PLAY_ID,title:'Escolher o tratamento da lesão '+(base.severity??'moderada'),
   story:(base.kind&&base.mechanism?injuryDescription(base.kind,base.mechanism)+' ':'')+'O boletim prevê '+recoveryWindow(base.gamesRemaining)+' fora.',choices:medicalDiagnosisChoices(c,base),visual:'health',category:'campo'}
 const games=base.gamesRemaining
 const serious=c.healthStoryVersion===1&&seriousRecovery(base)
 if(serious){
  const recent=c.seasonHistory?.at(-1)
  const missed=recent?.season===c.year?recent.gamesMissed??0:0
  return {id:RETURN_TO_PLAY_ID,title:'Depois da lesão grave, como voltar?',story:
   (missed>0?'O último calendário registrou '+missed+(missed===1?' jogo perdido por lesão. ':' jogos perdidos por lesão. '):'')+
   'O departamento médico prevê mais '+(base.severity?recoveryWindow(games)+' fora. ':games+(games===1?' jogo fora. ':' jogos fora. '))+
   'Siga a previsão, tente antecipar com supervisão ou peça uma segunda avaliação antes da volta.',
   choices:medicalDiagnosisChoices(c,base),visual:'health',category:'campo'}
 }
 return {id:RETURN_TO_PLAY_ID,title:'O retorno pode esperar?',story:'O departamento médico prevê mais '+(base.severity?recoveryWindow(games)+' fora. ':games+(games===1?' jogo fora. ':' jogos fora. '))+
  'Você pode cumprir o prazo integral, aceitar um retorno monitorado mais cedo ou combinar minutos controlados após a liberação.',
  choices:healthCalendarEnabled(c)?medicalDiagnosisChoices(c,base):c.footballPlan?MEDICAL_RETURN_CHOICES.map(({footballPlan:_,...x})=>x.recoveryApproach==='controlada'
   ?{...x,recoveryApproach:'integral',label:'Cumprir o afastamento e ajudar no vídeo',description:'Você mantém a reabilitação e o plano tático já combinado, apoiando o elenco na preparação.',headline:'Atleta acompanha preparação do elenco durante reabilitação'}
   :x):MEDICAL_RETURN_CHOICES,visual:'health',category:'campo'}
}

export type MedicalRecovery={kind?:InjuryKind;severity?:InjurySeverity;mechanism?:InjuryMechanism;gamesRemaining:number;overallPenalty:number;approach?:RecoveryApproach;returnLoad?:ReturnLoadChoice;returnPlanPending?:true}
export function recoveryDecision<T extends MedicalRecovery>(base:T|undefined,approach:RecoveryApproach|undefined,age:number,fitness:number,roll:number,coachActive=false,dose?:ReturnLoadChoice,stagePlan=false):{
 recovery:T|undefined;setback:boolean;detail?:string
}{
 if(!base||!approach)return {recovery:base,setback:false}
 if(dose&&!base.returnLoad){
  const selected=dose==='esperar'?Math.min(base.severity?B.injury.maximumGames:16,base.gamesRemaining+1):base.gamesRemaining
  return {recovery:{...base,approach:base.approach??approach,gamesRemaining:selected,returnLoad:dose,returnPlanPending:undefined},setback:false,
   detail:dose==='esperar'?'Liberação mantida; você combinou uma rodada adicional de recuperação. Prazo: '+selected+' jogos fora.':
    'Liberação mantida. Na primeira entrada, o limite é de 20 minutos. O desfecho da volta será registrado no calendário.'}
 }
 if(base.approach)return {recovery:base,setback:false}
 const suffix=base.severity?recoveryWindow:(games:number)=>games+(games===1?' jogo':' jogos')
 if(approach==='conservadora'||approach==='cirurgia'){
  if(!requiresPlan(base))return {recovery:base,setback:false}
  const i=B.injury,p=i.conservative,surgical=approach==='cirurgia'
  const contextualRisk=(age>=32?p.olderAdd:0)+(fitness<55?p.lowFitnessAdd:0)-(coachActive?p.trainerReduction:0)
  const risk=surgical?i.surgery.relapseRisk+contextualRisk*i.surgery.riskSensitivity:p.baseRisk+contextualRisk
  const setback=roll<risk
  const extra=surgical?i.surgery.extraGames+(setback?i.surgery.relapseExtraGames:0):setback?p.extraGames:0
  const gamesRemaining=Math.min(i.maximumGames,base.gamesRemaining+extra)
  const overallPenalty=Math.min(i.maximumPenalty,base.overallPenalty+(surgical?i.surgery.extraPenalty:setback?p.extraPenalty:0))
  return {recovery:{...base,gamesRemaining,overallPenalty,approach,...(stagePlan?{returnPlanPending:true as const}:{})},setback,detail:
   (surgical?'Cirurgia realizada na simulação. ':'Tratamento conservador iniciado. ')+
   (setback?'A lesão recaiu durante a reabilitação e o afastamento aumentou. ':'Sem recaída na reabilitação. ')+'Previsão: '+suffix(gamesRemaining)+' fora.'}
 }
 if(approach==='segunda-opiniao'){
  const s=B.injury.specialist
  const improved=base.kind!=='concussion'&&base.gamesRemaining>=3&&roll<(requiresPlan(base)?s.complexPlanChance:s.betterPlanChance)
  const gamesRemaining=improved?base.gamesRemaining-Math.min(s.maxGamesSaved,Math.floor(base.gamesRemaining/3)):base.gamesRemaining
  const detail=improved
   ?'Na simulação, a segunda avaliação revisou a previsão de '+suffix(base.gamesRemaining)+' para '+suffix(gamesRemaining)+' fora. A liberação continua gradual.'
   :'Na simulação, a segunda avaliação confirmou '+suffix(gamesRemaining)+' fora. Não houve antecipação nem recaída.'
  return {recovery:{...base,gamesRemaining,approach,...(stagePlan&&base.kind!=='concussion'?{returnPlanPending:true as const}:{})},setback:false,detail}
 }
 if(approach!=='adiantada'){
  const detail=approach==='integral'
   ?'A equipe médica mantém a previsão de '+suffix(base.gamesRemaining)+' fora; o atleta optou por voltar só após a recuperação integral.'
   :'A equipe médica mantém a previsão de '+suffix(base.gamesRemaining)+' fora. A volta será administrada depois da liberação.'
  return {recovery:{...base,approach},setback:false,detail}
 }
 if(base.kind==='concussion')return {recovery:base,setback:false}
 const early=B.injury.earlyReturn
 const risk=Math.max(early.minRisk,Math.min(early.maxRisk,early.baseRisk+base.gamesRemaining*early.perGame+
  (age>=early.olderAge?early.olderAdd:0)+(fitness<early.lowFitness?early.lowFitnessAdd:0)-(coachActive?early.trainerReduction:0)))
 if(roll<risk){
  const gamesRemaining=Math.min(base.severity?B.injury.maximumGames:16,base.gamesRemaining+early.extraGames)
  return {recovery:{...base,gamesRemaining,overallPenalty:Math.min(base.severity?B.injury.maximumPenalty:9,base.overallPenalty+early.extraPenalty),approach},setback:true,
   detail:'A tentativa de antecipar a volta provocou uma recaída na simulação. '+(gamesRemaining>base.gamesRemaining
    ?'A previsão sobe de '+suffix(base.gamesRemaining)+' para '+suffix(gamesRemaining)+' fora.'
    :'A previsão permanece em '+suffix(gamesRemaining)+' fora, no limite de afastamento do jogo.') }
 }
 const gamesRemaining=Math.max(0,base.gamesRemaining-Math.max(1,Math.round(base.gamesRemaining*early.gameReduction)))
 return {recovery:gamesRemaining?{...base,gamesRemaining,overallPenalty:Math.max(1,base.overallPenalty-1),approach}:undefined,setback:false,
  detail:'O teste de retorno na simulação correu bem. A previsão caiu de '+suffix(base.gamesRemaining)+' para '+suffix(gamesRemaining)+' fora.'}
}
