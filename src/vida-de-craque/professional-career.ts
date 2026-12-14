import {finalOpeningTactics} from './final-tactics.ts'
import {rememberRoutinePreference,routineKey,validRoutinePreferences,type RoutinePreference} from './professional-routine-preferences.ts'
import {isPositionalAction,positionalPhoto} from './positional-play.ts'
import {returnLoadOutcome} from './return-load.ts'
import {effectivePosition,veteranRoleEvent} from './veteran-role.ts'
import {offPitchMediaEvent} from './off-pitch-media.ts'
import {activateSeasonFinance,seasonFinanceOutlook,seasonFinanceReview,resolveSeasonFinanceReview,SEASON_FINANCE_REVIEW} from './season-finance-review.ts'
import { enableCareerCommercial,progressCareerCommercial,takeCareerCommercialAction,takeCareerCommercialCampaign } from './career-commercial.ts'
import type { CommercialAction } from './commercial-sponsorship.ts'
import {privateSocialFollowUp,privateSocialInvite} from './private-social-event.ts'
import {personalityTransition} from './personality-growth.ts'
import {conductEventFor,conductFollowUpEvent} from './conduct-events.ts'
import { pendingCelebrityPartyEvent } from './celebrity-world.ts'
import {seasonArcEvent} from './season-arc-schedule.ts'
import {CAREER_ARC_BALANCE} from './career-balance.ts'
import {activateCelebrityWorld,celebrityEventFor} from './celebrity-world.ts'
import { healthCalendarEnabled } from './injury-care.ts'
import {financeDecisionFor,financeMovement} from './life-finance.ts'
import {activateCareerLife,applyLinkedChoice,contractRaiseEvent,fieldRoleEventFor,lifeEventFor} from './life-career.ts'
import { earnedFame,resolveContractRaise,resolveVoluntaryRelease,upcomingFeaturedCupFinal } from './engine.ts'
import { activateCareerEvolution,evolutionSignals } from './career-evolution.ts'
import { activateCareerChronology } from './career-chronology.ts'
import { keepsMarketContract, type NegotiationRequest } from './contract-negotiation.ts'
import { BENCH_CONVERSATION_ID, benchConversationEvent } from './bench-conversation.ts'
import { transferMoney } from './transfer-currency.ts'
import { lockerMedicineEvent, lockerMedicineId } from './locker-medicine.ts'
import { medicalReturnEvent } from './story-football.ts'
import { fieldMatchEffectText, type FieldMatchAction } from './field-career.ts'
import { activeClubArrival, validClubArrival, type ClubArrival } from './club-arrival.ts'
import { choicePhoto, type PhotoScene } from './career-visuals.ts'
import { preserveCareerHeadlines, resolvePostMatchPress, stampDecisionPresentation } from './press-pacing.ts'
import { postMatchPressEvent, queuePostMatchPress } from './post-match-press.ts'
import { athleticStats } from './veteran-development.ts'
import { BOOT_SPONSORSHIP_EVENT_ID, bootSponsorshipEvent } from './boot-sponsorship.ts'
import { nationalMomentEvent } from './national-moments.ts'
import { debutMemoryEvent } from './debut-memory.ts'
import { drawCareerVariety, varietyHash } from './career-variety.ts'
import { podcastInviteFor, podcastReplyFor } from './variety-podcast.ts'
import {
 acknowledgeNews,activateCareerVariety,activateDilemmas,activateStoryPack,activeRecovery,applyCareerSideDecision,resolveBenchConversation,canRetireCareer,careerRoleThresholds,
 createCareer,currentEvent,decide,decideVeteran,earlyForeignOfferFor,featuredLineupLine,featuredMatchParticipation,featuredReturnCameo,finishAutomaticMatch,MAX_RETIREMENT_AGE,NEWS_LIMIT,
 eligibleMarketOffers,offerDuration,playerOverall,resolveDebutMemory,resolveNationalMoment,resolveEarlyForeignOffer,resolveMarket,resolveNaturalization,resolveRivalWindow,resolveRoleDecision,
 retireCareer,rivalWindowFor,ROLE_CHOICES,totalSteps,validCareer,veteranEvent,
 type Career,type Event,type FeaturedParticipation,type NewsOutcome,type Offer,type RoleChoice,
} from './engine.ts'
import { SavedPreparationUnavailable, finalMatchReport, fullMatchView, offersLateChance,professionalFieldScene, offersSetPiece, prepareMatchView, previewSeasonChoice, professionalTactics, veteranOpeningTactics, replaySeasonChoice, validMatchView, validPendingMatch,
 type PendingProfessionalMatch,type ProfessionalMatchView } from './professional-matches.ts'
import { derbyPreparations, isDerbyPreparation, lateChanceOptions, setPieceOptions, type MatchAction,type MatchChoice,type SetPieceChoice } from './matches.ts'
import { applyGoalCelebration, celebrationOptions, goalMomentFor, goalMomentStory, goalMomentTitle, validGoalMoment, type GoalMoment } from './goal-moments.ts'
import { naturalizationOffer } from './national-teams.ts'
import {
 PROFESSIONAL_ROUTINES,PROFESSIONAL_ROUTINE_RESERVES,ROUTINE_IDS,routineApplies,routineImpact,
 type ProfessionalCategory,type RoutineImpact,
} from './professional-routines.ts'

export type { ProfessionalCategory } from './professional-routines.ts'
export const PROFESSIONAL_SEASON_TARGET=43
// A escala do calendário permanece em 43 posições, mesmo com menos decisões.
const MAX_LOCAL_PROGRESS=51
const ROUTINE_PER_SEASON=8
const ROUTINE_SPACING=5
const MAX_COMMITS=1600
const RECENT_LIMIT=64
const CAPS={readiness:8,trust:6,exposure:9,discipline:3} as const
const SIDE_GROWTH_CAP=5
type SideGrowth=Partial<Record<typeof athleticStats[number],number>>
type RoutineState=Record<keyof typeof CAPS,number>
const AXES=Object.keys(CAPS) as (keyof typeof CAPS)[]
const fresh=():RoutineState=>({readiness:0,trust:0,exposure:0,discipline:0})
const allCategories:ProfessionalCategory[]=['treino','elenco','saude','vida-pessoal','imprensa','clube','mercado','carreira']
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,Math.round(value)))
const cash=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})
const money=(n:number)=>cash.format(n)

export type ProfessionalChoice={id:string;label:string;description:string;photo:PhotoScene}
export type ProfessionalDecision={
 id:string;category:ProfessionalCategory;title:string;context:string;choices:readonly ProfessionalChoice[];event?:Event;match?:ProfessionalMatchView;celebration?:GoalMoment;automaticMatch?:true;
 routinePreference?:{eligible:string[];savedChoice?:string};
}
export type ProfessionalOutcome={category:ProfessionalCategory;title:string;summary:string;atDecision:number;
 choice?:string;tone?:NewsOutcome['tone'];match?:ProfessionalMatchView;clubArrival?:ClubArrival}
export type ProfessionalSave={
 version:1;career:Career;decisionCount:number;seasonProgress:number;routine:RoutineState;
 recentRoutine:string[];seasonRoutine:string[];sideGrowth?:SideGrowth;lastOutcome?:ProfessionalOutcome;routinePreferences?:RoutinePreference[];routineReuseSeason?:number;
 cadenceVersion?:1;routineQualityVersion?:1; benchConversationVersion?:1; matchChoicesVersion?:1; pendingMatch?:PendingProfessionalMatch;pendingCelebration?:GoalMoment;
}

type ActionKind='side'|'routine'|'role'|'market'|'foreign'|'rival'|'national'|'central'|'veteran'|'retire'|'match'|'debut-memory'|'national-moment'|'celebration'|'post-match-press'|'recover-preview'
type Action={key:string;label:string;description:string;kind:ActionKind;target?:string|number;impact?:RoutineImpact;cost?:number;photo?:PhotoScene}
type Internal={key:string;category:ProfessionalCategory;title:string;context:string;actions:Action[];event?:Event;match?:ProfessionalMatchView;celebration?:GoalMoment;automaticMatch?:true;ordinaryRoutine?:string}
type Prepared={career:Career;headlines:NewsOutcome[]}

function unpackNews(c:Career):Prepared{
 // A leitura do jornal não gasta uma decisão. As edições já ficam no arquivo do mesmo save.
 const headlines=[c.pendingNews,...(c.newsQueue??[])].filter(n=>!!n)
 return {career:acknowledgeNews(c),headlines}
}

// Keep the early career in the newspaper even after hundreds of daily choices.
const sideEdition=(n:NewsOutcome)=>n.id.includes('-diario-')
const keepsake=(n:NewsOutcome)=>n.injury||n.edition==='premio'||n.edition==='selecao'||
 /^(transferencia|podcast-question-|aposentadoria|patrocinio|naturalizacao)/.test(n.eventId)
function keepProfessionalArchive(before:Career,after:Career):Career{
 if(after.varietyVersion!==1||!after.newsArchive?.length)return after
 const combined=[...new Map([...(before.newsArchive??[]),...after.newsArchive].map(n=>[n.id,n])).values()]
 const diary=combined.filter(n=>sideEdition(n)&&!keepsake(n)).slice(-34)
 const important=combined.filter(n=>keepsake(n))
 // Keep a representative early edition for each season that had an important event.
 const landmarks=[...new Map(important.map(n=>[n.press?.season??n.age,n])).values()].slice(0,25)
 const remaining=combined.filter(n=>!sideEdition(n)||keepsake(n))
 const keep=new Set([...diary,...landmarks].map(n=>n.id))
 for(const n of remaining.slice().reverse()){
  if(keep.size>=NEWS_LIMIT)break
  keep.add(n.id)
 }
 return preserveCareerHeadlines(before,{...after,newsArchive:combined.filter(n=>keep.has(n.id))})
}

export function createProfessionalCareer(career:Career,enhanced=false,commercial=false):ProfessionalSave{
 if(!career||typeof career.name!=='string'||typeof career.position!=='string'||!Number.isInteger(career.seed))
  throw new Error('Dados do atleta profissional inválidos')
 // Nunca sobe carreira, atributos, caixa ou resultados do modo curto para o modo autenticado.
 const independent={...createCareer(career.name,career.position,'lenda',career.seed>>>0,
  career.shirtName,career.dominantFoot,career.shirtNumber,career.clubId,
  career.nationality,career.startAge,career.agent,career.lifestyle,career.renownedAgentId),
  ...(career.pressLanguage!==undefined?{pressLanguage:career.pressLanguage}:{}),
  ...(career.firstSeasonGuide===1?{firstSeasonGuide:1 as const}:{}),negotiationPriority:career.negotiationPriority}
 const started=activateStoryPack(activateDilemmas(enhanced?activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(independent))))):independent))
 return {version:1,routineQualityVersion:1,benchConversationVersion:1,...(enhanced&&commercial?{cadenceVersion:1 as const}:{}),career:commercial?activateSeasonFinance(enableCareerCommercial(started)):started,decisionCount:0,
  seasonProgress:0,routine:fresh(),recentRoutine:[],seasonRoutine:[],...(enhanced?{matchChoicesVersion:1}:{})}
}

export function validProfessionalSave(value:unknown):value is ProfessionalSave{
 if(!value||typeof value!=='object')return false
 const s=value as Partial<ProfessionalSave>
 const c=s.career
 const ranged=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max
 const ids=(v:unknown,max:number):v is string[]=>Array.isArray(v)&&v.length<=max&&v.every(id=>typeof id==='string'&&ROUTINE_IDS.has(id))&&new Set(v).size===v.length
 if(s.version!==1||!c||!validCareer(c)||c.mode!=='lenda'||c.decisionLimit!==22||c.storyPackVersion!==1||
   c.veteranExtension!==true||!ranged(c.age,16,MAX_RETIREMENT_AGE)||!ranged(c.year,0,24)||
   (c.startAge!==16&&c.startAge!==17)||c.age!==(c.startAge+c.year)||
   typeof c.completed!=='boolean'||typeof c.club!=='string'||c.club.length<1||c.club.length>80||
   typeof c.position!=='string'||c.position.length<2||c.position.length>40||
   !Number.isFinite(c.fame)||!Number.isFinite(c.goals)||!Number.isFinite(c.assists)||!Number.isFinite(c.trophies)||
   !Number.isFinite(c.injuries)||c.money<0||
   (s.benchConversationVersion!==undefined&&s.benchConversationVersion!==1)||
   (s.routineQualityVersion!==undefined&&s.routineQualityVersion!==1)||
   (s.cadenceVersion!==undefined&&s.cadenceVersion!==1)||
   (s.matchChoicesVersion!==undefined&&s.matchChoicesVersion!==1)||
   (s.pendingMatch!==undefined&&(s.matchChoicesVersion!==1||!validPendingMatch(s.pendingMatch,c)))||c.pendingNews||c.newsQueue?.length||c.pendingFixture||
   (s.pendingCelebration!==undefined&&(s.matchChoicesVersion!==1||s.pendingMatch!==undefined||!validGoalMoment(s.pendingCelebration,c)))||
   !ranged(s.decisionCount,0,MAX_COMMITS)||!ranged(s.seasonProgress,0,MAX_LOCAL_PROGRESS)||(s.cadenceVersion!==1&&s.seasonProgress!>s.decisionCount!)||
   (s.sideGrowth!==undefined&&(!s.sideGrowth||typeof s.sideGrowth!=='object'||
   Object.entries(s.sideGrowth).some(([key,value])=>!athleticStats.some(stat=>stat===key)||!ranged(value,0,SIDE_GROWTH_CAP))))||
   (s.routinePreferences!==undefined&&!validRoutinePreferences(s.routinePreferences))||
   (s.routineReuseSeason!==undefined&&!ranged(s.routineReuseSeason,1,c.year!+1))||
   !s.routine||!AXES.every(key=>ranged(s.routine?.[key],-CAPS[key],CAPS[key]))||
   !ids(s.recentRoutine,RECENT_LIMIT)||!ids(s.seasonRoutine,MAX_LOCAL_PROGRESS)||s.seasonRoutine.length>s.seasonProgress!)return false
 const last=s.lastOutcome
 return last===undefined||(!!last&&allCategories.includes(last.category)&&last.atDecision===s.decisionCount&&last.atDecision>0&&
   typeof last.title==='string'&&last.title.length>=1&&last.title.length<=250&&typeof last.summary==='string'&&last.summary.length<=950&&
   (last.choice===undefined||(typeof last.choice==='string'&&last.choice.length<=250))&&
   (last.tone===undefined||['boa','ruim','mista'].includes(last.tone))&&
   (last.clubArrival===undefined||validClubArrival(last.clubArrival))&&
   (last.match===undefined||(s.matchChoicesVersion===1&&validMatchView(last.match)&&last.match.status!=='pre')))
}

function hash(s:string){
 let key=2166136261
 for(const ch of s)key=Math.imul(key^ch.charCodeAt(0),16777619)>>>0
 return (key^(key>>>13))>>>0
}

function option(kind:ActionKind,key:string,label:string,description:string,target?:string|number):Action{
 return {kind,key,label,description,target}
}

function renderOffer(offer:Offer,unchanged=false){
 const type=offer.kind==='loan'?'Empréstimo':offer.isStay?unchanged?'Manter vínculo':'Renovação':'Transferência'
 const term=offerDuration(offer)
 const amounts=transferMoney(offer.salary)+'/mês'+(offer.bonus?' · '+transferMoney(offer.bonus)+' em luvas brutas':'')
 return [type,offer.country,offer.league,amounts,unchanged?'Contrato atual':term+' '+(term===1?'temporada':'temporadas'),offer.projectedRole,offer.interest].filter(Boolean).join(' · ')
}
function marketLabel(offer:Offer){
 return offer.isStay?'Ficar no '+offer.club:offer.kind==='loan'?'Ir por empréstimo ao '+offer.club:'Assinar com '+offer.club
}
function retirement(c:Career):Action[]{
 return canRetireCareer(c)?[option('retire','aposentar','Encerrar a carreira','Encerra a trajetória nesta idade e mantém o histórico e o legado salvos.')]:[]
}

function routinePrice(c:Career,impact:RoutineImpact){
 if(!impact.cost)return 0
 return Math.min(1800,Math.max(180,Math.round((c.monthlySalary??5000)*.035*impact.cost/10)*10))
}
type Preview={state:RoutineState;career:Career;description:string;effective:boolean}
function previewRoutine(s:ProfessionalSave,impact:RoutineImpact,cost:number):Preview{
 const c=s.career
 const dimensions={
  readiness:{current:c.nextMatchReadiness??0,min:-20,max:20,label:'Preparação'},
  trust:{current:c.coachTrust??45,min:0,max:100,label:'Confiança do técnico'},
  exposure:{current:c.fame,min:0,max:1000000,label:'Exposição'},
  discipline:{current:c.evolution?.training??c.stats.disciplina,min:0,max:100,label:c.evolution?'Treino':'Disciplina'},
 }
 const state={...s.routine},values={readiness:0,trust:0,exposure:0,discipline:0},changes:string[]=[]
 for(const axis of AXES){
  const {current,min,max,label}=dimensions[axis]
  let shift=impact[axis]??0
  // A rotina quotidiana nunca contorna os limites de evolução dos veteranos.
  if(axis==='discipline')shift=c.age>=33?Math.min(0,shift):shift
  const target=clamp(state[axis]+shift,-CAPS[axis],CAPS[axis])
  const rawNext=clamp(current+target-state[axis],min,max)
  const next=axis==='exposure'&&c.evolution?earnedFame(c,rawNext):rawNext
  const actual=next-current
  state[axis]+=actual
  values[axis]=next
  if(actual)changes.push(label+(actual>0?' +':' ')+actual)
 }
 if(cost)changes.push('Caixa −'+money(cost))
 const {starter,dispute}=careerRoleThresholds(c)
 const inferred=(trust:number)=>trust>=starter?'titular':trust>=dispute?'disputa':'reserva'
 const before=inferred(dimensions.trust.current)
 const adjusted=inferred(values.trust)
 const role=adjusted===before?c.squadRole:adjusted
 if(role!==c.squadRole)changes.push('Situação no elenco: '+(role==='disputa'?'disputa por minutos':role))
 const stats=c.evolution?c.stats:{...c.stats,disciplina:values.discipline}
 const progress=c.evolution?evolutionSignals(c,{id:'rotina-profissional',title:'',story:'',choices:[]},{label:'',description:'',
  readiness:values.readiness-dimensions.readiness.current,coachTrust:values.trust-dimensions.trust.current,effects:{disciplina:values.discipline-dimensions.discipline.current}}):undefined
 const adjust=(n:number,d:number,label:string)=>{
  const result=clamp(n+d,0,100),difference=result-n
  if(difference)changes.push(label+(difference>0?' +':' ')+difference)
  return result
 }
 const life=c.life
 const adjustedLife=life&&(impact.condition||impact.morale)?{...life,metrics:{...life.metrics,
  condition:clamp(life.metrics.condition+(impact.condition??0),0,100),
  morale:clamp(life.metrics.morale+(impact.morale??0),0,100)}}:life
 const evolution=progress?{...progress,training:values.discipline,
  condition:adjust(progress.condition,impact.condition??0,'Condição física'),
  morale:adjust(progress.morale,impact.morale??0,'Moral')}:undefined
 const overallBefore=playerOverall(c)
 const next:Career={...c,life:adjustedLife,evolution,nextMatchReadiness:values.readiness,coachTrust:values.trust,squadRole:role,
  fame:values.exposure,money:c.money-cost,finance:c.life?financeMovement(c,'Despesas da rotina profissional',-cost,{aggregate:true}):c.finance,stats,previousOverall:overallBefore,
  peakOverall:Math.max(c.peakOverall??overallBefore,playerOverall({...c,stats}))}
 return {state,career:next,effective:changes.length>0,description:changes.length?changes.join(' · '):'Os efeitos desta opção chegaram ao limite da etapa; os valores não mudam.'}
}

function routineDecision(s:ProfessionalSave):Internal|undefined{
 const c=s.career
 const used=new Set(s.seasonRoutine)
 const recovering=!!activeRecovery(c)
 const ready=PROFESSIONAL_ROUTINES.filter(e=>!used.has(e.id)&&routineApplies(e,c,recovering))
 if(!ready.length)return
 const recentIndex=new Map(s.recentRoutine.map((id,i)=>[id,i]))
 const lastCategory=PROFESSIONAL_ROUTINES.find(item=>item.id===s.seasonRoutine.at(-1))?.category
 const rank=ready.map(e=>({
  e,
  rank:(recentIndex.get(e.id)??-2)*4096+hash([c.seed,c.club,c.year,s.seasonProgress,e.id].join('|'))%4096,
 })).sort((a,b)=>a.rank-b.rank).map(item=>item.e)
 const alternating=rank.filter(e=>e.category!==lastCategory)
 const pool=alternating.length?alternating:rank
 function preview(scene:typeof ready[number]){
  const effects=new Set<string>()
  const actions=scene.options.flatMap(([label,profile],i)=>{
   const impact=routineImpact(profile)
   const cost=routinePrice(c,impact)
   if(cost>c.money)return []
   const result=previewRoutine(s,impact,cost)
   if(result.effective)effects.add(result.description)
   return [{...option('routine','o'+i,label,result.description),impact,cost}]
  })
  return {scene,actions,distinct:effects.size}
 }
 let chosen=preview(pool[0])
 if(s.routineQualityVersion===1&&chosen.distinct<2){
  // Respect caps and prior scenes. Keep the same ranked choice whenever it
  // has two different effective outcomes, and prefer changing category.
  for(const candidate of [...pool.slice(1),...rank.filter(e=>!pool.includes(e))]){
   const alternate=preview(candidate)
   if(alternate.distinct>chosen.distinct)chosen=alternate
   if(chosen.distinct>=2)break
  }
  if(chosen.distinct<2&&c.evolution){
   for(const reserve of PROFESSIONAL_ROUTINE_RESERVES.filter(e=>!used.has(e.id))){
    const alternate=preview(reserve)
    if(alternate.distinct>chosen.distinct)chosen=alternate
    if(chosen.distinct>=2)break
   }
  }
 }
 const asDecision=({scene,actions}:typeof chosen):Internal=>{
  const block=Math.min(10,1+Math.floor(s.seasonProgress*10/PROFESSIONAL_SEASON_TARGET))
  const context='Temporada '+(c.year+1)+' · bloco '+block+'/10 · '+c.club+'. '+scene.context
  return {key:'rotina-'+scene.id,category:scene.category,title:scene.title,context,actions,
   ...(scene.safe&&(scene.category==='treino'||scene.category==='elenco')?{ordinaryRoutine:scene.context}:{})}
 }
 // One exact, expressly remembered orientation can take a regular routine
 // slot per season. The priority of news, injury, finals and commercial
 // choices stays intact, because this is only the ordinary-routine selector.
 if(s.routineReuseSeason!==c.year+1&&s.routinePreferences?.length){
  const remembered=new Set(s.routinePreferences.map(rule=>rule.scene))
  if(canReuseRoutine(s)){
   for(const candidate of rank.filter(scene=>remembered.has(scene.id))){
    const alternative=asDecision(preview(candidate))
    if(preferredRoutineAction(s,routinePreferenceContext(s,alternative)))return alternative
   }
  }
 }
 return asDecision(chosen)

}

function eventCategory(e:Event):ProfessionalCategory{
 if(e.id===SEASON_FINANCE_REVIEW)return 'mercado'
 if(e.id.startsWith('vida-var-')&&e.choices.some(option=>option.money!==undefined))return 'mercado'
 if(e.id.startsWith('podcast-'))return 'imprensa'
 if(e.injuryKind||lockerMedicineId(e.id)||/lesao|volta-medica|recupera/.test(e.id))return 'saude'
 if(/patrocin|agente|transfer|contrato|emprestimo|salario/.test(e.id))return 'mercado'
 if(e.category==='imagem')return 'imprensa'
 if(e.category==='pessoal')return 'vida-pessoal'
 return 'elenco'
}

function sideScene(s:ProfessionalSave):Event|undefined {
 const c=s.career,progress=s.seasonProgress
 const conductFollowUp=conductFollowUpEvent(c)
 if(conductFollowUp)return conductFollowUp
 const socialFollowUp=privateSocialFollowUp(c)
 if(socialFollowUp)return socialFollowUp
 const party=pendingCelebrityPartyEvent(c)
 if(party)return party
 const followup=c.lockerMedicine?.stage==='followup'&&!activeRecovery(c)?lockerMedicineEvent(c,progress,false):undefined
 if(followup)return followup
 const recovery=healthCalendarEnabled(c)||c.healthStoryVersion===1?medicalReturnEvent(c):undefined
 if(recovery)return recovery
 if(progress>=PROFESSIONAL_SEASON_TARGET)return
 const adaptation=progress>=3&&progress<=12?veteranRoleEvent(c):undefined
 if(adaptation)return adaptation
 if(c.healthStoryVersion===1){
  const locker=lockerMedicineEvent(c,progress,progress>=4&&progress<=15)
  if(locker)return locker
 }
 if(progress>=6){
  const review=seasonFinanceReview(c)
  if(review)return review
 }
 if(c.varietyVersion!==1)return
 const reply=podcastReplyFor(c)
 if(reply)return reply
 if(progress<=1){
  const boot=bootSponsorshipEvent(c)
  if(boot)return boot
 }
 if(s.benchConversationVersion===1&&progress>=2&&progress<=15){
  const bench=benchConversationEvent(c)
  if(bench)return bench
 }
 if(progress>=12&&progress<=18){
  const invite=podcastInviteFor(c)
  if(invite)return invite
 }
 // Janela com sobras, para um exame/convite não sumir atrás de uma pauta prioritária.
 // O estado de conduta garante que não reapareça já resolvido na mesma temporada.
 if(progress===14||progress>=34&&progress<=37){
  const conduct=conductEventFor(c,'professional',upcomingFeaturedCupFinal(c))
  if(conduct)return conduct
 }
 // Troca uma rotina de calendário por um arco. Não aumenta a meta da temporada.
 if((CAREER_ARC_BALANCE.professionalSlots as readonly number[]).includes(progress)){
  const arc=seasonArcEvent(c,'long')
  if(arc)return arc
 }
 // More timed choices without adding to the season's workload or cloud saves.
 const roleStory=progress===14?fieldRoleEventFor(c):undefined
 if(roleStory)return roleStory
 const finance=c.life&&progress===22?financeDecisionFor(c):undefined
 if(finance)return finance
 const publicEvent=(progress===10||progress===26||progress===34)?celebrityEventFor(c,'profissional-'+progress):undefined
 if(publicEvent)return publicEvent
 if(c.financeReviewVersion===1){
  const extra=progress>=11&&progress<=13?offPitchMediaEvent(c,'profissional','early'):
   progress>=28&&progress<=32?offPitchMediaEvent(c,'profissional','late'):undefined
  if(extra)return extra
 }
 const social=progress>=19&&progress<=21?privateSocialInvite(c):undefined
 if(social)return social
 const slot=progress%8
 if(progress>=2&&(slot===2||slot===4||slot===6||slot===7)){
  const linked=slot===2||slot===6?lifeEventFor(c,'profissional-'+progress):undefined
  if(linked)return linked
  const shouldBeQuick=slot===4||slot===7
  if(shouldBeQuick&&slot===7&&varietyHash(c.seed+'|'+c.year+'|'+progress)%3===0)return
  // A primeira decisão social não precisa esperar o fim da primeira temporada.
  // No primeiro ano adulto, amostra uma festa elegível sem forçar uma opção.
  const focus=progress===2&&c.year===0?'elenco':progress===4&&c.age===18?'festa':
   progress===10&&c.age>=20&&c.money>=180_000&&c.year%2===0?'dinheiro':undefined
  return drawCareerVariety(c,'rotina-'+progress,shouldBeQuick?'quick':'regular',focus)
 }
}
function fromEvent(chosen:Event,kind:'central'|'veteran'|'side'|'debut-memory'|'national-moment'|'post-match-press',retirementActions:Action[]=[]):Internal{
 const showEvent=chosen.quick||chosen.id==='patrocinio'||chosen.id==='patrocinio-chuteira'
 return {key:chosen.id,category:eventCategory(chosen),title:chosen.title,context:chosen.story,
  actions:[...chosen.choices.map((choice,i)=>({...option(kind,'o'+i,choice.label,choice.description,i),photo:choicePhoto(chosen,choice,i)})),...(!showEvent?retirementActions:[])],
  ...(showEvent?{event:chosen}:{})}
}

function matchDecision(s:ProfessionalSave,plan:PendingProfessionalMatch):Internal {
 let prepared:Career
 try{prepared=previewSeasonChoice(s.career,plan)}
 catch(error){
  if(!(error instanceof SavedPreparationUnavailable))throw error
  return {key:'recuperar-previa-'+plan.season,category:'clube',title:'Retomar a preparação da partida',
   context:'A escolha de preparação veio de uma versão anterior. Você pode refazer só a preparação desta partida. As temporadas concluídas e os resultados já gravados não mudam.',
   actions:[option('recover-preview','preparar','Preparar a partida novamente','Descarta apenas a prévia que ainda não tinha sido gravada no calendário.','preparar')]}
 }
 const match=prepareMatchView(s.career,prepared,plan)
 const participation=featuredMatchParticipation(prepared,prepared.pendingFixture!)
 if(participation!=='on-field')return {key:'partida-'+match.season+'-automatico',category:'clube',
  title:featuredReturnCameo(prepared,match)?'Volta com minutos controlados':participation==='bench'?'Você ficou no banco':'Fora da partida',context:featuredLineupLine(prepared,prepared.pendingFixture!),
  actions:[option('match','automatico','Partida simulada','Placar registrado no calendário.','automatico')],match,automaticMatch:true}
 const during=match.status==='live'
 if(match.status==='week')return {key:'partida-'+match.season+'-semana',category:'clube',
  title:'Semana de clássico contra '+match.opponent,
  context:'O próximo adversário é o '+match.opponent+'. A comissão organiza o treino, a imprensa quer uma declaração e você ainda tem o vídeo do rival para estudar.',
  actions:derbyPreparations.map(t=>option('match',t.id,t.label,t.detail,t.id)),match}
 const featured=professionalFieldScene(prepared,plan)
 if(featured)return {key:'partida-'+match.season+'-'+featured.minute+'-'+featured.kind,category:'clube',
  title:featured.minute+' minutos: '+featured.title,context:featured.story,
  actions:featured.options.map(t=>option('match',t.id,t.label,t.detail,t.id)),match}
 if(match.nextMinute===81)return {key:'partida-'+match.season+'-81',category:'clube',
  title:'81 minutos: a bola vem numa altura difícil',
  context:'O placar segue 0 a 0. O cruzamento cai entre o peito e o pé, com um marcador fechando o espaço. Dá para tentar de primeira, servir alguém ou guardar a posse.',
  actions:lateChanceOptions.map(t=>option('match',t.id,t.label,t.detail,t.id)),match}
 if(offersSetPiece(prepared,plan))return {key:'partida-'+match.season+'-durante',category:'clube',
  title:'57 minutos: quem bate a falta?',
  context:'Falta na entrada da área. Você chega à bola na mesma hora do cobrador do time; também dá para chamar a jogada ensaiada.',
  actions:setPieceOptions.map(t=>option('match',t.id,t.label,t.detail,t.id)),match}
 const finalPlan=!during?finalOpeningTactics(effectivePosition(prepared),prepared.pendingFixture!):undefined
 const veteran=!during&&!finalPlan?veteranOpeningTactics(prepared,prepared.pendingFixture!):undefined
 const tactics=finalPlan?professionalTactics.map((t,i)=>({...t,label:finalPlan.labels[i]??t.label})):veteran?.tactics??professionalTactics
 return {key:'partida-'+match.season+(during?'-durante':'-pre'),category:'clube',
  title:during?'57 minutos: como ajustar o time?':finalPlan?.title??veteran?.title??'Antes do apito: qual é o plano?',
  context:during?'O primeiro lance já foi simulado. Defina o que o time fará na chance dos 57 minutos. O placar vai definir se ainda haverá uma decisão no fim.':
   featuredLineupLine(prepared,prepared.pendingFixture!)+' '+(finalPlan?.story??veteran?.story??'Escolha a abordagem do primeiro lance ou deixe a comissão simular o jogo.'),
  actions:tactics.filter(t=>!during||t.id!=='automatico').map(t=>option('match',t.id,t.label,t.detail,t.id)),
  match}
}

function internal(s:ProfessionalSave,ignoreFiller=false):Internal|null{
 const c=s.career
 if(c.completed)return null
 if(s.pendingCelebration){
  const m=s.pendingCelebration
  return {key:'comemoracao-'+m.kind+'-'+m.season,category:'clube',title:goalMomentTitle(m),context:goalMomentStory(m),celebration:m,
   actions:celebrationOptions(m).map(o=>({...option('celebration',o.id,o.label,o.description,o.id),photo:'trophy'}))}
 }
 if(c.pendingPostMatchPress)return fromEvent(postMatchPressEvent(c.pendingPostMatchPress),'post-match-press')
 if(s.pendingMatch)return matchDecision(s,s.pendingMatch)
 const debut=debutMemoryEvent(c)
 if(debut)return fromEvent(debut,'debut-memory')
 const nationalMoment=nationalMomentEvent(c)
 if(nationalMoment)return fromEvent(nationalMoment,'national-moment')
 if(c.pendingRoleDecision)return {key:'estadio',category:'elenco',title:'Seu lugar no elenco',
  context:'Decida como conquistar espaço no '+c.club+'. A resposta afeta confiança, atributos e os minutos que você pode disputar.',
  actions:ROLE_CHOICES.map(role=>option('role',role.id,role.label,role.description,role.id))}
 if(c.pendingMarket){
  const market=c.pendingMarket,contract=!!market.storyContract
  return {key:'mercado-'+market.season,category:'mercado',
   title:market.voluntaryRelease?'Mercado de atletas sem contrato':contract?'Propostas após o pedido de contrato':'Janela de transferências',
   context:market.voluntaryRelease?'Você pediu a rescisão. Compare propostas sem taxa de transferência para voltar a jogar.':
    market.dismissal?'O clube encerrou seu vínculo. Escolha outro clube para continuar a carreira.':market.conductDismissal?'O clube rescindiu seu contrato. Compare as propostas sem taxa; a suspensão continua em vigor.':
    contract?'Sua conversa abriu estas propostas. Seu vínculo não muda sem a sua confirmação.':'Compare as propostas para o próximo período. É possível manter seu vínculo atual.',
   actions:[...eligibleMarketOffers(c).map(offer=>option('market',offer.id,marketLabel(offer),renderOffer(offer,keepsMarketContract(c,offer)),offer.id)),...retirement(c)]}
 }
 const abroad=earlyForeignOfferFor(c)
 if(abroad)return {key:'primeira-proposta',category:'mercado',title:'Primeira proposta no exterior',
  context:abroad.agentLabel+' apresenta uma proposta do '+abroad.offer.club+'. Aceitar troca o clube e o representante; não garante vaga.',
  actions:[option('foreign','assinar','Assinar com '+abroad.offer.club,renderOffer(abroad.offer),'accept'),
   option('foreign','recusar','Ficar no '+c.club,'Mantém o clube e seu empresário. A oferta não reaparece.','decline')]}
 const naturalization=naturalizationOffer(c)
 if(naturalization)return {key:'naturalizacao',category:'carreira',title:'Uma nova seleção?',
  context:'Depois de '+naturalization.seasons+' temporadas completas em '+naturalization.to+', você pode optar por mudar sua nacionalidade esportiva no simulador. Não é uma convocação.',
  actions:[option('national','aceitar','Passar a representar '+naturalization.to,'A escolha altera sua seleção elegível.','accept'),
   option('national','manter','Manter '+naturalization.from,'Sua seleção elegível não muda.','decline')]}
 // A janela rival só interrompe a temporada depois que existiu preparação de calendário.
 const rival=s.seasonProgress>=Math.floor(PROFESSIONAL_SEASON_TARGET/2)?rivalWindowFor(c):undefined
 if(rival)return {key:'rival-'+rival.season,category:'mercado',title:rival.revised?'O rival melhorou a proposta':'Um rival fez uma proposta',
  context:rival.offer.club+' procurou você. Os números já registrados no primeiro turno ficam no histórico do '+c.club+'.'+
   (rival.oldTeammate?' Seu ex-companheiro '+rival.oldTeammate.name+' joga ali. '+(rival.oldTeammate.trust>=65?'O apoio dele favorece uma contraproposta.':rival.oldTeammate.trust<40?'O atrito com ele torna a contraproposta mais difícil.':'O reencontro não muda os termos.'):''),
  actions:[option('rival','aceitar',marketLabel(rival.offer),renderOffer(rival.offer),'accept'),
   option('rival','recusar','Continuar no '+c.club,'Segue com seu contrato atual; a proposta não muda o time sozinha.','decline'),
   ...(rival.revised?[]:[option('rival','negociar','Pedir condições melhores','O rival pode melhorar ou retirar a proposta. Você não muda de time só por negociar.','counter')])]}
 const conductFollowUp=conductFollowUpEvent(c)
 if(conductFollowUp)return fromEvent(conductFollowUp,'side')
 const socialFollowUp=privateSocialFollowUp(c)
 if(socialFollowUp)return fromEvent(socialFollowUp,'side')
 const party=pendingCelebrityPartyEvent(c)
 if(party)return fromEvent(party,'side')
 const veteran=c.phase>=totalSteps(c)
 const followup=c.lockerMedicine?.stage==='followup'&&!activeRecovery(c)?lockerMedicineEvent(c,s.seasonProgress,false):undefined
 if(followup)return fromEvent(followup,'side')
 const medical=healthCalendarEnabled(c)?medicalReturnEvent(c):undefined
 if(medical)return fromEvent(medical,'side',retirement(c))
 // Uma lesão já ativa é tratada na próxima pendência central, antes de consumir um bloco inteiro de rotina.
 const event=activeRecovery(c)||s.seasonProgress>=PROFESSIONAL_SEASON_TARGET?(veteran?veteranEvent(c,false,true):currentEvent(c,false,undefined,true)):undefined
 const urgent=c.healthStoryVersion!==1&&event?.id.includes('volta-medica')
 if(!urgent&&s.seasonProgress<PROFESSIONAL_SEASON_TARGET){
  const side=sideScene(s)
  if(side)return fromEvent(side,'side')
  if(ignoreFiller)return null
  const scene=routineDecision(s)
  if(scene)return scene
 }
 const chosen=event??(veteran?veteranEvent(c,false,true):currentEvent(c,false,undefined,true))
 if(!chosen)return null
 return fromEvent(chosen,veteran?'veteran':'central',retirement(c))
}

function settleCalendarProgress(c:Career,step:number){
 const elapsed=Math.min(11,Math.floor(step*12/PROFESSIONAL_SEASON_TARGET))
 return !c.completed&&c.commercial&&elapsed>0?progressCareerCommercial(c,c.year+1,undefined,elapsed):c
}

/** Consegue avançar somente espaços vazios da pauta. Toda posição elegível a um
 * evento importante ainda passa pelo seletor, inclusive janelas de um só tick.
 * Nada é escolhido nem creditado duas vezes enquanto o usuário lê ou recarrega. */
function advanceRoutineGaps(s:ProfessionalSave):ProfessionalSave{
 if(s.cadenceVersion!==1||s.career.completed)return s
 let cursor=s
 while(cursor.seasonProgress<PROFESSIONAL_SEASON_TARGET){
  const {seasonProgress:step,seasonRoutine}=cursor
  const allowance=Math.min(ROUTINE_PER_SEASON,1+Math.floor(step/ROUTINE_SPACING))
  if(seasonRoutine.length<allowance||internal(cursor,true))break
  const seasonProgress=step+1
  cursor={...cursor,seasonProgress,career:settleCalendarProgress(cursor.career,seasonProgress)}
 }
 return cursor
}

const roleArt:Record<RoleChoice,PhotoScene>={reserva:'bench',disputar:'training-drill',titular:'coach-talk',
 versatil:'training',mentoria:'career',individual:'health'}
const categoryArt:Record<ProfessionalCategory,PhotoScene>={treino:'training-drill',elenco:'coach-talk',saude:'health',
 'vida-pessoal':'home',imprensa:'press-room',clube:'club-integrity',mercado:'career',carreira:'trophy'}
const actionPhoto=(d:Internal,a:Action):PhotoScene=>{
 if(a.photo)return a.photo
 if(isPositionalAction(a.target))return positionalPhoto(a.target)
 if(d.key==='rotina-acesso-arquibancada')return 'torcida-cobranca'
 if(a.kind==='role')return roleArt[a.target as RoleChoice]
 if(d.key==='rotina-sono-viagem'){
  return a.key==='o0'?'profissional-descanso':a.key==='o1'?'training':'profissional-prancheta'
 }
 if(a.kind==='routine'&&/\b(dormir|horas de sono|descanso|priorizar o sono)\b/i.test(a.label))return 'profissional-descanso'
 if(a.kind==='routine'&&/\b(prancheta|diagrama tático|rever lances|ações táticas)\b/i.test(a.label))return 'profissional-prancheta'
 return categoryArt[d.category]
}
const decisionId=(s:ProfessionalSave,d:Internal)=>'p'+s.decisionCount+':'+d.key
const choiceId=(s:ProfessionalSave,d:Internal,a:Action)=>decisionId(s,d)+':'+a.key
// Never apply an old preference if the full set of options or any displayed
// impact changed. Routine preferences are not a way to skip matches or stories.
function canReuseRoutine(s:ProfessionalSave){
 const c=s.career
 return !c.completed&&!activeRecovery(c)&&!c.pendingFixture&&!s.pendingMatch&&!s.pendingCelebration&&
  !c.pendingPostMatchPress&&!c.pendingMarket&&!c.pendingRoleDecision&&!c.conduct?.dismissalDue&&
  (c.publicLife?.heat??0)<70&&(c.evolution?.condition??c.stats.fisico)>=45&&
  (c.evolution?.morale??c.stats.mental)>=45&&!upcomingFeaturedCupFinal(c)
}
type RoutineContext={scene:string;key:string;eligible:Action[]}
function routinePreferenceContext(s:ProfessionalSave,d:Internal):RoutineContext|undefined{
 const c=s.career
 if(!d.ordinaryRoutine||!canReuseRoutine(s))return
 const eligible=d.actions.filter(a=>a.kind==='routine'&&!a.cost&&
  (a.impact?.exposure??0)<=0&&(a.impact?.condition??0)>=0&&
  !a.description.includes('os valores não mudam'))
 if(!eligible.length)return
 const ageBand=c.age<18?'base':c.age>=33?'veterano':'adulto'
 const key=routineKey([c.clubId??c.club,c.position,c.squadRole,ageBand,d.title,d.ordinaryRoutine,
  ...d.actions.map(a=>[a.key,a.label,a.description,a.cost??0,a.impact])])
 if(key)return {scene:d.key.slice('rotina-'.length),key,eligible}
}
function preferredRoutineAction(s:ProfessionalSave,routine:RoutineContext|undefined):Action|undefined{
 const stored=routine&&s.routinePreferences?.find(rule=>rule.scene===routine.scene&&rule.context===routine.key)
 return stored?routine?.eligible.find(a=>a.key===stored.option):undefined
}
const genuineSavedRoutine=(s:ProfessionalSave,d:Internal,a:Action)=>
 a.kind==='routine'&&!!s.routinePreferences?.length&&!!preferredRoutineAction(s,routinePreferenceContext(s,d))
export function clearProfessionalRoutinePreferences(s:ProfessionalSave):ProfessionalSave{
 if(!s.routinePreferences?.length)return s
 const {routinePreferences:removed,...rest}=s
 return rest
}

/** Explicitly opt into remembering this routine while committing the chosen action. */
export function applyAndRememberProfessionalRoutine(s:ProfessionalSave,id:string):ProfessionalSave{
 const d=internal(s)
 const context=d&&routinePreferenceContext(s,d)
 const action=d&&context?.eligible.find(a=>choiceId(s,d,a)===id)
 const next=applyProfessionalChoice(s,id,true)
 if(!context||!action)return next
 const rule={scene:context.scene,option:action.key,context:context.key}
 return {...next,routinePreferences:rememberRoutinePreference(s.routinePreferences,rule)}
}

export function professionalDecision(s:ProfessionalSave):ProfessionalDecision|null{
 const d=internal(s)
 if(!d)return null
 const routine=routinePreferenceContext(s,d)
 const favorite=preferredRoutineAction(s,routine)
 return {id:decisionId(s,d),category:d.category,title:d.title,context:d.context,event:d.event,match:d.match,celebration:d.celebration,
  ...(routine?{routinePreference:{eligible:routine.eligible.map(a=>choiceId(s,d,a)),...(favorite?{savedChoice:choiceId(s,d,favorite)}:{})}}:{}),
  automaticMatch:d.automaticMatch,
  choices:d.automaticMatch?[]:d.actions.map(a=>({id:choiceId(s,d,a),label:a.label,description:a.description,photo:actionPhoto(d,a)}))}
}

function finishedMatch(career:Career,plan:PendingProfessionalMatch) {
 const result=career.matchHistory?.at(-1),record=career.pressMatches?.at(-1)
 if(!result||!record||result.season!==plan.season||record.season!==result.season||record.opponent!==result.opponent)
  throw Error('A simulação não entregou o resultado desta partida')
 return {view:fullMatchView({...result,club:record.club,round:record.round}),record,matchEffects:fieldMatchEffectText(result)}
}

export function applyProfessionalChoice(s:ProfessionalSave,id:string,enhanced=false,request?:NegotiationRequest):ProfessionalSave{
 return applyChoice(s,id,enhanced,false,request)
}

/** Only for an existing DNP match from an older cloud save. Reapplying cannot advance again. */
export function advanceAbsentProfessionalMatch(s:ProfessionalSave):ProfessionalSave{
 const d=s.pendingMatch?internal(s):null
 if(!d?.automaticMatch)return s
 return applyChoice(s,choiceId(s,d,d.actions[0]),true,true)
}

function applyChoice(s:ProfessionalSave,id:string,enhanced:boolean,automatic:boolean,request?:NegotiationRequest):ProfessionalSave{
 const d=internal(s),action=d?.actions.find(a=>choiceId(s,d,a)===id)
 if(!d||!action||!!d.automaticMatch!==automatic||(request!==undefined&&action.kind!=='market'))throw new Error('Esta escolha profissional não está disponível')
 let career=s.career,routine=s.routine,seasonRoutine=s.seasonRoutine,recentRoutine=s.recentRoutine
 let routineResult:string|undefined,sideGrowth=s.sideGrowth,matchResult:ProfessionalMatchView|undefined
 let absence:Exclude<FeaturedParticipation,'on-field'>|undefined
 const matchChoicesVersion=(enhanced||s.matchChoicesVersion===1)?1:undefined
 if(action.kind==='recover-preview')return {...s,pendingMatch:undefined,lastOutcome:undefined}
 if(action.kind==='celebration'&&s.pendingCelebration){
  const {career:celebrated,summary}=applyGoalCelebration(career,s.pendingCelebration,String(action.target))
  const decisionCount=s.decisionCount+1
  const previous=s.lastOutcome
  // A pauta e o placar da partida permanecem prontos para depois da comemoração.
  return {...s,career:celebrated,pendingCelebration:undefined,decisionCount,
   lastOutcome:previous?{...previous,choice:action.label,summary:(summary+' '+previous.summary).slice(0,950),atDecision:decisionCount}:
    {category:'clube',title:'Comemoração registrada',choice:action.label,summary,atDecision:decisionCount}}
 }
 if(action.kind==='post-match-press'){
  const response=resolvePostMatchPress(career,Number(action.target),true)
  const decisionCount=s.decisionCount+1
  return {...s,career:response.career,decisionCount,lastOutcome:{...s.lastOutcome,category:'imprensa',
   title:response.news.headline,choice:response.news.choice,summary:response.news.summary,tone:response.news.tone,atDecision:decisionCount}}
 }
 if(matchChoicesVersion&&(action.kind==='central'||action.kind==='veteran')){
  const plan:PendingProfessionalMatch={stage:action.kind,event:d.key,index:Number(action.target),season:career.year+1,cupFormat:1,positionalPlay:1,...(d.key===BOOT_SPONSORSHIP_EVENT_ID?{bootOfferVersion:1 as const}:{}),...(enhanced?{goalMoments:true,featuredChoices:true}:{})}
  const prepared=previewSeasonChoice(career,plan)
  const fixture=prepared.pendingFixture
  if(fixture){
   const participation=featuredMatchParticipation(prepared,fixture)
   if(participation==='on-field'){
    const decisionCount=s.decisionCount+1
    return {...s,matchChoicesVersion,pendingMatch:plan,decisionCount,lastOutcome:{category:d.category,
     choice:action.label,title:action.label,summary:'Escolha registrada. Ela entra na simulação da rodada em destaque que vem agora.',atDecision:decisionCount}}
   }
   // A player who did not enter has no second decision following the actual
   // season-closing choice. Commit both transitions as one transaction.
   absence=participation
   career=replaySeasonChoice(career,plan,{tactics:[]})
   matchResult=finishedMatch(career,plan).view
   routineResult=featuredLineupLine(prepared,fixture)+' '+finalMatchReport(matchResult,true)
  }
 }
 if(action.kind==='match'&&s.pendingMatch){
  const plan=s.pendingMatch
  const selected=String(action.target)
  const prepared=previewSeasonChoice(career,plan)
  const participation=featuredMatchParticipation(prepared,prepared.pendingFixture!)
  if(isDerbyPreparation(selected)){
   const pendingMatch:PendingProfessionalMatch={...plan,derbyPrep:selected}
   const decisionCount=s.decisionCount+1
   const chosen=derbyPreparations.find(t=>t.id===selected)!
   return {...s,matchChoicesVersion,pendingMatch,decisionCount,lastOutcome:{category:'clube',choice:action.label,
    title:'Preparação do clássico registrada',summary:chosen.confirmed,atDecision:decisionCount}}
  }
  if(plan.opening===undefined&&selected!=='automatico'){
   const pendingMatch:PendingProfessionalMatch={...plan,opening:selected as MatchChoice}
   const match=prepareMatchView(career,prepared,pendingMatch)
   const decisionCount=s.decisionCount+1
   return {...s,matchChoicesVersion,pendingMatch,decisionCount,lastOutcome:{category:'clube',choice:action.label,
    title:match.scoreUs?'Gol no primeiro lance':'Primeiro lance sem gol do seu time',summary:'Veja o que aconteceu aos 22 minutos.',
    match,atDecision:decisionCount}}
  }
  if(selected!=='automatico'&&plan.opening&&!plan.during){
   const pendingMatch:PendingProfessionalMatch={...plan,during:selected as MatchChoice|SetPieceChoice|FieldMatchAction}
   if(offersLateChance(prepared,pendingMatch)){
    const match=prepareMatchView(career,prepared,pendingMatch)
    const decisionCount=s.decisionCount+1
    return {...s,matchChoicesVersion,pendingMatch,decisionCount,lastOutcome:{category:'clube',choice:action.label,
     title:match.scoreUs===match.scoreThem?'O jogo continua empatado':'O placar segue apertado',summary:'Depois do lance dos 57 minutos, ainda há uma chance aos 81.',match,atDecision:decisionCount}}
   }
  }
  // A resuming legacy save may contain choices for a player who never entered.
  // Simulation honors none of those choices and does not apply derby feedback.
  const absent=participation!=='on-field'
  career=replaySeasonChoice(career,absent?{...plan,derbyPrep:undefined}:plan,{tactics:!absent&&selected!=='automatico'&&plan.opening?
   plan.during?[plan.opening,plan.during,selected as MatchAction]:[plan.opening,selected as MatchAction]:[]})
  const recorded=finishedMatch(career,plan)
  matchResult=recorded.view
  if(!absent&&plan.opening&&career.pressMatches){
   career={...career,pressMatches:[...career.pressMatches.slice(0,-1),{...recorded.record,featured:true}]}
  }
  if(absent)absence=participation
  const disciplinary=career.newsArchive?.find(n=>n.id===career.seed+'-campo-'+matchResult!.season+'-expulsao')?.future
  routineResult=(absence?featuredLineupLine(prepared,prepared.pendingFixture!)+' ':'')+
   finalMatchReport(matchResult,selected==='automatico',absent?undefined:plan.derbyPrep)+(disciplinary?' '+disciplinary:'')+(recorded.matchEffects?' '+recorded.matchEffects:'')
 }else if(action.kind==='routine'){
  const chosen=previewRoutine(s,action.impact??{},action.cost??0)
  const sceneId=d.key.slice('rotina-'.length)
  career=chosen.career;routine=chosen.state;routineResult=chosen.description
  if(career.life){
   const e:Event={id:sceneId,title:d.title,category:d.category==='vida-pessoal'?'pessoal':'campo',story:d.context,choices:[]}
   const choice={label:action.label,description:action.description,effects:{
    disciplina:(career.evolution?.training??50)-(s.career.evolution?.training??50), mental:0,
   },readiness:(career.nextMatchReadiness??0)-(s.career.nextMatchReadiness??0)}
   const personal=personalityTransition(s.career,applyLinkedChoice(s.career,career,e,choice),
    {label:action.label,event:e.id,public:d.category==='imprensa'})
   career=personal.career
   routineResult=(routineResult??'')+personal.detail
  }
  seasonRoutine=[...s.seasonRoutine,sceneId]
  recentRoutine=[...s.recentRoutine.filter(id=>id!==sceneId),sceneId].slice(-RECENT_LIMIT)
 }else if(!absence){
  switch(action.kind){
   case 'national-moment':career=resolveNationalMoment(career,Number(action.target));break
   case 'debut-memory':career=resolveDebutMemory(career,Number(action.target));break
   case 'side':{
    const event=sideScene(s)
    if(!event)throw Error('Evento adicional indisponível')
    const remaining=Object.fromEntries(athleticStats.map(k=>[k,SIDE_GROWTH_CAP-(sideGrowth?.[k]??0)]))
    career=event.id===SEASON_FINANCE_REVIEW?resolveSeasonFinanceReview(career,Number(action.target)):
     event.id===BENCH_CONVERSATION_ID?resolveBenchConversation(career,Number(action.target),s.decisionCount,remaining):
     applyCareerSideDecision(career,event,Number(action.target),s.decisionCount,remaining)
    sideGrowth={...sideGrowth}
    for(const k of athleticStats)sideGrowth[k]=(sideGrowth[k]??0)+Math.max(0,career.stats[k]-s.career.stats[k])
    break
   }
   case 'role':career=resolveRoleDecision(career,action.target as RoleChoice);break
   case 'market':career=resolveMarket(career,String(action.target),request);break
   case 'foreign':career=resolveEarlyForeignOffer(career,action.target as 'accept'|'decline');break
   case 'national':career=resolveNaturalization(career,action.target as 'accept'|'decline');break
   case 'rival':career=resolveRivalWindow(career,action.target as 'accept'|'decline'|'counter');break
   case 'central':career=decide(career,Number(action.target));break
   case 'veteran':career=decideVeteran(career,Number(action.target));break
   case 'retire':career=retireCareer(career,Math.floor(s.seasonProgress*12/PROFESSIONAL_SEASON_TARGET));break
  }
 }
 if(career===s.career)throw new Error('Não foi possível aplicar a decisão profissional')
 const newSeason=career.year!==s.career.year
 const comeback=newSeason?returnLoadOutcome(career.seasonHistory?.at(-1)?.returnLoad):undefined
 if(comeback)routineResult=[routineResult,comeback].filter(Boolean).join(' ')
 const noCalendar=action.kind==='debut-memory'||action.kind==='national-moment'
 const seasonProgress=newSeason?0:noCalendar?s.seasonProgress:Math.min(MAX_LOCAL_PROGRESS,s.seasonProgress+1)
 if(!newSeason&&!noCalendar)career=settleCalendarProgress(career,seasonProgress)
 const settled=unpackNews(stampDecisionPresentation(s.career,finishAutomaticMatch(career),true))
 career=keepProfessionalArchive(s.career,enhanced?activateCelebrityWorld(activateCareerLife(activateCareerEvolution(activateCareerChronology(activateCareerVariety(settled.career))))):settled.career)
 const lastArticle=settled.headlines[0]??(career.completed&&career.newsArchive?.at(-1)?{
  ...career.newsArchive.at(-1)!,
 }:undefined)
 const clubArrival=settled.headlines.map(article=>activeClubArrival(career,article.clubArrival)).find(Boolean)
 const decisionCount=s.decisionCount+Number(!automatic)
 const pendingCelebration=!career.completed&&matchResult&&(enhanced||s.pendingMatch?.goalMoments)?
  goalMomentFor(s.career,career,matchResult):undefined
 if(matchResult||newSeason)career=queuePostMatchPress(s.career,career)
 const incident=!!(pendingCelebration||clubArrival||career.decisionPresentation?.teamTitles?.length||lastArticle?.injury||career.completed)
 const visibleMatch=matchResult&&(!absence||incident)?matchResult:undefined
 // Legacy auto-rounds are not a choice or blocking receipt. Their score is
 // retained in the match calendar even if there is nothing else to show.
 const quietFinanceReview=d.key===SEASON_FINANCE_REVIEW&&action.kind==='side'&&!lastArticle&&!incident&&
  seasonFinanceOutlook(s.career).brief&&Number(action.target)===(seasonFinanceReview(s.career)?.choices.length??0)-1
 const lastOutcome:ProfessionalOutcome|undefined=quietFinanceReview||automatic&&(!incident||decisionCount===0)?undefined:{
  ...(clubArrival?{clubArrival}:{}),
  category:d.category,
  ...(visibleMatch?{match:visibleMatch}:{}),
  title:(visibleMatch?'Placar final':action.label).slice(0,250),
  summary:((visibleMatch||comeback?routineResult:undefined)??lastArticle?.summary??routineResult??(action.kind==='rival'&&action.target==='counter'&&career.rivalBargainSeason
   ?'O rival melhorou a proposta. Seu contrato atual segue igual até você decidir.'
   :action.description)).slice(0,950),
  choice:automatic?undefined:action.label.slice(0,250),tone:lastArticle?.tone,
  atDecision:decisionCount,
 }
 // Saves existentes completam a temporada atual no calendário que carregaram.
 // A migração acontece somente depois de uma temporada confirmada.
 const reused=genuineSavedRoutine(s,d,action)
 const next:ProfessionalSave={...s,career,routineQualityVersion:1,benchConversationVersion:1,
  ...(reused?{routineReuseSeason:s.career.year+1}:{}),
  ...(newSeason&&enhanced?{cadenceVersion:1}:{}),
  matchChoicesVersion,pendingMatch:undefined,pendingCelebration,decisionCount,seasonProgress,
  routine:newSeason?fresh():routine,sideGrowth:newSeason?undefined:sideGrowth,recentRoutine,seasonRoutine:newSeason?[]:seasonRoutine,lastOutcome}
 return noCalendar?next:advanceRoutineGaps(next)
}

export function updateProfessionalCareerLife(s:ProfessionalSave,action:(career:Career)=>Career):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration||s.career.pendingPostMatchPress)return s
 const career=action(s.career)
 return career===s.career?s:{...s,career}
}

export const professionalContractProgress=(s:ProfessionalSave)=>({step:s.seasonProgress,wait:8})
/** Direct request from Contracts: a choice and a receipt, not a unit of calendar time. */
export function applyProfessionalContractRaise(s:ProfessionalSave,index:number):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration||s.career.pendingPostMatchPress||s.decisionCount>=MAX_COMMITS)return s
 const progress=professionalContractProgress(s)
 const event=contractRaiseEvent(s.career,progress)
 const choice=event?.choices[index]
 if(!event||!choice)return s
 return recordProfessionalContract(s,resolveContractRaise(s.career,index,s.decisionCount,progress),choice.label,choice.description)
}

export function applyProfessionalVoluntaryRelease(s:ProfessionalSave):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration||s.career.pendingPostMatchPress||s.decisionCount>=MAX_COMMITS)return s
 return recordProfessionalContract(s,resolveVoluntaryRelease(s.career),'Confirmar rescisão','A rescisão foi registrada.')
}

function recordProfessionalContract(s:ProfessionalSave,changed:Career,label:string,fallback:string):ProfessionalSave{
 if(changed===s.career)return s
 const recorded=unpackNews(stampDecisionPresentation(s.career,changed,true))
 const receipt=recorded.headlines[0]
 const decisionCount=s.decisionCount+1
 return {...s,decisionCount,career:keepProfessionalArchive(s.career,recorded.career),
  lastOutcome:{category:'mercado',title:label,choice:label,summary:receipt?.summary??fallback,
   tone:receipt?.tone,atDecision:decisionCount}}
}

/** The sponsorship desk is a saved side action, not a played round. */
export function applyProfessionalSponsorship(s:ProfessionalSave,action:CommercialAction):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration||s.career.pendingPostMatchPress)return s
 const elapsed=Math.min(11,Math.floor(s.seasonProgress*12/PROFESSIONAL_SEASON_TARGET))
 const c=takeCareerCommercialAction(s.career,action,elapsed)
 if(c===s.career)return s
 const resolved=unpackNews(c)
 return {...s,career:keepProfessionalArchive(s.career,resolved.career)}
}
/** Activate already-started careers without replaying their current decision. */
export function attachProfessionalCommercial(s:ProfessionalSave):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration)return s
 const career=activateSeasonFinance(enableCareerCommercial(s.career))
 return career===s.career?s:{...s,career}
}

export function applyProfessionalSponsorshipCampaign(s:ProfessionalSave,sceneId:string,index:number):ProfessionalSave{
 if(s.pendingMatch||s.pendingCelebration||s.career.pendingPostMatchPress)return s
 const c=takeCareerCommercialCampaign(s.career,sceneId,index,s.seasonProgress)
 if(c===s.career)return s
 const resolved=unpackNews(c)
 return {...s,career:keepProfessionalArchive(s.career,resolved.career)}
}
