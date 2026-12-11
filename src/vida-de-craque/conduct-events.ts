import {recordAudience} from './follower-audience.ts'
import {adjustCommercialRelationship,commercialActiveContracts,endCommercialAgreement} from './commercial-sponsorship.ts'
import {commercialBrand} from './commercial-brands.ts'
import {NEWS_LIMIT,type Career,type Choice,type Event,type NewsOutcome,type SeasonSummary} from './engine.ts'
import {publicOf} from './celebrity-world.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {financeMovement} from './life-finance.ts'
import {transferMoney} from './transfer-currency.ts'

export const CONDUCT_RULES={
 doping:{firstSeason:3,minimumAge:18,pressureChance:.42,minGap:4,maxOffers:2,firstOfferWindow:6,firstOfferVariance:4,
  testPositive:.82,medicinePositive:.43,contaminationChance:.07,firstContamination:8,
  firstTest:4,firstTestVariance:3,testGap:3,testGapVariance:3,firstMedicine:5,medicineGap:5,maxMedicine:2,medicineChance:.29,
  banGames:14,admissionGames:8,medicineGames:6,medicineAdmissionGames:4,marketLoss:.27,medicineMarketLoss:.13,
  medicineFineMultiplier:.45,
  fineMonths:1.6,appealMonths:.35,dismissalBase:.20,dismissalImageThreshold:52},
 politics:{firstSeason:6,firstFame:32,forceAfter:12,minimumFame:18,interval:5,maxInvites:3,offerChance:.35},
} as const

export const FICTIONAL_CAMPAIGNS=[
 {person:'Ágata Ventorim',party:'Partido da Vila Celeste',agenda:'um encontro comunitário sobre quadras para a juventude'},
 {person:'Dário Valegran',party:'Aliança Farol Âmbar',agenda:'uma visita a um centro esportivo em reforma'},
 {person:'Leila Marzinato',party:'Movimento Horizonte de Cedro',agenda:'um debate local sobre acesso a espaços de lazer'},
 {person:'Nilo Quintalume',party:'União do Mosaico Azul',agenda:'a apresentação de um projeto de esporte adaptado'},
] as const

type CaseKind='intentional'|'contamination'|'medicine'
type ExposureKind='intentional'|'self-medication'|'authorized-medicine'
type Action='refuse'|'report'|'use'|'admit'|'appeal'|'record'|'counsel'|'endorse'|'neutral'|'decline'|'listen'|'interested'|'medical-consult'|'medical-self'|'exam-support'|'exam-private'|'prove-medicine'
export type ConductAction=Action
export type CareerConduct={
 version:1;offers:number;cleanChoices:number;cases:number;acquittals:number;playedSuspended:number;
 politicsInvites:number;political:number;endorsements:number;candidateInvite?:true;careerInviteSeen?:true;
 lastOffer?:number;lastPolitics?:number;contaminated?:true;lastAcquittal?:number;
 pending?:{kind:CaseKind;season:number;routine?:true};ban?:{season:number;games:number};
 exposure?:{kind:ExposureKind;season:number;screenBy:number};
 tests?:number;negatives?:number;lastTest?:number;nextTest?:number;
 medicines?:number;lastMedicine?:number;medicineCases?:number; medicineExonerations?:number;
 dismissalDue?:true
}
const baseline=():CareerConduct=>({version:1,offers:0,cleanChoices:0,cases:0,acquittals:0,playedSuspended:0,
 politicsInvites:0,political:0,endorsements:0})
const state=(c:Career)=>c.conduct??baseline()
const clamp=(num:number,min=0,max=100)=>Math.max(min,Math.min(max,Math.round(num)))
const rand=(c:Career,key:string)=>{
 let h=0x811c9dc5
 for(const s of [c.seed,c.year+1,'conduta',key].join('|'))h=Math.imul(h^s.charCodeAt(0),0x01000193)
 return ((h^(h>>>15))>>>0)/4294967296
}
const int=(n:unknown,min:number,max:number)=>Number.isInteger(n)&&Number(n)>=min&&Number(n)<=max
export function validConduct(x:unknown,year:number):x is CareerConduct {
 if(!x||typeof x!=='object')return false
 const p=x as Partial<CareerConduct>
 return p.version===1&&int(p.offers,0,2)&&int(p.cleanChoices,0,p.offers!)&&int(p.cases,0,p.offers!)&&
  int(p.acquittals,0,1+CONDUCT_RULES.doping.maxMedicine)&&int(p.playedSuspended,0,48)&&
  (p.tests===undefined||int(p.tests,0,25))&&(p.negatives===undefined||int(p.negatives,0,p.tests??0))&&
  (p.medicines===undefined||int(p.medicines,0,CONDUCT_RULES.doping.maxMedicine))&&
  (p.medicineCases===undefined||int(p.medicineCases,0,p.medicines??0))&&
  (p.medicineExonerations===undefined||int(p.medicineExonerations,0,p.medicines??0))&&
  (p.nextTest===undefined||int(p.nextTest,1,32))&&
  (p.exposure===undefined||!!p.exposure&&
   ['intentional','self-medication','authorized-medicine'].includes(p.exposure.kind)&&
   int(p.exposure.season,1,year+1)&&int(p.exposure.screenBy,p.exposure.season,Math.min(25,p.exposure.season+1)))&&
  int(p.politicsInvites,0,4)&&int(p.political,0,p.politicsInvites!)&&int(p.endorsements,0,p.political!)&&
  [p.lastOffer,p.lastPolitics,p.lastAcquittal,p.lastTest,p.lastMedicine].every(v=>v===undefined||int(v,1,year+1))&&
  [p.candidateInvite,p.careerInviteSeen,p.contaminated,p.dismissalDue].every(v=>v===undefined||v===true)&&
  (p.pending===undefined||!!p.pending&&['intentional','contamination','medicine'].includes(p.pending.kind)&&
   (p.pending.routine===undefined||p.pending.routine===true)&&int(p.pending.season,1,year+1))&&
  (p.ban===undefined||!!p.ban&&int(p.ban.season,1,year+1)&&int(p.ban.games,1,CONDUCT_RULES.doping.banGames))
}
export const isConductEvent=(id:string)=>id.startsWith('conduta-antidoping-')||id.startsWith('conduta-politica-')
export const conductSuspendedGames=(c:Career,season:number)=>{
 const b=c.conduct?.ban
 return b&&b.season<=season?b.games:0
}
export const conductCanRetire=(c:Pick<Career,'conduct'>)=>
 !c.conduct?.pending&&(!c.conduct?.exposure||c.conduct.exposure.kind==='authorized-medicine')
export const conductNewsPublic=(n:Pick<NewsOutcome,'eventId'|'edition'>)=>isConductEvent(n.eventId)&&n.edition==='polemica'
export const conductNewsInternational=(n:Pick<NewsOutcome,'eventId'|'edition'>)=>conductNewsPublic(n)&&n.eventId.startsWith('conduta-antidoping-')
export function conductSummary(c:Career){
 const p=state(c)
 return {political:p.political,suspensions:p.cases+(p.medicineCases??0),intentionalCases:p.cases,medicineCases:p.medicineCases??0,
  tests:p.tests??0,negativeTests:p.negatives??0,suspensionGames:p.playedSuspended,pendingGames:p.ban?.games??0,exonerations:p.acquittals,
  appointments:!!p.candidateInvite||(p.political>=2&&p.endorsements>=1)}
}
export function conductTraits(c:Career){
 const p=state(c),out:string[]=[]
 const punished=p.cases+(p.medicineCases??0)>0
 if(punished)out.push('Manchado pelo doping')
 if(p.cleanChoices>=2&&!punished)out.push('Profissional exemplar')
 if(p.endorsements>=1&&p.political>=2||p.candidateInvite)out.push('Político')
 return out
}
export function settleConductSeason(before:Career,after:Career,s?:SeasonSummary):Career{
 const sanction=after.conduct?.ban
 if(after.year<=before.year||!s||!sanction||!conductSuspendedGames(after,s.season))return after
 // Parte disciplinar é separada de lesões, inclusive quando as duas coincidem no calendário.
 const served=Math.min(sanction.games,Math.max(0,(s as SeasonSummary&{suspensionGames?:number}).suspensionGames??0))
 if(!served)return after
 return {...after,conduct:{...after.conduct!,playedSuspended:after.conduct!.playedSuspended+served,
  ban:served<sanction.games?{season:after.year+1,games:sanction.games-served}:undefined}}
}

const pick=(label:string,description:string,conduct:Action,effects:Choice['effects'],extra:Partial<Choice>={}):Choice&
 {conduct:Action}=>({label,description,effects,conduct,...extra})
const drug='conduta-antidoping-',politicalId='conduta-politica-'
export const ROUTINE_SCREENING_ID=drug+'exame'
const pressure=(c:Career,upcomingCupFinal:boolean)=>{
 const last=c.seasonReports?.at(-1)
 if(c.recovery||c.medicalForecastSeason===c.year+1&&!!c.medicalLastKind)
  return 'Você está se recuperando de uma lesão e teme perder espaço.'
 if(upcomingCupFinal)return 'Na véspera da final da copa, cresce a pressão para você chegar em condições de jogar.'
 if((c.evolution?.form??60)<53||(last?.averageRating??7)<6.3)return 'A fase piorou, e o próximo resultado pesa na disputa por vaga.'
 if(c.contractUntilSeason===c.year+1)return 'Seu contrato termina nesta temporada, e você quer dar uma resposta em campo.'
 if((c.evolution?.condition??60)<52)return 'Sua condição física caiu, e a sequência de jogos começa a pesar.'
 if(c.rivalSeason?.season===c.year+1&&c.squadRole!=='reserva')return 'O vestiário sente a pressão para a próxima rodada decisiva.'
 return
}
const offer=(reason:string):Event=>({id:drug+'proposta',category:'pessoal',visual:'health',
 title:'Um atalho perigoso',story:reason+' Alguém oferece uma substância proibida como falsa solução para acelerar a volta. Mesmo que a forma melhore por pouco tempo, há risco sério à saúde e de punição. O departamento médico não participou da oferta.',
 choices:[
  pick('Recusar a oferta','Você segue com a equipe médica. Mantém a confiança, sem mudar o prazo de recuperação.','refuse',{disciplina:5,mental:2},{coachTrust:3}),
  pick('Denunciar pelo canal do clube','Você recusa a substância e relata o ocorrido de forma responsável. O relato é reservado, mas pode desgastar amizades no grupo.','report',{disciplina:7,reputacao:4,mental:-2},{coachTrust:4}),
  pick('Aceitar a substância proibida','Na simulação, pode haver um ganho breve de forma. É uma decisão de alto risco: sua condição pode piorar e um teste positivo pode custar jogos, contrato e patrocínios.','use',{disciplina:-9,mental:-4},{coachTrust:-3}),
 ]})
function medicine():Event{
 return {id:drug+'remedio',title:'Um remédio antes da concentração',category:'pessoal',visual:'health',
  story:'Com um incômodo comum na semana do jogo, você pensa em tomar um remédio comum para aliviar o mal-estar. No jogo, o clube tem um departamento médico que pode confirmar se o tratamento é autorizado. Sem orientação, você assume um risco desnecessário.',
  choices:[
   pick('Consultar o médico do clube','O clube confere o tratamento fictício e registra a avaliação. A recuperação continua no ritmo autorizado.','medical-consult',{disciplina:5,mental:2},{coachTrust:2}),
   pick('Tomar por conta própria','Você abre mão da conferência do clube. O alívio é incerto, e um exame posterior pode exigir uma revisão oficial.','medical-self',{disciplina:-5,mental:-2},{coachTrust:-3}),
  ]}
}
function screening():Event{
 return {id:ROUTINE_SCREENING_ID,title:'Exame antidoping de rotina',category:'pessoal',visual:'health',
  story:'O controle do campeonato selecionou você para um exame de rotina. A coleta acontece de qualquer forma; sua escolha só determina se o clube acompanha o processo.',
  choices:[
   pick('Fazer o exame com acompanhamento do clube','A equipe acompanha e esclarece o procedimento. Isso ajuda na confiança; não muda o laudo.','exam-support',{mental:3,disciplina:2},{coachTrust:2}),
   pick('Fazer o exame com privacidade','Você mantém a rotina de controle em particular. A escolha protege sua privacidade; não muda o laudo.','exam-private',{disciplina:3,mental:1}),
  ]}
}
function review(kind:CaseKind):Event{
 const intentional=kind==='intentional'
 return {id:drug+'suspensao',title:intentional?'Exame antidoping positivo confirmado':'Laudo preliminar: o que aconteceu?',
 category:'imagem',visual:'health',
 story:intentional?'A comissão fictícia confirmou o achado e o caso chegou à imprensa. O clube e os patrocinadores aguardam sua resposta. O laudo não muda por causa da sua declaração.':
  'O exame encontrou uma alteração, mas o resultado preliminar não prova intenção. O clube abriu uma revisão fictícia e aguarda seu posicionamento. A documentação verificável pode esclarecer o que aconteceu.',
 choices:[
  pick('Assumir o erro','Você coopera com o clube. Em caso de infração comprovada, a cooperação pode reduzir a suspensão, mas não elimina impactos de imagem.','admit',{mental:-4}),
  pick('Provar que foi remédio','Peça uma revisão com documentação verificável. As provas só ajudam quando a causa registrada na simulação é real.','prove-medicine',{mental:-2,disciplina:2}),
  pick('Negar e recorrer','Contrate uma defesa. A análise pode corrigir o caso ou rever a duração da punição. A defesa não altera os fatos registrados.','appeal',{mental:-6}),
 ]}
}
const acquittal=():Event=>({id:drug+'inocente',title:'A revisão pode esclarecer seu caso',category:'imagem',visual:'health',
 story:'A investigação descobriu contaminação acidental e localizou registros independentes. Apresente-os para encerrar a disputa. O clube aguarda o resultado antes de divulgar uma conclusão.',
 choices:[
  pick('Apresentar os documentos com o clube','Usa o material verificado pela comissão e pede uma correção oficial. Você encara mais repercussão, sem pagar por uma defesa particular.','record',{mental:5,reputacao:4}),
  pick('Apresentar as provas com defesa independente','Defesa particular, com custo de acordo com o caixa, ajuda a conduzir a revisão. A correção segue pública, e você preserva mais a moral.','counsel',{mental:7,disciplina:2}),
 ]})
const politics=(c:Career,afterCareer=false):Event=>{
 const cast=FICTIONAL_CAMPAIGNS[Math.floor(rand(c,'candidato')*FICTIONAL_CAMPAIGNS.length)]!
 const activity=cast.person+', do '+cast.party+' (organização fictícia), '+(afterCareer?
  'quer discutir a possibilidade de você se candidatar após pendurar as chuteiras. Nenhuma candidatura será registrada agora.':
  'convidou você para '+cast.agenda+' durante uma campanha fictícia. O jogo não trata de partidos nem eleições reais.')
 return {id:politicalId+(afterCareer?'pos-carreira':'convite'),title:afterCareer?'Convite para disputar um cargo após o futebol':'Convite de campanha',category:'imagem',visual:'social',story:activity,
  choices:afterCareer?[
   pick('Aceitar conversar sobre uma candidatura','Deixa a porta aberta para o pós-carreira. A exposição cresce, mas parte da torcida reage mal.','interested',{reputacao:-3,mental:-3},{fame:5}),
   pick('Ouvir sem assumir compromisso','Você comparece em particular. Não endossa candidatura, mas passa parte da folga na reunião.','listen',{mental:-2,familia:-1}),
   pick('Não entrar na política','Mantém o foco no futebol e protege sua privacidade.','decline',{mental:3,disciplina:2}),
  ]:[
   pick('Apoiar publicamente a campanha','Você autoriza uma foto na campanha e declara apoio. Ganha alcance, mas divide a torcida e aumenta a cobrança do clube.','endorse',{reputacao:-3,mental:-3},{coachTrust:-2,fame:4}),
   pick('Ir ao evento, mas não endossar a campanha','Você comparece e pede que a foto não seja usada em propaganda. Ainda assim, há exposição e tempo fora da rotina.','listen',{mental:-2,familia:-2},{fame:2}),
   pick('Declarar neutralidade','Publica que não apoiará uma candidatura. Protege sua imagem sem usar a plataforma para a campanha.','neutral',{disciplina:2,reputacao:3}),
   pick('Recusar em particular','Dedique a folga à família e aos treinos, sem divulgar o convite.','decline',{mental:2,familia:2}),
  ]}
}
export function conductFollowUpEvent(c:Career):Event|undefined{
 if(c.completed)return
 const pending=state(c).pending
 return pending?(pending.kind==='contamination'&&!pending.routine?acquittal():review(pending.kind)):undefined
}

/** Substitui uma rotina no Profissional; no Rápido só abre a faixa de pendências quando há pauta real. */
export function conductEventFor(c:Career,slot:'rapid'|'normal'|'professional',upcomingCupFinal=false):Event|undefined{
 const follow=conductFollowUpEvent(c)
 if(follow)return follow
 const d=CONDUCT_RULES.doping,p=CONDUCT_RULES.politics,track=state(c),y=c.year+1
 if(c.completed||!c.life||c.age<d.minimumAge||c.age>=40||y<d.firstSeason)return
 const first=d.firstTest+Math.floor(rand({...c,year:0},'primeiro-controle')*d.firstTestVariance)
 if(track.lastTest!==y&&(y>=(track.nextTest??first)||track.exposure&&y>=track.exposure.screenBy))return screening()
 const reason=pressure(c,upcomingCupFinal)
 const firstOffer=d.firstOfferWindow+Math.floor(rand({...c,year:0},'primeira-proposta-por-pressao')*d.firstOfferVariance)
 const politicalAvailable=track.lastPolitics!==y&&y-(track.lastPolitics??0)>=p.interval
 const ageGate=c.age>=34&&track.political>=1&&!track.careerInviteSeen
 const politicsReady=politicalAvailable&&(
  ageGate&&c.fame>=p.firstFame||track.politicsInvites<p.maxInvites&&y>=p.firstSeason&&c.fame>=p.minimumFame&&
   (c.fame>=p.firstFame&&rand(c,'convite-politico')<p.offerChance||y>=p.forceAfter&&track.politicsInvites===0))
 // Já saiu uma pauta de conduta este ano; uma investigação aberta continua sendo exceção.
 if(track.lastOffer===y||track.lastPolitics===y||track.lastAcquittal===y)return
 // No Rápido, a exceção à pauta normal só ocupa a rodada quando o jogador vive o contexto.
 if(!track.exposure&&track.lastTest!==y&&track.lastMedicine!==y&&!track.ban){
  const inWindow=!track.lastOffer||y-track.lastOffer>=d.minGap
  const firstStrongStory=track.offers===0&&y>=firstOffer
  const readyForDoping=!!reason&&track.offers<d.maxOffers&&inWindow&&
   (firstStrongStory||rand(c,'oferta')<(slot==='rapid'?d.pressureChance*.85:d.pressureChance))
  if(readyForDoping)return offer(reason!)
  if(y>=d.firstMedicine&&(track.medicines??0)<d.maxMedicine&&y-(track.lastMedicine??0)>=d.medicineGap&&
   rand(c,'remedio-comum')<d.medicineChance)return medicine()
 }
 if(politicsReady)return politics(c,ageGate)
}

export function conductSerial(c:Career,e:Event){
 const offset=e.id.endsWith('proposta')?0:e.id.endsWith('suspensao')?1:e.id.endsWith('investigacao')?2:e.id.endsWith('inocente')?3:e.id.endsWith('pos-carreira')?4:e.id.endsWith('convite')?5:e.id.endsWith('exame')?6:7
 return -7100-(c.year+1)*8-offset
}

type ConductScreening={kind?:CaseKind;source?:ExposureKind}
function screeningLaudo(c:Career):ConductScreening{
 const track=state(c),y=c.year+1,d=CONDUCT_RULES.doping,source=track.exposure?.kind
 const draw=rand(c,'laudo-independente')
 const background=!source&&!track.contaminated&&!track.ban&&track.cases===0&&y>=d.firstContamination&&
  (!!c.recovery||!!c.medicalForecastSeason&&y-c.medicalForecastSeason<=1)&&rand(c,'revisao-laboratorial')<d.contaminationChance
 const kind:CaseKind|undefined=source==='intentional'&&draw<d.testPositive?'intentional':
  source==='self-medication'&&draw<d.medicinePositive?'medicine':background?'contamination':undefined
 return {kind,source}
}
const nextScreening=(c:Career)=>c.year+1+CONDUCT_RULES.doping.testGap+
 Math.floor(rand(c,'proximo-controle')*CONDUCT_RULES.doping.testGapVariance)

/** A coleta de rotina não depende de autorização. Não presume escolhas,
 * ganhos, confidencialidade ou efeito quando registra o laudo negativo. */
export function registerRapidNegativeScreening(c:Career,event?:Event):Career{
 const track=state(c),y=c.year+1
 if(c.mode!=='rapido'||c.rapidPacingVersion!==1||event?.id!==ROUTINE_SCREENING_ID||c.completed||
  !!track.pending||!!track.exposure||track.lastTest===y||!(track.tests??0)||screeningLaudo(c).kind)return c
 const summary='A coleta obrigatória de rotina teve resultado negativo. Não houve infração, multa, suspensão nem mudança na preparação.'
 const receipt:NewsOutcome={
  id:c.seed+'-controle-negativo-'+y,eventId:ROUTINE_SCREENING_ID,age:c.age,club:c.club,
  visual:'health',choice:'Laudo oficial',headline:'Exame antidoping de rotina: negativo',
  summary,tone:'boa',impacts:[],future:'O resultado fica no histórico; nenhuma resposta do atleta foi registrada.',injury:false,
 }
 return {...c,conduct:{...track,tests:(track.tests??0)+1,negatives:(track.negatives??0)+1,
  lastTest:y,nextTest:nextScreening(c)},newsArchive:[...(c.newsArchive??[]),receipt].slice(-NEWS_LIMIT)}
}

export function commitConductChoice(before:Career,after:Career,event:Event,choice:Choice):Career{
 const action=(choice as Choice&{conduct?:Action}).conduct
 if(!action||!isConductEvent(event.id)||!before.life)return after
 const d=CONDUCT_RULES.doping,y=before.year+1,track={...state(before)}
 const prior=publicOf(after),p={...prior},c={...after}
 const financial=(label:string,amount:number)=>{
  const cost=Math.min(c.money,Math.max(0,Math.round(amount)))
  if(cost){c.finance=financeMovement(c,label,-cost);c.money-=cost}
  return cost
 }
 let headline='',summary=choice.description,topic:'doping'|'antidopingInocente'|'antidopingInvestigacao'|'antidopingMedicacao'|'politica'|undefined
 let tone:NewsOutcome['tone']='mista'
 let morale=0,form=0,condition=0,coach=0,fans=0,image=0,directors=0,followers=0,engagement=0,heat=0
 const startExposure=(kind:ExposureKind)=>{
  track.exposure={kind,season:y,screenBy:Math.max(y,Math.min(40-(before.startAge??16),y+Number(rand(before,'janela-de-controle')<.58)))}
 }
 if(event.id===drug+'proposta'){
  track.offers++
  track.lastOffer=y
  headline=action==='use'?'Preparação sob risco':action==='report'?'Relato reservado ao clube':'Seu plano de recuperação foi preservado'
  if(action==='use'){
   startExposure('intentional')
   condition=-9;morale=-3;form=rand(before,'efeito-breve')<.55?4:-3
   if(form>0)c.nextMatchReadiness=clamp((c.nextMatchReadiness??0)+4,-20,20)
   summary='A escolha não reduz o afastamento médico. '+(form>0?'A forma subiu brevemente, mas a condição piorou.':'Sua condição e sua forma pioraram.')+
    ' A preparação passa por avaliação oficial.'
  }else{
   track.cleanChoices++
   image=action==='report'?4:1;directors=action==='report'?5:2;morale=action==='report'?-2:2
   if(action==='report'&&c.life){const rival=c.life.people.rival
    c.life={...c.life,people:{...c.life.people,rival:{...rival,level:clamp(rival.level-6),last:'O relato criou desconforto no grupo, sem comprovar quem fez a oferta.'}}}
   }
   summary=action==='report'?'Os responsáveis receberam um relato reservado. A diretoria valorizou sua postura; uma parte do grupo reagiu mal.':
    'Você seguiu o plano autorizado da equipe médica, sem alterar o prazo de recuperação.'
  }
 }else if(event.id===drug+'remedio'){
  track.medicines=(track.medicines??0)+1;track.lastMedicine=y
  const authorized=action==='medical-consult'
  startExposure(authorized?'authorized-medicine':'self-medication')
  headline=authorized?'Departamento médico orienta o atleta':'Tratamento fora do acompanhamento do clube'
  morale=authorized?3:-2;condition=authorized?3:-2;directors=authorized?2:-2
  summary=authorized?'O médico do clube conferiu o tratamento fictício e registrou a avaliação. Você segue com o acompanhamento autorizado.':
   'Você tomou o remédio comum sem avisar o clube. Não há melhora garantida; se houver alteração em um exame, ela vai exigir revisão.'
 }else if(event.id===ROUTINE_SCREENING_ID){
  track.tests=(track.tests??0)+1;track.lastTest=y
  track.nextTest=nextScreening(before)
  const {source,kind}=screeningLaudo(before)
  track.exposure=undefined
  if(kind){
   if(kind==='contamination')track.contaminated=true
   track.pending={kind,season:y,routine:true};morale=-5;directors=-2;heat=6
   headline='Exame preliminar de '+before.name+' passa por revisão';topic='antidopingInvestigacao'
   summary='O resultado deu positivo. A comissão abriu uma revisão e ainda não atribuiu intenção nem aplicou uma penalidade. A próxima decisão define sua resposta ao caso.'
  }else{
   track.negatives=(track.negatives??0)+1;morale=action==='exam-support'?3:2;tone='boa'
   headline='Exame antidoping negativo'
   summary=source==='authorized-medicine'?'O exame foi negativo. O tratamento acompanhado pelo médico do clube estava autorizado na simulação.':
    'O exame foi negativo. Não houve infração, multa, perda de patrocinador ou suspensão.'
  }
 }else if(event.id===drug+'inocente'&&track.pending?.kind==='contamination'){
  track.pending=undefined;track.acquittals++;track.lastAcquittal=y
  const cost=action==='counsel'?financial('Defesa em revisão de exame antidoping',(before.monthlySalary??2500)*.45):0
  morale=action==='counsel'?12:9;coach=4;image=8;fans=4;directors=6;heat=-8;followers=220
  headline='Laudo de revisão inocenta '+before.name;topic='antidopingInocente';tone='boa'
  summary='A documentação e o laudo independente confirmaram contaminação acidental. A comissão retirou a suspeita: não houve suspensão nem infração atribuída ao atleta.'+
   (cost?' A defesa custou '+transferMoney(cost)+', registrada no extrato.':'')
 }else if(event.id===drug+'suspensao'&&track.pending){
  const kind=track.pending.kind,deliberate=kind==='intentional'
  track.pending=undefined
  const proof=action==='prove-medicine',cooperation=action==='admit',appeal=action==='appeal'
  const cleared=kind==='contamination'||kind==='medicine'&&(proof||appeal&&rand(before,'recurso-remedio')<.44)
  if(cleared){
   track.acquittals++;if(kind==='medicine')track.medicineExonerations=(track.medicineExonerations??0)+1
   track.lastAcquittal=y
   const legal=appeal?financial('Honorários de revisão antidoping',(before.monthlySalary??2500)*d.appealMonths):0
   morale=proof?11:7;coach=3;image=8;fans=3;directors=5;heat=-7;followers=100
   headline='Laudo de revisão inocenta '+before.name;topic='antidopingInocente';tone='boa'
   summary=(kind==='contamination'?'A investigação confirmou contaminação acidental e não atribuiu infração ao atleta.':
    'A revisão confirmou, na simulação, a origem no remédio comum e afastou a infração. O clube orientou que o atleta consulte a equipe antes de qualquer novo tratamento.')+
    ' Não houve suspensão.'+(legal?' Defesa: '+transferMoney(legal)+'.':'')
  }else{
   if(deliberate)track.cases++;else track.medicineCases=(track.medicineCases??0)+1
   const revised=appeal&&rand(before,'recurso-duracao')<.30
   const games=deliberate?(cooperation?d.admissionGames:revised?11:d.banGames):
    (cooperation||revised?d.medicineAdmissionGames:d.medicineGames)
   track.ban={season:y,games}
   const charge=financial('Multa por infração antidoping',(before.monthlySalary??2500)*d.fineMonths*(deliberate?1:d.medicineFineMultiplier))
   const legal=appeal?financial('Honorários do recurso antidoping',(before.monthlySalary??2500)*d.appealMonths):0
   image=deliberate?(cooperation?-24:-31):-17;directors=deliberate?-24:-14;fans=deliberate?(cooperation?-14:-21):-10
   coach=deliberate?-17:-10;condition=deliberate?-4:0;form=deliberate?-8:-3;morale=deliberate?-12:-7
   heat=deliberate?19:13;engagement=12
   c.nextMatchReadiness=clamp((c.nextMatchReadiness??0)-(deliberate?12:6),-20,20)
   const lost=[c.sponsor,p.deal?.name,c.bootContract?.brand].filter(Boolean)
   // Only a confirmed sanction, never a preliminary exam, can invoke a morality clause.
   if(c.commercial)for(const contract of commercialActiveContracts(before,y)){
    const commercial=commercialBrand(contract.brandId)
    const drop=deliberate?38:22
    const changed=adjustCommercialRelationship(c.commercial,contract.brandId,-drop,y)
    if(deliberate||contract.terms.strict||contract.relationship-drop<20){
     c.commercial=endCommercialAgreement(changed,contract.slot,y,'A parceria terminou após sanção antidoping confirmada.','breach')
     if(commercial)lost.push(commercial.name)
    }else c.commercial=changed
   }
   c.sponsor=undefined;p.deal=undefined;c.bootContract=undefined;c.bootDecline=undefined;c.bootNextOfferYear=Math.min(25,before.year+2)
   c.marketValue=Math.max(5000,Math.round((c.marketValue??before.marketValue??Math.max(5000,(before.monthlySalary||2500)*72))*
    (1-(deliberate?d.marketLoss:d.medicineMarketLoss))))
   const cutRisk=d.dismissalBase+(prior.directors<d.dismissalImageThreshold?.22:0)
   track.dismissalDue=deliberate&&rand(before,'pesquisa-diretoria')<cutRisk?true:undefined
   headline=before.name+' recebe suspensão de '+games+' jogos '+(deliberate?'por doping':'após revisão antidoping')
   topic=deliberate?'doping':'antidopingMedicacao';tone='ruim'
   const finding=proof?'A revisão não encontrou provas de que a origem foi um remédio comum. ':
    cooperation?'Você assumiu a responsabilidade, e a cooperação reduziu a pena. ':
     revised?'O recurso reduziu o prazo, mas a infração foi mantida. ':'O recurso não alterou a decisão. '
   summary=finding+(deliberate?'O exame confirmou o uso intencional. ':
    'A infração foi mantida por uso de remédio fora da orientação no universo fictício; não houve intenção comprovada. ')+
    'O atleta fica fora de '+games+' jogos oficiais.'+(charge?' Multa: '+transferMoney(charge)+'.':'')+
    (legal?' Defesa: '+transferMoney(legal)+'.':'')+(lost.length?' Patrocínios encerrados: '+lost.join(', ')+'.':'')
  }
 }else if(event.id.startsWith(politicalId)){
  track.lastPolitics=y;track.politicsInvites++
  if(event.id.endsWith('pos-carreira'))track.careerInviteSeen=true
  if(action==='endorse'||action==='interested'||action==='listen'){
   track.political++
   const publicSupport=action==='endorse'||action==='interested'
   if(action==='endorse')track.endorsements++
   if(action==='interested')track.candidateInvite=true
   const former=event.id.endsWith('pos-carreira')
   headline=action==='endorse'?before.name+' declara apoio a uma campanha fictícia':
    action==='interested'?before.name+' discute entrada na política após aposentadoria':
    former?'Uma reunião reservada sobre o pós-carreira':before.name+' participa de evento sem endossar candidatura'
   if(!former||publicSupport)topic='politica'
   fans=publicSupport?-6:-1;image=publicSupport?-4:0;directors=publicSupport?-5:-1;coach=publicSupport?-3:0
   followers=publicSupport?Math.max(200,Math.round(prior.followers*.024)):Math.max(50,Math.round(prior.followers*.004))
   engagement=publicSupport?9:2;heat=publicSupport?8:2
   morale=publicSupport?-3:-1
   summary=action==='interested'?'Você aceitou conversar sobre uma candidatura fictícia para depois da aposentadoria. Nenhuma candidatura foi registrada. A repercussão dividiu a torcida.':
    action==='endorse'?'A declaração atraiu novos seguidores e críticas. Parte da torcida apoiou sua decisão, mas a relação geral com a arquibancada perdeu força.':
    former?'A conversa ficou em particular. Você ouviu a proposta sem escolher uma candidatura.':
    'Você foi ao evento e deixou claro que não endossa a campanha. A visita trouxe repercussão menor e ocupou parte da sua folga.'
  }else if(action==='neutral'){
   headline=before.name+' se declara neutro em campanha fictícia';topic='politica';tone='boa';image=3;fans=3;heat=-3;morale=1
   summary='A nota manteve o atleta fora da campanha. A torcida ouviu o posicionamento e a pressão perdeu força.'
  }else{headline='Convite recusado em particular';image=1;morale=2;summary='Você recusou sem dar publicidade ao convite e preservou o descanso.'}
 }else return after
 c.conduct=track
 p.image=clamp(p.image+image);p.directors=clamp(p.directors+directors)
 Object.assign(p,recordAudience(p,clamp(p.followers+followers,0,CELEBRITY_BALANCE.followerCap),event.id.startsWith(politicalId)?'entretenimento':'clube'))
 p.engagement=clamp(p.engagement+engagement);p.heat=clamp(p.heat+heat)
 c.publicLife=p
 c.fanAffinity=clamp((c.fanAffinity??50)+fans)
 c.coachTrust=clamp((c.coachTrust??50)+coach)
 if(c.evolution)c.evolution={...c.evolution,morale:clamp(c.evolution.morale+morale),
  condition:clamp(c.evolution.condition+condition),form:clamp(c.evolution.form+form)}
 if(c.life)c.life={...c.life,metrics:{...c.life.metrics,image:clamp(c.life.metrics.image+image),
  fans:clamp(c.life.metrics.fans+fans),coach:c.coachTrust,morale:clamp(c.life.metrics.morale+morale),
  condition:clamp(c.life.metrics.condition+condition),form:clamp(c.life.metrics.form+form)}}
 if(c.history.length){
  const last=c.history.at(-1)!
  if(last.title===event.title)c.history=[...c.history.slice(0,-1),{...last,outcome:summary}]
 }
 if(c.pendingNews?.eventId===event.id){
  const news={...c.pendingNews,headline:headline.slice(0,240),summary:summary.slice(0,649),fanImpact:undefined,
   future:track.pending?'O caso volta à sua pauta antes da próxima simulação.':track.ban&&event.id===drug+'suspensao'?
    'A suspensão será cumprida em jogos oficiais e fica no histórico da carreira.':'',tone,edition:topic?'polemica' as const:undefined,editorial:topic}
  c.pendingNews=news
  c.newsArchive=c.newsArchive?.map(n=>n.id===news.id?news:n)
 }
 return c
}
