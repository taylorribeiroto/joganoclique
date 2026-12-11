import {personalityTransition} from './personality-growth.ts'
import { acknowledgeNews, earnedFame } from './engine.ts'
import type { Career, Log, SeasonSummary } from './engine.ts'
import { validCalendarScore } from './scoring-match.ts'
import type { ScoringAppearance } from './season-simulation.ts'
import type { MatchLine } from './matches.ts'
import { lifeStateOf } from './variety-life.ts'
import { recordedRivalryName } from './rival-transfers.ts'

export type GoalMoment = {
 kind:'first'|'decisive'; rivalAudience?:true; season:number; club:string; opponent?:string; minute?:number; scoreUs?:number; scoreThem?:number; calendarMatch?:ScoringAppearance; turningPoint?:'winner'|'equalizer';
}
export type GoalCelebrationReceipt={moment:GoalMoment;choice:string;summary:string}
type RecordedMatch={season:number;round?:number;competition?:'cup';club:string;opponent:string;scoreUs:number;scoreThem:number;line:MatchLine[]}
type CelebrationChoice={id:string;label:string;description:string;reaction:string;fame?:number;fans?:number;locker?:number;coach?:number;family?:number;}
const celebrations:readonly CelebrationChoice[]=[
 {id:'arquibancada',label:'Comemorar de frente para a sua torcida',description:'A celebração aproxima o atleta da torcida.',reaction:'Você comemorou de frente para a arquibancada, fortalecendo seu vínculo com a torcida.',fame:1,fans:3},
 {id:'adversaria',label:'Provocar a torcida rival',description:'A provocação aumenta a repercussão, mas o treinador desaprova.',reaction:'Você comemorou diante da torcida rival. A cena repercutiu e o treinador criticou a provocação.',fame:4,coach:-3},
 {id:'escudo',label:'Beijar o escudo',description:'Mostra identificação com o clube e anima a torcida.',reaction:'Você beijou o escudo ao comemorar. A torcida respondeu com aplausos.',fans:5},
 {id:'danca',label:'Comemorar com uma dança',description:'Uma celebração mais chamativa aumenta a exposição.',reaction:'Você comemorou com uma dança. A cena chamou atenção.',fame:3,fans:1},
 {id:'dedicacao',label:'Dedicar o gol à família',description:'O gesto fortalece o vínculo com quem te apoia.',reaction:'Você dedicou o gol à sua família, que acompanhou a comemoração.',family:3},
 {id:'silencio',label:'Voltar sem comemorar',description:'Mantém o foco no jogo e agrada ao treinador.',reaction:'Você não prolongou a comemoração e voltou para reorganizar o time.',coach:2},
 {id:'grupo',label:'Chamar os companheiros para o abraço',description:'Dividir a festa fortalece o vestiário.',reaction:'Você dividiu a comemoração com o time e fortaleceu a união do grupo.',locker:4},
 {id:'reinicio',label:'Reunir o time e voltar sem prolongar a festa',description:'A comemoração é mais discreta e o grupo se mantém unido.',reaction:'Você fez uma comemoração discreta e chamou o grupo para se reorganizar.',locker:2},
]
export function celebrationOptions(m:GoalMoment):readonly CelebrationChoice[]{
 return celebrations.filter(o=>m.kind!=='first'||o.id!=='reinicio')
}
export const goalMomentTitle=(m:GoalMoment)=>m.kind==='first'?'Seu primeiro gol oficial':'Seu gol mudou o resultado'
export function goalMomentStory(m:GoalMoment,ask=true):string{
 const question=ask?' Como você vai comemorar?':''
 const label=m.kind==='first'?'O primeiro gol da sua carreira ficou confirmado':
   m.turningPoint==='equalizer'?'Seu gol de empate garantiu um ponto':'Seu gol decidiu a vitória'
 if(m.minute&&m.opponent&&m.scoreUs!==undefined&&m.scoreThem!==undefined)
  return label+' aos '+m.minute+' minutos contra '+m.opponent+'. Placar final: '+m.club+' '+m.scoreUs+' × '+m.scoreThem+' '+m.opponent+'.'+question
 if(m.calendarMatch){
  const r=m.calendarMatch
  const competition=r.competition==='league'?'da liga':r.competition==='cup'?'da copa nacional':'do continental'
  return label+' na partida '+r.round+' '+competition+', pelo '+m.club+'. Você marcou '+r.goals+(r.goals===1?' gol':' gols')+' em '+r.minutes+' minutos em campo.'+question
 }
 return m.minute&&m.opponent
  ?label+' aos '+m.minute+' minutos contra '+m.opponent+'.'+question
  :label+' na temporada '+m.season+', pelo '+m.club+'.'+question
}
export function validGoalMoment(v:unknown,c:Career):v is GoalMoment {
 if(!v||typeof v!=='object'||c.goals<1)return false
 const m=v as Partial<GoalMoment>
 return (m.rivalAudience===undefined||m.rivalAudience===true&&!!m.opponent&&m.minute!==undefined)&&
  (m.kind==='first'||m.kind==='decisive')&&m.season===c.year&&typeof m.club==='string'&&m.club.length>0&&m.club.length<=80&&
  (m.opponent===undefined||typeof m.opponent==='string'&&m.opponent.length>0&&m.opponent.length<=80)&&
  (m.minute===undefined||typeof m.minute==='number'&&Number.isInteger(m.minute)&&m.minute>=1&&m.minute<=90&&!!m.opponent)&&
  (m.scoreUs===undefined&&m.scoreThem===undefined||Number.isInteger(m.scoreUs)&&Number.isInteger(m.scoreThem)&&
    m.scoreUs!>=1&&m.scoreUs!<=30&&m.scoreThem!>=0&&m.scoreThem!<=30&&!!m.opponent&&!!m.minute)&&
  (m.calendarMatch===undefined||m.kind==='first'&&!!c.seasonHistory?.find(s=>s.season===m.season)?.scoringAppearances?.some(
    r=>r.competition===m.calendarMatch!.competition&&r.round===m.calendarMatch!.round&&r.minutes===m.calendarMatch!.minutes&&r.goals===m.calendarMatch!.goals&&r.club===m.calendarMatch!.club&&
    (m.calendarMatch!.match===undefined||validCalendarScore(r)&&r.match.opponent===m.opponent&&r.match.minute===m.minute&&r.match.we===m.scoreUs&&r.match.they===m.scoreThem)))&&
  (m.kind==='first'?m.turningPoint===undefined:
    (m.turningPoint==='winner'||m.turningPoint==='equalizer')&&m.minute!==undefined)
}
/** Use actual per-match scoring credits generated by the season calendar,
 * not an arbitrary opponent/score inferred from an end-of-season total. */
export function calendarScoringEvidence(season:SeasonSummary,featured?:{club?:string;round?:number;competition?:'cup';playerGoals:number}){
 return season.scoringAppearances?.find(r=>r.goals>0&&r.minutes>0&&
  !(r.competition===(featured?.competition??'league')&&r.club===featured?.club&&r.round===featured?.round))
}
export function goalMomentFor(before:Career,after:Career,match?:RecordedMatch):GoalMoment|undefined{
 if(after.year<=before.year)return
 const season=after.seasonHistory?.at(-1)
 if(!season||season.season!==after.year)return
 const owned=match?.line.filter(l=>l.kind==='goal'&&l.scorer==='athlete')??[]
 if(before.goals===0&&after.goals>0&&season.goals>0){
  const club=season.clubSpells?.find(s=>s.goals>0)?.club??season.club
  // The seasonal simulation is aggregate. Only cite a minute if all this season's goals
  // are assigned to this known match; otherwise the scorer is known but the first fixture isn't.
  const inMatch=match&&owned.length>0&&owned.length===season.goals&&club===match.club
  if(season.squadTrack){
   const r=calendarScoringEvidence(season,match?{...match,playerGoals:owned.length}:undefined)
   if(match&&owned.length>0&&(inMatch||!r||(!r.club||r.club===match.club)&&(match.round??Infinity)<=(r.match?.leagueRound??(r.competition==='league'?r.round:0)))){
    return {kind:'first',season:season.season,club:match.club,minute:owned[0].minute,opponent:match.opponent,scoreUs:match.scoreUs,scoreThem:match.scoreThem}
   }
   if(r){
    return {kind:'first',season:season.season,club:r.club??club,calendarMatch:r,...(validCalendarScore(r)?{
     opponent:r.match.opponent,minute:r.match.minute,scoreUs:r.match.we,scoreThem:r.match.they,
    }:{})}
   }
   return
  }
  return {kind:'first',season:season.season,club,...(inMatch?{minute:owned[0].minute,opponent:match.opponent,scoreUs:match.scoreUs,scoreThem:match.scoreThem}:{})}
 }
 if(!match||!owned.length||match.season!==season.season)return
 const us=match.line.filter(l=>l.kind==='goal'&&(l.scorer==='athlete'||l.scorer==='teammate'))
 const them=match.line.filter(l=>l.kind==='goal'&&l.scorer==='opponent')
 const last=us.at(-1)
 if(!last||last.scorer!=='athlete'||last.minute<57||us.length!==match.scoreUs||them.length!==match.scoreThem)return
 const oppositionBefore=them.filter(l=>l.minute<last.minute).length
 const turningPoint=match.scoreUs===match.scoreThem+1&&oppositionBefore===us.length-1?'winner':
  match.scoreUs===match.scoreThem&&last.minute>=80&&oppositionBefore===us.length?'equalizer':undefined
 if(turningPoint)return {kind:'decisive',club:match.club,opponent:match.opponent,minute:last.minute,season:match.season,turningPoint}
}
export function applyGoalCelebration(c:Career,m:GoalMoment,id:string):{career:Career;summary:string}{
 if(!validGoalMoment(m,c))throw Error('A comemoração não está disponível')
 const option=celebrationOptions(m).find(x=>x.id===id)
 if(!option)throw Error('Comemoração indisponível')
 const summary=option.reaction
 const log:Log={age:c.seasonHistory?.at(-1)?.age??c.age,title:goalMomentTitle(m),choice:option.label,outcome:summary}
 const life=lifeStateOf(c)
 const changed:Career={...c,history:[...c.history,log].slice(-120),
  ...(option.fans?{fanAffinity:Math.min(100,(c.fanAffinity??50)+option.fans)}:{}),
  ...(option.fame?{fame:c.evolution?earnedFame(c,c.fame+option.fame):c.fame+option.fame}:{}),
  ...(option.family?{stats:{...c.stats,familia:Math.min(100,c.stats.familia+option.family)}}:{}),
  ...(option.coach?{coachTrust:Math.max(0,Math.min(100,(c.coachTrust??50)+option.coach))}:{}),
  ...(option.locker?{lifeState:{...life,lockerRoom:Math.min(100,life.lockerRoom+option.locker)}}:{})}
 const next=personalityTransition(c,changed,{label:option.label,event:'comemoracao',public:true,respect:id==='grupo'||id==='arquibancada'})
 if(next.detail)next.career.history=next.career.history.map((h,i,a)=>i===a.length-1?{...h,outcome:summary+next.detail}:h)
 return {career:next.career,summary:summary+next.detail}
}


export function queueOfflineGoalMoment(before:Career,after:Career):Career {
 if(after.pendingGoalMoment||after.year<=before.year)return after
 const row=after.pressMatches?.at(-1)
 const match=after.matchHistory?.at(-1)
 const recorded=match&&row&&match.season===after.year&&row.season===match.season&&row.opponent===match.opponent?
  {...match,club:row.club}:undefined
 // Offline rounds run automatically. Show a winner/equalizer only if a confirmed notable rival was involved.
 const noteworthy=recorded&&recordedRivalryName(recorded.club,recorded.opponent)
 const first=before.goals===0&&after.goals>0
 const rapidFeatured=before.mode==='rapido'&&row?.featured===true
 const distance=recorded?.line.find(l=>l.distanceChance)
 // Não atrelar a comemoração a chute errado ou passe. Gols nas outras partidas
 // continuam no total da temporada, sem inventar quem marcou nesta jogada.
 if(after.completed||rapidFeatured&&!after.seasonHistory?.at(-1)?.squadTrack&&distance&&distance.scorer!=='athlete'&&
   !recorded?.line.some(l=>l.kind==='goal'&&l.scorer==='athlete'))return after
 const moment=goalMomentFor(before,after,first||noteworthy||rapidFeatured?recorded:undefined)
 const pendingGoalMoment=moment&&!moment.calendarMatch&&rapidFeatured&&moment.minute&&moment.opponent?{...moment,rivalAudience:true as const}:moment
 return pendingGoalMoment?{...after,pendingGoalMoment}:after
}
export function resolveOfflineGoalMoment(c:Career,choice:string):Career{
 if(!c.pendingGoalMoment)throw Error('Não há comemoração pendente')
 const {career,summary}=applyGoalCelebration(c,c.pendingGoalMoment,choice)
 const option=celebrationOptions(c.pendingGoalMoment).find(o=>o.id===choice)!
 const news={
  id:c.seed+'-comemoracao-'+c.year,age:c.age,eventId:'rapido-comemoracao',club:c.pendingGoalMoment.club,choice:option.label,
  headline:option.label,summary,visual:'career' as const,future:'A comemoração não altera o placar da partida.',
  tone:choice==='adversaria'?'mista' as const:'boa' as const,impacts:[],injury:false,
 }
 // Preserve a previous result and its editorial presentation for the next step.
 const receipt={moment:c.pendingGoalMoment,choice,summary}
 return {...career,pendingGoalMoment:undefined,pendingNews:{...(career.pendingNews??news),goalCelebration:receipt},
  newsArchive:[...(career.newsArchive??[]),news].slice(-150)}
}

export function validGoalCelebrationReceipt(receipt:GoalCelebrationReceipt,c:Career):boolean{
 return !!receipt&&validGoalMoment(receipt.moment,c)&&celebrationOptions(receipt.moment).some(o=>o.id===receipt.choice)&&
  typeof receipt.summary==='string'&&receipt.summary.length>0&&receipt.summary.length<650
}

export function dismissOfflineGoalCelebration(c:Career):Career{
 const news=c.pendingNews
 if(!news?.goalCelebration)return c
 if(news.eventId==='rapido-comemoracao')return acknowledgeNews(c)
 const presentation=c.decisionPresentation
 // A match headline belongs in the newspaper archive, not above an unrelated choice receipt.
 const detachMatch=presentation?.resultId===news.id&&!!presentation.storyKey&&
  (presentation.lastKind==='first-goal'||presentation.lastKind?.startsWith('match-'))
 return {...c,pendingNews:{...news,goalCelebration:undefined},
  decisionPresentation:detachMatch?{...presentation,storyKey:undefined}:presentation}
}
