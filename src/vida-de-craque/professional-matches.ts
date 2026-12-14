import {validKeeperShotLine} from './goalkeeper-record.ts'
import { canTakeFeaturedFreeKick, featuredMatchParticipation, currentEvent, decide, decideVeteran, previewFixtureMoment, veteranEvent, type Career, type SeasonFixtureControl } from './engine.ts'
import { derbyFeedback, isDerbyPreparation, isLateChance, isSetPieceChoice, matchChoices, matchMoments, type DerbyPreparation, type Fixture, type MatchChoice, type SetPieceChoice, type MatchLine, type Result } from './matches.ts'
import { fieldMatchScene, isFieldMatchAction, isOfficialKicker, scheduledOfficialSetPiece, type FieldMatchAction } from './field-career.ts'
import { BOOT_SPONSORSHIP_EVENT_ID, legacyBootSponsorshipEvent } from './boot-sponsorship.ts'
import { featuredMatchRivals } from './rival-transfers.ts'

export type PendingProfessionalMatch = {
 stage:'central'|'veteran'; event:string; index:number; season:number; cupFormat?:1; bootOfferVersion?:1; positionalPlay?:1; opening?:MatchChoice; goalMoments?:true; featuredChoices?:true; derbyPrep?:DerbyPreparation; during?:MatchChoice|SetPieceChoice|FieldMatchAction
}
export type ProfessionalMatchView = {
 club:string; opponent:string; competition?:'cup'; finalWinner?:Result['finalWinner']; derby?:string; season:number; round:number; status:'week'|'pre'|'live'|'full';nextMinute?:81
 scoreUs:number; scoreThem:number; line:MatchLine[]
}
export const professionalTactics=[...matchChoices,{
 id:'automatico',label:'Simular automaticamente',detail:'O jogo segue a tática padrão. Você vê o placar e todos os lances decisivos no fim.',
}] as const
// Presentation for the existing tactical slot: stable action IDs keep old
// pending matches, automatic play and the seeded match resolution unchanged.
const veteranTactics={
 final:{title:'Final: controlar o começo ou buscar o gol?',story:'Em uma final, a primeira abordagem pesa. Você pode buscar um gol cedo, circular a bola ou começar protegendo o time.',
  labels:['Buscar o primeiro gol','Controlar o ritmo da final','Proteger o time no início']},
 away:{title:'Fora de casa: assumir o risco ou fechar os espaços?',story:'Seu time joga fora. Escolha quanto espaço aceita deixar para tentar chegar ao gol na primeira jogada.',
  labels:['Buscar o ataque mesmo fora','Disputar a posse sem se expor','Recuar e proteger os espaços']},
 home:{title:'Em casa: acelerar a primeira jogada?',story:'Seu time começa em casa. Dá para acelerar o ataque, usar a posse para avançar ou começar com menos risco.',
  labels:['Acelerar em busca do gol','Avançar mantendo a posse','Começar com a equipe protegida']},
 measured:{title:'Em casa: quanto arriscar na saída?',story:'Você pode apressar a transição, buscar um passe com apoio ou manter a equipe atrás da bola no primeiro lance.',
  labels:['Acelerar a transição','Sair com apoio e manter a posse','Manter o time atrás da bola']},
 defense:{title:'Como organizar o time no primeiro lance?',story:'Da sua posição, você ajuda a decidir a postura coletiva: avançar, sair com calma ou ficar mais protegido.',
  labels:['Apoiar a subida do time','Orientar uma saída segura','Organizar a cobertura']},
 control:{title:'O primeiro lance pede pressa ou paciência?',story:'A equipe pode antecipar o ataque, avançar aos poucos ou vigiar o contra-ataque. O resultado ainda depende da jogada.',
  labels:['Aumentar o ritmo do ataque','Dar sequência sem forçar a jogada','Priorizar a proteção contra o contra-ataque']},
} as const

export function veteranOpeningTactics(player:Pick<Career,'age'|'position'>,f:Pick<Fixture,'club'|'away'|'season'|'competition'>){
 if(player.age<32)return
 const defensive=/^(Goleiro|Zagueiro|Lateral|Líbero|Defensor|Meia defensivo|Volante)/.test(player.position)
 const scene=f.competition==='cup'?veteranTactics.final: f.season%3===0?
  (defensive?veteranTactics.defense:veteranTactics.control):f.club===f.away?veteranTactics.away:f.season%3===2?veteranTactics.measured:veteranTactics.home
 return {title:scene.title,story:scene.story,tactics:professionalTactics.map((t,i)=>({...t,label:scene.labels[i]??t.label}))}
}
const validTactic=(value:unknown):value is MatchChoice=>matchChoices.some(x=>x.id===value)
const numberIn=(value:unknown,min:number,max:number):value is number=>typeof value==='number'&&Number.isInteger(value)&&value>=min&&value<=max
const short=(value:unknown,n:number):value is string=>typeof value==='string'&&value.length>0&&value.length<=n
export function validPendingMatch(value:unknown,c:Career):value is PendingProfessionalMatch{
 if(!value||typeof value!=='object'||c.completed||c.pendingMarket||c.pendingRoleDecision)return false
 const x=value as Partial<PendingProfessionalMatch>
 return (x.stage==='central'||x.stage==='veteran')&&short(x.event,100)&&numberIn(x.index,0,12)&&x.season===c.year+1&&
  (x.opening===undefined||validTactic(x.opening))&&(x.goalMoments===undefined||x.goalMoments===true)&&
  (x.positionalPlay===undefined||x.positionalPlay===1)&&(x.cupFormat===undefined||x.cupFormat===1)&&(x.bootOfferVersion===undefined||x.bootOfferVersion===1&&x.event===BOOT_SPONSORSHIP_EVENT_ID)&&(x.featuredChoices===undefined||x.featuredChoices===true)&&
  (x.derbyPrep===undefined||(x.featuredChoices===true&&isDerbyPreparation(x.derbyPrep)))&&
  (x.during===undefined||(x.featuredChoices===true&&x.opening!==undefined&&(validTactic(x.during)||isSetPieceChoice(x.during)||isFieldMatchAction(x.during)&&!x.during.startsWith('decisivo'))))
}
export function validMatchView(value:unknown):value is ProfessionalMatchView{
 if(!value||typeof value!=='object')return false
 const x=value as Partial<ProfessionalMatchView>
 if(!short(x.club,80)||!short(x.opponent,80)||x.club===x.opponent||!numberIn(x.season,1,25)||!numberIn(x.round,1,100)||
  (x.competition!==undefined&&x.competition!=='cup')||(x.finalWinner!==undefined&&(x.status!=='full'||x.competition!=='cup'||!['athlete-club','opponent'].includes(x.finalWinner)))||
  !numberIn(x.scoreUs,0,3)||!numberIn(x.scoreThem,0,3)||(x.derby!==undefined&&!short(x.derby,80))||
  !Array.isArray(x.line)||x.line.length>7||!x.line.every(l=>!!l&&numberIn(l.minute,1,90)&&short(l.text,200)&&
    (l.kind==='goal'||l.kind==='save'||l.kind==='chance'||l.kind==='event')&&validKeeperShotLine(l)&&
    (l.scorer===undefined||(l.kind==='goal'&&['athlete','teammate','opponent'].includes(l.scorer)))&&
    (l.assisted===undefined||(l.assisted===true&&l.scorer==='teammate'))&&
    (l.setPiece===undefined||(l.minute===57&&isSetPieceChoice(l.setPiece)))&&
    (l.lateChance===undefined||(l.minute===81&&isLateChance(l.lateChance)))&&
    (l.fieldAction===undefined||isFieldMatchAction(l.fieldAction)&&l.minute===(l.fieldAction.startsWith('decisivo')?81:57))&&
    (l.card===undefined||(l.card==='amarelo'||l.card==='vermelho')&&l.minute===57&&
      (l.fieldAction==='arbitro-discutir'||l.fieldAction==='rival-provocar'&&l.card==='amarelo'))))return false
 const goalCount=x.line.filter(l=>l.kind==='goal').length
 if(goalCount!==x.scoreUs+x.scoreThem)return false
 if(x.nextMinute!==undefined)return x.nextMinute===81&&x.status==='live'&&Math.abs(x.scoreUs-x.scoreThem)<=1&&
  x.line.some(l=>l.minute===57)&&x.line.every(l=>l.minute<81)
 return x.status==='live'?x.line.length>0&&x.line.every(l=>l.minute<matchMoments[1].minute):
  x.status==='full'?x.line.at(-1)?.minute===90:(x.status==='pre'||x.status==='week'&&!!x.derby)&&x.line.length===0
}

export class SavedPreparationUnavailable extends Error{}

export function replaySeasonChoice(c:Career,plan:PendingProfessionalMatch,settings:SeasonFixtureControl):Career {
 const find=(skipConduct=false,replayId?:string)=>plan.stage==='central'?currentEvent(c,skipConduct,replayId,true):veteranEvent(c,skipConduct,true)
 let event=plan.event===BOOT_SPONSORSHIP_EVENT_ID&&!plan.bootOfferVersion?legacyBootSponsorshipEvent(c):find()
 // A rodada já iniciada guarda a decisão do atleta. Um novo exame ou uma
 // consulta de rotina não deve substituir essa pauta ao carregar um save antigo.
 if(event?.id!==plan.event&&/^conduta-antidoping-(exame|remedio)$/.test(event?.id??''))event=find(true)
 if(event?.id!==plan.event)event=find(true,plan.event)
 if(event?.id!==plan.event||!event.choices[plan.index])throw new SavedPreparationUnavailable('A escolha que preparou esta partida não está mais disponível')
 const control:SeasonFixtureControl={...settings,derbyPrep:plan.derbyPrep,eventOverride:event,...(plan.positionalPlay===undefined?{legacyPositionChoices:true as const}:{}),...(plan.cupFormat===undefined?{legacyPreparedCup:true}:{})}
 return plan.stage==='central'?decide(c,plan.index,control):decideVeteran(c,plan.index,control)
}
export function previewSeasonChoice(c:Career,plan:PendingProfessionalMatch):Career {
 return replaySeasonChoice(c,plan,{capture:true})
}
export function derbyFor(club:string,opponent:string){
 return featuredMatchRivals({club}).find(r=>r.club.name===opponent)?.label
}
export function matchView(f:Fixture,status:'week'|'pre'|'live'):ProfessionalMatchView{
 return {club:f.club,opponent:f.opponent,derby:derbyFor(f.club,f.opponent),season:f.season,round:f.round,
  status,...(f.competition?{competition:f.competition}:{}),scoreUs:f.scoreUs,scoreThem:f.scoreThem,line:f.line,...(status==='live'&&f.moment===2?{nextMinute:81 as const}:{})}
}
export function fullMatchView(f:Result&{club:string;round:number}):ProfessionalMatchView{
 return {club:f.club,opponent:f.opponent,derby:derbyFor(f.club,f.opponent),season:f.season,round:f.round,
  status:'full',...(f.competition?{competition:f.competition,finalWinner:f.finalWinner}:{}),scoreUs:f.scoreUs,scoreThem:f.scoreThem,line:f.line}
}
function liveFixture(prepared:Career,plan:PendingProfessionalMatch):Fixture|undefined{
 const f=prepared.pendingFixture
 if(!f||!plan.opening||featuredMatchParticipation(prepared,f)!=='on-field')return f
 const opening=previewFixtureMoment(prepared,f,plan.opening)
 return plan.during?previewFixtureMoment(prepared,opening,plan.during):opening
}
export function prepareMatchView(c:Career,prepared:Career,plan:PendingProfessionalMatch):ProfessionalMatchView{
 const f=liveFixture(prepared,plan)
 if(!f||f.season!==plan.season||f.club!==c.club)throw Error('A partida agendada não está disponível')
 if(featuredMatchParticipation(prepared,f)!=='on-field')return matchView(f,'pre')
 const week=plan.featuredChoices&&!plan.derbyPrep&&!plan.opening&&!!derbyFor(f.club,f.opponent)
 return plan.opening?matchView(f,'live'):matchView(f,week?'week':'pre')
}
export function professionalFieldScene(prepared:Career,plan:PendingProfessionalMatch){
 if(!plan.featuredChoices||!plan.opening)return
 const f=liveFixture(prepared,plan)
 if(!f||featuredMatchParticipation(prepared,f)!=='on-field')return
 return fieldMatchScene(prepared,f)
}
export function offersLateChance(prepared:Career,plan:PendingProfessionalMatch):boolean{
 if(!plan.featuredChoices||!plan.during)return false
 const f=liveFixture(prepared,plan)
 return !!f&&f.moment===2&&!f.line.some(l=>l.card==='vermelho')&&canTakeFeaturedFreeKick(prepared,f)&&
  (f.scoreUs===0&&f.scoreThem===0||fieldMatchScene(prepared,f)?.kind==='decisive')
}
export function offersSetPiece(prepared:Career,plan:PendingProfessionalMatch):boolean {
 if(!plan.goalMoments||!plan.opening||plan.during)return false
 const f=liveFixture(prepared,plan)
 return !!f&&canTakeFeaturedFreeKick(prepared,f)&&
  (scheduledOfficialSetPiece(prepared,f)==='bater-falta'||f.seed%4<(prepared.sportingState?.freeKicks!==undefined||isOfficialKicker(prepared)?2:1))
}
export function finalMatchReport(match:ProfessionalMatchView,automatic:boolean,prep?:DerbyPreparation):string {
 const result=match.finalWinner?(match.finalWinner==='athlete-club'?'Título':'Vice-campeonato')+(match.scoreUs===match.scoreThem?' após pênaltis':''):match.scoreUs>match.scoreThem?'Vitória':match.scoreUs<match.scoreThem?'Derrota':'Empate'
 const during=match.line.find(l=>l.minute===matchMoments[1].minute)
 const goal=during?.kind==='goal'
 const setPiece=during?.setPiece?during.text+(during.setPiece==='bater-falta'&&goal?
  ' A comissão agora tem você como opção nas faltas diretas. ':' '):undefined
 const extra=during?.fieldAction?during.text+' ':undefined
 const late=match.line.find(l=>l.lateChance||l.minute===81&&l.fieldAction)
 const prepText=derbyFeedback(prep,match.scoreUs,match.scoreThem)?.text
 return (automatic?'A comissão simulou os lances. '+(extra??setPiece??''):extra??setPiece??(goal?'Sua decisão aos 57 minutos gerou gol para o time. ':'A decisão aos 57 minutos não terminou em gol para o time. '))+
  (late?'Aos 81′: '+late.text+' ':'')+result+': '+match.club+' '+match.scoreUs+' × '+match.scoreThem+' '+match.opponent+'.'+(prepText?' '+prepText:'')
}
