import type {Career,Choice,Event,NewsOutcome,SeasonSummary} from './engine.ts'
import {publicOf} from './celebrity-world.ts'
import {CELEBRITY_BALANCE} from './celebrity-balance.ts'
import {financeMovement} from './life-finance.ts'
import {transferMoney} from './transfer-currency.ts'

export const CONDUCT_RULES={
 doping:{firstSeason:3,minimumAge:18,pressureChance:.28,minGap:4,maxOffers:2,
  testPositive:.82,contaminationChance:.07,firstContamination:8,
  banGames:14,admissionGames:8,contaminationAppealGames:3,marketLoss:.27,
  fineMonths:1.6,appealMonths:.35,dismissalBase:.20,dismissalImageThreshold:52},
 politics:{firstSeason:6,firstFame:32,forceAfter:12,minimumFame:18,interval:5,maxInvites:3,offerChance:.35},
} as const

export const FICTIONAL_CAMPAIGNS=[
 {person:'Ágata Ventorim',party:'Partido da Vila Celeste',agenda:'um encontro comunitário sobre quadras para a juventude'},
 {person:'Dário Valegran',party:'Aliança Farol Âmbar',agenda:'uma visita a um centro esportivo em reforma'},
 {person:'Leila Marzinato',party:'Movimento Horizonte de Cedro',agenda:'um debate local sobre acesso a espaços de lazer'},
 {person:'Nilo Quintalume',party:'União do Mosaico Azul',agenda:'a apresentação de um projeto de esporte adaptado'},
] as const

type CaseKind='intentional'|'contamination'
type Action='refuse'|'report'|'use'|'admit'|'appeal'|'provisional'|'record'|'counsel'|'transparent'|'endorse'|'neutral'|'decline'|'listen'|'interested'
export type ConductAction=Action
export type CareerConduct={
 version:1;offers:number;cleanChoices:number;cases:number;acquittals:number;playedSuspended:number;
 politicsInvites:number;political:number;endorsements:number;candidateInvite?:true;careerInviteSeen?:true;
 lastOffer?:number;lastPolitics?:number;contaminated?:true;lastAcquittal?:number;
 pending?:{kind:CaseKind;season:number};ban?:{season:number;games:number};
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
  int(p.acquittals,0,1)&&int(p.playedSuspended,0,28)&&
  int(p.politicsInvites,0,4)&&int(p.political,0,p.politicsInvites!)&&int(p.endorsements,0,p.political!)&&
  [p.lastOffer,p.lastPolitics,p.lastAcquittal].every(v=>v===undefined||int(v,1,year+1))&&
  [p.candidateInvite,p.careerInviteSeen,p.contaminated,p.dismissalDue].every(v=>v===undefined||v===true)&&
  (p.pending===undefined||!!p.pending&&(p.pending.kind==='intentional'||p.pending.kind==='contamination')&&int(p.pending.season,1,year+1))&&
  (p.ban===undefined||!!p.ban&&int(p.ban.season,1,year+1)&&int(p.ban.games,1,CONDUCT_RULES.doping.banGames))
}
export const isConductEvent=(id:string)=>id.startsWith('conduta-antidoping-')||id.startsWith('conduta-politica-')
export const conductSuspendedGames=(c:Career,season:number)=>{
 const b=c.conduct?.ban
 return b&&b.season<=season?b.games:0
}
export const conductCanRetire=(c:Pick<Career,'conduct'>)=>!c.conduct?.pending
export const conductNewsPublic=(n:Pick<NewsOutcome,'eventId'|'edition'>)=>isConductEvent(n.eventId)&&n.edition==='polemica'
export const conductNewsInternational=(n:Pick<NewsOutcome,'eventId'|'edition'>)=>conductNewsPublic(n)&&n.eventId.startsWith('conduta-antidoping-')
export function conductSummary(c:Career){
 const p=state(c)
 return {political:p.political,suspensions:p.cases,suspensionGames:p.playedSuspended,pendingGames:p.ban?.games??0,exonerations:p.acquittals,
  appointments:!!p.candidateInvite||(p.political>=2&&p.endorsements>=1)}
}
export function conductTraits(c:Career){
 const p=state(c),out:string[]=[]
 if(p.cases)out.push('Manchado pelo doping')
 if(p.cleanChoices>=2&&!p.cases)out.push('Profissional exemplar')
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
const pressure=(c:Career)=>{
 const last=c.seasonReports?.at(-1)
 if(c.recovery)return 'Você está se recuperando de uma lesão e teme perder espaço.'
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
const review=():Event=>({id:drug+'suspensao',title:'Exame antidoping positivo confirmado',category:'imagem',visual:'health',
 story:'A comissão fictícia confirmou o resultado do exame e o caso já chegou à imprensa. O clube e os patrocinadores aguardam sua resposta. Negar não torna o resultado falso.',
 choices:[
  pick('Assumir o erro','A cooperação pode reduzir a duração da suspensão. A multa, os jogos perdidos e o impacto de imagem continuam.','admit',{disciplina:-4,reputacao:-8,mental:-4}),
  pick('Negar e recorrer','A defesa tem custo e pode rever a duração da sanção. O recurso não apaga o fato registrado nem devolve os jogos que você perdeu.','appeal',{disciplina:-8,reputacao:-10,mental:-6}),
 ]})
const lab=():Event=>({id:drug+'investigacao',title:'Resultado preliminar, sem veredito',category:'imagem',visual:'health',
 story:'Um exame preliminar deu positivo durante o acompanhamento oficial. Você não aceitou nenhuma substância neste procedimento; a origem do resultado ainda não foi confirmada. O clube precisa decidir como lidar com a investigação até haver laudo.',
 choices:[
  pick('Pedir investigação reservada','Segura a exposição enquanto os registros e a documentação são analisados. A espera pesa na sua moral.','provisional',{mental:-4,disciplina:2}),
  pick('Publicar uma nota transparente','Você esclarece que a análise está em andamento e que um resultado inicial não é culpa comprovada. Haverá mais escrutínio.','transparent',{mental:-6,reputacao:2}),
 ]})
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
 return pending?.kind==='intentional'?review():pending?.kind==='contamination'?acquittal():undefined
}

/** Substitui uma rotina no Profissional; no Rápido só abre a faixa de pendências quando há pauta real. */
export function conductEventFor(c:Career,slot:'rapid'|'normal'|'professional'):Event|undefined{
 const follow=conductFollowUpEvent(c)
 if(follow)return follow
 const d=CONDUCT_RULES.doping,p=CONDUCT_RULES.politics,track=state(c),y=c.year+1
 if(c.completed||!c.life||c.age<d.minimumAge||c.age>=40||y<d.firstSeason)return
 const reason=pressure(c)
 const politicalAvailable=track.lastPolitics!==y&&y-(track.lastPolitics??0)>=p.interval
 const ageGate=c.age>=34&&track.political>=1&&!track.careerInviteSeen
 const politicsReady=politicalAvailable&&(
  ageGate&&c.fame>=p.firstFame||track.politicsInvites<p.maxInvites&&y>=p.firstSeason&&c.fame>=p.minimumFame&&
   (c.fame>=p.firstFame&&rand(c,'convite-politico')<p.offerChance||y>=p.forceAfter&&track.politicsInvites===0))
 // Já saiu uma pauta de conduta este ano; uma investigação aberta continua sendo exceção.
 if(track.lastOffer===y||track.lastPolitics===y||track.lastAcquittal===y)return
 // No Rápido, a exceção à pauta normal só ocupa a rodada quando o jogador vive o contexto.
 const readyForDoping=!!reason&&track.offers<d.maxOffers&&y-(track.lastOffer??0)>=d.minGap&&
  rand(c,'oferta')<(slot==='rapid'?d.pressureChance*.80:d.pressureChance)
 if(readyForDoping)return offer(reason!)
 if(!track.contaminated&&!track.pending&&!track.ban&&track.cases===0&&y>=d.firstContamination&&
  (!!c.recovery||!!c.medicalForecastSeason&&y-c.medicalForecastSeason<=1)&&rand(c,'revisao-laboratorial')<d.contaminationChance)return lab()
 if(politicsReady)return politics(c,ageGate)
}

export function conductSerial(c:Career,e:Event){
 const offset=e.id.endsWith('proposta')?0:e.id.endsWith('suspensao')?1:e.id.endsWith('investigacao')?2:e.id.endsWith('inocente')?3:e.id.endsWith('pos-carreira')?4:5
 return -7100-(c.year+1)*8-offset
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
 let headline='',summary=choice.description,topic:'doping'|'antidopingInocente'|'antidopingInvestigacao'|'politica'|undefined
 let tone:NewsOutcome['tone']='mista'
 let morale=0,form=0,condition=0,coach=0,fans=0,image=0,directors=0,followers=0,engagement=0,heat=0
 if(event.id===drug+'proposta'){
  track.offers++
  track.lastOffer=y
  headline=action==='use'?'Preparação sob risco':action==='report'?'Relato reservado ao clube':'Seu plano de recuperação foi preservado'
  if(action==='use'){
   track.pending=rand(before,'teste-oficial')<d.testPositive?{kind:'intentional',season:y}:undefined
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
 }else if(event.id===drug+'investigacao'){
  track.contaminated=true;track.pending={kind:'contamination',season:y}
  morale=-6;directors=-2
  if(action==='transparent'){
   headline='Exame preliminar de '+before.name+' passa por revisão';topic='antidopingInvestigacao';image=1;followers=180;heat=5
   summary='Sua nota informou que a revisão está em andamento. O resultado é preliminar e não comprova uma infração.'
  }else{
   headline='Revisão reservada solicitada'
   summary='O clube pediu revisão da documentação sem divulgar o nome do atleta nem confirmar infração.'
  }
 }else if(event.id===drug+'inocente'&&track.pending?.kind==='contamination'){
  track.pending=undefined;track.acquittals++;track.lastAcquittal=y
  const cost=action==='counsel'?financial('Defesa em revisão de exame antidoping',(before.monthlySalary??2500)*.45):0
  morale=action==='counsel'?12:9;coach=4;image=8;fans=4;directors=6;heat=-8;followers=220
  headline='Laudo de revisão inocenta '+before.name;topic='antidopingInocente';tone='boa'
  summary='A documentação e o laudo independente confirmaram contaminação acidental. A comissão retirou a suspeita: não houve suspensão nem infração atribuída ao atleta.'+
   (cost?' A defesa custou '+transferMoney(cost)+', registrada no extrato.':'')
 }else if(event.id===drug+'suspensao'&&track.pending?.kind==='intentional'){
  track.pending=undefined;track.cases++
  const cooperation=action==='admit',revised=!cooperation&&rand(before,'recurso-duracao')<.30
  const games=cooperation?d.admissionGames:revised?11:d.banGames
  track.ban={season:y,games}
  const charge=financial('Multa por infração antidoping',(before.monthlySalary??2500)*d.fineMonths)
  const legal=cooperation?0:financial('Honorários do recurso antidoping',(before.monthlySalary??2500)*d.appealMonths)
  image=cooperation?-24:-31;directors=-24;fans=cooperation?-14:-21;coach=-17;condition=-4;form=-8;morale=-12
  heat=19;engagement=12
  c.nextMatchReadiness=clamp((c.nextMatchReadiness??0)-12,-20,20)
  const lost=[c.sponsor,p.deal?.name,c.bootContract?.brand].filter(Boolean)
  c.sponsor=undefined;p.deal=undefined;c.bootContract=undefined;c.bootNextOfferYear=before.year+2
  c.marketValue=Math.max(5000,Math.round((c.marketValue??before.marketValue??Math.max(5000,(before.monthlySalary||2500)*72))*(1-d.marketLoss)))
  const cutRisk=d.dismissalBase+(prior.directors<d.dismissalImageThreshold?.22:0)
  track.dismissalDue=rand(before,'pesquisa-diretoria')<cutRisk?true:undefined
  headline=before.name+' recebe suspensão de '+games+' jogos por doping';topic='doping';tone='ruim'
  summary=(cooperation?'Você assumiu o erro, e a cooperação reduziu a pena. ':revised?'O recurso reduziu o prazo, mas a infração foi mantida. ':'O recurso não alterou a decisão. ')+
   'O atleta fica fora de '+games+' jogos oficiais.'+(charge?' Multa: '+transferMoney(charge)+'.':'')+
   (legal?' Defesa: '+transferMoney(legal)+'.':'')+(lost.length?' Patrocínios encerrados: '+lost.join(', ')+'.':'')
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
 p.followers=clamp(p.followers+followers,0,CELEBRITY_BALANCE.followerCap)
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
