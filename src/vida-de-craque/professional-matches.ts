import { canTakeFeaturedFreeKick, currentEvent, decide, decideVeteran, previewFixtureMoment, veteranEvent, type Career, type SeasonFixtureControl } from './engine.ts'
import { isSetPieceChoice, matchChoices, matchMoments, type Fixture, type MatchChoice, type MatchLine, type Result } from './matches.ts'
import { featuredMatchRivals } from './rival-transfers.ts'

export type PendingProfessionalMatch = {
 stage:'central'|'veteran'; event:string; index:number; season:number; opening?:MatchChoice; goalMoments?:true
}
export type ProfessionalMatchView = {
 club:string; opponent:string; derby?:string; season:number; round:number; status:'pre'|'live'|'full'
 scoreUs:number; scoreThem:number; line:MatchLine[]
}
export const professionalTactics=[...matchChoices,{
 id:'automatico',label:'Simular automaticamente',detail:'O jogo segue a tática padrão. Você vê o placar e todos os lances decisivos no fim.',
}] as const
const validTactic=(value:unknown):value is MatchChoice=>matchChoices.some(x=>x.id===value)
const numberIn=(value:unknown,min:number,max:number):value is number=>typeof value==='number'&&Number.isInteger(value)&&value>=min&&value<=max
const short=(value:unknown,n:number):value is string=>typeof value==='string'&&value.length>0&&value.length<=n
export function validPendingMatch(value:unknown,c:Career):value is PendingProfessionalMatch{
 if(!value||typeof value!=='object'||c.completed||c.pendingMarket||c.pendingRoleDecision)return false
 const x=value as Partial<PendingProfessionalMatch>
 return (x.stage==='central'||x.stage==='veteran')&&short(x.event,100)&&numberIn(x.index,0,12)&&x.season===c.year+1&&
  (x.opening===undefined||validTactic(x.opening))&&(x.goalMoments===undefined||x.goalMoments===true)
}
export function validMatchView(value:unknown):value is ProfessionalMatchView{
 if(!value||typeof value!=='object')return false
 const x=value as Partial<ProfessionalMatchView>
 if(!short(x.club,80)||!short(x.opponent,80)||x.club===x.opponent||!numberIn(x.season,1,25)||!numberIn(x.round,1,100)||
  !numberIn(x.scoreUs,0,3)||!numberIn(x.scoreThem,0,3)||(x.derby!==undefined&&!short(x.derby,80))||
  !Array.isArray(x.line)||x.line.length>7||!x.line.every(l=>!!l&&numberIn(l.minute,1,90)&&short(l.text,200)&&
    (l.kind==='goal'||l.kind==='save'||l.kind==='chance'||l.kind==='event')&&
    (l.scorer===undefined||(l.kind==='goal'&&['athlete','teammate','opponent'].includes(l.scorer)))&&
    (l.assisted===undefined||(l.assisted===true&&l.scorer==='teammate'))&&
    (l.setPiece===undefined||(l.minute===57&&isSetPieceChoice(l.setPiece)))))return false
 const goalCount=x.line.filter(l=>l.kind==='goal').length
 if(goalCount!==x.scoreUs+x.scoreThem)return false
 return x.status==='live'?x.line.length>0&&x.line.every(l=>l.minute<matchMoments[1].minute):
  x.status==='full'?x.line.at(-1)?.minute===90:x.status==='pre'&&x.line.length===0
}

export function replaySeasonChoice(c:Career,plan:PendingProfessionalMatch,settings:SeasonFixtureControl):Career {
 const event=plan.stage==='central'?currentEvent(c):veteranEvent(c)
 if(event?.id!==plan.event||!event.choices[plan.index])throw Error('A escolha que preparou esta partida não está mais disponível')
 return plan.stage==='central'?decide(c,plan.index,settings):decideVeteran(c,plan.index,settings)
}
export function previewSeasonChoice(c:Career,plan:PendingProfessionalMatch):Career {
 return replaySeasonChoice(c,plan,{capture:true})
}
export function derbyFor(club:string,opponent:string){
 return featuredMatchRivals({club}).find(r=>r.club.name===opponent)?.label
}
export function matchView(f:Fixture,status:'pre'|'live'):ProfessionalMatchView{
 return {club:f.club,opponent:f.opponent,derby:derbyFor(f.club,f.opponent),season:f.season,round:f.round,
  status,scoreUs:f.scoreUs,scoreThem:f.scoreThem,line:f.line}
}
export function fullMatchView(f:Result&{club:string;round:number}):ProfessionalMatchView{
 return {club:f.club,opponent:f.opponent,derby:derbyFor(f.club,f.opponent),season:f.season,round:f.round,
  status:'full',scoreUs:f.scoreUs,scoreThem:f.scoreThem,line:f.line}
}
export function prepareMatchView(c:Career,prepared:Career,plan:PendingProfessionalMatch):ProfessionalMatchView{
 const f=prepared.pendingFixture
 if(!f||f.season!==plan.season||f.club!==c.club)throw Error('A partida agendada não está disponível')
 return plan.opening?matchView(previewFixtureMoment(prepared,f,plan.opening),'live'):matchView(f,'pre')
}
export function offersSetPiece(prepared:Career,plan:PendingProfessionalMatch):boolean {
 const f=prepared.pendingFixture
 return !!f&&!!plan.goalMoments&&!!plan.opening&&canTakeFeaturedFreeKick(prepared,f)&&
  f.seed%4<(prepared.sportingState?.freeKicks!==undefined?2:1)
}
export function finalMatchReport(match:ProfessionalMatchView,automatic:boolean):string {
 const result=match.scoreUs>match.scoreThem?'Vitória':match.scoreUs<match.scoreThem?'Derrota':'Empate'
 const during=match.line.find(l=>l.minute===matchMoments[1].minute)
 const goal=during?.kind==='goal'
 const setPiece=during?.setPiece?during.text+(during.setPiece==='bater-falta'&&goal?
  ' A comissão agora tem você como opção nas faltas diretas. ':' '):undefined
 return (automatic?'A comissão simulou os lances. ':setPiece??(goal?'Sua decisão aos 57 minutos gerou gol para o time. ':'A decisão aos 57 minutos não terminou em gol para o time. '))+
  result+': '+match.club+' '+match.scoreUs+' × '+match.scoreThem+' '+match.opponent+'.'
}
