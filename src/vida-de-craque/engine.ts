import {settleSeasonGoal,validSeasonGoals,type SeasonGoalRecord} from './season-goals.ts'
import {applyEliteSeasonHonours,seasonBalanceRoll,seniorTitleChance} from './elite-season-balance.ts'
import {isGuidedFirstSeason} from './career-first-season.ts'
import {effectivePosition,veteranRoleEvent,VETERAN_ROLE_EVENT} from './veteran-role.ts'
import {isReturnLoadChoice,validReturnLoadRecord,returnLoadOutcome,returnLoadPlan,type ReturnLoadChoice} from './return-load.ts'
import {isPositionalAction} from './positional-play.ts'
import {knownFormerTeammate,recordFormerTeammateMatch,validFormerTeammates,type FormerTeammates} from './former-teammate.ts'
import {agreedAppearanceIncentive,appearancePayment,seasonAppearancePayment,validAppearanceBonus,validAppearanceIncentive,type AppearanceIncentive} from './appearance-incentive.ts'
import {clubProjectPreview,signedClubProject,validClubProject,type ClubProject} from './club-project.ts'
import {trackPublicCase} from './public-reputation.ts'
import { goalkeeperAppearance, validGoalkeepingAppearance, validKeeperShotLine, type GoalkeepingAppearance } from './goalkeeper-record.ts'
import {retirePersonalTeam,seasonRepresentativeCommission,settlePersonalTeam,validPersonalTeam,type PersonalTeam} from './personal-team.ts'
import {rapidFinanceEvent} from './rapid-finance-flow.ts'
import {validCommercialSceneHistory,type CommercialSceneHistory} from './commercial-event-stories.ts'
import { commercialAfterMarket,commercialAfterSeason,sponsorCommercialWindow } from './career-commercial.ts'
import { validCommercialState,type CommercialState } from './commercial-sponsorship.ts'
import { validSponsorStory,type SponsorStory } from './sponsor-press.ts'
import {commitPrivateSocial,isPrivateSocialDecision,privateSocialFollowUp,privateSocialInvite,privateSocialSerial,validPrivateSocial,type PrivateSocialState} from './private-social-event.ts'
import {validVoluntaryRelease,voluntaryReleaseQuote,VOLUNTARY_RELEASE_EVENT,type VoluntaryRelease} from './contract-exit.ts'
import type {ContractProgress} from './professional-arc-events.ts'
import {recordLifeHistory} from './life-history.ts'
import {personalityTransition,validPersonalityGrowth,type PersonalityGrowth} from './personality-growth.ts'
import {commitConductChoice,conductCanRetire,conductEventFor,conductSerial,conductSuspendedGames,isConductEvent,registerRapidNegativeScreening,settleConductSeason,validConduct,type CareerConduct} from './conduct-events.ts'
import { celebrityPartyPerformance } from './celebrity-world.ts'
import type { HeadlineTopic } from './career-news-topics.ts'
import { validHeadlineArchive,type HeadlineRecord } from './headline-archive.ts'
import {recordSeasonArc,seasonArcEvent,validSeasonArcs,type SeasonArcSchedule} from './season-arc-schedule.ts'
import {celebrityEventFor,celebrityScouting,commitCelebrityChoice,creditNationalAudience,publicSponsorRevenue,publicSponsorsOffered,settlePublicSeason,validCelebrityWorld,type CelebrityWorld,type PublicSelection} from './celebrity-world.ts'
import {healthCalendarEnabled,INJURY_CARE_EVENT,injuryDescription,injuryForChoice,injuryForExtraAction,injuryKinds,injuryName,medicalSeason,newInjuryCount,severityLabel,validInjuryMechanism,type InjuryKind,type InjuryMechanism,type InjurySeverity} from './injury-care.ts'
import { choiceExpenseLabel, financeAcquireAsset, financeAfterChoice, financeDebt, financeInvestments, financeMovement, financeSigning, fixedCommercialBudget, settleSeasonFinances, validLifeFinance, type LifeFinance } from './life-finance.ts'
import { fieldMatchEffectText, fieldMatchScene, fieldSuspendedGames, isFieldMatchAction, isOfficialKicker, isTeammateMatchAction, recordFieldMatch, scheduledOfficialSetPiece, startingShirtNumber, DEFAULT_STARTING_SHIRT, validFieldCareer, wearsTen, type FieldCareer } from './field-career.ts'
import { applyLinkedChoice, contractRaiseEvent, fieldRoleEventFor, lifeEventFor, lifeMatchModifiers, recordLifeTransfer, settleLifeSeason, validCareerLife, type CareerLife } from './life-career.ts'
import { validLeagueSnapshot } from './league-standings.ts'
import { validNationalCampaign } from './national-competitions.ts'
import { EVOLUTION_BALANCE } from './evolution-balance.ts'
import { careerInjuryChance, evolutionAfterDiagnosis, evolutionChoice, evolutionPerformance, evolutionSignals, evolutionTrust, offPitchChoice, settleSeasonEvolution, validCareerEvolution, weeksForGames, type CareerEvolution } from './career-evolution.ts'
import { ageAfterSeason,applyFirstContract,chronologyStageAllows,closedSeasonForPhase,firstContractDue,FIRST_PRO_CONTRACT,marketOpenForProfessional,seasonSquadTrack } from './career-chronology.ts'
import { contractReleaseClause, keepsMarketContract, keepsVeteranDeal, loanMotive, loanPurchaseAvailable, loanReturnSeason, loanTerm, negotiatedContract, validContractPriority, validLoanBuyOption, validReleaseClause, type ContractPriority, type LoanBuyOption, type NegotiationRequest } from './contract-negotiation.ts'
import { BENCH_CONVERSATION_ID, benchConversationEvent, benchConversationReceipt, validBenchConversation, type BenchConversation } from './bench-conversation.ts'
import { clubDismissalReason, dismissalReasonText, validRapidDismissal, type RapidDismissal } from './rapid-dismissal.ts'
import { dueRapidDistance,rapidLuxuryQuote,RAPID_LUXURY,RAPID_VIP } from './rapid-signatures.ts'
import { rapidMatchMoment,rapidOptionalPersonal,rapidPersonalDone,rapidSeasonPersonal,rapidSeasonReady } from './rapid-season.ts'
import { rapidCompetition } from './rapid-competition.ts'
import { rapidOpeningLife } from './rapid-life-opening.ts'
import { validPressLanguage,type PressLanguage } from './press-language.ts'
import { renownedAgentById, renownedMarketPreference, type RenownedAgentId } from './renowned-agents.ts'
import { applyLockerMedicine, lockerMedicineEvent, lockerMedicineId, medicalLockerChoice, validLockerMedicineStory, type LockerMedicineStory } from './locker-medicine.ts'
import { rapidPersonalControversy } from './rapid-personal-controversies.ts'
import { validGoalCelebrationReceipt, validGoalMoment, type GoalCelebrationReceipt, type GoalMoment } from './goal-moments.ts'
import { validPostMatchPress, type PostMatchPress } from './post-match-press.ts'
import { validDecisionPresentation, type DecisionPresentation } from './decision-presentation.ts'
import { debutMemoryChoice, debutMemoryEvent, recordDebutMemory, validDebutMemory, type DebutMemory } from './debut-memory.ts'
import { applyLifeState, validLifeState, type LifeState } from './variety-life.ts'
import { BOOT_SPONSORSHIP_EVENT_ID, bootSponsorshipEvent, bootChoiceUpdate, bootSeasonBonus, settleBootRenewal, validBootSponsorship, type BootSponsorshipState } from './boot-sponsorship.ts'
import { validAthleteAppearance, type AthleteAppearance } from './athlete-appearance.ts'
import { applySportingDecision, medicalDiagnosisChoices, medicalReturnEvent, MEDICAL_RETURN_CHOICES, recoveryDecision, sportingModifiers, SPORTING_CAPTAIN_EVENT_ID, RETURN_LOAD_EVENT_ID, validSportingState, type RecoveryApproach, type SportingDecision, type SportingState } from './story-football.ts'
import { athleticScore, athleticStats, limitVeteranGain, validVeteranForm, veteranDevelopment, type VeteranForm } from './veteran-development.ts'
import type { PressImpact, PressMeta } from './press-facts.ts'
import { adjustTrainingHabits, trainingMoment, validTrainingHabits, type HabitShift, type TrainingHabits } from './training-habits.ts'
import { DEFAULT_LIFESTYLE, lifestyleMoment, validLifestyle, type Lifestyle } from './lifestyle.ts'
import { nationalMatchProse, nationalScore, recordNationalMoments, resolveNationalMomentState, validNationalMoments, type NationalMoments } from './national-moments.ts'
import { nationalCallNews } from './national-teams.ts'
import { decisionEdition, EDITION_LABELS, seasonAwardNews, type NewsEdition } from './career-headlines.ts'
import { earlyForeignDestinations, EARLY_FOREIGN_MIN_AGE, EARLY_FOREIGN_MAX_AGE, type EarlyForeignAction, type EarlyForeignOffer } from './early-foreign-offer.ts'
import { drawCareerVariety, varietyHash } from './career-variety.ts'
import { applyPodcastChoice, podcastInviteFor, podcastReplyFor, validPodcastState, type PodcastAction, type PodcastState } from './variety-podcast.ts'
import { SPONSORSHIP_EVENT, sponsorshipChoices } from './sponsorship.ts'
import { clubRivals, featuredMatchRivals, validRivalSeason, type RivalAction, type RivalSeason, type RivalWindow } from './rival-transfers.ts'
import { EVERYDAY_TIMED_DECISIONS } from './timed-decisions.ts'
import { preparationEvents } from './veteran-preparation.ts'
import { CAPTAIN_CONTEXT_IDS, canGetCelebrityInvite, contextualCandidates, contextualEventTheme, selectContextualEvent } from './contextual-events.ts'
import { arrivalTrust, belowRecruitingConfidence, canRecruitAbroad, clubCanRecruit, earnedFameCeiling, quoteRenewalSalary, professionalOfferFloor, quoteTransferTerms, recruitingProfile, recruitmentScore, seasonFameGain,salaryScaledPrice, transferMarket, veteranInterest, veteranRenewalStanding, type MarketPlayerProfile } from './transfer-markets.ts'
import { MARKET_BALANCE } from './market-balance.ts'
import { roundTransferQuote, compactTransferMoney, transferMoney } from './transfer-currency.ts'
import { academyValuation, nextCareerValuation } from './career-valuation.ts'
import { LIFE_DILEMMAS } from './dilemmas-life.ts'
import { CLUB_DILEMMAS } from './dilemmas-club.ts'
import { confirmedClubArrival, validClubArrival, type ClubArrival } from './club-arrival.ts'
import { buildStoryMarket, contractMarketCopy, CONTRACT_ACTIONS, isContractLoan, type ContractAction, type StoryMarketTag } from './story-market.ts'
import { SALARY_DILEMMA, WAGE_DELAY, WAGE_REPLY, THREAD_IDS, peopleFollowup, salaryFollowup } from './dilemmas-followups.ts'
import type { Dilemma, DilemmaTheme, StoryThread, ThreadState, WageArrears, WageStance } from './dilemma-types.ts'
import { simulateSeason, type SeasonWorkload } from './season-simulation.ts'
import { eligibleFootballEvents, FOOTBALL_PLANS, isFootballPlan, type FootballPlan } from './football-decisions.ts'
import { VARIED_EVENTS, fitsTrajectory } from './varied-events.ts'
import { CAREER_EVENTS } from './career-events.ts'
import { applyNaturalization, bindNationalCall, seasonResidenceCountry, validNationalCountry, type NaturalizationAction, type NationalizationRecord } from './national-teams.ts'
import { nationalCupRun } from './national-cup.ts'
import { createSeasonReport, newMilestones, type SeasonReport, type CareerAward, type CareerMilestone } from './progression.ts'
import { brazilDivisionLabel, careerClub, clubsInCareer, validBrazilDivisions, withBrazilDivisionMove, type BrazilDivisions } from './brazil-divisions.ts'
import { storyLifeEligible, storyLifeResolveChoice, storyLifeTheme } from './story-life.ts'
import { candidateStories } from './story-events.ts'
import { pickScheduledStory, recordScheduledStory, validScheduledStoryHistory, type ScheduledStoryHistory } from './offline-story-schedule.ts'
import { isRapidPlayAction,rapidDecisiveSummary } from './rapid-play-actions.ts'
import { createCupFinalFixture, createFixture, derbyFeedback, derbyPreparations, isDerbyPreparation, isDistanceChance, isLateChance, isSetPieceChoice, setPieceOptions, matchResult, matchPoints, playMoment, type DerbyPreparation, type Fixture, type Result, type MatchChoice,type MatchAction } from './matches.ts'
import { CLUBS, STARTER_CLUB_IDS, clubById, clubByName, clubDifficulty, roleThresholds, starterLeagueForCountry, clubsForLeague, type Club } from './clubs.ts'
export type Mode = 'rapido' | 'carreira' | 'lenda'
export type Foot = 'Direita' | 'Esquerda' | 'Ambidestro'
export type SquadRole = 'reserva' | 'disputa' | 'titular'
export type RoleChoice = 'reserva' | 'disputar' | 'titular' | 'versatil' | 'mentoria' | 'individual'
export const FEET: Foot[] = ['Direita', 'Esquerda', 'Ambidestro']
export const POSITIONS = [
  { name: 'Goleiro', group: 'Defesa', goals: .002, assists: .015, talent: 2, physical: 7, mental: 5, discipline: 2 },
  { name: 'Zagueiro', group: 'Defesa', goals: .055, assists: .045, talent: 1, physical: 7, mental: 3, discipline: 4 },
  { name: 'Lateral direito', group: 'Defesa', goals: .075, assists: .20, talent: 3, physical: 6, mental: 2, discipline: 2 },
  { name: 'Lateral esquerdo', group: 'Defesa', goals: .075, assists: .20, talent: 3, physical: 6, mental: 2, discipline: 2 },
  { name: 'Volante', group: 'Meio-campo', goals: .11, assists: .16, talent: 3, physical: 4, mental: 6, discipline: 5 },
  { name: 'Meia central', group: 'Meio-campo', goals: .20, assists: .31, talent: 5, physical: 2, mental: 6, discipline: 2 },
  { name: 'Meia ofensivo', group: 'Meio-campo', goals: .32, assists: .37, talent: 7, physical: 1, mental: 5, discipline: 1 },
  { name: 'Ponta direita', group: 'Ataque', goals: .43, assists: .28, talent: 7, physical: 4, mental: 2, discipline: 0 },
  { name: 'Ponta esquerda', group: 'Ataque', goals: .43, assists: .28, talent: 7, physical: 4, mental: 2, discipline: 0 },
  { name: 'Segundo atacante', group: 'Ataque', goals: .49, assists: .24, talent: 8, physical: 2, mental: 2, discipline: 0 },
  { name: 'Meia esquerda', group: 'Meio-campo', goals: .18, assists: .36, talent: 5, physical: 5, mental: 4, discipline: 2 },
  { name: 'Meia direita', group: 'Meio-campo', goals: .18, assists: .36, talent: 5, physical: 5, mental: 4, discipline: 2 },
  { name: 'Meia defensivo', group: 'Meio-campo', goals: .09, assists: .24, talent: 3, physical: 4, mental: 6, discipline: 4 },
  { name: 'Ala esquerdo', group: 'Defesa', goals: .13, assists: .28, talent: 4, physical: 7, mental: 2, discipline: 2 },
  { name: 'Ala direito', group: 'Defesa', goals: .13, assists: .28, talent: 4, physical: 7, mental: 2, discipline: 2 },
  { name: 'Líbero', group: 'Defesa', goals: .035, assists: .10, talent: 3, physical: 5, mental: 6, discipline: 4 },
  { name: 'Falso 9', group: 'Ataque', goals: .37, assists: .39, talent: 8, physical: 2, mental: 5, discipline: 1 },
  { name: 'Centroavante', group: 'Ataque', goals: .65, assists: .14, talent: 8, physical: 5, mental: 1, discipline: 0 },
] as const
const LEGACY_POSITIONS: Record<string,string> = { Atacante: 'Centroavante', Meia: 'Meia central', Defensor: 'Zagueiro' }
export function positionInfo(position: string) {
  return POSITIONS.find(p => p.name === (LEGACY_POSITIONS[position] || position)) || POSITIONS[POSITIONS.length-1]
}
export function shirtLabel(name: string, shirtName?: string) {
  const cleaned = (shirtName || name).trim().replace(/[<>]/g, '').slice(0, 18)
  return cleaned || 'CRAQUE'
}
export type Stat = 'talento' | 'fisico' | 'mental' | 'reputacao' | 'familia' | 'disciplina'
export type SelectableAgent='familia'|'renomado'|'independente'
/** pai/mae still occur in older offline and cloud saves. Their stored careers stay intact. */
export type AgentType=SelectableAgent|'pai'|'mae'
export const isFamilyAgent=(agent?:AgentType)=>agent==='familia'||agent==='pai'||agent==='mae'
export const AGENT_OPTIONS:readonly {id:SelectableAgent;name:string;description:string;benefit:string;cost:string}[]=[
 {id:'familia',name:'Empresário da família',description:'Alguém da sua família acompanha suas decisões de perto.',benefit:'Mais confiança e comissão menor',cost:'Menos força nas negociações'},
 {id:'renomado',name:'Empresário renomado',description:'Tem contatos com clubes grandes e acesso a mais propostas.',benefit:'Propostas mais ambiciosas',cost:'Comissão maior'},
 {id:'independente',name:'Empresário independente',description:'Tem uma rede menor e trabalha com mais autonomia.',benefit:'Comissão moderada',cost:'Menos influência que o renomado'}
]
const validAgent=(agent:unknown):agent is AgentType=>
 agent==='pai'||agent==='mae'||AGENT_OPTIONS.some(x=>x.id===agent)
export const representativeLabel=(agent?:AgentType,profile?:RenownedAgentId)=>
 (agent==='renomado'?renownedAgentById(profile)?.name:undefined)??AGENT_OPTIONS.find(x=>x.id===(isFamilyAgent(agent)?'familia':agent))?.name
export const representativeCommission=(agent:AgentType|undefined,profile?:RenownedAgentId)=>
 agent==='renomado'?(renownedAgentById(profile)?.commission??15)/100:isFamilyAgent(agent)?.02:.07
type Sponsor = { name: string; category: string }
export type CareerVisual='training'|'rest'|'night'|'health'|'career'|'social'|'home'|'trophy'|'racing'|'fashion'|'wedding'
export type Relationship='solteiro'|'namorando'|'casado'
type EventCategory='campo'|'pessoal'|'imagem'
export const NEWS_LIMIT=150
export type Choice = { editorial?:HeadlineTopic; publicSelection?:PublicSelection; lifeSelection?:{event:string;choice:string}; podcast?:PodcastAction; sporting?:SportingDecision; recoveryApproach?:RecoveryApproach; returnLoad?:ReturnLoadChoice; fanImpact?:number; storyResult?:string; habitShift?:HabitShift; visual?:CareerVisual; fame?:number; readiness?:number; relationship?:Relationship; headline?:string; label: string; description: string; effects: Partial<Record<Stat, number>>; money?: number; risk?: number; sponsor?: Sponsor;coachTrust?:number;agentTrust?:number;thread?:StoryThread;wageStance?:WageStance;wageSettlement?:70|100;contractAction?:ContractAction;footballPlan?:FootballPlan }
const INJURY_PROFILES=EVOLUTION_BALANCE.injury
const legacyInjuryKinds=['muscular','ankle','knee'] as const
type Recovery = { kind?:InjuryKind; severity?:InjurySeverity; mechanism?:InjuryMechanism; gamesRemaining:number; overallPenalty:number; approach?:RecoveryApproach; returnLoad?:ReturnLoadChoice; returnPlanPending?:true }
export const injuryLabel = (kind?:InjuryKind,severity?:InjurySeverity) => (kind ? injuryName(kind,severity) : 'Lesão em recuperação')+(severity?' · '+severityLabel(severity):'')

export type Event = { seasonArc?:import('./season-arc-schedule.ts').SeasonArcTrack; category?:EventCategory; visual?:CareerVisual; injuryKind?:InjuryKind; injurySeverity?:InjurySeverity; injuryMechanism?:InjuryMechanism; id: string; title: string; story: string; choices: Choice[]; minAge?: number; maxAge?: number; quick?: boolean }
export type Log = { age: number; title: string; choice: string; outcome: string }
export type NewsOutcome = {goalCelebration?:GoalCelebrationReceipt;sponsorStory?:SponsorStory;editorial?:HeadlineTopic;clubArrival?:ClubArrival; quick?:boolean; fanImpact?:number;press?:PressMeta;sponsorBonus?:number;pressPremiumSponsor?:boolean;edition?:NewsEdition;editionItems?:string[];id:string;age:number;eventId:string;visual?:CareerVisual;club?:string;choice:string;headline:string;summary:string;tone:'boa'|'ruim'|'mista';impacts:{stat:Stat;direction:'up'|'down'}[];future:string;injury:boolean}
export type OfferRole = 'Para o time titular' | 'Disputa por vaga' | 'Opção de elenco'
export type Offer = {
  id: string; club: string; country: string; league: string; level: number;
  salary: number; bonus: number; appearanceBonus?:number; isStay: boolean; kind?:'stay'|'transfer'|'loan'; seasons?:number; fee?:number; releaseClause?:number; loanBuyOption?:LoanBuyOption; purchaseOption?:true; projectedRole?:OfferRole; interest?:string
}
export const offerDuration = (offer:Offer)=>offer.seasons??(offer.kind==='loan'||offer.id.startsWith('loan:')?1:2)

export type SeasonSummary = Partial<Omit<SeasonWorkload,'matches'|'goals'|'assists'|'gamesMissed'>> & { season: number; age: number; club: string; residenceCountry?:string|null; matches: number; gamesMissed?: number; cupFinal?:{opponent:string;won:boolean;penalties:boolean}; readiness?:number; footballPlan?:FootballPlan; goals: number; assists: number; champion: boolean; salary: number }
export type MarketValuePoint={season:number;age:number;club:string;value:number;previousValue?:number}
export type Market = { season: number; summary: SeasonSummary; offers: Offer[]; storyContract?:StoryMarketTag; dismissal?:RapidDismissal; loanBuyout?:true; declinedRenewal?:true; conductDismissal?:true; voluntaryRelease?:VoluntaryRelease }
export type Career = BootSponsorshipState & {
  firstSeasonGuide?:1; seasonGoals?:SeasonGoalRecord[];
  commercial?:CommercialState;
  commercialScenes?:CommercialSceneHistory;
  personalityGrowth?:PersonalityGrowth;
  publicLife?:CelebrityWorld;
  conduct?:CareerConduct;
  privateSocial?:PrivateSocialState;
  seasonArcs?:SeasonArcSchedule;
  fieldCareer?:FieldCareer; formerTeammates?:FormerTeammates;
  medicalForecastSeason?:number;
  medicalLastKind?:InjuryKind;
  life?:CareerLife; finance?:LifeFinance; personalTeam?:PersonalTeam;
  evolution?:CareerEvolution;
  chronologyVersion?:1; professionalContractSeason?:number;
  negotiationPriority?:ContractPriority; appearanceIncentive?:AppearanceIncentive; releaseClause?:number; loanBuyOption?:LoanBuyOption;
  benchConversation?:BenchConversation; clubProject?:ClubProject;
  brazilDivisions?:BrazilDivisions;
  healthStoryVersion?:1; lockerMedicine?:LockerMedicineStory;
  pressLanguage?:PressLanguage;
  rapidPersonalSeason?:number;rapidPacingVersion?:1;
  rapidFinanceVersion?:1; rapidFinanceSeason?:number;
  financeReviewVersion?:1; financeReviewSeason?:number;
  /** Compatibilidade de leitura com o Rápido de cinco temporadas publicado no #97. */
  rapidSprint?:1;
  rapidSignatures?:{luxury?:true;vip?:true;distance?:true};
  rapidLuxuryDebt?:number;
  pendingGoalMoment?:GoalMoment;
  pendingPostMatchPress?:PostMatchPress;
  nationalMoments?:NationalMoments;
  sportingState?:SportingState;
  debutMemory?:DebutMemory;
  decisionPresentation?:DecisionPresentation;
  varietyVersion?:1; lifeState?:LifeState; podcast?:PodcastState; appearance?:AthleteAppearance; seenVariety?:string[];
  veteranForm?:VeteranForm;
  trainingHabits?:TrainingHabits;fanAffinity?:number;scheduledStories?:ScheduledStoryHistory;storyPackVersion?:1;
  pressMatches?:Array<Pick<Result,'season'|'opponent'|'scoreUs'|'scoreThem'|'points'|'playerGoals'|'playerAssists'>&{round:number;club:string;press:PressMeta;featured?:true;participated?:boolean;goalkeeping?:GoalkeepingAppearance;goalMinute?:number;competition?:'cup';finalWinner?:Result['finalWinner']}>;
  lifestyle?:Lifestyle; lifestyleChosenPhase?:number; lifestyleChosenYear?:number;
  newsQueue?:NewsOutcome[];
  earlyForeignDecision?:'signed'|'declined';
  veteranPreparationYear?:number;
  naturalization?:NationalizationRecord; naturalizationDeclinedUntil?:number; boundNationalTeam?:string;
  captainClub?:string; lastRivalSeason?:number; rivalBargainSeason?:number; rivalSeason?:RivalSeason;
  dilemmaVersion?:1; storyThreads?:Partial<Record<StoryThread,ThreadState>>; wageArrears?:WageArrears; footballPlan?:FootballPlan;
  version: 1; name: string; position: string; startAge?: 16 | 17; shirtName?: string; dominantFoot?: Foot; shirtNumber?: number; mode: Mode; seed: number; age: number;
  year: number; phase: number; club: string; level: number; squadRole?: SquadRole; coachTrust?: number; pendingRoleDecision?: boolean; roleDecisions?: number; pendingFixture?: Fixture; matchHistory?: Result[]; leaguePoints?: number; clubId?: string; monthlySalary?: number; pendingMarket?: Market; seasonHistory?: SeasonSummary[]; stats: Record<Stat, number>;
  money: number; goals: number; assists: number; trophies: number; injuries: number; seasonReports?: SeasonReport[]; awards?: CareerAward[]; milestones?: CareerMilestone[]; nationalCaps?: number; postCareer?: string; nationality?: string;
  fame: number; prestigePoints?:number; peakOverall?:number; peakOverallPartial?:boolean; peakMarketValue?:number; clubPath?:string[]; completed: boolean; legacy: string; history: Log[]; decisionLimit?: number; sponsor?: string; nightlife?: 'equilibrada'|'farra'|'disciplinada'; injurySeasons?: number; recovery?:Recovery; pendingNews?:NewsOutcome; newsArchive?:NewsOutcome[]; headlineArchive?:HeadlineRecord[]; relationship?:Relationship; nextMatchReadiness?:number; momentum?:number; marketValue?:number; previousOverall?:number; valueHistory?:MarketValuePoint[]; loanParentClub?:string; loanParentClubId?:string; loanParentSalary?:number; contractUntilSeason?:number; loanUntilSeason?:number; veteranExtension?:boolean; retirementReason?:string; agent?:AgentType; renownedAgentId?:RenownedAgentId; agentTrust?:number; agentConflicts?:number
}
export const MODES: { id: Mode; name: string; detail: string; steps: number }[] = [
  { id: 'rapido', name: 'Rápido', detail: 'Um momento pessoal e um lance decisivo por temporada', steps: 17 },
  { id: 'carreira', name: 'Intermediário', detail: 'Mais escolhas no futebol, nas finanças e fora de campo', steps: 19 },
  { id: 'lenda', name: 'Lenda', detail: 'Uma trajetória completa, dos primeiros contratos ao legado', steps: 22 },
]
const stats: Stat[] = ['talento', 'fisico', 'mental', 'reputacao', 'familia', 'disciplina']
const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, Math.round(n)))
type PlayerCondition = Pick<Career,'recovery'|'injurySeasons'|'evolution'>
export function activeRecovery(career:PlayerCondition):Recovery|undefined {
  if(career.recovery)return career.recovery
  // Os saves anteriores só registravam temporadas em recuperação.
  if(career.injurySeasons)return {gamesRemaining:career.injurySeasons*4,overallPenalty:career.injurySeasons*2}
}

export function playerOverall(career:Pick<Career,'stats'>&PlayerCondition):number {
  const base=career.evolution?.seasonOverall??clamp(athleticScore(career.stats),0,99)
  return Math.max(50,base-(activeRecovery(career)?.overallPenalty??0))
}

export function recoveryOverallLoss(career:Pick<Career,'stats'>&PlayerCondition):number {
  return playerOverall({stats:career.stats,evolution:career.evolution})-playerOverall(career)
}

function injuryKind(career:Career):InjuryKind {
  return legacyInjuryKinds[seedHash(career.seed+'|lesao|'+career.phase)%legacyInjuryKinds.length]
}

function medicalDiagnosis(c:Career,event:Event|undefined,choice:Choice|undefined,evolution:CareerEvolution|undefined,
 recovery:Recovery|undefined,legacy:()=>InjuryKind|undefined,key:string,wear=1):Recovery|undefined{
 if(recovery)return
 if(event?.injuryKind)return injuryForChoice(c,event.injuryKind,event.injurySeverity??'leve',event.injuryMechanism)
 if(!healthCalendarEnabled(c)){
  const kind=legacy()
  return kind?injuryForChoice(c,kind):undefined
 }
 if(!event||!choice||!evolution||lockerMedicineId(event.id)||offPitchChoice(event)||choice.recoveryApproach)return
 const risk=choice.risk??0, hint=choice.sporting?.style==='agressivo'?'contato':
  /trein|prepar|treinament|esforço|carga/i.test(event.id+' '+choice.label)?'treino':undefined
 const model=EVOLUTION_BALANCE.injury
 if(risk<model.actionRiskMinimum&&!hint)return
 if(risk<model.actionRiskMinimum&&hint==='treino'&&evolution.training<model.trainingLoadThreshold)return
 const adjusted=careerInjuryChance(c.age,evolution,Math.max(risk,hint==='contato'?model.actionContactBaseline:0),false,wear)
 const sampled=injuryForExtraAction(c,key+'|'+event.id,adjusted,hint)
 return sampled?injuryForChoice(c,sampled.kind,sampled.severity,sampled.mechanism):undefined
}
function medicalExplanation(r:Recovery|undefined,detail?:string){
 const cause=r?.kind&&r.mechanism?injuryDescription(r.kind,r.mechanism):''
 return detail?[cause,detail].filter(Boolean).join(' '):cause
}
function medicalPotentialNote(before:CareerEvolution|undefined,after:CareerEvolution|undefined,diagnosed?:Recovery){
 if(before&&after&&diagnosed&&after.potential<before.potential)return ' Pelo impacto da lesão grave, potencial: '+before.potential+' → '+after.potential+'.'
 return ''
}

function sampleCalendar(c:Career,season:number,role:SquadRole,condition:Record<Stat,number>,quality:number,trust:number,injury?:Recovery,footballPlan?:FootballPlan,segment?:'first'|'second',servedSuspension=0,legacyCup=false,legacyProduction=false):SeasonWorkload {
 const club=careerClub(c)
 const profile=positionInfo(effectivePosition(c))
 const plan=footballPlan?FOOTBALL_PLANS[footballPlan]:undefined
 const sporting=sportingModifiers(c,season,trust,condition.talento,c.sportingState)
 const lifeEffect=lifeMatchModifiers(c)
 quality=Math.max(.12,Math.min(.98,quality+lifeEffect.rating*.07-celebrityPartyPerformance(c,season)))
 const competition=rapidCompetition(c,quality,trust,role)
 const fixtureSeed=seedHash(c.seed+'|temporada-v2|'+season+'|'+c.club)
 const opponents=club?clubsInCareer(c.brazilDivisions).filter(other=>other.id!==club.id&&other.league===club.league).map(other=>other.name):[]
 const squadTrack=seasonSquadTrack(c,season)
 const cup=squadTrack==='senior'&&!legacyCup?nationalCupRun(c,season):undefined
 const production=!legacyProduction&&c.varietyVersion===1&&c.evolution?{performanceVersion:1 as const}:{}
 const load=injury?.returnLoad?returnLoadPlan(injury.returnLoad,injury.kind,injury.severity,c.evolution?.condition??condition.fisico,c.age,
  (c.evolution?.training??50)+(c.trainingHabits?.scores.load??0)*2,sporting.coachActive,
  random(seedHash(c.seed+'|primeira-volta|'+season+'|'+(injury.kind??'outro')))()):undefined
 return simulateSeason({...production,segment,clubName:c.club,fixtureSeed,opponents,developmentOverall:c.evolution?.seasonOverall,squadTrack,age:c.age,role,quality,fitness:c.evolution?.condition??condition.fisico,discipline:condition.disciplina,trust:clamp(trust+lifeEffect.trust),
   clubLeague:club?.league,clubTier:club?.tier??c.level,cupMatches:cup?.matches,
   goalsPer90:(profile.goals*(plan?.goals??1)*sporting.goals+sporting.goalBonus)*competition.finishing,
   assistsPer90:profile.assists*(plan?.assists??1)*sporting.assists+sporting.assistBonus,
   selectionBoost:(plan?.selection??0)+sporting.selection+competition.rotation,
   startBoost:competition.starts,minutesAdjustment:(plan?.minutes??0)+sporting.minutes+competition.minutes,
   returnLoad:load,injuryGames:injury?.gamesRemaining,suspensionGames:Math.max(0,fieldSuspendedGames(c,season)+conductSuspendedGames(c,season)-servedSuspension),dominantFoot:c.dominantFoot},random(fixtureSeed))
}
function seasonWorkload(c:Career,season:number,role:SquadRole,condition:Record<Stat,number>,quality:number,trust:number,injury?:Recovery,footballPlan?:FootballPlan,legacyCup=false,legacyProduction=false):SeasonWorkload {
 const rival=c.rivalSeason?.season===season?c.rivalSeason:undefined
 if(!rival)return sampleCalendar(c,season,role,condition,quality,trust,injury,footballPlan,undefined,0,legacyCup,legacyProduction)
 const before=rival.firstHalf
 const firstReturn=before.returnLoad
 const priorRelapse=(firstReturn?.setback?.games??0)-(firstReturn?.setback?.served??0)
 const medicalMissed=firstReturn?.initialMissed??before.gamesMissed
 const gamesLeft=Math.max(0,(injury?.gamesRemaining??0)-medicalMissed)+priorRelapse
 const remaining=injury&&gamesLeft?{...injury,gamesRemaining:gamesLeft,returnLoad:firstReturn?.cameo?undefined:injury.returnLoad}:
  injury?.returnLoad&&!firstReturn?.cameo?{...injury,gamesRemaining:0}:undefined
 const after=sampleCalendar(c,season,role,condition,quality,trust,remaining,footballPlan,'second',before.suspensionGames??0,legacyCup,legacyProduction)
 const counters=(left:SeasonWorkload['calendar'],right:SeasonWorkload['calendar'])=>({
  league:left.league+right.league,cup:left.cup+right.cup,continental:left.continental+right.continental,
 })
 const secondReturn=after.returnLoad
 const returnLoad=firstReturn||secondReturn?{
  choice:(firstReturn??secondReturn)!.choice,
  initialMissed:medicalMissed+Math.max(0,(secondReturn?.initialMissed??after.gamesMissed)-priorRelapse),
  ...(firstReturn?.cameo?{cameo:firstReturn.cameo}:secondReturn?.cameo?{cameo:{...secondReturn.cameo,round:before.clubMatches+secondReturn.cameo.round}}:{}),
  ...(firstReturn?.setback?{setback:{...firstReturn.setback,served:firstReturn.setback.served+Math.min(priorRelapse,after.gamesMissed)}}:
   secondReturn?.setback?{setback:secondReturn.setback}:{}),
 }:undefined
 const scoring=[...(before.scoringAppearances??[]),...(after.scoringAppearances??[])].slice(0,2)
 const spells=(club:string,x:SeasonWorkload)=>({club,matches:x.matches,minutes:x.minutes,goals:x.goals,assists:x.assists,leagueProduction:x.leagueProduction})
 return {clubMatches:before.clubMatches+after.clubMatches,matches:before.matches+after.matches,
  starts:before.starts+after.starts,minutes:before.minutes+after.minutes,gamesMissed:before.gamesMissed+after.gamesMissed,
  ...((before.suspensionGames??0)+(after.suspensionGames??0)>0?{suspensionGames:(before.suspensionGames??0)+(after.suspensionGames??0)}:{}),
  goals:before.goals+after.goals,assists:before.assists+after.assists,...(returnLoad?{returnLoad}:{}),...(after.performanceVersion?{performanceVersion:after.performanceVersion}:{}),
  squadTrack:after.squadTrack,scoringAppearances:scoring,calendar:counters(before.calendar,after.calendar),appearances:counters(before.appearances,after.appearances),
  leagueProduction:before.leagueProduction&&after.leagueProduction?{
   goals:before.leagueProduction.goals+after.leagueProduction.goals,
   assists:before.leagueProduction.assists+after.leagueProduction.assists,
  }:undefined,
  clubSpells:rival.club===c.club?undefined:[spells(rival.club,before),spells(c.club,after)],
 }
}
function seniorLeagueWinner(c:Career,season:number,performance:number,workload:SeasonWorkload){
 const club=careerClub(c)
 const peers=clubsInCareer(c.brazilDivisions).filter(x=>x.league===club?.league&&x.country===club?.country&&x.id!==club?.id)
 return seasonBalanceRoll(c.seed+'|'+season+'|'+c.club+'|liga-contestada')<
   seniorTitleChance(club?.tier??c.level,peers.map(x=>x.tier),performance,workload.matches,workload.clubMatches)
}
function contractEndsIn(c:Career,season:number):boolean{
 // Older save files may lack a contractual term. Keep their existing market rhythm.
 return c.veteranExtension!==false&&c.contractUntilSeason!==undefined&&c.contractUntilSeason<=season
}
function seasonSalary(c:Career,season:number){
 const salary=c.monthlySalary||2500
 return c.rivalSeason?.season===season?Math.round((c.rivalSeason.salary+salary)*6):Math.round(salary*12)
}
function afterCalendar(recovery:Recovery|undefined,workload:SeasonWorkload) {
 const receipt=workload.returnLoad
 const setback=(receipt?.setback?.games??0)-(receipt?.setback?.served??0)
 const remaining=Math.max(0,(recovery?.gamesRemaining??0)-(receipt?.initialMissed??workload.gamesMissed))+setback
 return recovery&&remaining>0?{...recovery,gamesRemaining:remaining,
  ...(setback?{approach:'integral' as const,returnLoad:undefined,returnPlanPending:undefined}:{})}:undefined
}

export const careerMarketValue = (career: Career) =>
 career.marketValue ?? career.valueHistory?.at(-1)?.value ?? Math.max(5000,(career.monthlySalary||2500)*72)

// Fama mede reconhecimento; prestígio mede a confiança conquistada nas relações.
export const fameRating=(c:Pick<Career,'fame'>)=>Math.min(10,Math.max(0,Math.floor(c.fame/15)))
const relationshipPoints=(c:Career)=>c.prestigePoints??clamp((c.stats.familia-45)*.7+(c.stats.disciplina-40)*.5)
export const prestigeRating=(c:Career)=>Math.floor(relationshipPoints(c)/10)

// Measured against the committed states for this particular event, never the option description.
export function pressMeta(before:Career,next:Career,season:number,scope:PressMeta['scope']='transition',round?:number):PressMeta{
 const impacts:PressImpact[]=[]
 const add=(key:PressImpact['key'],label:string,a:number,b:number,unit:PressImpact['unit']='pts',inverse=false)=>{
  if(a===b||!Number.isFinite(a)||!Number.isFinite(b))return
  impacts.push({key,label,before:a,after:b,delta:b-a,unit,direction:(b>a)!==inverse?'up':'down'})
 }
 add('fame','Fama',fameRating(before),fameRating(next))
 add('exposure','Exposição',before.fame,next.fame)
 add('reputation','Reputação',before.stats.reputacao,next.stats.reputacao)
 add('mental','Moral',before.evolution?.morale??before.stats.mental,next.evolution?.morale??next.stats.mental)
 add('fitness','Condição física',before.evolution?.condition??before.stats.fisico,next.evolution?.condition??next.stats.fisico)
 add('market','Valor de mercado',careerMarketValue(before),careerMarketValue(next),'R$')
 if(before.coachTrust!==undefined&&next.coachTrust!==undefined)add('coach','Confiança do treinador',before.coachTrust,next.coachTrust)
 add('recovery','Jogos restantes de recuperação',activeRecovery(before)?.gamesRemaining??0,activeRecovery(next)?.gamesRemaining??0,'jogos',true)
 add('rating','Overall',playerOverall(before),playerOverall(next))
 add('prestige','Prestígio',prestigeRating(before),prestigeRating(next))
 if(next.fanAffinity!==undefined)add('fans','Relação com a torcida',before.fanAffinity??50,next.fanAffinity)
 add('technique','Técnica',before.stats.talento,next.stats.talento)
 add('discipline','Disciplina',before.stats.disciplina,next.stats.disciplina)
 add('family','Família',before.stats.familia,next.stats.familia)
 add('preparation',next.evolution?'Forma':'Preparação',before.evolution?.form??before.nextMatchReadiness??0,next.evolution?.form??next.nextMatchReadiness??0)
 if(before.varietyVersion===1){
  add('cash','Caixa',before.money,next.money,'R$')
  add('investment','Investimentos',financeInvestments(before.finance),financeInvestments(next.finance),'R$')
  add('debt','Dívidas',financeDebt(before.finance,before.rapidLuxuryDebt),financeDebt(next.finance,next.rapidLuxuryDebt),'R$',true)
  add('friends','Amizades',before.life?.metrics.friendships??before.lifeState?.friends??50,next.life?.metrics.friendships??next.lifeState?.friends??50)
  add('locker','Entrosamento',before.lifeState?.lockerRoom??50,next.lifeState?.lockerRoom??50)
 }
 return {season,round,phase:before.phase+1,country:clubById(next.clubId??'')?.country??clubByName(next.club)?.country,fame:next.fame,impacts,scope}
}
// Independent editorial meter; only changes when the simulator explicitly records a fan reaction.
function fanShift(news:NewsOutcome):number {
 if(typeof news.fanImpact==='number'&&Number.isFinite(news.fanImpact))return clamp(news.fanImpact,-20,20)
 if(news.eventId==='transferencia'&&news.summary.includes('A torcida antiga reagiu mal'))return -6
 if(news.eventId==='transferencia'&&news.summary.includes('A torcida e a comissão aprovaram'))return 5
 if(news.eventId==='patrocinio'&&/Parte da torcida critica|críticas da torcida|parte da torcida cobra/i.test(news.summary))return -3
 if(news.eventId==='patrocinio'&&news.summary.includes('aproxima a torcida'))return 3
 return 0
}
function recordCareer(before:Career,next:Career,conduct?:Choice['effects']):Career {
 next=recordLifeTransfer(before,next)
 if(next.year>before.year)next=settleConductSeason(before,next,next.seasonHistory?.at(-1))
 const path=next.clubPath??before.clubPath
 const clubPath=path?[...path]:[...(before.seasonHistory||[]).map(x=>x.club),before.club].filter((club,i,list)=>club!==list[i-1])
 if(clubPath.at(-1)!==next.club)clubPath.push(next.club)
 const family=conduct?(conduct.familia??0):next.stats.familia-before.stats.familia
 const discipline=conduct?(conduct.disciplina??0):next.stats.disciplina-before.stats.disciplina
 const trust=(next.coachTrust??0)-(before.coachTrust??0)
 const lifeState=next.lifeState&&next.club!==before.club?{...next.lifeState,lockerRoom:50}:next.lifeState
 const updated:Career={...next,...(lifeState?{lifeState}:{}),clubPath,peakOverall:Math.max(before.peakOverall??0,before.previousOverall??0,playerOverall(before),playerOverall(next)),
  peakOverallPartial:before.peakOverallPartial??(before.peakOverall===undefined),
  peakMarketValue:Math.max(before.peakMarketValue??0,careerMarketValue(before),careerMarketValue(next),
   ...(before.valueHistory||[]).flatMap(e=>[e.value,e.previousValue??0]),...(before.seasonReports||[]).map(e=>e.marketValue??0)),
  prestigePoints:clamp(relationshipPoints(before)+Math.round(family*1.8+discipline*.8+trust*.22))}
 const rawWritten=updated.pendingNews
 const isRaise=rawWritten&&(rawWritten.eventId==='vida-ligada-pro-arc-salario'||rawWritten.eventId.endsWith('salario-contraproposta'))&&
  updated.club===before.club&&(updated.monthlySalary??0)>(before.monthlySalary??0)
 if(rawWritten&&isRaise){
  const raise:NewsOutcome={...rawWritten,editorial:'aumento',headline:updated.club+' confirma aumento salarial para '+updated.name}
  updated.pendingNews=raise
  updated.newsArchive=updated.newsArchive?.map(n=>n.id===raise.id?raise:n)
 }
 const written=updated.pendingNews
 if(updated.year===before.year&&written&&!written.press&&written.id!==before.pendingNews?.id&&fanShift(written))
  updated.fanAffinity=clamp((before.fanAffinity??50)+fanShift(written))
 const fresh=written&&written.id!==before.pendingNews?.id?written:undefined
 const changes=personalityTransition(before,updated,{label:fresh?.choice??'',event:fresh?.eventId,
  public:!!fresh&&(fresh.edition==='polemica'||!!fresh.editorial),
  loyalty:!!fresh&&fresh.id===before.seed+'-rival-'+(before.year+1)&&/^Continuar no /.test(fresh.choice)})
 Object.assign(updated,changes.career)
 if(fresh&&changes.detail){
  const receipt={...fresh,summary:(fresh.summary+changes.detail).slice(0,649)}
  updated.pendingNews=receipt
  updated.newsArchive=updated.newsArchive?.map(n=>n.id===receipt.id?receipt:n)
 }
 const stamped=updated.pendingNews
 // Crossing a season has its own stamps for the decision, match and call-up.
 if(updated.year===before.year&&stamped&&!stamped.press&&stamped.id!==before.pendingNews?.id&&stamped.edition!=='premio'&&stamped.edition!=='selecao'){
  const stamp=pressMeta(before,updated,Math.max(1,before.pendingMarket?.season??updated.pendingMarket?.season??before.year+1))
  const article={...stamped,press:stamp}
  updated.pendingNews=article
  updated.newsArchive=updated.newsArchive?.map(n=>n.id===stamped.id?article:n)
 }
 Object.assign(updated,trackPublicCase(before,updated))
 Object.assign(updated,creditNationalAudience(before,updated))
 const nationalMoments=recordNationalMoments(before,updated)
 if(nationalMoments)updated.nationalMoments=nationalMoments
 const nationalDebut=nationalMoments?.debut
 if(nationalDebut&&!before.nationalMoments?.debut&&updated.year>before.year){
  const article:NewsOutcome={id:updated.seed+'-estreia-pela-selecao',eventId:'estreia-pela-selecao-confirmada',
   age:before.age,club:updated.seasonReports?.at(-1)?.club??before.club,visual:'training',
   headline:updated.name+' estreia pela seleção: '+nationalScore(nationalDebut),
   summary:nationalMatchProse(nationalDebut),choice:'Estreia em amistoso',tone:'boa',impacts:[],injury:false,
   future:'O amistoso não altera jogos, gols ou assistências pelo clube.',
   press:{...pressMeta(updated,updated,nationalDebut.season,'season'),country:nationalDebut.country}}
  Object.assign(updated,queueCareerNews(updated,[article]))
 }
 const debut=recordDebutMemory(before,updated)
 const priced=commercialAfterMarket(before,commercialAfterSeason(before,debut&&debut!==updated.debutMemory?{...updated,debutMemory:debut}:updated))
 return priced.year>before.year?settleSeasonGoal(settlePersonalTeam(priced)):priced
}
export function mediaReaction(news:NewsOutcome):string {
 const positive=news.impacts.filter(x=>x.direction==='up').length
 const negative=news.impacts.filter(x=>x.direction==='down').length
 if(news.edition==='premio')return 'A imprensa esportiva destacou o desempenho individual na temporada.'
 if(news.edition==='selecao')return 'A notícia ganhou destaque na cobertura das seleções.'
 if(news.injury)return 'O boletim médico ganhou destaque entre os torcedores.'
 if(news.eventId.startsWith('polemica-')||news.tone==='ruim')return 'A reação virou assunto e gerou cobrança na torcida.'
 if(news.eventId===WAGE_DELAY||news.eventId===WAGE_REPLY)return 'A situação dos salários movimentou os bastidores do clube.'
 if(dilemmaTheme(news.eventId)==='vestiario'&&news.tone==='mista')return 'A imprensa acompanha como o elenco vai reagir.'
 if(news.eventId==='transferencia')return 'A notícia repercutiu no mercado e entre as torcidas.'
 if(news.tone==='boa'&&positive>=2)return 'A notícia rendeu elogios de torcedores e comentaristas.'
 if(positive&&negative)return 'A decisão dividiu opiniões entre os torcedores.'
 return 'A imprensa do clube registrou a decisão nos bastidores.'
}

const seedHash = (text: string) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
export function random(seed: number) { let a = seed >>> 0; return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const C = (label: string, description: string, effects: Choice['effects'], money = 0, risk = 0): Choice => ({ label, description, effects, money, risk })
export const EVENTS: Event[] = [
  { id:'peneira',title:'A peneira decisiva',story:'O treinador observa cada movimento. Qual será sua primeira impressão?',maxAge:18,choices:[
    C('Mostrar ousadia','Dribles difíceis e jogadas de efeito',{talento:5,reputacao:3,disciplina:-2},0,0.12),
    C('Jogar pelo time','Passe certo e leitura tática',{mental:4,disciplina:5,reputacao:2}),
    C('Lutar por cada bola','Entrega física até o apito final',{fisico:5,mental:2},0,0.07)]},
  { id:'estudos',title:'Futuro além do gramado',story:'A escola cobra atenção, enquanto os treinos ficam intensos.',maxAge:19,choices:[
    C('Organizar estudos e treinos','Aprender a equilibrar prioridades',{mental:5,disciplina:5,fisico:-1}),
    C('Focar só no futebol','Apostar na carreira desde cedo',{talento:5,familia:-4,mental:-2}),
    C('Pedir apoio em casa','Construir uma rede de suporte',{familia:6,mental:3})]},
  { id:'agente',title:'Um empresário aparece',story:'Uma proposta promete oportunidades, mas exige confiança.',choices:[
    C('Ler tudo com calma','Negociar com transparência',{mental:5,disciplina:3,reputacao:2}),
    C('Assinar agora','Buscar resultados imediatos',{reputacao:4,mental:-3},2500,0.16),
    C('Ouvir a família','Consultar quem acompanha sua trajetória',{familia:6,mental:2})]},
  { id:'treino',title:'Treino depois do expediente',story:'Você pode melhorar um ponto forte ou recuperar energias.',choices:[
    C('Treino técnico','Aprimorar domínio e finalização',{talento:6,fisico:-2}),
    C('Fortalecimento','Construir resistência',{fisico:6,disciplina:2},0,0.05),
    C('Descansar com qualidade','Evitar sobrecarga',{fisico:3,mental:4,familia:2})]},
  { id:'titular',title:'Disputa por uma vaga',story:'O técnico ainda não escolheu os titulares.',choices:[
    C('Ajudar o concorrente','Construir respeito no vestiário',{reputacao:5,mental:4}),
    C('Treinar em dobro','Superar limites físicos',{talento:3,fisico:3,disciplina:3},0,0.10),
    C('Cobrar em público','Pressionar a comissão técnica',{reputacao:-6,mental:-3},0,0.12)]},
  SPONSORSHIP_EVENT,
  { id:'noitada',title:'A festa antes do jogo',story:'Seus colegas convidam você para uma noite longa.',minAge:18,choices:[
    C('Escolher vida disciplinada','Priorizar sono, treinos e recuperação',{disciplina:6,fisico:4,familia:1}),
    C('Adotar a vida de farra','Festas frequentes: mais fama, pior recuperação',{fisico:-7,disciplina:-7,reputacao:3},0,0.24),
    C('Equilibrar festas e treinos','Curtir com moderação e preservar o físico',{mental:3,familia:4})]},
  { id:'polemica-drogas',title:'Um amigo se desentende numa festa',minAge:18,story:'Um vídeo de um desentendimento de um amigo próximo numa festa foi publicado sem contexto. A imprensa pede seu posicionamento e ele liga pedindo apoio.',choices:[
    {...C('Defender o amigo em público','Dizer que ele merece apoio. A amizade se fortalece, mas sua exposição atrai críticas.',{familia:7,reputacao:-7,mental:-2}),headline:'Atleta defende amigo em público e recebe críticas'},
    {...C('Não se envolver','Recusar entrevistas e manter o foco no clube. Seu amigo sente falta do seu apoio.',{disciplina:4,mental:2,familia:-5}),headline:'Atleta evita se envolver na polêmica do amigo'},
    {...C('Apoiar em particular','Conversar em particular e incentivar seu amigo a procurar ajuda. Você abre mão de tempo de descanso.',{familia:6,mental:2,fisico:-2}),headline:'Atleta opta por apoiar amigo em particular'}]},
  { id:'polemica-apostas',title:'Um amigo é flagrado apostando',minAge:18,story:'Um amigo do vestiário foi flagrado apostando em jogos da própria competição. O clube apura o caso e a imprensa quer saber se você vai se manifestar.',choices:[
    {...C('Defender o amigo em público','Pedir que o amigo seja ouvido antes de qualquer julgamento. A amizade ganha força, mas a torcida cobra sua postura.',{familia:6,reputacao:-9,mental:-2}),headline:'Atleta pede que amigo seja ouvido em caso de apostas'},
    {...C('Não se envolver','Recusar entrevistas e seguir a rotina. Seu amigo sente que ficou sozinho.',{disciplina:4,mental:2,familia:-5}),headline:'Atleta mantém distância do caso de apostas'},
    {...C('Conversar com a direção','Relatar somente o que você sabe à direção do clube. A postura fortalece sua imagem, mas desgasta a amizade.',{reputacao:6,disciplina:3,familia:-6}),headline:'Atleta conversa com a direção sobre caso de apostas'}]},
  { id:'lesao',title:'Uma dor no joelho',story:'O departamento médico confirmou uma lesão. Como vai lidar com a recuperação?',category:'campo',visual:'health',choices:MEDICAL_RETURN_CHOICES},
  { id:'transferencia',title:'Rumores do mercado',story:'Seu empresário comenta sondagens. As propostas oficiais chegam no fim da temporada.',minAge:19,choices:[
    C('Focar no clube atual','Deixar o desempenho falar por você',{talento:3,reputacao:3,familia:2}),
    C('Declarar amor à camisa','Aproximar-se da torcida',{reputacao:6,familia:3}),
    C('Manter opções abertas','Preparar possíveis negociações',{mental:5,disciplina:2})]},
  { id:'selecao',title:'Sonho de seleção',story:'Uma convocação parece possível. A pressão aumenta.',minAge:20,choices:[
    C('Trabalhar em silêncio','Deixar o desempenho falar',{disciplina:6,talento:3}),
    C('Aparecer nas redes','Elevar visibilidade e pressão',{reputacao:4,mental:-4},3000),
    C('Priorizar o coletivo','Fortalecer liderança',{mental:5,reputacao:3})]},
  { id:'investimento',title:'O primeiro grande dinheiro',story:'Sua conta cresce. O que fazer com seus ganhos?',minAge:19,choices:[
    C('Guardar e diversificar','Criar reserva para o futuro',{mental:5,disciplina:3},-6000),
    C('Comprar carro de luxo','Viver o sucesso agora',{reputacao:2,mental:-3},-23000),
    C('Ajudar a família','Retribuir quem acreditou',{familia:8,reputacao:2},-10000)]},
  { id:'midia',title:'Uma manchete polêmica',story:'Uma declaração sua virou assunto nas redes.',choices:[
    C('Assumir responsabilidade','Responder com maturidade',{reputacao:4,mental:4}),
    C('Comprar a briga','Enfrentar os críticos',{reputacao:-7,mental:-3}),
    C('Deixar assessoria cuidar','Evitar alimentar a polêmica',{disciplina:3,mental:2},-1000)]},
  { id:'capitao',title:'Faixa de capitão',story:'O grupo precisa de liderança num momento delicado.',minAge:21,choices:[
    C('Conversar com o elenco','Ouvir antes de decidir',{mental:5,reputacao:5}),
    C('Cobrar intensidade','Exigir comprometimento',{disciplina:6,reputacao:1}),
    C('Recusar responsabilidade','Manter foco individual',{talento:2,reputacao:-4})]},
  { id:'familia',title:'Quem está ao seu lado',story:'Um momento importante em casa coincide com um compromisso do clube.',minAge:18,choices:[
    C('Conversar e planejar','Encontrar equilíbrio',{familia:6,mental:4}),
    C('Escolher o treino','Sacrificar tempo para performar',{talento:4,familia:-6}),
    C('Pedir folga formalmente','Priorizar a vida pessoal',{familia:7,reputacao:-1})]},
  { id:'final',title:'A grande final',story:'O vestiário está silencioso. O título está em jogo.',minAge:19,choices:[
    C('Assumir o protagonismo','Pedir a bola nos minutos decisivos',{talento:3,reputacao:5},0,0.16),
    C('Confiar no coletivo','Conectar o time',{mental:4,reputacao:4,disciplina:2}),
    C('Jogar com cautela','Evitar riscos desnecessários',{mental:3,fisico:2})]},
  { id:'base',title:'A nova geração',story:'Um jovem da base pede orientação.',minAge:24,choices:[
    C('Virar mentor','Compartilhar experiência',{reputacao:4,mental:4,familia:2}),
    C('Competir por espaço','Manter sua vaga a qualquer custo',{talento:2,reputacao:-3}),
    C('Apoiar uma escolinha','Investir na comunidade',{reputacao:6,familia:4},-14000)]},
  { id:'desgaste',title:'O tempo passa',story:'Os minutos em campo estão mais difíceis de conquistar.',minAge:29,choices:[
    C('Adaptar seu estilo','Usar inteligência para compensar velocidade',{mental:6,disciplina:4}),
    C('Exagerar nos treinos','Resistir à mudança',{fisico:-4,talento:3},0,0.18),
    C('Planejar a aposentadoria','Organizar o próximo capítulo',{mental:6,familia:5},-4000)]},
  { id:'apos',title:'O que vem depois?',story:'A carreira está chegando ao fim. Sua influência vai continuar?',minAge:32,choices:[
    C('Estudar para ser técnico','Transmitir conhecimento',{mental:6,disciplina:4},-8000),
    C('Abrir um projeto social','Transformar vidas pelo futebol',{familia:6,reputacao:7},-17000),
    C('Investir e descansar','Cuidar da própria estabilidade',{familia:5,mental:4},-3000)]},
  { id:'primeiro-contrato',title:'O primeiro contrato profissional',story:'A diretoria colocou a proposta do primeiro contrato na mesa. Em casa, sua família quer que você escolha com calma: firmar o acordo agora, negociar metas ou pedir orientação ao clube antes de assinar.',minAge:17,maxAge:21,choices:[
    C('Aceitar e aprender','Estabilidade para crescer com calma',{disciplina:4,mental:4},8000),
    C('Negociar bônus por desempenho','Mais ambição, mais cobrança',{reputacao:4,mental:-2},14000,0.12),
    C('Pedir uma avaliação técnica','Focar no planejamento da carreira',{talento:4,mental:3})]},
  { id:'sub-20',title:'A chance de subir ao Sub-20',story:'Você se destacou nos treinos, mas o próximo elenco exige maturidade.',minAge:16,maxAge:19,choices:[
    C('Aceitar o desafio','Disputar espaço entre atletas mais velhos',{talento:5,mental:3,fisico:-2},0,0.08),
    C('Amadurecer na base','Construir consistência',{disciplina:5,fisico:3}),
    C('Pedir orientação ao técnico','Entender o que precisa melhorar',{mental:5,reputacao:2})]},
  { id:'vestiario',title:'O vestiário está dividido',story:'Dois jogadores discutiram depois de uma derrota. O grupo precisa reagir.',minAge:17,choices:[
    C('Mediar a conversa','Construir uma liderança equilibrada',{mental:5,reputacao:4}),
    C('Ficar longe da briga','Preservar a concentração',{disciplina:3,reputacao:-1}),
    C('Escolher um lado','Ganhar aliados e criar atritos',{reputacao:-4,mental:-2},0,0.10)]},
  { id:'preparador',title:'Seu físico pede atenção',story:'A comissão oferece um plano individual de condicionamento.',minAge:17,choices:[
    C('Seguir o plano completo','Evoluir com acompanhamento',{fisico:6,disciplina:3},-1800),
    C('Preferir treino de velocidade','Ganhar explosão',{fisico:4,talento:2},0,0.10),
    C('Descansar antes de acelerar','Evitar excesso de carga',{fisico:3,mental:4})]},
  { id:'educacao-financeira',title:'O primeiro grande contrato',story:'Você assinou um novo contrato. Uma decisão de hoje pode afetar toda a vida.',minAge:20,choices:[
    C('Montar uma reserva','Planejar gastos e preservar patrimônio',{mental:6,disciplina:3},-2500),
    C('Investir na própria formação','Ampliar as possibilidades futuras',{mental:6,reputacao:2},-4000),
    C('Aumentar o padrão de vida','Aproveitar a fase boa',{familia:-2,reputacao:2},-16000)]},
  { id:'torcida',title:'A torcida cobra resultados',story:'Uma sequência de jogos difíceis gerou críticas nas redes.',minAge:18,choices:[
    C('Responder em campo','Trabalhar e manter a cabeça fria',{disciplina:4,mental:5}),
    C('Fazer um pedido de desculpas','Reconhecer a fase ruim',{reputacao:4,mental:2}),
    C('Rebater as críticas','Transformar pressão em conflito',{reputacao:-6,mental:-4},0,0.08)]},
  { id:'emprestimo',title:'Uma oportunidade de ganhar minutos',story:'O treinador diz que você precisa de rodagem antes de ser titular. Ainda não é uma proposta formal.',minAge:18,maxAge:26,choices:[
    C('Mostrar disposição para aprender','Elevar confiança com paciência',{disciplina:6,mental:3}),
    C('Exigir minutos imediatos','Pressionar o treinador',{reputacao:-3,mental:-2},0,0.11),
    C('Fortalecer a parte técnica','Trabalhar para merecer espaço',{talento:6,fisico:2})]},
  { id:'saudade',title:'Saudade de casa',story:'A rotina profissional está afastando você de pessoas importantes.',minAge:18,choices:[
    C('Organizar visitas','Preservar os laços familiares',{familia:7,mental:3},-1800),
    C('Conversar com amigos','Recuperar o equilíbrio emocional',{familia:4,mental:4}),
    C('Ignorar e trabalhar','Sacrificar o descanso por resultados',{talento:4,familia:-6,mental:-3})]},
  { id:'derby',title:'Semana do clássico',story:'A rivalidade deixa o ambiente carregado e o treinador quer disciplina.',minAge:18,choices:[
    C('Trabalhar a concentração','Lidar com a pressão',{mental:5,disciplina:4}),
    C('Provocar o rival','Ganhar holofotes e criar tensão',{reputacao:2,mental:-5},0,0.18),
    C('Liderar os mais jovens','Transmitir calma ao grupo',{reputacao:5,mental:4})]},
  { id:'recuperacao',title:'Volta após uma lesão',story:'Você está liberado, mas ainda falta recuperar confiança.',minAge:19,choices:[
    C('Seguir a recuperação gradual','Priorizar saúde no longo prazo',{fisico:5,disciplina:4},-1200),
    C('Treinar com intensidade','Recuperar o ritmo mais rápido',{talento:4,fisico:1},0,0.20),
    C('Buscar apoio psicológico','Cuidar da confiança e do foco',{mental:7,disciplina:2},-2000)]},
  { id:'selecionador',title:'Observadores da seleção',story:'Seu nome apareceu entre os jogadores acompanhados pela comissão.',minAge:20,choices:[
    C('Manter a rotina','Valorizar consistência',{disciplina:6,mental:3}),
    C('Buscar protagonismo','Tentar decidir os jogos',{talento:4,reputacao:3},0,0.12),
    C('Evitar entrevistas','Diminuir as distrações',{mental:5,reputacao:-1})]},
  { id:'formacao',title:'Curso para a vida depois do futebol',story:'Um programa de formação permite aprender algo além do gramado.',minAge:26,choices:[
    C('Estudar gestão esportiva','Abrir portas para liderar clubes',{mental:7,disciplina:3},-4000),
    C('Estudar comunicação','Construir uma segunda carreira',{mental:5,reputacao:4},-3000),
    C('Deixar para depois','Priorizar a carreira atual',{talento:3,fisico:1})]},
  { id:'capitania',title:'Uma conversa sobre liderança',story:'Os veteranos querem passar a responsabilidade para você.',minAge:25,choices:[
    C('Aceitar ser referência','Ajudar a orientar o elenco',{reputacao:6,mental:4}),
    C('Liderar pelo exemplo','Agir sem buscar a faixa',{disciplina:6,talento:2}),
    C('Evitar o peso da liderança','Focar em suas partidas',{mental:2,reputacao:-3})]},
  { id:'aposentadoria-precoce',title:'O corpo começa a cobrar',story:'A temporada longa traz um dilema: ainda vale buscar cada jogo?',minAge:30,choices:[
    C('Reduzir minutos','Priorizar longevidade',{fisico:4,mental:4}),
    C('Buscar um último grande contrato','Apostar em mais uma temporada de destaque',{reputacao:4,fisico:-4},17000,0.15),
    C('Planejar o futuro da família','Preparar a transição',{familia:6,mental:5})]},
  { id:'instituto',title:'Devolver algo à comunidade',story:'Uma escolinha da sua cidade pede ajuda para comprar equipamentos.',minAge:23,choices:[
    C('Apoiar com recursos','Investir em jovens talentos',{familia:5,reputacao:6},-6500),
    C('Participar dos treinos','Compartilhar conhecimento',{mental:5,reputacao:4}),
    C('Adiar o projeto','Preservar o tempo e os ganhos',{disciplina:2,reputacao:-2})]},
  ...CAREER_EVENTS,
]
export function initialPlayerStats(position:string,foot:Foot):Record<Stat,number> {
 const info=positionInfo(position)
 const footBonus=foot==='Ambidestro'?3:foot==='Esquerda'?2:0
 const profile={talento:48+info.talent+footBonus,fisico:50+info.physical,mental:45+info.mental,disciplina:50+info.discipline}
 const offset=52-Math.round(athleticScore(profile))
 return {...profile,talento:profile.talento+offset,fisico:profile.fisico+offset,mental:profile.mental+offset,
   disciplina:profile.disciplina+offset,reputacao:20,familia:65}
}
export function createCareer(name: string, position: string, mode: Mode, seed = Math.floor(Math.random() * 4294967295), shirtName = '', dominantFoot: Foot = 'Direita', shirtNumber = DEFAULT_STARTING_SHIRT, starterClubId?: string, nationality = 'Brasil', startAge:16|17 = 16, agent:AgentType='independente', lifestyle?:Lifestyle, renownedAgentId?:RenownedAgentId): Career {
  const safe = name.trim().replace(/[<>]/g, '').slice(0, 32) || 'Craque'
  const info = positionInfo(position)
  const agentId=validAgent(agent)?agent:'independente'
  const namedAgent=agentId==='renomado'?renownedAgentById(renownedAgentId):undefined
  const foot = FEET.includes(dominantFoot) ? dominantFoot : 'Direita'
  // Preserva a escolha explícita, inclusive para quem decidir começar fora do seu país.
  const defaultLeague=starterLeagueForCountry(nationality)
  const domesticIds=defaultLeague?clubsForLeague(nationality,defaultLeague).map(club=>club.id):[]
  const starterPool=domesticIds.length?domesticIds:STARTER_CLUB_IDS
  const starterId = starterClubId && STARTER_CLUB_IDS.includes(starterClubId)
    ? starterClubId : starterPool[(seed >>> 0) % starterPool.length]
  const starter = clubById(starterId)!
  const valuation=academyValuation(starter,startAge)
  return {
    ...(lifestyle===undefined?{}:{lifestyle:validLifestyle(lifestyle)?{...lifestyle}:{...DEFAULT_LIFESTYLE}}),
    version: 1, dilemmaVersion:1, name: safe, position: info.name, shirtName: shirtLabel(safe, shirtName), agent:agentId,...(namedAgent?{renownedAgentId:namedAgent.id}:{}),agentTrust:isFamilyAgent(agentId)?75:55,agentConflicts:0,
    dominantFoot: foot, shirtNumber: startingShirtNumber(shirtNumber),
    mode, seed: seed >>> 0, startAge, age: startAge, year: 0, phase: 0,
    decisionLimit: MODES.find(m=>m.id===mode)!.steps, nightlife:'equilibrada', veteranExtension:true,
    club: starter.name, clubId: starter.id,
    level: starter.tier, monthlySalary: starter.salary, contractUntilSeason:4,
    seasonHistory: [], matchHistory: [], leaguePoints: 0, seasonReports: [], awards: [], milestones: [], nationalCaps: 0, nationality: nationality.slice(0,40),
    squadRole: 'reserva', coachTrust: clubDifficulty(starter).initialTrust, pendingRoleDecision: true, roleDecisions: 0,
    stats: initialPlayerStats(position,foot),
    money: 0, goals: 0, assists: 0, trophies: 0, injuries: 0, marketValue:valuation, valueHistory:[],
    fame: 0, fanAffinity:50, prestigePoints:0, peakOverall:52, peakOverallPartial:false, peakMarketValue:valuation, clubPath:[starter.name], completed: false, legacy: '', history: [],
  }
}
// The five-season campaign was temporary. Open saves resume the original format;
// keep completed cards and all their season/decision records exactly as saved.
const LEGACY_RAPID_SPRINT_SEASONS=5
export function restoreRapidFormat(c:Career):Career{
 if(!c.rapidSprint||c.completed)return c
 const restored={...c}
 delete restored.rapidSprint
 return restored
}
// Salvos antigos, sem decisionLimit, continuam com o tamanho de carreira original.
export const activateStoryPack=(c:Career):Career=>
 c.completed||c.storyPackVersion===1||c.decisionLimit===undefined?c:{...c,storyPackVersion:1}
// Migration happens only after the displayed choice resolves; refreshing preserves what was offered.
export const activateCareerVariety=(c:Career):Career=>
 c.completed||(c.healthStoryVersion===1&&(c.decisionLimit===undefined||c.varietyVersion===1))?c:
  {...c,healthStoryVersion:1,...(c.decisionLimit===undefined?{}:{varietyVersion:1})}
export const activateDilemmas=(c:Career):Career=>c.completed||c.dilemmaVersion===1?c:{...c,dilemmaVersion:1}
export const totalSteps = (c: Career) => c.decisionLimit ?? ({rapido:30,carreira:60,lenda:90} as Record<Mode,number>)[c.mode]
const SEASON_STORY=['peneira','titular','patrocinio','noitada','lesao','transferencia',
  'selecao','vestiario','emprestimo','torcida','saudade','preparador','derby',
  'educacao-financeira','capitania','formacao','aposentadoria-precoce'] as const
// Acontecem em temporadas diferentes conforme a semente de cada carreira, sem usar APIs.
export const QUICK_EVENTS:Event[]=[
 {id:'convite-cinema',title:'Convite de Hollywood!',story:'Um ator famoso de Hollywood chamou você para uma festa na noite anterior a um jogo decisivo. Vai?',quick:true,minAge:18,choices:[
 C('Aceitar o convite','Uma noite de exposição e diversão, mas menos descanso.',{reputacao:4,fisico:-5,disciplina:-5},0,.18),
 C('Recusar e descansar','Você prefere estar inteiro para a partida.',{mental:3,fisico:3,disciplina:4})]},
 {id:'convite-formula1',title:'Convite de um piloto de Fórmula 1',story:'Um piloto de Fórmula 1 chamou você para uma festa no paddock na véspera de um jogo importante. A imprensa vai estar lá.',quick:true,minAge:18,visual:'racing',choices:[
 {...C('Ir à festa do piloto','Aumenta a fama e a exposição, mas você chega menos preparado para a partida.',{reputacao:5,fisico:-4}),fame:12,readiness:-12,visual:'racing',headline:'Atleta aparece em festa de piloto de Fórmula 1 na véspera do jogo'},
 {...C('Recusar e descansar','Preserva o descanso e o foco para a partida.',{mental:3,disciplina:4}),readiness:6,visual:'rest',headline:'Atleta recusa convite de piloto e prioriza a concentração'},
 {...C('Marcar para depois do jogo','Mantém o contato sem comprometer a preparação, com menos exposição.',{mental:3,reputacao:2,disciplina:-2}),fame:4,visual:'racing',headline:'Atleta combina encontro com piloto para depois da partida'}]},
 {id:'convite-modelo',title:'Uma noite especial?',story:'Uma modelo conhecida chamou você para jantar numa semana de jogo importante. Você decide se quer levar o encontro adiante.',quick:true,minAge:18,visual:'fashion',choices:[
 {...C('Aceitar o encontro','O jantar dá início a um relacionamento e encurta seu descanso.',{reputacao:2,fisico:-4,disciplina:-4}),relationship:'namorando',fame:4,readiness:-6,visual:'fashion'},
 {...C('Recusar com respeito','Priorizar o descanso para o jogo.',{mental:3,disciplina:4,fisico:3}),readiness:4,visual:'rest'}]},
 {id:'convite-amigos',title:'Festa surpresa dos amigos',story:'Seus amigos organizaram uma festa pouco antes de um clássico. A noite promete, mas a comissão cobra descanso.',quick:true,minAge:18,choices:[
 C('Ir à festa','Diversão com consequências para a recuperação.',{familia:3,fisico:-4,disciplina:-3},0,.13),
 C('Ficar em casa','Preservar o foco no próximo jogo.',{mental:3,fisico:3,disciplina:3})]},
 {id:'evento-premiacao',title:'Tapete vermelho ou concentração?',story:'Você foi chamado para um evento com celebridades na véspera de uma partida importante.',quick:true,minAge:18,choices:[
 C('Ir ao evento','Ganhar destaque, mas enfrentar cansaço.',{reputacao:5,fisico:-3,mental:-2},0,.1),
 C('Priorizar o jogo','Deixar o evento para depois.',{mental:4,disciplina:4})]}
]
export const NEW_QUICK_DILEMMAS:Dilemma[]=[
 {id:'dil-campo-reuniao-ultimo-minuto',title:'O capitão quer falar antes do treino',story:'O capitão percebe a queda de concentração e pede cinco minutos pra discutir o que a equipe precisa mudar.',category:'campo',theme:'vestiario',minAge:18,quick:true,visual:'career',choices:[
  {label:'Apontar onde o time perdeu o controle',description:'Ajuda o grupo a ajustar o jogo, mas seu comentário pode incomodar quem se sentiu cobrado.',effects:{mental:6,reputacao:-3},coachTrust:3,readiness:4,visual:'training',headline:'Elenco discute ajustes antes de voltar ao gramado'},
  {label:'Ouvir e reforçar o plano do capitão',description:'Preserva a relação com os colegas, mas você não testa a solução em que acredita.',effects:{familia:4,talento:-2},coachTrust:2,visual:'career',headline:'Atleta escuta o capitão e evita aumentar a tensão'}]},
 {id:'dil-amigos-estreia-assistente',title:'O amigo vai apitar a primeira final dele',story:'Um amigo que trabalha na arbitragem conta que vai apitar uma final regional. Ele pede ajuda para ensaiar um discurso de abertura.',category:'pessoal',theme:'amizades',minAge:18,quick:true,visual:'home',choices:[
  {label:'Ensaiar a fala com ele por chamada',description:'Fortalece a amizade e a confiança, mas encurta seu descanso.',effects:{familia:6,mental:2,fisico:-3},readiness:-2,visual:'home',headline:'Atleta apoia amigo antes da estreia em uma final'},
  {label:'Enviar um áudio e dormir cedo',description:'Você participa de longe e preserva o físico, com menos tempo para conversar.',effects:{fisico:4,familia:-2},readiness:3,visual:'rest',headline:'Jogador apoia amigo à distância e mantém rotina de descanso'}]},
 {id:'dil-contrato-erro-patrocinador',title:'A marca publicou seu nome errado',story:'Uma campanha acabou de sair com seu nome escrito errado. Seu agente pergunta se deve tirar a peça do ar agora.',category:'imagem',theme:'contrato',minAge:19,quick:true,visual:'social',when:c=>!!c.sponsor,choices:[
  {label:'Pedir correção antes de republicar',description:'Protege sua imagem, mas esfria o lançamento.',effects:{disciplina:5,reputacao:-2},agentTrust:3,visual:'career',headline:'Atleta pede correção antes de retomar campanha'},
  {label:'Corrigir com humor nas redes',description:'A resposta dá visibilidade, mas a marca fica desconfortável.',effects:{reputacao:5,mental:-2},fame:4,agentTrust:-3,visual:'social',headline:'Atleta leva erro de campanha com humor e chama atenção'}]},
 {id:'dil-familia-viagem-temporada',title:'A família se perde na cidade do jogo',story:'Seus parentes vieram para a partida e se desencontraram a caminho do estádio. Você está prestes a sair para a concentração.',category:'pessoal',theme:'familia',minAge:18,quick:true,visual:'home',choices:[
  {label:'Parar para orientar todo mundo',description:'A família se sente acolhida, mas você perde parte da preparação.',effects:{familia:7,mental:-2},readiness:-4,visual:'home',headline:'Atleta ajuda familiares antes de entrar na concentração'},
  {label:'Pedir que o clube ajude na chegada',description:'Mantém o foco no jogo, mas deixa menos tempo para receber a família.',effects:{disciplina:5,familia:-2},readiness:3,visual:'career',headline:'Clube organiza chegada da família sem mudar a preparação'}]},
]
export const DILEMMAS:Dilemma[]=[...LIFE_DILEMMAS,...CLUB_DILEMMAS,...NEW_QUICK_DILEMMAS,SALARY_DILEMMA]
const DILEMMA_BY_ID=new Map(DILEMMAS.map(scene=>[scene.id,scene]))

const allQuickScenes=[...EVERYDAY_TIMED_DECISIONS,...NEW_QUICK_DILEMMAS,...QUICK_EVENTS]
function quickWasPlayed(c:Career){
 const previousIds=new Set((c.newsArchive??[]).map(n=>n.eventId))
 const previousTitles=new Set(c.history.map(h=>h.title))
 return allQuickScenes.some(e=>previousIds.has(e.id)||previousTitles.has(e.title))||(c.newsArchive??[]).some(article=>article.quick===true)
}
function timedPool(c:Career,year=c.year){
 const used=new Set(c.history.map(h=>h.title))
 const seen=new Set((c.newsArchive??[]).map(n=>n.eventId))
 const unused=(e:Event)=>!used.has(e.title)&&!seen.has(e.id)&&(e.minAge??0)<=c.age
 const rng=random(seedHash(c.seed+'|relampago|'+c.phase+'|'+year+'|'+c.club))
 const everyday=EVERYDAY_TIMED_DECISIONS.filter(unused)
 const contextual=NEW_QUICK_DILEMMAS.filter(e=>unused(e)&&(e.when?.(c)??true))
 const invited=QUICK_EVENTS.filter(e=>unused(e)&&
   (e.id==='convite-amigos'||canGetCelebrityInvite(c))&&
   (e.id!=='convite-modelo'||!c.relationship||c.relationship==='solteiro'))
 const hadInvite=(c.newsArchive??[]).slice(-6).some(n=>QUICK_EVENTS.some(e=>e.id===n.eventId))
 const pool=[...everyday,...contextual,...(!hadInvite?invited:[])]
 return {pool,everyday,rng}
}
function guaranteedQuickMoment(c:Career):Event|undefined{
 if(c.completed||c.phase>=totalSteps(c)||quickWasPlayed(c))return undefined
 const due=3+seedHash(c.seed+'|primeiro-relampago')%3
 if(c.phase<due&&totalSteps(c)-c.phase>1)return undefined
 // Nunca depende de um convite de celebridade nem de outro histórico para aparecer.
 const {everyday,rng}=timedPool(c)
 const expanded=drawCareerVariety(c,'primeiro-relampago','quick')
 if(expanded&&varietyHash(c.seed+'|catalogo-relampago')%4!==0)return expanded
 return everyday[Math.floor(rng()*everyday.length)]
}
// Um relâmpago substitui uma decisão planejada, sem aumentar a duração do modo.
export function quickMoment(c:Career):Event|null{
 if(c.completed||c.phase>=totalSteps(c))return null
 const guaranteed=guaranteedQuickMoment(c)
 if(guaranteed)return guaranteed
 if(!quickWasPlayed(c))return null
 const slotsSeed=random(c.seed ^ 0x6384a37b)
 const slots=[8+Math.floor(slotsSeed()*3),13+Math.floor(slotsSeed()*3),18+Math.floor(slotsSeed()*3)]
 if(c.varietyVersion&&c.mode==='lenda')slots.push(7,12,16,21)
 else if(c.varietyVersion&&c.mode==='carreira')slots.push(7,16)
 if(!slots.includes(c.phase)||c.age<18)return null
 const {pool,rng}=timedPool(c)
 if(rng()>.7)return null
 const varied=drawCareerVariety(c,'outro-relampago','quick')
 if(varied&&rng()<.83)return varied
 if(!pool.length)return null
 return pool[Math.floor(rng()*pool.length)]
}
// Recupera uma oportunidade em saves antigos que já chegaram à fase veterana.
export function veteranQuickMoment(c:Career):Event|undefined{
 if(c.completed||c.phase<totalSteps(c))return undefined
 const {pool,everyday,rng}=timedPool(c)
 if(!quickWasPlayed(c))return everyday[Math.floor(rng()*everyday.length)]
 if((c.newsArchive??[]).slice(-6).some(n=>n.quick||allQuickScenes.some(e=>e.id===n.eventId)))return undefined
 if(rng()>(c.varietyVersion&&c.mode==='lenda' ? .62:.28))return undefined
 const varied=drawCareerVariety(c,'veterano-relampago','quick')
 if(varied)return varied
 if(!pool.length)return undefined
 return pool[Math.floor(rng()*pool.length)]
}
// Nenhuma escolha é grátis: ganhos têm um custo, e perdas podem abrir outra oportunidade.
const counterStat:Record<Stat,Stat>={talento:'familia',fisico:'mental',mental:'talento',reputacao:'disciplina',familia:'talento',disciplina:'reputacao'}
function markVariety(c:Career,event?:Event):string[]|undefined{
 if(!event||! /^(fut|vida)-var-/.test(event.id)||c.seenVariety?.includes(event.id))return c.seenVariety
 return [...(c.seenVariety??[]),event.id].slice(-1200)
}
function tradeoff(choice:Choice):Choice{
 // The unprescribed option is deliberately all-downside; do not insert a compensating bonus.
 if(medicalLockerChoice(choice))return choice
 const effects={...choice.effects}
 const vals=Object.entries(effects).filter(([,v])=>v!==0)
 if(vals.length===0)return {...choice,effects:{...effects,mental:3,disciplina:-3}}
 const pos=vals.filter(([,v])=>(v||0)>0).sort((a,b)=>(b[1]||0)-(a[1]||0))
 const neg=vals.filter(([,v])=>(v||0)<0)
 if(pos.length&&!neg.length){
   const key=counterStat[pos[0][0] as Stat]
   effects[key]=-Math.max(2,Math.min(5,Math.ceil((pos[0][1]||4)*.65)))
 }
 if(!pos.length&&neg.length)effects.familia=(effects.familia||0)>0?effects.familia:3
 return {...choice,effects}
}
export function choiceHeadline(e:Event,choice:Choice,injury:boolean):string{
 if(choice.headline&&!injury)return choice.headline
 if(injury)return 'Departamento médico confirma lesão do atleta'
 if(e.id==='agente-publicidade')return choice.label===e.choices[0]?.label?'Publicidade coloca o jogador nos holofotes':choice.label===e.choices[1]?.label?'Atleta negocia com cautela e ganha respeito':'Jogador prefere ouvir comissão técnica antes de assinar'
 if(e.id==='agente-conflito')return choice.label===e.choices[0]?.label?'Atleta renova confiança em seu representante':choice.label===e.choices[1]?.label?'Empresário recebe ultimato por propostas melhores':'Jogador troca de empresário e abre novo capítulo'
 if(e.id==='patrocinio'){
   if(!choice.sponsor)return 'Atleta recusa propostas de patrocínio'
   return choice.sponsor.name+((choice.effects.reputacao||0)<0?' patrocina atleta e recebe críticas da torcida':' fecha parceria e fortalece a imagem do atleta')
 }
 if(e.quick){
   const accepted=choice.label===e.choices[0]?.label
   switch(e.id){
     case 'convite-modelo': return accepted?'Atleta aceita convite para encontro na véspera do jogo':'Atleta recusa encontro e prioriza o descanso'
     case 'convite-amigos': return accepted?'Atleta vai à festa dos amigos antes do clássico':'Atleta fica em casa na véspera do clássico'
     case 'evento-premiacao': return accepted?'Atleta aparece no tapete vermelho antes do jogo':'Atleta dispensa tapete vermelho para se concentrar'
     default: return accepted?'Flagra com celebridades movimenta as redes antes do jogo':'Jogador evita festa e prioriza concentração para o jogo'
   }
 }
 if(e.id==='noitada')return choice.label.includes('farra')?'Noites agitadas preocupam comissão técnica':'Rotina mais equilibrada ganha elogios da comissão'
 if(e.id==='lesao')return choice.label.includes('Jogar')?'Atleta assume risco e preocupa departamento médico':'Cuidado com o corpo pode definir a sequência da temporada'
 if(e.id==='familia')return 'Vida pessoal e futebol entram na balança'
 return e.title+': '+choice.label
}
function withCoachTrustReceipt(text:string,before:number,after:number,mentioned:boolean,scope=''):string{
 if(before===after&&!mentioned)return text
 const receipt=' '+scope+(before===after?'Confiança do treinador: sem mudança ('+after+'/100).':
   'Confiança do treinador: '+before+' → '+after+'/100.')
 return text.length+receipt.length<650?text+receipt:text
}

function newsFor(c:Career,e:Event,choice:Choice,ns:Record<Stat,number>,recovery:Recovery|undefined,momentum:number,fameChange=choice.fame):NewsOutcome{
 const injury=!!recovery
 const impacts=(Object.keys(ns) as Stat[]).filter(k=>ns[k]!==c.stats[k]).map(stat=>({stat,direction:(ns[stat]>c.stats[stat]?'up':'down') as 'up'|'down'}))
 const ups=impacts.filter(x=>x.direction==='up').length,downs=impacts.filter(x=>x.direction==='down').length
 const sponsorImage=e.id==='patrocinio'?(choice.effects.reputacao||0):0
 const tone:NewsOutcome['tone']=injury||sponsorImage<0||(!ups&&downs)?'ruim':sponsorImage>0?'boa':downs?'mista':'boa'
 const future=recovery?'Previsão de '+weeksForGames(recovery.gamesRemaining)+' semanas e '+recovery.gamesRemaining+' jogos fora. O overall fica reduzido enquanto o atleta se recupera.':
   choice.readiness!==undefined?(choice.readiness<0?'A preparação cai '+(-choice.readiness)+' pontos para o próximo jogo.':
     'A preparação sobe '+choice.readiness+' pontos para o próximo jogo.'):
   e.quick&&QUICK_EVENTS.some(event=>event.id===e.id&&event.id!=='convite-amigos')&&choice.label===e.choices[0]?.label?'A visibilidade aumentou, mas o desgaste pode atrapalhar sua próxima atuação.':
   momentum>=3?'O treinador nota sua postura; sua confiança e seu ritmo podem melhorar na próxima temporada.':
   momentum<=-3?'Sua decisão aumentou a pressão e pode custar espaço no elenco.':
   'A decisão influenciará seu rendimento e as próximas oportunidades.'
 const exposure=fameChange===undefined||fameChange===0?'':fameChange>0?' A decisão gera '+fameChange+(fameChange===1?' ponto de exposição.':' pontos de exposição.'):' A exposição recua '+(-fameChange)+(fameChange===-1?' ponto.':' pontos.')
 const summary=choice.storyResult??(choice.sponsor
   ? c.name+' assinou com '+choice.sponsor.name+'. '+choice.description
   : c.name+' optou por '+(e.id===BOOT_SPONSORSHIP_EVENT_ID&&!choice.label.startsWith('Recusar ')?choice.label:choice.label.toLocaleLowerCase('pt-BR'))+'. '+choice.description)
 const edition=decisionEdition(c,e,choice,injury)
 return {id:c.seed+'-'+c.phase,age:c.age,eventId:e.id,editorial:recovery?'lesao':choice.editorial,quick:e.quick||undefined,fanImpact:choice.fanImpact,edition:edition.edition,sponsorBonus:choice.sponsor||e.id===BOOT_SPONSORSHIP_EVENT_ID&&choice.money?choice.money:undefined,pressPremiumSponsor:e.id==='patrocinio'&&e.minAge===30?true:undefined,visual:choice.visual??e.visual,club:c.club,choice:choice.label,headline:edition.headline??(recovery?injuryLabel(recovery.kind,recovery.severity)+' afasta o atleta':choiceHeadline(e,choice,false)),
 summary:(e.id===WAGE_DELAY||e.id===WAGE_REPLY?'Na história fictícia da carreira: ':'')+(edition.summary??summary)+exposure+(injury?' '+(medicalExplanation(recovery)||'O clube confirmou o início da recuperação.'):'')+
 (choice.habitShift?' Decisão registrada em Atleta → Perfil em campo.':''),
 tone,impacts,future,injury}
}
export function queueCareerNews(c:Career,stories:NewsOutcome[]):Career {
 const seen=new Set([...(c.newsArchive??[]),...(c.newsQueue??[]),...(c.pendingNews?[c.pendingNews]:[])].map(n=>n.id))
 const fresh=stories.filter(n=>{if(seen.has(n.id))return false;seen.add(n.id);return true})
 if(!fresh.length)return c
 const pending=c.pendingNews??fresh[0]
 const rest=[...(c.newsQueue??[]),...(c.pendingNews?fresh:fresh.slice(1))].slice(0,8)
 return {...c,pendingNews:pending,newsQueue:rest.length?rest:undefined,newsArchive:[...(c.newsArchive??[]),...fresh].slice(-NEWS_LIMIT)}
}
// A Central pede a próxima edição; consumidores legados podem dispensar o bloco todo.
function queueSeasonEditions(c:Career,report:SeasonReport,callBefore?:Career):Career{
 const call=nationalCallNews(c,report)
 const award=seasonAwardNews(c,report)
 const base=pressMeta(c,c,report.season,'season')
 const nationalPress=callBefore?pressMeta(callBefore,c,report.season):base
 const stories=[call&&{...call,press:{...nationalPress,country:report.nationalTeam??c.boundNationalTeam??nationalPress.country}},award&&{...award,press:base}].filter((story):story is NonNullable<typeof story>=>!!story)
 return queueCareerNews(c,stories)
}
export function acknowledgeNews(c:Career,showNextEdition=false):Career{
 if(!c.pendingNews&&!c.newsQueue?.length)return c
 const [next,...rest]=showNextEdition?(c.newsQueue??[]):[]
 return {...c,pendingNews:next,newsQueue:rest.length?rest:undefined}
}

const agentName=(c:Career)=>representativeLabel(c.agent,c.renownedAgentId)||'Seu empresário'
/** As cenas do agente substituem decisões comuns, sem acrescentar passos. */
export function agentEvent(c:Career):Event|null{
 if(!c.agent||c.phase<3||c.completed)return null
 const span=totalSteps(c)
 const checkpoints=[Math.floor(span*.4),Math.floor(span*.72)]
 if(c.dilemmaVersion===1){
  const spread=random(seedHash(c.seed+'|empresario'))
  const first=checkpoints[0]+Math.floor(spread()*3)-1
  const second=checkpoints[1]+Math.floor(spread()*3)-1
  const allowFirst=spread()<.66||(c.agentTrust??55)<40
  const allowSecond=spread()<.55||(c.agentConflicts??0)>0||(c.agentTrust??55)<45
  if((c.phase!==first||!allowFirst)&&(c.phase!==second||!allowSecond))return null
  checkpoints[0]=first;checkpoints[1]=second
 }
 if(!checkpoints.includes(c.phase))return null
 if(c.phase===checkpoints[0])return {id:'agente-publicidade',title:'Proposta arriscada nos bastidores',
   story:agentName(c)+' trouxe uma publicidade tentadora, mas o treinador teme distrações.',
   choices:[
    C('Aceitar contatos','Mais exposição e pressão.',{reputacao:6,fisico:-3,mental:-3},c.agent==='renomado'?8000:4000,.06),
    C('Negociar com cautela','Fortalecer a confiança e perder parte do alcance.',{mental:4,disciplina:3,reputacao:-2}),
    C('Ouvir o treinador','Mais confiança do clube, menos oportunidades comerciais.',{disciplina:5,familia:2,reputacao:-3})
   ]}
 return {id:'agente-conflito',title:'A relação com seu empresário está em jogo',
   story:agentName(c)+' quer definir o futuro. Outro agente promete mais contatos, mas pode abalar laços antigos.',
   choices:[
    C('Continuar com o empresário','Preservar a relação, mas limitar novidades.',{familia:4,mental:3,reputacao:-2}),
    C('Cobrar resultados','Pressão por propostas melhores.',{reputacao:4,mental:-3,disciplina:-2}),
    C('Trocar de representante','Novas possibilidades e ruptura com o passado.',{reputacao:3,familia:-5,mental:2})
   ]}
}
export function dilemmaTheme(id:string):DilemmaTheme|undefined{
 const authored=DILEMMA_BY_ID.get(id)?.theme??contextualEventTheme(id)??storyLifeTheme(id)
 if(authored)return authored
 if(id.startsWith('dil-familia-')||/familia|casamento|saudade|vida-modelo/.test(id))return 'familia'
 if(id.startsWith('dil-vestiario-')||/treinador|vestiario|titular/.test(id))return 'vestiario'
 if(id===WAGE_REPLY||/patrocinio|agente|transferencia|emprestimo/.test(id))return 'contrato'
 if(/convite|polemica|noitada/.test(id))return 'amizades'
 if(lockerMedicineId(id)||id.startsWith('story-campo-')||id.startsWith('fut-')||/treino|lesao|derby|selecao/.test(id))return 'campo'
}
function nextDilemma(c:Career):Event|undefined{
 const salary=salaryFollowup(c)
 if(salary)return salary
 const ripple=peopleFollowup(c)
 if(ripple)return ripple
 const followup=c.lockerMedicine?.stage==='followup'&&!activeRecovery(c)?lockerMedicineEvent(c,c.phase,false):undefined
 if(followup)return followup
 const medical=medicalReturnEvent(c)
 if(medical)return medical
 const reply=c.varietyVersion?podcastReplyFor(c):undefined
 if(reply)return reply
 const guaranteedQuick=guaranteedQuickMoment(c)
 if(guaranteedQuick)return guaranteedQuick
 const locker=lockerMedicineEvent(c,c.phase,totalSteps(c)-c.phase>1)
 if(locker)return locker
 const boot=c.varietyVersion?bootSponsorshipEvent(c):undefined
 const dueBoot=boot&&(c.phase===0||(c.phase+c.seed%4)%4===0)
 const rapidMix=c.mode==='rapido'&&c.decisionLimit===17&&c.storyPackVersion===1&&c.phase>=3&&c.phase<=15
 if(dueBoot&&!rapidMix)return boot
 const used=new Set(c.history.map(e=>e.title))
 const seen=new Set((c.newsArchive??[]).map(e=>e.eventId))
 const remaining=totalSteps(c)-c.phase
 const crosses=Math.floor((c.phase+1)*17/totalSteps(c))>c.year
 const ready=(e:Event)=>!used.has(e.title)&&!seen.has(e.id)&&c.age>=(e.minAge??0)&&c.age<=(e.maxAge??99)&&
   (e.id!=='lesao'||!healthCalendarEnabled(c)&&!activeRecovery(c))&&
   (e.id!=='vida-modelo'||!c.relationship||c.relationship==='solteiro')&&
   (e.id!=='vida-casamento'||(!c.life&&c.relationship==='namorando'))
 const classic=[...EVENTS,...VARIED_EVENTS].filter(e=>ready(e)&&fitsTrajectory(e,c)&&chronologyStageAllows(c,e))
 // Reserve an early decision for the first domestic contract scene. Older saves and
 // players who already signed abroad don't start this early-career milestone retroactively.
 if(c.chronologyVersion!==1&&c.phase>0&&c.year===1&&c.startAge!==undefined&&(c.age>=18||c.seed%3===0)&&c.earlyForeignDecision!=='signed'&&
   (c.clubPath?.length??1)===1){
  const contract=classic.find(e=>e.id==='primeiro-contrato')
  if(contract)return contract
 }
 const rng=random(seedHash(c.seed+'|dilemas|'+c.phase+'|'+c.club))
 const pick=<T,>(pool:T[])=>pool[Math.floor(rng()*pool.length)]
 const lastFootball=(c.newsArchive??[]).slice().reverse().find(n=>n.eventId.startsWith('fut-'))
 const lastFootballPhase=lastFootball?Number(lastFootball.id.split('-').at(-1)):undefined
 const sinceFootball=lastFootballPhase===undefined?Infinity:c.phase-lastFootballPhase
 const football=!c.footballPlan&&sinceFootball>=3?eligibleFootballEvents(c,e=>e.id!=='fut-ultima-etapa'&&ready(e)):[]
 const pickFootball=()=>{
   const byPosition=football.filter(e=>e.roles)
   const general=football.filter(e=>!e.roles)
   return pick(byPosition.length&&(!general.length||rng()<.68)?byPosition:general)
 }
 const expanded=c.varietyVersion===1
 const podcast=expanded&&remaining>1&&c.year>=2?podcastInviteFor(c):undefined
 if(podcast&&!rapidMix)return podcast
 const varietySlot=expanded&&c.phase>0&&rng()<(c.mode==='rapido' ? .52:c.mode==='lenda' ? .78:.64)
 if(c.year<2){
  if(varietySlot){const variation=drawCareerVariety(c,'base','regular');if(variation)return variation}
  const base=classic.filter(e=>['peneira','titular','estudos'].includes(e.id)||e.id.startsWith('base-')||e.id.startsWith('var-base-'))
  const additional=DILEMMAS.filter(e=>!e.quick&&e.id!==WAGE_DELAY&&ready(e)&&(e.when?.(c)??true)&&!(e.choices.some(x=>x.thread)&&remaining<4))
  return pick(base.length?[...base,...additional.filter(e=>e.minAge===undefined||e.minAge<=17),...football]:[...additional,...football])
 }
 // Empréstimo pode acabar nesta própria temporada; o dilema precisa sair enquanto o vínculo existe.
 const loan=DILEMMA_BY_ID.get('dil-emprestimo-pai')
 if(loan&&c.loanParentClub&&ready(loan)&&(loan.when?.(c)??true)&&rng()<.55)return loan
 const sponsors=classic.find(e=>e.id==='patrocinio')
 if(sponsors&&c.phase>=2+c.seed%3)return sponsors
 const firstFootballDue=lastFootballPhase===undefined&&c.phase>=5&&(c.seasonHistory?.length??0)>=3
 if(rapidMix){
  // No Rápido, a primeira escolha de campo fica protegida. Uma polêmica pode ocupar
  // o espaço de um convite de podcast ainda não aceito ou de uma nova oferta de chuteira.
  const priorityFootball=firstFootballDue&&football.length?pickFootball():undefined
  if(priorityFootball)return priorityFootball
  const controversy=rapidPersonalControversy(c,[...classic,...storyLifeEligible(c,ready),
   ...LIFE_DILEMMAS.filter(e=>ready(e)&&(e.when?.(c)??true))])
  if(controversy)return controversy
  if(dueBoot)return boot
  if(podcast)return podcast
 }
 if(c.age>=18){
  const special=agentEvent(c)
  if(special)return special
  const quick=quickMoment(c)
  if(quick)return quick
 }
 // Reserva espaço para futebol sem atropelar patrocínio, empréstimos e desdobramentos ativos.
 const footballSlot=(c.phase+(c.seed>>>0)%3)%3===0
 if(football.length&&(footballSlot||firstFootballDue||(lastFootballPhase!==undefined&&sinceFootball>=4))){
   const pick=pickFootball()
   if(pick)return pick
 }
 const scheduled=c.storyPackVersion===1?pickScheduledStory(c,totalSteps(c),candidateStories(c)):undefined
 if(scheduled)return scheduled
 // Club-specific scenes recur at varied points, without replacing the football-plan cadence.
 const contextualSlot=seedHash(c.seed+'|contexto|'+c.phase+'|'+c.club)%100
 const personalMoment=lifestyleMoment(c,ready)
 if(personalMoment)return personalMoment
 if(varietySlot){const variation=drawCareerVariety(c,'carreira','regular');if(variation)return variation}
 const recentContext=(c.newsArchive??[]).slice(-4).filter(n=>n.eventId.startsWith('ctx-'))
 const contextThreshold=recentContext.length>=2?23:58
 if(c.age>=18&&contextualSlot<contextThreshold){
   const contextual=selectContextualEvent(c)
   if(contextual)return contextual
 }
 const recent=(c.newsArchive??[]).slice(-5).map(e=>dilemmaTheme(e.eventId)).filter(Boolean)
 const common=DILEMMAS.filter(e=>!e.quick&&!e.followup&&ready(e)&&(e.when?.(c)??true)&&
   (e.id!==WAGE_DELAY||(!c.wageArrears&&remaining>=4&&crosses&&!!c.monthlySalary))&&
   !(e.choices.some(x=>x.thread&&(remaining<4||c.storyThreads?.[x.thread]))))
 const tailored=common.filter(e=>!recent.slice(-2).includes(e.theme))
 const sameTheme=(e:Event)=>dilemmaTheme(e.id)===recent.at(-1)
 const classicPool=classic.filter(e=>!sameTheme(e)&&e.id!=='patrocinio'&&e.id!=='peneira')
 const selected:Event|undefined=common.length&&(!classicPool.length||rng()<.78||!recent.length)
   ?pick(tailored.length?tailored:common)
   :pick(classicPool.length?classicPool:classic.filter(e=>e.id!=='peneira'))??pick(common)
 // A rotina entra nas folgas entre histórias, sem substituir decisões que iniciam arcos.
 if(selected&&(selected.id===WAGE_DELAY||selected.choices.some(x=>x.thread)))return selected
 return trainingMoment(c,ready)??selected
}
function storyForClub(c:Career,e:Event){
 // Dating is not gated by fame. The glamour of the encounter is.
 if(e.id==='vida-modelo'&&!canGetCelebrityInvite(c))
  return 'Você reencontrou uma pessoa da sua cidade que conhece desde antes do futebol. Vocês querem conversar sobre começar um relacionamento sem atropelar a rotina do clube.'
 if(e.id==='imagem-campanha'&&!canGetCelebrityInvite(c))
  return 'Uma revista regional quer contar sua trajetória. A equipe pode fazer a foto de capa hoje à noite ou esperar o fim da rodada.'
 return e.story
}
export function currentEvent(c: Career,skipConduct=false,replayEventId?:string,skipPrivateSocial=false): Event {
  if(firstContractDue(c)){
    const event=EVENTS.find(e=>e.id===FIRST_PRO_CONTRACT)!
    return {...event,category:'campo',
     story:'Antes de negociar uma transferência, você vai assinar seu primeiro vínculo com o elenco profissional do '+c.club+'. Seu representante pode pedir metas melhores ou combinar um plano técnico para a estreia.',
     choices:[
      {...event.choices[0],label:'Assinar e começar a transição'},
      {...event.choices[1],label:'Assinar com bônus por metas'},
      {...event.choices[2],label:'Assinar com plano de desenvolvimento'},
     ].map(tradeoff)}
  }

  if(!skipConduct&&c.mode!=='rapido'){
   const conduct=conductEventFor(c,'normal')
   if(conduct)return conduct
   const social=!skipPrivateSocial&&(privateSocialFollowUp(c)??privateSocialInvite(c))
   if(social)return social
  }
  const finalQuick=totalSteps(c)-c.phase===1?guaranteedQuickMoment(c):undefined
  if(finalQuick)return {...finalQuick,choices:finalQuick.choices.map(tradeoff)}
  if(c.mode!=='rapido'&&c.phase>0&&!activeRecovery(c)){
    const owedMedical=medicalReturnEvent(c)
    if(owedMedical)return {...owedMedical,choices:owedMedical.choices.map(tradeoff)}
    const newRole=!skipPrivateSocial&&veteranRoleEvent(c)
    if(newRole)return newRole
    const arc=seasonArcEvent(c,'long');if(arc&&(!replayEventId||arc.id===replayEventId))return arc
  }
  if(c.dilemmaVersion===1){
   const event=nextDilemma(c)
   if(event){
    if(c.mode!=='rapido'&&c.year>=2&&c.phase%3===1&&event.category==='pessoal'&&!event.quick){
     const publicEvent=celebrityEventFor(c,'principal-'+c.phase)
     const linked=publicEvent?.id!=='celebridade-campanha-sem-atalho'&&publicEvent||lifeEventFor(c,'principal-'+c.phase)
     if(linked&&(!replayEventId||linked.id===replayEventId))return linked
    }
    const commercial=sponsorCommercialWindow(event,c,replayEventId==='patrocinio')
    if(commercial)return commercial
    const kind=event.id==='lesao'?injuryKind(c):undefined
    return {...event,injuryKind:kind,story:kind?INJURY_PROFILES[kind].diagnosis+' O departamento médico confirmou o diagnóstico. Como vai lidar com a recuperação?':storyForClub(c,event),choices:(event.id==='patrocinio'?publicSponsorsOffered(c,sponsorshipChoices(c.seed,c.varietyVersion===1)):kind?medicalDiagnosisChoices(c,{gamesRemaining:INJURY_PROFILES[kind].games,overallPenalty:INJURY_PROFILES[kind].overall}):event.choices).map(tradeoff)}
   }
  }
  const requiredQuick=guaranteedQuickMoment(c)
  if(requiredQuick)return {...requiredQuick,choices:requiredQuick.choices.map(tradeoff)}
  const medical=medicalReturnEvent(c)
  if(medical)return {...medical,choices:medical.choices.map(tradeoff)}
  const locker=lockerMedicineEvent(c,c.phase,totalSteps(c)-c.phase>1)
  if(locker)return locker
  const custom=agentEvent(c)
  if(custom)return custom
  const quick=quickMoment(c)
  if(quick)return {...quick,choices:quick.choices.map(tradeoff)}
  const eligible=[...EVENTS,...VARIED_EVENTS].filter(e=>
    fitsTrajectory(e,c)&&chronologyStageAllows(c,e)&&
    (e.id!=='lesao'||!healthCalendarEnabled(c)&&!activeRecovery(c))&&
    (e.id!=='vida-modelo'||!c.relationship||c.relationship==='solteiro')&&
    (e.id!=='vida-casamento'||(!c.life&&c.relationship==='namorando'))&&
    (e.minAge===undefined||c.age>=e.minAge)&&(e.maxAge===undefined||c.age<=e.maxAge))
  // Cada temporada alterna o tipo de dilema e reutiliza apenas eventos elegíveis.
  const used=new Set(c.history.filter(h=>h.title).map(h=>h.title))
  const fresh=eligible.filter(e=>!used.has(e.title))
  const prepare=(event:Event):Event=>{
    if(event.id==='investimento'){
     const current=careerClub(c)
     const price=salaryScaledPrice(c.monthlySalary??current?.salary??2_500,MARKET_BALANCE.lifestyle.carMonths)
     event={...event,choices:event.choices.flatMap(x=>x.label==='Comprar carro de luxo'?
      (price<=c.money?[{...x,description:x.description+' Custo: '+compactTransferMoney(price)+'.',money:-price}]:[]):[x])}
    }
    const commercial=sponsorCommercialWindow(event,c,replayEventId==='patrocinio')
    if(commercial)return commercial
    const kind=event.id==='lesao'?injuryKind(c):undefined
    return {...event,injuryKind:kind,
      story:kind?INJURY_PROFILES[kind].diagnosis+' O departamento médico confirmou o diagnóstico. Como você vai lidar com a recuperação?':storyForClub(c,event),
      choices:(event.id==='patrocinio'?publicSponsorsOffered(c,sponsorshipChoices(c.seed,c.varietyVersion===1)):kind?medicalDiagnosisChoices(c,{gamesRemaining:INJURY_PROFILES[kind].games,overallPenalty:INJURY_PROFILES[kind].overall}):event.choices).map(tradeoff)}
  }
  const milestones=[
    [2,'patrocinio'],[3,'noitada'],[4,'polemica-drogas'],
    [5,'lesao'],[8,'polemica-apostas'],[6,'vida-modelo'],[7,'vida-casamento'],
  ] as const
  if(c.phase===0){
    const debut=fresh.find(e=>e.id==='peneira')
    if(debut)return prepare(debut)
  }
  if(c.year<2){
    const base=fresh.filter(e=>e.id==='titular'||e.id.startsWith('base-'))
    const pool=fresh.filter(e=>e.id.startsWith('var-base-'))
    const r=random(seedHash(c.seed+'|base-variety|'+c.phase))
    if(pool.length&&(!base.length||r()<.68))return prepare(pool[Math.floor(r()*pool.length)])
    if(base.length)return prepare(base[seedHash(c.seed+'|base|'+c.phase)%base.length])
  }
  const unlocked=milestones.filter(([year])=>c.year>=year)
  const featured=[...unlocked.filter(([year])=>year===c.year),...unlocked.filter(([year])=>year<c.year)]
    .map(([,id])=>fresh.find(e=>e.id===id)).find(Boolean)
  if(featured)return prepare(featured)
  if(c.decisionLimit===undefined){
    const season=Math.min(16,Math.floor(c.phase*17/totalSteps(c)))
    const planned=fresh.find(e=>e.id===SEASON_STORY[season])
    if(planned)return prepare(planned)
  }
  const type=(['campo','pessoal','imagem'] as const)[(c.year+c.phase+c.seed%3)%3]
  const themed=fresh.filter(e=>e.category===type)
  const pool=themed.length?themed:fresh.length?fresh:eligible
  const r=random(c.seed^Math.imul(c.phase+1,0x9e3779b1))
  // Give applicable position/trajectory events extra weight without forcing them.
  const personal=pool.filter(e=>'route' in e && e.route)
  const varied=pool.filter(e=>e.id.startsWith('var-'))
  const draw=personal.length&&r()<.30?personal:varied.length&&r()<.78?varied:pool
  return prepare(draw[Math.floor(r()*draw.length)])
}
export function outcome(c: Career) {
  const s=c.stats
  const score=s.talento*.34+s.fisico*.20+s.mental*.19+s.disciplina*.14+s.reputacao*.13 + c.trophies*1.1 + Math.min(12,c.fame/15)
  if(c.injuries>=8 || s.disciplina<=12) return 'Promessa desperdiçada'
  if(score>=95 && c.trophies>=8) return 'Lenda mundial'
  if(score>=76 && c.trophies>=4) return 'Ídolo do futebol'
  if(c.money>=800000 && s.mental>=52) return 'Milionário e estrategista'
  if(score>=55) return 'Profissional respeitado'
  return 'Guerreiro dos gramados'
}
const isMarketLoan=(offer:Offer)=>offer.kind==='loan'||offer.id.startsWith('loan:')
function canOfferLoan(c:Career,season:number,offer?:Pick<Offer,'seasons'>){
 return !c.loanParentClub&&!c.loanParentClubId&&c.contractUntilSeason!==undefined&&
  c.contractUntilSeason>=Math.max(season,c.year)+loanTerm(offer??{})
}
/** Oculta apenas ofertas antigas de empréstimo que já não têm vínculo de origem. */
export function eligibleMarketOffers(c:Career):Offer[]{
 const market=c.pendingMarket
 if(!market)return []
 return market.offers.filter(offer=>!isMarketLoan(offer)||canOfferLoan(c,market.season,offer)).map(offer=>
  keepsVeteranDeal(c,market.season)&&offer.isStay&&!market.storyContract&&!market.loanBuyout?
   {...offer,salary:c.monthlySalary??offer.salary,seasons:c.contractUntilSeason!-market.season,bonus:0,releaseClause:c.releaseClause,
    interest:'O contrato atual continua válido. Ficar preserva o salário, a multa e o prazo; não é uma renovação.'}:offer)
}

// As propostas são reproduzíveis a partir do seed salvo.
export function generateMarket(c: Career, summary: SeasonSummary, options?:{domesticOnly?:boolean;noLoans?:boolean;released?:boolean;dismissal?:RapidDismissal;conductDismissal?:true;voluntaryRelease?:VoluntaryRelease}): Market {
  const withoutClub=!!(options?.dismissal||options?.conductDismissal||options?.voluntaryRelease)
  const rng=random((c.seed^Math.imul(summary.season,0x85ebca6b))>>>0)
  const current=careerClub(c)
  const country=current?.country||'Brasil'
  const level=c.level||current?.tier||1
  const profile=marketProfile(c,summary)
  const {overall,form}=profile
  const veteran=c.age>=MARKET_BALANCE.contracts.veteranAge
  const recruiting=recruitingProfile(profile)
  const agency=c.agent==='renomado'&&(c.agentTrust??55)>=40?5:0
  const strength=recruitmentScore(profile)+agency*.4
  const canPlayAbroad=canRecruitAbroad(profile)
  const brazilian=(c.nationality??country)==='Brasil'
  const available=clubsInCareer(c.brazilDivisions).filter(cl=>cl.id!==c.clubId&&cl.name!==c.club)
  const local=available.filter(cl=>cl.country===country)
  const publicity=celebrityScouting(c)
  const pool=available.filter(cl=>{
   if(publicity.eliteBlocked&&cl.tier>=5)return false
   if(!clubCanRecruit(cl,profile,level))return false
   if(cl.country===country)return true
   if(options?.domesticOnly)return false
   if(veteran&&brazilian&&cl.country==='Brasil')return true
   if(!canPlayAbroad)return false
   const market=transferMarket(cl)
   if(veteran&&['saudita','catar','emirados'].includes(market)&&cl.tier>=4&&!recruiting.featured)return false
   return true
  })
  const maxTier=Math.max(1,...pool.map(cl=>cl.tier))
  const preferredTier=Math.min(maxTier,veteran&&!recruiting.featured?3:6,Math.max(2,level+1))
  const named=c.agent==='renomado'?renownedAgentById(c.renownedAgentId):undefined
  const score=(cl:(typeof CLUBS)[number])=>
    renownedMarketPreference(named?.id,cl,country,level)+(cl.country===country?9:0)-Math.abs(cl.tier-preferredTier)*10+
    (hashOffer(c.seed,summary.season,cl.id)%29)
  const transferCap=Math.min(3,Math.max(1,level))
  const budgetOrder=(a:(typeof CLUBS)[number],b:(typeof CLUBS)[number])=>a.tier-b.tier||score(b)-score(a)||a.id.localeCompare(b.id)
  // Sem vínculo: clubes acessíveis da liga/país atual, depois do país do atleta, depois alternativas.
  const releasedEligible=(cl:Club)=>cl.tier<=transferCap&&(cl.tier<=2||clubCanRecruit(cl,profile,level))
  const releasedPool=withoutClub?[
    ...local.filter(releasedEligible).sort(budgetOrder),
    ...available.filter(cl=>cl.country!==country&&cl.country===c.nationality&&releasedEligible(cl)).sort(budgetOrder),
    ...available.filter(cl=>cl.country!==country&&cl.country!==c.nationality&&releasedEligible(cl)).sort(budgetOrder),
  ]:[]
  const sorted=[...pool].sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))
  const shortlist:typeof CLUBS=[]
  const add=(eligible:(cl:(typeof CLUBS)[number])=>boolean)=>{
   const next=sorted.find(cl=>!shortlist.includes(cl)&&eligible(cl))
   if(next)shortlist.push(next)
  }
  if(named?.focus==='international'&&canPlayAbroad)add(cl=>cl.country!==country)
  add(cl=>veteran&&brazilian?cl.country==='Brasil':cl.country===country)
  if(veteran&&canPlayAbroad){
   // A ordem dos países do Golfo varia com a carreira, sem obrigar todos os
   // veteranos a receberem oferta de um clube grande nem repetir o clube atual.
   const rotation=(hashOffer(c.seed,summary.season,'golfo')%3)
   const gulf=['saudita','catar','emirados']
   for(let i=0;i<3;i++){
    const before=shortlist.length
    add(cl=>transferMarket(cl)===gulf[(rotation+i)%3])
    if(shortlist.length>before)break
   }
   add(cl=>transferMarket(cl)==='mls')
   add(cl=>transferMarket(cl)==='asia')
  }else if(canPlayAbroad){
   add(cl=>cl.country!==country&&(cl.tier>=preferredTier||transferMarket(cl)==='asia'))
  }
  add(cl=>cl.tier>preferredTier||cl.country!==country)
  shortlist.push(...sorted.filter(cl=>!shortlist.includes(cl)))
  const baseSalary=Math.max(1500,Math.round(c.monthlySalary||current?.salary||2500))
  const agencyMultiplier=c.agent==='renomado'?(named?.multiplier??MARKET_BALANCE.contracts.agencyPremium):c.agent==='mae'?.95:isFamilyAgent(c.agent)?.96:1.02
  const valuation=careerMarketValue(c)
  const remaining=options?.released||withoutClub?0:Math.max(0,(c.contractUntilSeason??summary.season+1)-summary.season)
  const renewalTerms=current?quoteTransferTerms({club:current,profile,strength,remaining:0,valuation},()=>.5):undefined
  const preference=c.life?.contractPreference
  const keep=remaining>0&&keepsVeteranDeal(c,summary.season)
  const renewal=quoteRenewalSalary(baseSalary,current,profile,strength,rng,veteran?!keep:remaining===0)
  const standing=veteran?veteranRenewalStanding(profile):undefined
  const veteranRole:OfferRole|undefined=standing==='destaque'?'Para o time titular':standing==='regular'?'Disputa por vaga':standing==='rotacao'?'Opção de elenco':undefined
  const veteranInterestCopy=standing==='destaque'?'Os minutos e o rendimento da última temporada sustentam a nova oferta. A diretoria quer manter você entre os titulares.':
   standing==='regular'?'O clube oferece um contrato curto após avaliar sua minutagem, rendimento e espaço no elenco.':
   'A comissão projeta menos minutos. A diretoria oferece um contrato curto para compor o elenco.'
  const betterRenewal=!veteran&&preference==='requestRaise'&&(c.coachTrust??50)>=68&&(summary.minutes??0)>=1_200
  const offers:Offer[]=[{
    id:'stay',club:c.club,country,league:current?.league||'Brasileirão',level,
    isStay:true,kind:'stay',
    seasons:keep?remaining:veteran?(standing==='destaque'&&c.age<=36?2:1):Math.max(2,remaining,c.veteranExtension!==false&&[3,7,11].includes(summary.season)?4:0),
    ...renewalTerms,fee:0,...(keep?{releaseClause:c.releaseClause}:veteranRole?{projectedRole:veteranRole}:{}),
    interest:keep?'O contrato atual continua válido. Ficar preserva o salário, a multa e o prazo; não é uma renovação.':veteran?veteranInterestCopy:betterRenewal?'O representante negociou um aumento com base na minutagem e na confiança do técnico.':
     preference==='requestRaise'?'O clube ouviu o pedido, mas não aceitou o aumento.':'O clube quer manter você no elenco.',
    salary:keep?c.monthlySalary??baseSalary:betterRenewal?roundTransferQuote(renewal*1.10,country,'monthly'):renewal,bonus:0,
  }]
  const slots=veteran?4:summary.season%4===0?2:3
  const loanClub=!options?.noLoans&&!options?.released&&!withoutClub&&canOfferLoan(c,summary.season)&&summary.season%2===1&&!veteran
    ? shortlist.slice(1).find(cl=>cl.country===country&&cl.tier<=level) : undefined
  const targets:Club[]=[]
  let upgrades=0
  for(const candidate of options?.voluntaryRelease?[...new Set([...shortlist,...releasedPool])]:withoutClub?releasedPool:shortlist){
   if(candidate===loanClub)continue
   if(targets.length>=(withoutClub?MARKET_BALANCE.scouting.dismissSlots:slots-Number(!!loanClub)))break
   if(candidate.tier>level){
    if(upgrades>=MARKET_BALANCE.scouting.regularUpwardSlots||belowRecruitingConfidence(profile))continue
    upgrades++
   }
   targets.push(candidate)
  }
  for(const club of targets){
    const projectedRole=marketRole(club,profile)
    const dp=transferMarket(club)==='mls'&&recruiting.featured&&
      (overall>=83||profile.fame>=8||profile.caps>=10)&&hashOffer(c.seed,summary.season,club.id+'dp')%3!==0
    const interest=veteranInterest(club,profile,dp,club.country!==country)??(
      club.country!==country?'Olheiros acompanharam seu desempenho em outra liga.':
      form>=14?'O clube fez contato depois da sua última temporada.':
      veteran?'A diretoria busca experiência para o elenco.':'A comissão indica você para reforçar o elenco.')
    const quote=quoteTransferTerms({club,profile,strength,remaining,valuation,agencyMultiplier,dp,role:projectedRole},rng)
    offers.push({
      id:club.id,club:club.name,country:club.country,league:club.league,level:club.tier,
      ...quote,fee:withoutClub?0:activeFeeCeiling(c,quote.fee,remaining),isStay:false,kind:'transfer',
      seasons:veteran?1+Number(c.age<38&&rng()>.6):2+Math.floor(rng()*3),
      projectedRole,interest:withoutClub?'O clube aceita contratar você sem taxa de transferência.':interest,
    })
  }
  if(loanClub)offers.push({
    id:'loan:'+loanClub.id,club:loanClub.name,country:loanClub.country,league:loanClub.league,level:loanClub.tier,
    salary:baseSalary,bonus:0,isStay:false,kind:'loan',seasons:1,fee:0,
    projectedRole:'Disputa por vaga',interest:'O clube quer dar rodagem a você por uma temporada.',
  })
  if(withoutClub)return {season:summary.season,summary,offers:offers.filter(offer=>!offer.isStay&&offer.kind==='transfer'),
    dismissal:options?.dismissal,conductDismissal:options?.conductDismissal,voluntaryRelease:options?.voluntaryRelease}
  if(preference==='refuseRenewal'&&offers.some(o=>!o.isStay&&o.kind==='transfer'))
   return remaining>0?{season:summary.season,summary,offers}:{season:summary.season,summary,offers:offers.filter(o=>!o.isStay),declinedRenewal:true}
  return {season:summary.season,summary,offers}
}
// Abre propostas após aplicar a escolha e, quando houver, fechar o calendário.
export function openContractChoiceMarket(c:Career,event:Event,choice:Choice):Career{
 if(!marketOpenForProfessional(c))return c
 const action=choice.contractAction
 if(!action||c.completed||c.pendingMarket?.storyContract||c.pendingMarket?.dismissal||c.pendingMarket?.conductDismissal||c.pendingMarket?.voluntaryRelease||c.pendingMarket?.loanBuyout||c.loanParentClub||c.age>=MAX_RETIREMENT_AGE)return c
 const recent=c.seasonHistory?.at(-1)
 const summary=recent?.club===c.club?{...recent,season:Math.max(1,c.year)}:
  {season:Math.max(1,c.year),club:c.club,age:c.age,matches:0,goals:0,assists:0,champion:false,salary:0}
 const source=generateMarket(c,summary,{domesticOnly:isContractLoan(action),noLoans:true,released:action==='rescindir'})
 const blockedLoan=isContractLoan(action)&&!canOfferLoan(c,summary.season)
 const market=blockedLoan?undefined:buildStoryMarket(c,source,action)
 const copy=contractMarketCopy[action]
 const pending=c.pendingNews?.eventId===event.id?c.pendingNews:undefined
 const fanAffinity=clamp((c.fanAffinity??50)+copy.fanShift)
 const opening=market?' Compare as propostas após a matéria. Nenhuma mudança foi confirmada.':blockedLoan?
  ' Sem vínculo vigente para a próxima temporada, não foi possível negociar um empréstimo.':' Nenhum clube fez proposta por enquanto.'
 const beforeFans=pending?.press?.impacts?.find(impact=>impact.key==='fans')?.before??c.fanAffinity??50
 const fans:PressImpact={key:'fans',label:'Relação com a torcida',before:beforeFans,after:fanAffinity,
  delta:fanAffinity-beforeFans,unit:'pts',direction:fanAffinity>=beforeFans?'up':'down'}
 const news=pending?{...pending,future:(pending.future+opening).slice(0,349),press:pending.press?{
  ...pending.press,impacts:[...(pending.press.impacts??[]).filter(impact=>impact.key!=='fans'),...(fans.delta?[fans]:[])],
 }:undefined}:undefined
 const next:Career={...c,fanAffinity,pendingMarket:market??c.pendingMarket}
 return news?{...next,pendingNews:news,newsArchive:next.newsArchive?.map(item=>item.id===news.id?news:item)}:next
}

function marketPotential(c:Career){
 return (c as Career&{evolution?:{potential?:number}}).evolution?.potential
}
function activeFeeCeiling(c:Career,fee:number,remaining:number){
 const clause=(c as Career&{releaseClause?:number}).releaseClause
 return remaining>0&&clause!==undefined&&clause>0?Math.min(fee,clause):fee
}
function marketProfile(c:Career,summary:Pick<SeasonSummary,'matches'|'goals'|'assists'|'minutes'|'champion'> &
 Partial<Pick<SeasonSummary,'clubMatches'|'starts'|'season'|'club'>>,overrideForm?:number):MarketPlayerProfile{
 const form=overrideForm??clamp((summary.goals+summary.assists)/Math.max(1,summary.matches)*18+
  Math.min(6,summary.matches*.22)+(summary.champion?4:0)+(c.squadRole==='titular'?3:0),0,25)
 const life=lifeMatchModifiers(c)
 return {age:c.age,overall:playerOverall(c),potential:marketPotential(c),form:clamp(form+life.offer-celebrityScouting(c).penalty,0,25),matches:summary.matches,minutes:summary.minutes,
  clubMatches:summary.clubMatches,starts:summary.starts,
  averageRating:summary.club===c.club?c.seasonReports?.find(r=>r.season===summary.season)?.averageRating:undefined,
  goals:summary.goals,assists:summary.assists,trust:c.coachTrust,role:c.squadRole,prestige:prestigeRating(c),fame:fameRating(c),
  caps:c.nationalCaps??0,nationality:c.nationality}
}
function marketRole(club:Club,profile:MarketPlayerProfile):OfferRole{
 const tier=Math.max(1,Math.min(6,club.tier)) as keyof typeof MARKET_BALANCE.tiers
 const floor=MARKET_BALANCE.tiers[tier].overall
 const grade=profile.overall
 return grade>=floor+7&&(profile.trust??45)>=MARKET_BALANCE.scouting.lowTrust?'Para o time titular':
  grade>=floor+1?'Disputa por vaga':'Opção de elenco'
}
export function earnedFame(before:Career,requested:number,overall=playerOverall(before),tier=before.level,caps=before.nationalCaps??0){
 const ceiling=earnedFameCeiling(overall,tier,caps)
 // Old exposure can stay as recorded, but ordinary low-visibility events cannot push it further.
 return Math.max(0,requested<=before.fame?requested:Math.min(requested,Math.max(before.fame,ceiling)))
}
function seasonPublicity(before:Career,c:Career,summary:SeasonSummary,report:SeasonReport){
 const pos=positionInfo(c.position)
 const gain=seasonFameGain({overall:playerOverall(c),level:c.level,age:summary.age,matches:summary.matches,
  minutes:summary.minutes,goals:summary.goals,assists:summary.assists,
  expectedContribution:(pos.goals+pos.assists)*.65,titles:report.competitions.filter(x=>x.champion).length,calledUp:report.calledUp})
 return earnedFame(before,c.fame+gain,playerOverall(c),c.level,c.nationalCaps??0)
}
function hashOffer(seed:number,year:number,id:string){
  let h=(seed ^ Math.imul(year,0x9e3779b1))>>>0
  for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0
  return h
}
export const ROLE_CHOICES:{id:RoleChoice;label:string;description:string}[]=[
  {id:'reserva',label:'Aceitar o banco e aprender',description:'Ganha confiança aos poucos e ajuda o elenco. Menos minutos agora, mais disciplina.'},
  {id:'disputar',label:'Brigar por uma vaga',description:'Treinar, mostrar serviço e disputar espaço com os titulares.'},
  {id:'titular',label:'Pedir uma chance como titular',description:'Grande risco: o treinador só aceita se você já conquistou sua confiança.'},
  {id:'versatil',label:'Disputar em duas posições',description:'Mais portas para jogar, mas menos repetições na sua função principal.'},
  {id:'mentoria',label:'Treinar ao lado de um veterano',description:'Melhora a leitura e a disciplina. Você ganha confiança sem buscar holofotes.'},
  {id:'individual',label:'Pedir treino técnico individual',description:'A técnica avança mais rápido, mas a carga extra tira condição física.'},
]
export const roleName=(role?:SquadRole)=>role==='titular'?'Titular':role==='disputa'?'Disputando vaga':'Reserva'
type RoleContext=Pick<Career,'clubId'>&Partial<Pick<Career,'club'|'level'|'mode'|'decisionLimit'|'age'|'stats'|'brazilDivisions'>>
export function careerRoleThresholds(c:RoleContext){
 const {dispute,starter}=roleThresholds(careerClub(c))
 const {disputeExtra,starterExtra}=rapidCompetition(c,c.stats?athleticScore(c.stats)/100:.52,50,'reserva')
 return {dispute:dispute+disputeExtra,starter:starter+starterExtra}
}
const coachAdaptation=(previous:number|undefined,trust:number,role?:SquadRole)=>
 (previous===undefined?'inicial de '+trust+'/100':previous+' → '+trust+'/100')+
 '. O novo treinador avalia o elenco do zero. Papel inicial: '+roleName(role)+'.'
export const roleFromTrust=(trust:number,c:RoleContext):SquadRole=>{
 const {dispute,starter}=careerRoleThresholds(c)
 return trust>=starter?'titular':trust>=dispute?'disputa':'reserva'
}
/** Current club context, not a reconstruction of the coach's reason for an old match. */
export function lineupOverview(c:Career){
 const club=careerClub(c)
 const {dispute,starter}=careerRoleThresholds(c)
 const base=roleThresholds(club)
 const candidateTarget=c.coachTrust!==undefined&&c.coachTrust<dispute?dispute:starter
 const targetLabel=candidateTarget===dispute?'disputar minutos':'disputar a titularidade'
 const factors:{label:string;text:string}[]=[]
 const recovery=activeRecovery(c)
 const served=c.rivalSeason?.season===c.year+1?c.rivalSeason.firstHalf.suspensionGames??0:0
 const suspended=Math.max(0,fieldSuspendedGames(c,c.year+1)+conductSuspendedGames(c,c.year+1)-served)
 if(c.pendingRoleDecision)factors.push({label:'Papel em aberto',text:'A comissão ainda espera sua decisão sobre como buscar espaço.'})
 if(suspended)factors.push({label:'Suspensão',text:suspended+' '+(suspended===1?'jogo de punição a cumprir.':'jogos de punição a cumprir.')})
 if(recovery)factors.push({label:'Recuperação',text:injuryLabel(recovery.kind,recovery.severity)+'. '+(recovery.gamesRemaining>0?
  'Restam '+recovery.gamesRemaining+' '+(recovery.gamesRemaining===1?'jogo':'jogos')+' de recuperação.':'A carga da volta ainda pode limitar seus minutos.')})
 const fitness=c.evolution?.condition??c.stats.fisico
 factors.push({label:'Condição física',text:fitness+'/100. O condicionamento pesa nas chances de jogar, mas não define a escalação sozinho.'})
 const extra=starter-base.starter
 if(extra>0)factors.push({label:'Disputa no elenco',text:'Neste clube, o modelo do Rápido exige '+extra+' '+(extra===1?'ponto extra':'pontos extras')+' de confiança para a meta de titularidade.'})
 const last=c.seasonHistory?.at(-1)
 const spell=last?.clubSpells?.slice().reverse().find(s=>s.club===c.club)
 const usage=spell??(!last?.clubSpells?.length&&last?.club===c.club?last:undefined)
 if(last&&usage)factors.push({label:'Participação · temporada '+last.season,text:
  usage.matches+' '+(usage.matches===1?'jogo':'jogos')+('starts' in usage&&usage.starts!==undefined?' · '+usage.starts+' como titular':'')+
  (usage.minutes===undefined?'':' · '+usage.minutes+' min')+'.'})
 const nextStep=suspended?'Cumpra a suspensão e evite novas punições nas próximas decisões.':
  recovery?'Siga a orientação médica e prefira a volta gradual quando tiver essa escolha.':
  c.pendingRoleDecision?'Escolha como buscar espaço; disputar a vaga ou buscar mentoria trabalha a confiança.':
  fitness<50?'Prefira descanso ou treino leve quando disponível antes de aumentar a carga.':
  c.coachTrust!==undefined&&c.coachTrust<candidateTarget?'Em treinos e conversas com o técnico, procure opções que melhorem a confiança da comissão.':
  'Mantenha a preparação e aproveite os minutos que receber. A vaga não garante todos os jogos.'
 return {candidateTarget,targetLabel,factors,nextStep}
}
export function captaincyForChoice(c:Career,eventId:string,index:number):{captainClub:string|undefined;headline?:string;detail?:string}{
 if((!CAPTAIN_CONTEXT_IDS.has(eventId)&&eventId!==SPORTING_CAPTAIN_EVENT_ID)||index!==0||c.captainClub===c.club)return {captainClub:c.captainClub}
 const needed=Math.max(66,careerRoleThresholds(c).starter)
 if(c.age>=21&&c.squadRole==='titular'&&(c.coachTrust??0)>=needed&&c.stats.disciplina>=49){
  return {captainClub:c.club,headline:'Treinador entrega a braçadeira ao atleta',
   detail:'Com titularidade, disciplina e confiança da comissão, você virou capitão de '+c.club+'.'}
 }
 return {captainClub:c.captainClub,headline:'Treinador mantém a braçadeira com a liderança atual',
  detail:'A braçadeira ainda não mudou de mãos. Para conquistar a função, faça por onde como titular e ganhe a confiança da comissão.'}
}
const entryRolePaths={
 versatil:{trust:9,effects:{mental:4,disciplina:1,talento:-2},plan:'polivalencia',readiness:1,visual:'training',
  headline:'Atleta abre disputa em mais de uma posição',result:'Você dividiu o treino entre duas funções. A comissão ganhou alternativas para a escalação.',
  future:'Atuar em duas posições aumenta sua chance de entrar no próximo calendário, mas você perde técnica na posição principal.'},
 mentoria:{trust:11,effects:{disciplina:4,mental:3,reputacao:-2},readiness:3,visual:'career',
  headline:'Atleta busca mentoria de um veterano',result:'O veterano ajudou a entender ajustes do treinador. A comissão gostou da sua postura; a escolha teve pouca exposição.',
  future:'Você chega mais preparado para o próximo jogo sem pedir prioridade na escalação.'},
 individual:{trust:3,effects:{talento:6,fisico:-3,mental:1},readiness:-2,visual:'training',
  headline:'Atleta escolhe lapidar a técnica em trabalho individual',result:'As repetições melhoraram a técnica, mas a carga extra pesou nas pernas.',
  future:'Seu fundamento evolui; a preparação para o próximo jogo cai um pouco por conta do desgaste.'},
} satisfies Record<'versatil'|'mentoria'|'individual',{trust:number;effects:Choice['effects'];plan?:FootballPlan;readiness:number;visual:CareerVisual;headline:string;result:string;future:string}>

export function resolveRoleDecision(c:Career,choice:RoleChoice):Career {
  if(!c.pendingRoleDecision||c.completed||c.pendingFixture||c.pendingMarket)throw Error('Nenhuma decisão de titularidade pendente')
  const selected=ROLE_CHOICES.find(x=>x.id===choice)
  if(!selected)throw Error('Decisão de elenco inválida')
  const confidence=Math.max(0,Math.min(100,Math.round(c.coachTrust??28)))
  const ready=confidence>=careerRoleThresholds(c).starter-5 && c.stats.disciplina>=46 && c.stats.fisico>=48
  const path=choice==='reserva'||choice==='disputar'||choice==='titular'?undefined:entryRolePaths[choice]
  const change=path?.trust??(choice==='reserva'?7:choice==='disputar'?15:ready?13:-11)
  const trust=clamp(confidence+change)
  const role=choice==='reserva'?'reserva':roleFromTrust(trust,c)
  const stats={...c.stats}
  if(choice==='reserva'){stats.disciplina=clamp(stats.disciplina+2);stats.mental=clamp(stats.mental+1)}
  if(choice==='disputar'){stats.talento=clamp(stats.talento+2);stats.fisico=clamp(stats.fisico-1)}
  if(choice==='titular'&&!ready){stats.reputacao=clamp(stats.reputacao-3);stats.mental=clamp(stats.mental-2)}
  if(path)for(const stat of Object.keys(path.effects) as Stat[])stats[stat]=clamp(stats[stat]+((path.effects as Choice['effects'])[stat]??0))
  Object.assign(stats,limitVeteranGain(c,stats))
  const message=choice==='titular'&&!ready?'O treinador não concordou; sua confiança caiu.':
    role==='titular'?'Você conquistou a vaga entre os titulares!':
    role==='disputa'?'Você entrou na disputa por minutos.':'Você começará no banco de reservas.'
  const roleNews:NewsOutcome={id:c.seed+'-role-'+(c.roleDecisions||0),age:c.age,eventId:'treinador',club:c.club,choice:selected.label,visual:path?.visual,
    headline:path?.headline??(choice==='titular'&&!ready?'Treinador rejeita pedido de titularidade':role==='titular'?'Jovem conquista vaga entre os titulares':'Comissão técnica define novo papel do atleta'),
    summary:(path?path.result+' '+message:message+' O comportamento também será avaliado nas próximas partidas.'),
    tone:choice==='titular'&&!ready?'ruim':'mista',
    impacts:(Object.keys(stats) as Stat[]).filter(k=>stats[k]!==c.stats[k]).map(stat=>({stat,direction:(stats[stat]>c.stats[stat]?'up':'down') as 'up'|'down'})),
    future:path?.future??(role==='titular'?'A partir de agora você deve receber mais minutos, mas a cobrança será maior.':role==='disputa'?'A próxima oportunidade depende de rendimento e da confiança do treinador.':'Você terá menos minutos, porém mais tempo de adaptação.'),injury:false}
  return recordCareer(c,{...c,pendingNews:roleNews,newsArchive:[...(c.newsArchive||[]),roleNews].slice(-NEWS_LIMIT),previousOverall:playerOverall(c),coachTrust:trust,squadRole:role,stats,pendingRoleDecision:false,
    footballPlan:c.footballPlan??(path&&'plan' in path?path.plan:undefined),
    nextMatchReadiness:path?clamp((c.nextMatchReadiness??0)+path.readiness,-20,20):c.nextMatchReadiness,
    roleDecisions:(c.roleDecisions||0)+1,history:[...c.history,{
      age:c.age,title:'Conversa com o treinador',choice:selected.label,
      outcome:path?path.result+' '+message:message,
    }].slice(-120)})
}
export function resolveMarket(c:Career,offerId:string,request?:NegotiationRequest):Career {
  const market=c.pendingMarket
  if(!market||c.completed)throw new Error('Nenhuma janela de transferências aberta')
  const original=eligibleMarketOffers(c).find(x=>x.id===offerId)
  const offer=original&&request?negotiatedContract(c,original,request):original
  if(!offer||(market.dismissal||market.conductDismissal||market.voluntaryRelease)&&(offer.isStay||offer.kind!=='transfer'||offer.club===c.club||offer.id===c.clubId))
    throw new Error('Proposta inválida')
  const story=market.storyContract
  const keepParentDeal=offer.isStay&&market.loanBuyout===true&&(c.contractUntilSeason??0)>market.season
  const storyId=market.voluntaryRelease?c.seed+'-market-rescisao-'+market.season+'-'+c.phase+'-'+(c.clubId??'origem'):market.conductDismissal?c.seed+'-market-antidoping-'+market.season:story?c.seed+'-contrato-'+market.season+'-'+story.phase+'-'+story.action:keepParentDeal?c.seed+'-decline-loan-buyout-'+market.season:offer.isStay&&keepsVeteranDeal(c,market.season)?c.seed+'-maintain-contract-'+market.season:undefined
  if(keepsMarketContract(c,offer)){
   const detail=keepParentDeal?'Você recusou a compra. Clube de origem, vínculo e salário continuam iguais.':
    story?'Você recusou as propostas. Clube, vínculo e salário continuam iguais; a repercussão do pedido já foi registrada.':
    'Você recusou as propostas. Clube, vínculo e salário continuam iguais até o fim do contrato atual.'
   const news:NewsOutcome={id:storyId!,age:c.age,eventId:'transferencia-pedido',edition:'mercado',club:c.club,
    choice:'Recusar propostas e ficar',headline:'Atleta recusa as propostas e mantém o contrato',summary:detail,
    impacts:[],future:'Você permanece no elenco, sem renovação automática.',tone:'mista',visual:'career',injury:false}
   const next:Career={...c,pendingMarket:undefined,previousOverall:playerOverall(c),history:[...c.history,{
    age:c.age,title:story?contractMarketCopy[story.action].title:keepParentDeal?'Opção de compra não aceita':'Contrato mantido',choice:news.choice,outcome:detail,
   }].slice(-120)}
   return queueCareerNews(next,[{...news,press:pressMeta(c,next,market.season)}])
  }
  const dismissed=!!(market.dismissal||market.conductDismissal)
  const released=story?.action==='rescindir'
  const stay=offer.isStay
  const stats={...c.stats}
  stats.reputacao=clamp(stats.reputacao+(released?-3:stay?3:2))
  stats.familia=clamp(stats.familia+(stay?3:-2))
  stats.mental=clamp(stats.mental+(stay?2:-1))
  Object.assign(stats,limitVeteranGain(c,stats))
  const loan=isMarketLoan(offer)
  const destinationTier=offer.level
  const oldCountry=careerClub(c)?.country
  const projectTrust=clubProjectPreview(c,offer)?.trustAdjustment??0
  const trust=stay?clamp((c.coachTrust??45)+MARKET_BALANCE.trust.sameClubGain):
   clamp(arrivalTrust(marketProfile(c,market.summary),c.level,{tier:destinationTier},offer.projectedRole,!!oldCountry&&offer.country!==oldCountry)+projectTrust)
  const destinationId=stay?c.clubId:loan?offer.id.slice(5):offer.id
  const arrivalRole=roleFromTrust(trust,{...c,club:offer.club,clubId:destinationId,level:offer.level})
  const adaptation=stay?'':' Confiança: '+coachAdaptation(c.coachTrust,trust,arrivalRole)+
   (oldCountry&&offer.country!==oldCountry?' Houve adaptação à nova liga.':'')
  const rate=representativeCommission(c.agent,c.renownedAgentId)
  const commission=Math.round(offer.bonus*rate)
  const signing=c.life?financeSigning(c,offer,commission):undefined
  const duration=offerDuration(offer)
  const contractUntilSeason=loan?c.contractUntilSeason:market.season+duration
  const loanBack=loan?loanReturnSeason(c,offer):undefined
  const loanReason=loan?loanMotive(c,offer):undefined
  const terms=loan?duration+(duration===1?' temporada':' temporadas')+'. O retorno é automático para o clube '+c.club+' ao fim da temporada '+loanBack+
   (offer.loanBuyOption?', com opção de compra condicionada a minutos, confiança e sua aceitação.':'; sem opção de compra.'):
   duration+' temporada(s) de contrato.'
  const negotiated=request?' O representante fechou uma contraproposta.':''
  const clubArrival=stay?undefined:confirmedClubArrival(c.club,offer.club,loan?'loan':'transfer',{
    salary:offer.salary,term:duration,untilSeason:loan?undefined:contractUntilSeason,bonus:offer.bonus>0?offer.bonus:undefined,
  })
  const marketNews:NewsOutcome={clubArrival,editorial:stay?'renovacao':'transferencia',edition:stay?undefined:'mercado',id:storyId??c.seed+'-market-'+market.season,age:c.age,eventId:'transferencia',club:offer.club,choice:stay?'Ficar em '+c.club:loan?'Ir por empréstimo ao '+offer.club:'Assinar com '+offer.club,
    headline:dismissed?'Após dispensa, '+offer.club+' contrata o atleta':market.voluntaryRelease?'Após rescisão, '+offer.club+' contrata o atleta':released?'Após saída por acordo, '+offer.club+' contrata o atleta':stay?'Jogador renova e aposta na continuidade':loan?'Empréstimo confirmado: '+offer.club+' recebe o atleta':'Transferência confirmada: '+offer.club+' é o novo destino',
    summary:(dismissed||market.voluntaryRelease?'O atleta estava sem clube e assinou sem taxa de transferência.':released?'Na carreira simulada, o vínculo anterior foi encerrado por acordo e sem taxa entre clubes. Parte da torcida não aprovou a saída.':stay?'A torcida conhece a escolha. A continuidade fortalece a relação com o elenco.':loan?loanReason+' O vínculo de origem é mantido durante a cessão.':'A mudança de clube abre oportunidades, mas exige adaptação a um novo treinador.')+' '+terms+negotiated+' A negociação foi conduzida por '+(representativeLabel(c.agent,c.renownedAgentId)||'seu representante')+'.'+adaptation,
    tone:'mista',
    impacts:(Object.keys(stats) as Stat[]).filter(k=>stats[k]!==c.stats[k]).map(stat=>({stat,direction:(stats[stat]>c.stats[stat]?'up':'down') as 'up'|'down'})),
    future:stay?'O entrosamento ajuda, mas ficar também significa abrir mão de novas experiências.':
      offer.level>c.level?'A vitrine é maior, mas a disputa por minutos será mais intensa.':'Você pode ganhar espaço mais cedo, mas terá menos exposição.',injury:false}
  if(signing?.tax)marketNews.summary+=' Luvas: '+transferMoney(signing.net)+' líquidas, após comissão e imposto.'
  marketNews.summary=marketNews.summary.slice(0,650)
  return recordCareer(c,{...c,life:c.life?{...c.life,contractPreference:undefined}:undefined,captainClub:stay?c.captainClub:undefined,storyThreads:stay?c.storyThreads:c.storyThreads?.familia?{familia:c.storyThreads.familia}:undefined,pendingNews:marketNews,newsArchive:[...(c.newsArchive||[]),marketNews].slice(-NEWS_LIMIT),previousOverall:playerOverall(c),club:offer.club,clubId:destinationId,level:offer.level,
    clubProject:stay?c.clubProject:signedClubProject(c,offer),
    appearanceIncentive:loan?c.appearanceIncentive:agreedAppearanceIncentive(offer,c.year+1,contractUntilSeason??0),
    loanParentClub:loan?c.club:stay?c.loanParentClub:undefined,
    loanParentClubId:loan?c.clubId:stay?c.loanParentClubId:undefined,
    loanParentSalary:loan?c.monthlySalary:stay?c.loanParentSalary:undefined,contractUntilSeason,
    releaseClause:loan?c.releaseClause:contractReleaseClause(offer),loanBuyOption:loan?offer.loanBuyOption:undefined,
    loanUntilSeason:loan?loanBack:stay?c.loanUntilSeason:undefined,
    monthlySalary:offer.salary,finance:signing?.finance??c.finance,money:c.money+(signing?.net??offer.bonus-commission),fanAffinity:released?clamp((c.fanAffinity??50)-7):c.fanAffinity,fame:earnedFame(c,c.fame+(stay?0:loan?1:Math.max(1,offer.level-c.level+1)),playerOverall(c),offer.level),stats,pendingMarket:undefined,
    squadRole:arrivalRole,coachTrust:trust,pendingRoleDecision:c.decisionLimit===undefined,
    history:[...c.history,{
      age:c.age,title:'Mercado de transferências • temporada '+market.season,
      choice:stay?'Permanecer em '+c.club:loan?'Empréstimo para '+offer.club:'Assinar com '+offer.club,
      outcome:(loanReason?loanReason+' ':'')+terms+negotiated+(offer.projectedRole?' Papel previsto no elenco: '+offer.projectedRole+'.':'')+adaptation,
    }].slice(-120)})
}

export function earlyForeignOfferFor(c:Career):EarlyForeignOffer|undefined{
 if(!marketOpenForProfessional(c)||c.completed||c.pendingNews||c.pendingRoleDecision||c.pendingMarket||c.pendingFixture||c.earlyForeignDecision||
   c.age<EARLY_FOREIGN_MIN_AGE||c.age>EARLY_FOREIGN_MAX_AGE||c.year<1||c.year>4||c.phase>=totalSteps(c)||
   c.loanParentClub||c.rivalSeason)return
 const recent=c.seasonHistory?.at(-1)
 const profile=marketProfile(c,recent??{matches:0,goals:0,assists:0,champion:false})
 if(!canRecruitAbroad(profile))return
 const destinations=earlyForeignDestinations(c).filter(club=>clubCanRecruit(club,profile,c.level))
 const rng=random(seedHash(c.seed+'|primeira-chance-internacional|'+c.club))
 const club=destinations[Math.floor(rng()*destinations.length)]
 if(!club)return
 const agent:AgentType=c.agent==='renomado'?'independente':'renomado'
 const agentLabel=agent==='renomado'?'Empresário renomado':'Empresário independente'
 const currentSalary=c.monthlySalary??2500
 const projectedRole:OfferRole=marketRole(club,profile)
 const remaining=Math.max(0,(c.contractUntilSeason??c.year+1)-c.year)
 const quoted=quoteTransferTerms({club,profile,strength:recruitmentScore(profile),remaining,
  valuation:careerMarketValue(c),role:projectedRole},rng)
 const floor=professionalOfferFloor(club,profile)
 const earlySalaryCap=Math.max(club.salary*1.85,currentSalary*1.25,floor*1.15)
 const salary=roundTransferQuote(quoted.salary,club.country,'monthly',{min:Math.max(1500,floor),max:Math.min(earlySalaryCap,Math.max(120000,floor*1.25))})
 const bonus=roundTransferQuote(quoted.bonus,club.country,'bonus',{max:salary*1.65})
 const offer:Offer={id:club.id,club:club.name,country:club.country,league:club.league,level:club.tier,
  ...quoted,salary,bonus,fee:activeFeeCeiling(c,quoted.fee,remaining),kind:'transfer',isStay:false,seasons:2,projectedRole,
  interest:'O novo empresário oferece a você um primeiro contrato no exterior para desenvolver sua carreira. A vaga no time depende dos treinos e do rendimento.'}
 return {fromClub:c.club,currentSalary,agent,agentLabel,offer,commission:Math.round(bonus*(agent==='renomado'?.15:.07))}
}
export function resolveEarlyForeignOffer(c:Career,action:EarlyForeignAction):Career {
 const proposal=earlyForeignOfferFor(c)
 if(!proposal||!['accept','decline'].includes(action))throw Error('Nenhuma proposta internacional disponível')
 const {offer,agent}=proposal
 const signed=action==='accept'
 const next=signed?resolveMarket({...c,agent,renownedAgentId:undefined,pendingMarket:{season:c.year,summary:c.seasonHistory?.at(-1)??{
  season:c.year,age:c.age,club:c.club,matches:0,goals:0,assists:0,champion:false,salary:0
 },offers:[offer]}},offer.id):c
 const nextStats={...next.stats}
 if(!signed)nextStats.disciplina=clamp(nextStats.disciplina+2)
 const choice=signed?'Assinar com '+offer.club:'Recusar e continuar no '+c.club
 const outcome=signed
  ?'Você vai defender o '+offer.club+' por duas temporadas, passa a trabalhar com outro empresário e começa sem vaga garantida no time. Os jogos anteriores seguem no diário.'
  :'Você mantém o contrato e seu atual representante. A comissão valorizou a decisão de seguir seu projeto.'
 const news:NewsOutcome={clubArrival:signed?next.pendingNews?.clubArrival:undefined,id:c.seed+'-foreign-start',age:c.age,eventId:'transferencia-primeiro-exterior',edition:'mercado',visual:'career',
  club:next.club,choice,headline:signed?offer.club+' contrata jovem para primeira chance no exterior':'Atleta recusa proposta do '+offer.club+' e fica no '+c.club,
  summary:signed?'O acordo foi concluído com o '+offer.club+', em '+offer.country+'. O jogador troca de representante e assina por duas temporadas. Confiança: '+coachAdaptation(c.coachTrust,next.coachTrust??45,next.squadRole):
   'O '+offer.club+' não fechou a contratação. O jogador preferiu continuar no '+c.club+' e mantém seu empresário atual.',
  future:outcome,tone:signed?'mista':'boa',injury:false,
  impacts:stats.filter(stat=>nextStats[stat]!==c.stats[stat]).map(stat=>({stat,direction:nextStats[stat]>c.stats[stat]?'up':'down'}))}
 return recordCareer(c,{...next,stats:nextStats,
  earlyForeignDecision:signed?'signed':'declined',pendingRoleDecision:false,
  agentTrust:signed?55:c.agentTrust,agentConflicts:signed?0:c.agentConflicts,
  coachTrust:signed?next.coachTrust:clamp((c.coachTrust??45)+4),
  footballPlan:signed?undefined:c.footballPlan,
  pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT),previousOverall:playerOverall(c),
  history:[...c.history,{age:c.age,title:'Primeira proposta no exterior',choice,outcome}].slice(-120)})
}

export function rivalWindowFor(c:Career):RivalWindow|undefined{
 if(!marketOpenForProfessional(c)||c.completed||c.age<20||c.age>=MAX_RETIREMENT_AGE||c.pendingNews||c.pendingMarket||c.pendingRoleDecision||c.pendingFixture||
  c.loanParentClub||c.rivalSeason||activeRecovery(c))return
 const season=c.year+1
 if(season>MAX_SEASONS||(c.lastRivalSeason!==undefined&&season-c.lastRivalSeason<=2))return
 if(c.phase>=totalSteps(c)&&veteranStage(c)!==2)return
 const overall=playerOverall(c)
 if(overall<60)return
 const trust=c.coachTrust??45, role=c.squadRole??'disputa', age=c.age
 const rng=random(seedHash(c.seed+'|rival-mid|'+season+'|'+c.club))
 const revised=c.rivalBargainSeason===season
 const odds=c.age>=30?.37:.21
 if(!revised&&rng()>=odds&&!(c.age>=34&&overall>=78&&c.lastRivalSeason===undefined))return
 // Always consume the trigger's draw so the same club/terms survive a successful negotiation.
 if(revised)rng()
 const firstHalf=sampleCalendar(c,season,role,c.stats,overall/100,trust,activeRecovery(c),c.footballPlan,'first')
 const recent=c.seasonHistory?.at(-1)
 const profile=marketProfile(c,recent??{matches:firstHalf.matches,minutes:firstHalf.minutes*2,goals:firstHalf.goals,assists:firstHalf.assists,champion:false})
 const candidates=clubRivals(c).filter(({club})=>clubCanRecruit(club,profile,c.level))
 const candidate=candidates[Math.floor(rng()*candidates.length)]
 if(!candidate)return
 const {club,label}=candidate
 const currentSalary=Math.round(c.monthlySalary??2500)
 const projectedRole:OfferRole=marketRole(club,profile)
 const remaining=Math.max(0,(c.contractUntilSeason??season)-season+.5)
 const quote=quoteTransferTerms({club,profile,strength:recruitmentScore(profile),remaining,
  valuation:careerMarketValue(c),agencyMultiplier:c.agent==='renomado'?(renownedAgentById(c.renownedAgentId)?.multiplier??1.12):1,role:projectedRole},rng)
 const offer:Offer={...quote,fee:activeFeeCeiling(c,quote.fee,remaining),id:club.id,club:club.name,country:club.country,league:club.league,level:club.tier,
  salary:roundTransferQuote(quote.salary*(revised?1.09:1),club.country,'monthly'),bonus:roundTransferQuote(quote.bonus*(revised?1.12:1),club.country,'bonus'),seasons:age>=33?1:2,
  kind:'transfer',isStay:false,projectedRole,
  interest:'O rival quer inscrever você na janela do meio da temporada e contar com seu futebol já no segundo turno.'}
 const oldTeammate=knownFormerTeammate(c,club.name,season)
 return {season,fromClub:c.club,offer,currentSalary,rivalry:label,phaseLabel:'Janela do meio da temporada',revised,firstHalf,
  ...(oldTeammate?{oldTeammate}:{})}
}
export function resolveRivalWindow(c:Career,action:RivalAction):Career {
 const window=rivalWindowFor(c)
 if(!window||!['accept','decline','counter'].includes(action))throw Error('Nenhuma proposta de rival disponível')
 const {season,offer,firstHalf}=window
 if(action==='counter'){
  if(window.revised)throw Error('O rival já respondeu à contraproposta')
  const rng=random(seedHash(c.seed+'|rival-barganha|'+season+'|'+c.club))
  const affinity=window.oldTeammate?.trust
  const recommendation=affinity===undefined?0:affinity>=65?.08:affinity<40?-.08:0
  if(rng()<.52+(c.agent==='renomado'?.12:0)+fameRating(c)*.013+recommendation)
    return {...c,rivalBargainSeason:season}
 }
 const signed=action==='accept'
 const withdrawn=action==='counter'
 const championship=firstHalf!
 const switched=signed?resolveMarket({...c,pendingMarket:{season,summary:{
  ...championship,season,age:c.age,club:c.club,champion:false,salary:window.currentSalary*6
 },offers:[offer]}},offer.id):c
 const ns={...switched.stats}
 ns.reputacao=clamp(c.stats.reputacao+(signed?-8:withdrawn?-1:5))
 if(signed)ns.mental=clamp(c.stats.mental-3)
 else ns.mental=clamp(c.stats.mental+(withdrawn?-2:2))
 Object.assign(ns,limitVeteranGain(c,ns))
 const choice=signed?'Assinar com '+offer.club:withdrawn?'Negociar com o rival':'Continuar no '+c.club
 const headline=signed?offer.club+' contrata jogador do rival no meio da temporada':
  withdrawn?offer.club+' não aceita a contraproposta':'Jogador recusa '+offer.club+' e fica no '+c.club
 const summary=signed?'A transferência de '+c.club+' para '+offer.club+' saiu na janela intermediária. A torcida antiga reagiu mal, e a chegada aumenta a exposição. Confiança: '+coachAdaptation(c.coachTrust,switched.coachTrust??45,switched.squadRole):
  withdrawn?'O rival retirou a proposta depois de receber a contraproposta. Você segue com o contrato atual.':
  'Você manteve o vínculo com '+c.club+'. A torcida e a comissão aprovaram a sua decisão.'
 const outcome=signed?'Os jogos do primeiro turno ficam registrados no '+c.club+'; o segundo turno será no '+offer.club+'.':
  'O restante da temporada continua no '+c.club+'.'
 const news:NewsOutcome={clubArrival:signed?switched.pendingNews?.clubArrival:undefined,edition:signed?'mercado':undefined,id:c.seed+'-rival-'+season,eventId:'transferencia',age:c.age,club:switched.club,visual:'career',choice,headline,
  summary,future:outcome,tone:signed?'mista':withdrawn?'ruim':'boa',injury:false,
  impacts:stats.filter(stat=>ns[stat]!==c.stats[stat]).map(stat=>({stat,direction:ns[stat]>c.stats[stat]?'up':'down'}))}
 return recordCareer(c,{...switched,stats:ns,previousOverall:playerOverall(c),lastRivalSeason:season,rivalBargainSeason:undefined,
  rivalSeason:{season,club:c.club,salary:window.currentSalary,firstHalf:championship,
   ...(signed&&appearancePayment(c,season,championship.matches)>0?{appearanceEarned:appearancePayment(c,season,championship.matches)}:{})},
  pendingRoleDecision:false,fame:signed?earnedFame(c,switched.fame+4,playerOverall(switched),switched.level):switched.fame,coachTrust:signed?switched.coachTrust:clamp((c.coachTrust??45)+(withdrawn?-2:5)),
  pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT),
  history:[...c.history,{age:c.age,title:'Janela intermediária · '+window.rivalry,choice,outcome}].slice(-120)})
}

function featuredCalendarOrdinal(latest:SeasonSummary|undefined,f:Pick<Fixture,'round'|'competition'>){
 const load=latest?.calendar
 if(!load)return f.round
 if(f.competition==='cup')return Math.max(1,(latest?.clubMatches??(load.league+load.cup+load.continental))-Number(load.continental>0))
 const firstRounds=f.round-1
 return f.round+Math.floor(firstRounds*load.cup/Math.max(1,load.league))+Math.floor(firstRounds*load.continental/Math.max(1,load.league))
}
export function featuredSuspended(c:Career,f:Pick<Fixture,'season'|'round'|'competition'>){
 const latest=c.seasonHistory?.at(-1)
 return latest?.season===f.season&&(latest.suspensionGames??0)>=featuredCalendarOrdinal(latest,f)
}
function fixtureSample(c:Career,f:Fixture){
 const latest=c.seasonHistory?.at(-1)
 const rng=random(seedHash(c.seed+'|amostra|'+f.season+'|'+f.club))
 const newCalendar=latest?.season===f.season&&latest.clubMatches!==undefined
 const lineup=newCalendar?rng():undefined
 const competition=rapidCompetition({...c,age:latest?.season===f.season?latest.age:c.age},playerOverall(c)/100,c.coachTrust??45,c.squadRole??'disputa')
 const ordinal=featuredCalendarOrdinal(latest,f)
 const rehabilitation=latest?.returnLoad
 const comeback=rehabilitation?.cameo?.round
 const initial=rehabilitation?.initialMissed??latest?.gamesMissed??0
 const suspended=latest?.suspensionGames??0
 const medicallyOut=latest?.season===f.season&&(initial+suspended>=ordinal||
  comeback!==undefined&&ordinal>comeback&&ordinal<=comeback+(rehabilitation?.setback?.served??0))
 // A partida em destaque começa aos 22′; um atleta que só entra na reta
 // final não pode tomar decisões como se estivesse em campo desde o início.
 const briefCameo=latest?.season===f.season&&comeback===ordinal
 const healthy=!medicallyOut&&!briefCameo
 // All featured scenes share the same sampled lineup. No special event can
 // skip a suspension/injury window or grant minutes to a player on the bench.
 const available=healthy&&(newCalendar&&latest?
  lineup!<latest.matches/Math.max(1,latest.clubMatches??1):
  c.squadRole!=='reserva'&&!(latest?.season===f.season&&latest.matches===0))
 return {latest,rng,newCalendar,available,competition,medicallyOut}
}
export type FeaturedParticipation='on-field'|'bench'|'unavailable'
const participationFromSample=(sample:ReturnType<typeof fixtureSample>,fixture:Fixture):FeaturedParticipation=>
 sample.available?'on-field':sample.medicallyOut?'unavailable':'bench'
export function featuredMatchParticipation(c:Career,f:Fixture):FeaturedParticipation {
 return participationFromSample(fixtureSample(c,f),f)
}
export function featuredReturnCameo(c:Career,f:Pick<Fixture,'season'|'round'|'competition'>){
 const latest=c.seasonHistory?.at(-1)
 const cameo=latest?.season===f.season?latest.returnLoad?.cameo:undefined
 return cameo?.round===featuredCalendarOrdinal(latest,f)?cameo.minutes:undefined
}
export const featuredAbsenceLine=(participation:Exclude<FeaturedParticipation,'on-field'>,suspended=false,cameo?:number)=>
 cameo!==undefined?'Você entrou apenas nos '+cameo+' minutos finais da volta programada. Os lances anteriores ficam com a comissão.':suspended?'Você está suspenso e não pode participar desta partida. A comissão conduz o jogo.':
 participation==='unavailable'?'Você está fora da partida. A comissão conduz o jogo, sem participação sua.':
 'Você ficou no banco e não entrou. A comissão conduz o jogo.'
/** Describe the same participation the simulator already chose; no extra roll or changed lineup. */
export function featuredLineupLine(c:Career,f:Fixture){
 const sample=fixtureSample(c,f)
 const participation=participationFromSample(sample,f)
 if(participation==='on-field')return 'Você foi escalado para jogar neste lance.'
 const suspended=featuredSuspended(c,f)
 const cameo=featuredReturnCameo(c,f)
 if(cameo!==undefined||suspended)return featuredAbsenceLine(participation,suspended,cameo)+
  (cameo!==undefined?' Respeite a carga da volta nas próximas escolhas.':' Cumpra a punição antes de voltar a disputar minutos.')
 if(participation==='unavailable')return 'Você está fora da partida pela janela de recuperação do calendário. Siga o plano médico antes de aumentar a carga.'
 const appearances=sample.latest?.matches
 const fixtures=sample.latest?.clubMatches
 const selection=sample.newCalendar&&appearances!==undefined&&fixtures!==undefined?
  ' O calendário registrou sua participação em '+appearances+' de '+fixtures+' jogos.':
  c.squadRole==='reserva'?' Seu papel no elenco é de reserva.':' O histórico não registra um motivo individual para a ausência.'
 return 'Você ficou no banco e não entrou.'+selection+' Nas próximas escolhas, trabalhe a preparação e a confiança do técnico para disputar minutos.'
}
export function canTakeFeaturedFreeKick(c:Career,f:Fixture):boolean {
 // Check actual participation in the modeled fixture rather than granting a kick to an absent player.
 return c.position!=='Goleiro'&&fixtureSample(c,f).available
}
export function previewFixtureMoment(c:Career,f:Fixture,choice:MatchAction,manual=true):Fixture {
  const role=c.squadRole||'disputa'
  const individual=isDistanceChance(choice)||isSetPieceChoice(choice)||isLateChance(choice)||isRapidPlayAction(choice)||isFieldMatchAction(choice)
  const scheduled=!manual&&!individual?scheduledOfficialSetPiece(c,f):undefined
  const sample=manual||individual||scheduled?fixtureSample(c,f):undefined
  if(manual&&!sample?.available)throw Error('O atleta não entrou nesta partida')
  if(manual&&f.line.some(l=>l.card==='vermelho'))throw Error('O atleta foi expulso e não está neste lance')
  if(isFieldMatchAction(choice)&&!fieldMatchScene(c,f)?.options.some(o=>o.id===choice))throw Error('Escolha indisponível para este lance')
  // A simulation still lets the designated kicker take the real set piece.
  // Saved manual choices and all bench/injury/suspension rules take priority.
  const fieldScene=scheduled&&sample?.available?fieldMatchScene(c,f):undefined
  const automaticKick=scheduled&&sample?.available?
   fieldScene?.kind==='penalty'?'penalti-assumir':!fieldScene?scheduled:undefined:undefined
  const resolvedChoice=automaticKick??choice
  const personallyInvolved=!!sample?.available&&(!isDistanceChance(choice)||c.position!=='Goleiro')
  const conditionDelta=c.evolution?(c.evolution.condition-EVOLUTION_BALANCE.state.condition)*.35:0
  const moraleDelta=c.evolution?(c.evolution.morale-EVOLUTION_BALANCE.state.morale)*.22:0
  return playMoment(f,resolvedChoice,c.stats.talento+(evolutionPerformance(c.evolution)-(personallyInvolved?celebrityPartyPerformance(c,f.season):0))*55+(f.readiness??0)-(role==='reserva'?14:role==='disputa'?5:0),
   clamp(c.stats.mental+moraleDelta),clamp(c.stats.fisico+conditionDelta),manual||!!automaticKick,c.sportingState?.freeKicks==='direta'||isOfficialKicker(c),personallyInvolved,
   personallyInvolved?sample?.competition.individualChance:0,isOfficialKicker(c))
}
export function resolveFixture(c:Career,choice:MatchAction,manual=true):Career {
  if(!c.pendingFixture || c.completed)throw Error('Não há partida em andamento')
  const role=c.squadRole||'disputa'
  if(isRapidPlayAction(choice)&&c.mode!=='rapido')throw Error('Lance exclusivo do modo Rápido')
  if((isSetPieceChoice(choice)||isLateChance(choice))&&!canTakeFeaturedFreeKick(c,c.pendingFixture))throw Error('O atleta não está neste lance')
  const f=previewFixtureMoment(c,c.pendingFixture,choice,manual)
  if(!f.finished)return {...c,pendingFixture:f}
  const raw=matchResult(f)
  const {latest,rng,newCalendar,available,competition}=fixtureSample(c,f)
  const kick=f.line.find(l=>l.setPiece)
  const authored=(l:typeof f.line[number])=>!!(l.setPiece||l.lateChance||l.distanceChance||l.rapidPlay||l.fieldAction)
  let playerGoals=f.line.filter(l=>authored(l)&&l.scorer==='athlete').length
  let playerAssists=f.line.filter(l=>authored(l)&&l.assisted===true).length
  const currentSpell=latest?.clubSpells?.slice().reverse().find(spell=>spell.club===f.club)
  const leagueProduction=currentSpell?currentSpell.leagueProduction:latest?.leagueProduction
  const forCup=f.competition==='cup'
  const goalRate=forCup?.14:newCalendar&&latest?Math.min(.78,(leagueProduction?.goals??latest.goals)/Math.max(1,currentSpell?.matches??latest.appearances?.league??latest.matches)*.65):0
  const assistRate=forCup?.10:newCalendar&&latest?Math.min(.42,(leagueProduction?.assists??latest.assists)/Math.max(1,currentSpell?.matches??latest.appearances?.league??latest.matches)*.65):0
  const line=f.line.map(l=>{
   if(l.kind!=='goal'||l.scorer==='opponent'||authored(l))return l
   const roll=rng()
   // Gols genéricos representam o time. Um goleiro só recebe autoria
   // individual nos lances explícitos já tratados acima, nunca por sorteio.
   const onPitch=c.position!=='Goleiro'&&available&&!f.line.some(x=>x.card==='vermelho'&&x.minute<=l.minute)
   const ownGoal=onPitch&&(newCalendar&&latest?roll<goalRate&&playerGoals<(forCup?latest.goals:(leagueProduction?.goals??latest.goals)):playerGoals<raw.playerGoals)
   const assisted=onPitch&&!ownGoal&&(newCalendar&&latest?roll>=goalRate&&roll<goalRate+assistRate&&playerAssists<(forCup?latest.assists:(leagueProduction?.assists??latest.assists)):playerAssists<raw.playerAssists)
   if(ownGoal)playerGoals++
   if(assisted)playerAssists++
   return {...l,scorer:ownGoal?'athlete' as const:'teammate' as const,...(assisted?{assisted:true as const}:{}),
    ...(ownGoal||assisted?{text:(ownGoal?'GOL! Você marcou':'GOL do seu time, com assistência sua')+
     (l.text.includes('no lance simulado')?' no lance simulado.':'.')}:{})}
  })
  const result={...raw,line,playerGoals,playerAssists,round:f.round,club:f.club,press:undefined as PressMeta|undefined}
  // A rodada em destaque é uma amostra do calendário, sem somá-la uma segunda vez.
  // Uma cobrança explícita pode elevar o piso do total, nunca somar gols/assistências que já cabem nele.
  const regularScoring=latest?.scoringAppearances
  const category=forCup?'cup':'league'
  const overwritten=regularScoring?.find(a=>a.competition===category&&a.club===f.club&&a.round===f.round)
  const remaining=regularScoring?.filter(a=>a!==overwritten)
  const knownGoals=remaining?.filter(a=>a.competition===category&&a.club===f.club).reduce((sum,a)=>sum+a.goals,0)??0
  const scheduledGoals=forCup?Math.max(0,(currentSpell?.goals??latest?.goals??0)-(leagueProduction?.goals??0)):leagueProduction?.goals??latest?.goals??0
  const scheduledAssists=forCup?Math.max(0,(currentSpell?.assists??latest?.assists??0)-(leagueProduction?.assists??0)):leagueProduction?.assists??latest?.assists??0
  // When a sampled goal came from this exact round, the played score replaces that entry.
  const extraGoals=newCalendar&&latest?overwritten?playerGoals-overwritten.goals:Math.max(0,result.playerGoals+knownGoals-scheduledGoals):result.playerGoals
  const extraAssists=newCalendar&&latest?Math.max(0,result.playerAssists-scheduledAssists):result.playerAssists
  const updateLeagueProduction=(production:SeasonWorkload['leagueProduction'])=>forCup?production:production&&({
    goals:production.goals+extraGoals,assists:production.assists+extraAssists,
  })
  const changedHistory=latest&&latest.season===f.season&&(extraGoals||extraAssists||overwritten||forCup)
    ? [...(c.seasonHistory||[]).slice(0,-1),{...latest,scoringAppearances:remaining,goals:latest.goals+extraGoals,assists:latest.assists+extraAssists,
      leagueProduction:updateLeagueProduction(latest.leagueProduction),
      ...(forCup?{cupFinal:{opponent:f.opponent,won:f.finalWinner==='athlete-club',penalties:f.scoreUs===f.scoreThem}}:{}),
      ...(latest.clubSpells?{clubSpells:latest.clubSpells.map((spell,i,all)=>spell.club===f.club&&!all.slice(i+1).some(x=>x.club===f.club)?
       {...spell,goals:spell.goals+extraGoals,assists:spell.assists+extraAssists,leagueProduction:updateLeagueProduction(spell.leagueProduction)}:spell)}:{})}]
    : c.seasonHistory
  const log:Log={age:latest?.season===f.season?latest.age:c.age,title:(forCup?'Final da copa':'Rodada '+f.round)+' · '+f.club+' x '+f.opponent,
    choice:'Placar '+f.scoreUs+' x '+f.scoreThem,
    outcome:(forCup?line.at(-1)?.text??'Final da copa':matchPoints(f)+' ponto(s) · '+(f.scoreUs>f.scoreThem?'Vitória':f.scoreUs===f.scoreThem?'Empate':'Derrota'))+' '+featuredLineupLine(c,f)}
  const resultShift=forCup?(f.finalWinner==='athlete-club'?8:-5):matchPoints(f)===3?7:matchPoints(f)===1?2:-5
  // No banco, o jovem recebe no máximo um ponto líquido pela vitória do elenco.
  // Em campo, gols e assistências reais pesam na avaliação.
  const trustShift=competition.prospect?
   available?resultShift+Math.min(3,playerGoals*2+playerAssists):matchPoints(f)===3?2:1:resultShift
  const kickShift=kick?.setPiece==='bater-falta'?(kick.kind==='goal'?4:-3):kick?.setPiece==='ceder-falta'?2:
   kick?.setPiece==='ensaiar-falta'?(kick.kind==='goal'?3:-1):0
  const roleShift=competition.prospect&&!available?-1:role==='reserva'?-1:role==='titular'?2:0
  const trust=clamp((c.coachTrust??45)+trustShift+kickShift+roleShift)
  const feedback=derbyFeedback(f.derbyPrep,f.scoreUs,f.scoreThem)
  const preparation=derbyPreparations.find(item=>item.id===f.derbyPrep)
  const weekLog=feedback&&preparation?{age:latest?.season===f.season?latest.age:c.age,title:'Semana do clássico · '+f.opponent,choice:preparation.label,outcome:feedback.text}:undefined
  let next:Career={...c,...(feedback?.fame?{fame:c.fame+feedback.fame}:{}),
    ...(feedback?.fans?{fanAffinity:clamp((c.fanAffinity??50)+feedback.fans)}:{}),
    sportingState:kick?.setPiece==='bater-falta'&&kick.kind==='goal'?{...c.sportingState,freeKicks:'direta'}:c.sportingState,
    rivalSeason:c.rivalSeason?.season===f.season?undefined:c.rivalSeason,coachTrust:trust,squadRole:roleFromTrust(trust,c),pendingFixture:undefined,matchHistory:[...(c.matchHistory||[]),result].slice(-17),
    leaguePoints:(c.leaguePoints||0)+matchPoints(f),goals:c.goals+extraGoals,
    assists:c.assists+extraAssists,seasonHistory:changedHistory,
    history:[...c.history,...(weekLog?[weekLog]:[]),log].slice(-120)}
  const field=recordFieldMatch(next,{...f,line},available,c)
  next=field.career
  const act=available?line.find(x=>x.fieldAction&&['rival-provocar','rival-respeitar','arbitro-discutir','arbitro-dialogar','arbitro-voltar','penalti-ceder','companheiro-discutir','companheiro-ajudar'].includes(x.fieldAction)):undefined
  const posture=act?personalityTransition(c,next,{label:act.text,event:act.fieldAction,public:true,
   points:act.fieldAction==='arbitro-discutir'?(act.card==='vermelho'?-20:-16):act.fieldAction==='rival-provocar'||act.fieldAction==='companheiro-discutir'?-16:act.fieldAction==='companheiro-ajudar'?14:12,
   respect:act.fieldAction==='rival-respeitar'}):undefined
  if(posture)next=posture.career
  if(next.fieldCareer!==c.fieldCareer)next={...next,squadRole:roleFromTrust(next.coachTrust??trust,next)}
  if(field.details||posture?.detail)next.history=next.history.map((row,i)=>i===next.history.length-1?{...row,outcome:row.outcome+' '+field.details+(posture?.detail??'')}:row)
  result.press=pressMeta(c,next,f.season,'match',f.round)
  const pubBefore=c.publicLife,pubAfter=next.publicLife
  if(pubBefore&&pubAfter&&result.press.impacts){
   const values:[PressImpact['key'],string,number,number][]=[
    ['followers','Seguidores',pubBefore.followers,pubAfter.followers],
    ['publicImage','Imagem pública',pubBefore.image,pubAfter.image],
    ['directors','Diretoria',pubBefore.directors,pubAfter.directors],
   ]
   for(const [key,label,before,after] of values)if(before!==after)
    result.press.impacts.push({key,label,before,after,delta:after-before,unit:'pts',direction:after>before?'up':'down'})
  }
  if(field.stories.length){
   const stories=field.stories.map((s):NewsOutcome=>({id:c.seed+'-campo-'+f.season+'-'+s.id,eventId:'campo-marco-'+s.id,editorial:s.topic,
     age:log.age,club:f.club,visual:'training',choice:'Lance registrado no jogo',headline:s.headline,summary:s.summary,
     tone:s.tone,impacts:[],future:field.details||'O lance foi registrado no histórico da temporada.',injury:false,press:result.press}))
   next.newsArchive=[...(next.newsArchive??[]),...stories].slice(-NEWS_LIMIT)
  }
  next=recordFormerTeammateMatch(next,{...f,line},available)
  const keeper=goalkeeperAppearance(c.position,available,line)
  next.pressMatches=[...(c.pressMatches??[]).filter(m=>!(m.season===f.season&&m.round===f.round&&m.club===f.club&&m.opponent===f.opponent&&m.competition===f.competition)),
    {season:f.season,round:f.round,club:f.club,opponent:f.opponent,scoreUs:result.scoreUs,scoreThem:result.scoreThem,points:result.points,
      playerGoals:result.playerGoals,playerAssists:result.playerAssists,press:result.press,participated:available,...(keeper?{goalkeeping:keeper}:{}),
      ...(forCup?{competition:'cup' as const,finalWinner:f.finalWinner}:{}),goalMinute:line.find(l=>l.kind==='goal'&&l.scorer==='athlete')?.minute}].slice(-60)
  const summary=next.seasonHistory?.at(-1)
  // Novas carreiras abrem apenas quatro janelas de escolha de clube; antigas mantêm a regra anual.
  if(summary && !next.completed && (!next.loanParentClub||summary.season>=(next.loanUntilSeason??Infinity)) && marketOpenForProfessional(next) && (c.decisionLimit===undefined || [3,7,11,15].includes(summary.season)))next.pendingMarket=generateMarket(next,summary)
  return next
}
/**
 * Simula os lances de forma local, automaticamente, sem botões de futebol.
 * Mantém o algoritmo de placar e o resultado já utilizado nas carreiras antigas.
 */
export const MIN_RETIREMENT_AGE=34
export const MAX_RETIREMENT_AGE=40
// Saves da primeira versão podiam começar aos 15, uma temporada extra até os 40.
const MAX_SEASONS=25
export const canRetireCareer=(career:Pick<Career,'age'|'completed'|'pendingFixture'|'rivalSeason'|'pendingMarket'|'conduct'>)=>
 !career.completed&&career.age>=MIN_RETIREMENT_AGE&&!career.pendingFixture&&!career.rivalSeason&&!career.pendingMarket?.dismissal&&!career.pendingMarket?.conductDismissal&&!career.pendingMarket?.voluntaryRelease&&conductCanRetire(career)

function concludeCareer(c:Career,forced:boolean):Career{
 const age=forced?MAX_RETIREMENT_AGE:c.age
 const choice=forced?'Atingir o limite de idade':'Encerrar a carreira'
 const summary=forced?'Aos '+MAX_RETIREMENT_AGE+' anos, o jogador alcançou o limite de idade e encerrou sua passagem pelo '+c.club+'.':
  'O jogador decidiu pendurar as chuteiras e encerrou sua passagem pelo '+c.club+'.'
 const history=[...c.history,{age,title:'Aposentadoria',choice,outcome:summary}].slice(-120)
 const news:NewsOutcome={id:c.seed+'-retirement',age,eventId:'aposentadoria',club:c.club,choice,
  headline:c.name+(forced?' chega ao limite de idade e encerra a carreira':' anuncia aposentadoria'),summary,
  tone:'mista',impacts:[],future:'A trajetória está reunida no cartão de legado.',injury:false,press:pressMeta(c,c,Math.max(1,c.year))}
 const next={...c,age,completed:true,veteranPreparationYear:undefined,pendingMarket:undefined,pendingNews:undefined,pendingGoalMoment:undefined,pendingPostMatchPress:undefined,newsQueue:undefined,newsArchive:[...(c.newsArchive||[]),news].slice(-NEWS_LIMIT),history,retirementReason:forced?'Limite de idade':'Decisão do jogador'}
 return recordCareer(c,{...next,legacy:outcome(next)})
}
export function retireCareer(c:Career,elapsed?:number):Career{
 if(!canRetireCareer(c))throw Error('Aposentadoria disponível a partir dos '+MIN_RETIREMENT_AGE+' anos, entre temporadas')
 return retirePersonalTeam(concludeCareer(c,c.age>=MAX_RETIREMENT_AGE),elapsed)
}
export function updateMarketValue(c:Career,summary:SeasonSummary,leagueStatus?:string):Career{
 const current=Math.max(5000,careerMarketValue(c))
 const position=positionInfo(c.position)
 const nextValue=nextCareerValuation({
  previous:current,age:summary.age,overall:playerOverall(c),previousOverall:c.previousOverall,potential:marketPotential(c),role:c.squadRole,
  level:c.level,club:careerClub(c),expectedContribution:(position.goals+position.assists)*.68,
  goals:summary.goals,assists:summary.assists,matches:summary.matches,minutes:summary.minutes,
  gamesMissed:summary.gamesMissed,champion:summary.champion,injured:!!activeRecovery(c),
  relegated:leagueStatus==='Rebaixado',discipline:c.stats.disciplina,reputation:c.stats.reputacao,caps:c.nationalCaps??0,
 })
 return {...c,peakMarketValue:Math.max(c.peakMarketValue??0,current,nextValue),marketValue:nextValue,valueHistory:[...(c.valueHistory||[]),{season:summary.season,age:summary.age,club:summary.club,value:nextValue,previousValue:current}].slice(-MAX_SEASONS)}
}
function commitDivisionMovement(c:Career,report:SeasonReport):Career{
 const move=report.divisionMove
 if(!move||c.club!==report.club)return c
 const next=withBrazilDivisionMove(c,move)
 if(next===c)return c
 const reason=move.to==='Brasileirão'?'Acesso à Série A':'Rebaixamento à Série B'
 return {...next,squadRole:c.coachTrust===undefined?c.squadRole:roleFromTrust(c.coachTrust,next),
  history:[...next.history,{age:report.age,title:reason,choice:report.club,
   outcome:brazilDivisionLabel(move.from)+' → '+brazilDivisionLabel(move.to)+' na próxima temporada.'}].slice(-120)}
}
function returnFromLoan(c:Career,summary:SeasonSummary):Career{
 if(!c.loanParentClub||!c.loanUntilSeason||summary.season<c.loanUntilSeason)return c
 const old=c.club,oldId=c.clubId,parent=c.loanParentClub,parentId=c.loanParentClubId
 const option=c.loanBuyOption
 const canBuy=!!option&&!!oldId&&c.age<MAX_RETIREMENT_AGE&&loanPurchaseAvailable(c,summary)
 const parentSalary=c.loanParentSalary??careerClub({clubId:parentId,club:parent,brazilDivisions:c.brazilDivisions})?.salary??c.monthlySalary??0
 const known=careerClub({clubId:parentId,club:parent,brazilDivisions:c.brazilDivisions})
 const clubArrival=confirmedClubArrival(old,parent,'return',{salary:c.loanParentSalary,untilSeason:
  c.contractUntilSeason!==undefined&&c.contractUntilSeason>summary.season?c.contractUntilSeason:undefined})
 const trust=arrivalTrust(marketProfile(c,summary),c.level,{tier:known?.tier??c.level},'Disputa por vaga')
 const returnRole=roleFromTrust(trust,{...c,club:parent,clubId:parentId,level:known?.tier??c.level})
 const returnNews:NewsOutcome={clubArrival,
   id:c.seed+'-loan-return-'+summary.season,age:c.age,eventId:'transferencia',club:parent,
   choice:'Retornar ao clube de origem',headline:c.name+' volta ao '+parent+' após empréstimo',
   summary:'O empréstimo ao '+old+' terminou e o atleta se reapresentou ao clube de origem.'+
    (canBuy?' Os critérios foram atingidos e chegou uma proposta definitiva da equipe que o recebeu.':option?' A opção de compra não foi exercida.':' O acordo não previa opção de compra.')+' Confiança na volta: '+coachAdaptation(c.coachTrust,trust,returnRole),
   tone:'mista',impacts:[],future:'A comissão técnica vai reavaliar seu papel no elenco.',injury:false,
 }
 const returned:Career={...c,captainClub:undefined,storyThreads:c.storyThreads?.familia?{familia:c.storyThreads.familia}:undefined,clubPath:[...(c.clubPath??[...(c.seasonHistory||[]).map(x=>x.club),old].filter((cl,i,a)=>cl!==a[i-1])),parent],club:parent,clubId:parentId,level:known?.tier||c.level,
    monthlySalary:parentSalary,pendingMarket:undefined,
    loanParentClub:undefined,loanParentClubId:undefined,loanParentSalary:undefined,loanUntilSeason:undefined,loanBuyOption:undefined,
    newsArchive:[...(c.newsArchive||[]),returnNews].slice(-NEWS_LIMIT),
    newsQueue:clubArrival?[...(c.newsQueue??[]).slice(0,7),returnNews]:c.newsQueue,
    coachTrust:trust,squadRole:returnRole,
    history:[...c.history,{age:c.age,title:'Fim do empréstimo',choice:'Retornar ao clube de origem',outcome:'Após defender '+old+', você voltou ao '+parent+'.'}].slice(-120)}
 const buyer=canBuy?careerClub(c):undefined
 if(!buyer||!option)return returned
 // The player's parent contract is still active. It is not renewed just by
 // refusing the end-of-loan purchase offer.
 return {...returned,pendingMarket:{season:summary.season,summary,loanBuyout:true,offers:[
  {id:'stay',club:parent,country:known?.country??'Brasil',league:known?.league??'Brasileirão',level:returned.level,
   salary:parentSalary,bonus:0,isStay:true,kind:'stay',
   interest:(returned.contractUntilSeason??0)>summary.season?'Recuse a compra e preserve o contrato com seu clube de origem.':
    'O contrato anterior terminou. O clube de origem oferece renovação.'},
  {id:buyer.id,club:buyer.name,country:buyer.country,league:buyer.league,level:buyer.tier,salary:option.salary,bonus:0,
   fee:option.fee,seasons:option.seasons,kind:'transfer',isStay:false,purchaseOption:true,projectedRole:'Disputa por vaga',
   interest:'O clube exerceu a opção acertada no empréstimo. A transferência só acontece se você assinar.'},
 ]}}
}
const veteranFallback:Event={
 id:'veterano-plano',category:'campo',visual:'training',title:'Como encarar a próxima temporada?',
 story:'A comissão quer combinar sua função para o calendário. Você pode administrar minutos, apostar na técnica ou trabalhar a adaptação do time.',
 choices:[
  {label:'Combinar minutagem controlada',description:'Preserva o físico com menos minutos para mostrar seu futebol.',effects:{fisico:6,disciplina:3,talento:-2},readiness:3,footballPlan:'minutos',visual:'health',headline:'Veterano combina rodízio com a comissão'},
  {label:'Pedir sequência e caprichar nos fundamentos',description:'Sua técnica ganha ritmo, mas a carga física e o risco de lesão aumentam.',effects:{talento:7,mental:3,fisico:-5},coachTrust:3,readiness:-2,risk:.12,footballPlan:'ritmo',visual:'training',headline:'Veterano pede sequência e aposta no treino técnico'},
  {label:'Ajustar a posição para ajudar o time',description:'Você favorece a escalação com leitura defensiva, mas participa menos do ataque.',effects:{mental:6,disciplina:5,reputacao:-3},coachTrust:4,readiness:2,footballPlan:'cobertura',visual:'career',headline:'Comissão discute função de cobertura para o veterano'},
 ],
}
/** Duas decisões por ano. A primeira fica marcada no save antes de exibir a manchete. */
export const veteranStage=(c:Career):1|2=>c.veteranPreparationYear!==undefined&&c.veteranPreparationYear===c.year?2:1

export function veteranEvent(c:Career,skipConduct=false,skipPrivateSocial=false):Event|undefined{
 if(c.completed||c.age>=MAX_RETIREMENT_AGE||c.phase<totalSteps(c)||c.pendingMarket||c.pendingNews||c.pendingRoleDecision||c.pendingFixture)return
 if(!skipConduct&&c.mode!=='rapido'){
  const conduct=conductEventFor(c,'normal')
  if(conduct)return conduct
  const social=!skipPrivateSocial&&(privateSocialFollowUp(c)??privateSocialInvite(c))
  if(social)return social
 }
 const usedTitles=new Set(c.history.map(item=>item.title))
 const usedIds=new Set((c.newsArchive??[]).map(item=>item.eventId))
 const ready=(e:Event)=>!usedIds.has(e.id)&&!usedTitles.has(e.title)&&c.age>=(e.minAge??0)&&c.age<=(e.maxAge??99)
 const football=eligibleFootballEvents(c,e=>e.id!=='fut-ultima-etapa'&&ready(e))
 const rng=random(seedHash(c.seed+'|veterano-escolha|'+c.year+'|'+c.club+'|'+veteranStage(c)))
 if(veteranStage(c)===2){
  const medical=medicalReturnEvent(c)
  if(medical)return {...medical,choices:medical.choices.map(tradeoff)}
  const locker=lockerMedicineEvent(c,1,false)
  if(locker)return locker
  const response=c.varietyVersion?podcastReplyFor(c):undefined
  if(response)return {...response,choices:response.choices.map(tradeoff)}
  const varied=c.varietyVersion&&rng()<(c.mode==='lenda' ? .75:.52)?drawCareerVariety(c,'veterano-preparo','regular'):undefined
  if(varied)return {...varied,choices:varied.choices.map(tradeoff)}
  const personalMoment=c.footballPlan?undefined:lifestyleMoment(c,ready,true)
  if(personalMoment)return {...personalMoment,choices:personalMoment.choices.map(tradeoff)}
  const training=c.footballPlan?undefined:trainingMoment(c,ready,true)
  if(training)return {...training,choices:training.choices.map(tradeoff)}
  const preparation=preparationEvents(c,e=>e.id!=='veterano-preparo-recuperacao'&&ready(e))
  const fromField=c.footballPlan?[]:football
  const pool=preparation.length&&(!fromField.length||rng()<.78||activeRecovery(c))?preparation:fromField
  const picked=pool[Math.floor(rng()*pool.length)]??{...veteranFallback,
    id:'veterano-plano-'+c.year,title:veteranFallback.title.replace('?',' aos '+c.age+' anos?'),
    choices:c.footballPlan?veteranFallback.choices.map(({footballPlan:_,...option})=>option):veteranFallback.choices}
  return {...picked,choices:picked.choices.map(tradeoff)}
 }
 const newRole=c.mode!=='rapido'&&!skipPrivateSocial&&veteranRoleEvent(c)
 if(newRole)return newRole
 const contextual=selectContextualEvent(c)
 const alreadyHadLocal=(c.newsArchive??[]).some(news=>news.club===c.club&&news.id.includes('-veterano-')&&news.eventId.startsWith('ctx-'))
 const locals=!alreadyHadLocal&&c.age<MAX_RETIREMENT_AGE-1?contextualCandidates(c).filter(event=>event.contexts?.length):[]
 const localFirst=locals.length?(contextual?.contexts?.length?contextual:locals[Math.floor(rng()*locals.length)]):undefined
 const reply=c.varietyVersion?podcastReplyFor(c):undefined
 const locker=lockerMedicineEvent(c,0)
 if(locker)return locker
 const boot=c.varietyVersion?bootSponsorshipEvent(c):undefined
 if(reply??boot)return (reply??boot)!
 const quick=veteranQuickMoment(c)
 if(!c.commercial&&!localFirst&&!quick&&c.age>=30&&fameRating(c)>=8&&c.stats.reputacao>=65&&!(c.newsArchive??[]).some(n=>n.pressPremiumSponsor)){
  const chosen=publicSponsorsOffered(c,sponsorshipChoices(c.seed,c.varietyVersion===1))
  const choices=chosen.map((option,index)=>option.sponsor?{...option,
   money:1_000_000+index*250_000,
   description:'Campanha nacional de imagem com bônus único. '+option.description,
   headline:option.sponsor.name+' assina patrocínio milionário com '+c.name}:option)
  return {id:'patrocinio',title:'Propostas de patrocínio de destaque',story:'Sua fama e reputação abriram espaço para campanhas de maior alcance. Compare os bônus e os compromissos; nenhuma proposta é assinada sem sua escolha.',minAge:30,choices:choices.map(tradeoff)}
 }
 const scheduled=c.storyPackVersion===1&&!localFirst&&!quick?pickScheduledStory(c,totalSteps(c),candidateStories(c,'veteran'),'veteran'):undefined
 const podcast=c.varietyVersion&&c.age<MAX_RETIREMENT_AGE-1?podcastInviteFor(c):undefined
 const varied=drawCareerVariety(c,'veterano-abertura','regular')
 const picked=podcast??localFirst??quick??scheduled??(rng()<.8?varied:undefined)??contextual??football[Math.floor(rng()*football.length)]??veteranFallback
 return {...picked,choices:picked.choices.map(tradeoff)}
}

export function decideVeteran(c:Career,index:number,featured?:SeasonFixtureControl):Career {
 const event=featured?.eventOverride??veteranEvent(c)
 const selected=event?.choices[index]
 if(!event||!selected)throw Error('Escolha veterana inválida ou pendência em aberto')
 if(isConductEvent(event.id))return applyCareerSideDecision(c,event,index,conductSerial(c,event))
 if(isPrivateSocialDecision(event.id))return applyCareerSideDecision(c,event,index,privateSocialSerial(c,event.id))
 const choice=storyLifeResolveChoice(c,event,selected)
 const next=veteranStage(c)===1?chooseVeteranPreparation(c,event,choice,index):playVeteranSeason(c,{event,choice,index},featured)
 if(featured?.capture&&next.pendingFixture)return next
 return openContractChoiceMarket(next,event,choice)
}

function chooseVeteranPreparation(c:Career,event:Event,selected:Choice,index:number):Career{
 const choice=evolutionChoice(c,event,selected)
 let evolution=evolutionSignals(c,event,selected)
 const ratings={...c.stats}
 for(const stat of stats)ratings[stat]=clamp(ratings[stat]+(choice.effects[stat]??0))
 const captaincy=captaincyForChoice(c,event.id,index)
 const readiness=clamp((c.nextMatchReadiness??0)+(choice.readiness??0),-20,20)
 const rng=random(seedHash(c.seed+'|veterano-inicio|'+c.year+'|'+c.club))
 const previousInjury=activeRecovery(c)
 const sportingState=applySportingDecision(c,choice.sporting)
 const diagnosed=medicalDiagnosis(c,event,choice,evolution,previousInjury,()=>!lockerMedicineId(event.id)&&
  rng()<(evolution?(offPitchChoice(event)?0:careerInjuryChance(c.age,evolution,choice.risk??0,false)):
  (choice.risk??0)*.55*sportingModifiers(c,c.year+1,c.coachTrust??45,ratings.talento,sportingState).wear)?
  legacyInjuryKinds[seedHash(c.seed+'|veterano-inicio-lesao|'+c.year)%legacyInjuryKinds.length]:undefined,
  'abertura-veterana',lifeMatchModifiers(c).injury)
 evolution=evolutionAfterDiagnosis(evolution,diagnosed)
 const potentialNote=medicalPotentialNote(c.evolution,evolution,diagnosed)
 const medical=recoveryDecision(diagnosed??previousInjury,choice.recoveryApproach,c.age,evolution?.condition??ratings.fisico,random(seedHash(c.seed+'|veterano-reabilitacao|'+c.year))(),false,choice.returnLoad,healthCalendarEnabled(c))
 const newRecovery=diagnosed||medical.setback?medical.recovery:undefined
 const trust=clamp((c.coachTrust??45)+(choice.coachTrust??0)+Math.round((choice.effects.disciplina??0)*.7+
  (choice.effects.mental??0)*.3+(choice.effects.reputacao??0)*.25)-(newRecovery?8:0))
 const development=evolution?{ratings,form:c.veteranForm,grew:false}:veteranDevelopment(c,ratings,choice,!!(newRecovery??previousInjury))
 Object.assign(ratings,development.ratings)
 const earned=earnedFame(c,c.fame+(choice.fame??Math.round((ratings.reputacao-c.stats.reputacao)*.35)))
 const news=newsFor(c,event,choice,ratings,newRecovery,0,choice.fame===undefined?undefined:earned-c.fame)
 if(development.grew)news.summary+=' A sequência de boas decisões rendeu evolução no geral.'
 if(medical.detail)news.summary=medicalExplanation(diagnosed,medical.detail)
 if(potentialNote)news.summary=(news.summary+potentialNote).slice(0,649)
 news.id=c.seed+'-veterano-'+(c.year+1)+'-abertura'
 if(captaincy.headline&&!newRecovery)news.headline=captaincy.headline
 if(!newRecovery)news.future=[captaincy.detail??(choice.footballPlan?FOOTBALL_PLANS[choice.footballPlan].summary:''),
  'A próxima escolha ajusta a preparação antes de simular o calendário.'].filter(Boolean).join(' ')
 const history=[...c.history,{age:c.age,title:event.title,choice:choice.label,outcome:captaincy.detail??choice.storyResult??choice.description}].slice(-120)
 return recordCareer(c,{...c,evolution,...bootChoiceUpdate(c,event,choice),lockerMedicine:applyLockerMedicine(c,event,choice),lifeState:applyLifeState(c,event,choice),seenVariety:markVariety(c,event),podcast:applyPodcastChoice(c,event,choice),sportingState,scheduledStories:recordScheduledStory(c,event.id,'veteran'),veteranForm:development.form,trainingHabits:adjustTrainingHabits(c,event,choice.habitShift),stats:ratings,history,veteranPreparationYear:c.year,previousOverall:playerOverall(c),
  finance:c.life?financeMovement({...c,finance:financeAfterChoice(c,event.id,choice)},choiceExpenseLabel(event.id,choice.label,choice.money??0),choice.money??0):c.finance,
  money:Math.max(0,c.money+(choice.money??0)),fame:earned,
  coachTrust:trust,squadRole:roleFromTrust(trust,c),agentTrust:choice.agentTrust===undefined?c.agentTrust:clamp((c.agentTrust??55)+choice.agentTrust),
  nextMatchReadiness:readiness,footballPlan:choice.footballPlan??c.footballPlan,captainClub:captaincy.captainClub,
  injuries:c.injuries+newInjuryCount(c,diagnosed,medical.setback),medicalLastKind:diagnosed?.kind??c.medicalLastKind,medicalForecastSeason:medicalSeason(c,diagnosed,event.id===INJURY_CARE_EVENT),recovery:medical.recovery,injurySeasons:undefined,
  relationship:choice.relationship??c.relationship,sponsor:choice.sponsor?.name??c.sponsor,
  pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT)},choice.effects)
}

/** Ponto de compatibilidade para sessões antigas e para finalizar quando já se atingiu o limite. */
export function continueVeteran(c:Career):Career{
 return playVeteranSeason(c)
}

/** Aplica a decisão e simula uma única temporada na mesma transação. */
function playVeteranSeason(c:Career,selection?:{event:Event;choice:Choice;index:number},featured?:SeasonFixtureControl):Career{
 if(c.completed||c.phase<totalSteps(c)||c.pendingMarket||c.pendingNews||c.pendingFixture)throw Error('Continue após resolver suas pendências')
 if(c.age>=MAX_RETIREMENT_AGE)return concludeCareer(c,true)
 const season=c.year+1
 if(season>MAX_SEASONS)return concludeCareer(c,true)
 const age=c.age
 const choice=selection?evolutionChoice(c,selection.event,selection.choice):undefined
 let evolution=evolutionSignals(c,selection?.event,selection?.choice)
 const ratings={...c.stats}
 for(const stat of stats)ratings[stat]=clamp(ratings[stat]+(choice?.effects[stat]??0))
 const sportingState=applySportingDecision(c,choice?.sporting)
 const sporting=sportingModifiers(c,season,c.coachTrust??45,ratings.talento,sportingState)
 if(!evolution){
  ratings.fisico=clamp(ratings.fisico-(sporting.coachActive?2:3))
  ratings.mental=clamp(ratings.mental+1)
 }
 const readiness=clamp((c.nextMatchReadiness??0)+(choice?.readiness??0),-20,20)
 const nextPlan=choice?.footballPlan??c.footballPlan
 const trustBeforeInjury=choice?clamp((c.coachTrust??45)+(choice.coachTrust??0)+Math.round(
  (choice.effects.disciplina??0)*.7+(choice.effects.mental??0)*.3+(choice.effects.reputacao??0)*.25)):
  c.coachTrust??45
 const currentRecovery=activeRecovery(c)
 const riskRandom=random(seedHash(c.seed+'|veterano-risco|'+season+'|'+c.club))
 const planRisk=nextPlan?FOOTBALL_PLANS[nextPlan].workload:1
 const wear=(ratings.fisico<45?.11:.04)*(c.nightlife==='farra'?1.65:1)*planRisk*sporting.wear
 const diagnosed=medicalDiagnosis(c,selection?.event,choice,evolution,currentRecovery,()=>choice&&!lockerMedicineId(selection?.event.id??'')&&
   (evolution?riskRandom()<careerInjuryChance(age,evolution,selection&&offPitchChoice(selection.event)?0:choice.risk??0,true,planRisk*sporting.wear*lifeMatchModifiers(c).injury):(riskRandom()<wear||riskRandom()<(choice.risk??0)*.55*sporting.wear))?
   legacyInjuryKinds[seedHash(c.seed+'|veterano-lesao|'+season)%legacyInjuryKinds.length]:undefined,'encerramento-veterano',planRisk*sporting.wear*lifeMatchModifiers(c).injury)
 evolution=evolutionAfterDiagnosis(evolution,diagnosed)
 const potentialNote=medicalPotentialNote(c.evolution,evolution,diagnosed)
 const medical=recoveryDecision(diagnosed??currentRecovery,choice?.recoveryApproach,age,ratings.fisico,
  random(seedHash(c.seed+'|volta-medica|'+c.phase+'|'+season))(),sporting.coachActive,featured?.legacyPositionChoices?undefined:choice?.returnLoad,healthCalendarEnabled(c)&&!featured?.legacyPositionChoices)
 const newRecovery=diagnosed||medical.setback?medical.recovery:undefined
 const injury=medical.recovery
 const development=evolution?{ratings,form:c.veteranForm,grew:false}:veteranDevelopment(c,ratings,choice,!!injury)
 Object.assign(ratings,development.ratings)
 const nextTrust=clamp(trustBeforeInjury+Math.round(lifeMatchModifiers(c).trust*.35)-(newRecovery?8:0))
 const role=choice?roleFromTrust(trustBeforeInjury,c):c.squadRole??'disputa'
 const performance=Math.max(.2,Math.min(.98,(ratings.talento*.32+ratings.fisico*.23+ratings.mental*.24+ratings.disciplina*.21)/100+readiness*.008+evolutionPerformance(evolution)))
 const randomizer=random(c.seed^Math.imul(season,0x66891))
 const workload=seasonWorkload({...c,sportingState,evolution},season,role,ratings,performance,trustBeforeInjury,injury,nextPlan,featured?.legacyPreparedCup,featured?.legacyPositionChoices)
 const recovery=afterCalendar(injury,workload)
 const {goals,assists}=workload
 const comeback=returnLoadOutcome(workload.returnLoad)
 const champion=workload.performanceVersion===1&&workload.squadTrack==='senior'?
  seniorLeagueWinner(c,season,performance,workload):performance>.67&&randomizer()<.22
 const matchBonus=seasonAppearancePayment(c,season,workload)
 const summary:SeasonSummary={...workload,season,age,club:c.club,residenceCountry:seasonResidenceCountry(c,season),readiness,footballPlan:nextPlan,champion,salary:seasonSalary(c,season)+matchBonus}
 const captaincy=selection?captaincyForChoice(c,selection.event.id,selection.index):{captainClub:c.captainClub}
 let history=selection?[...c.history,{age,title:selection.event.title,choice:selection.choice.label,
   outcome:medical.detail??captaincy.detail??selection.choice.storyResult??selection.choice.description}].slice(-120):c.history
 const agentTrust=choice?.agentTrust===undefined?c.agentTrust:clamp((c.agentTrust??55)+choice.agentTrust)
 const bootChoice=selection?bootChoiceUpdate(c,selection.event,selection.choice):{}
 const renewal=settleBootRenewal({...c,...bootChoice})
 const boot={...bootChoice,...renewal.patch}
 if(comeback)history=[...history,{age:c.age,title:'Volta aos jogos',choice:workload.returnLoad?.choice==='vinte'?'Entrada de até 20 minutos':'Uma rodada adicional',outcome:comeback}].slice(-120)
 if(renewal.history)history=[...history,renewal.history].slice(-120)
 const bootBonus=bootSeasonBonus({...c,...boot},season)
 const sponsorReceipt=choice?.sponsor&&choice.money&&choice.money>0?choice.money:0
 const directChange=(choice?.money??0)-sponsorReceipt
 const selectedFinance=selection?financeMovement({...c,finance:financeAfterChoice(c,selection.event.id,selection.choice)},
  choiceExpenseLabel(selection.event.id,selection.choice.label,directChange),directChange,{season,atClosing:true}):c.finance
 const financial=c.life?settleSeasonFinances(selectedFinance,{season,age,club:c.club,country:careerClub(c)?.country,cash:c.money,
  grossSalary:summary.salary,appearanceBonus:matchBonus,commercialBudget:fixedCommercialBudget(c,season),quick:c.mode==='rapido',sponsors:bootBonus+sponsorReceipt+publicSponsorRevenue(c,season),choiceChange:directChange,debt:c.rapidLuxuryDebt,preset:c.nightlife,marketSeed:c.seed,family:c.life.family,
  fame:fameRating(c),commission:seasonRepresentativeCommission(c)}):undefined
 const exposure=earnedFame(c,c.fame+(choice?(choice.fame??Math.round((ratings.reputacao-c.stats.reputacao)*.35)):0))
 let next:Career={...c,...boot,evolution,seenVariety:markVariety(c,selection?.event),...(selection?{lockerMedicine:applyLockerMedicine(c,selection.event,selection.choice),lifeState:applyLifeState(c,selection.event,selection.choice),podcast:applyPodcastChoice(c,selection.event,selection.choice)}:{}),sportingState,veteranForm:development.form,trainingHabits:adjustTrainingHabits(c,selection?.event,choice?.habitShift),year:season,age:age+1,stats:ratings,previousOverall:playerOverall(c),goals:c.goals+goals,assists:c.assists+assists,
    finance:financial?.finance??c.finance,rapidLuxuryDebt:financial?(c.rapidLuxuryDebt??0)-financial.debtPaid||undefined:c.rapidLuxuryDebt,
    money:financial?.cash??Math.max(0,c.money+summary.salary+bootBonus+(choice?.money??0)),trophies:c.trophies+(champion?1:0),history,captainClub:captaincy.captainClub,
    fame:exposure,injuries:c.injuries+newInjuryCount(c,diagnosed,medical.setback),medicalLastKind:diagnosed?.kind??c.medicalLastKind,medicalForecastSeason:medicalSeason(c,diagnosed,selection?.event.id===INJURY_CARE_EVENT),
    relationship:choice?.relationship??c.relationship,sponsor:choice?.sponsor?.name??c.sponsor,
    coachTrust:choice?nextTrust:c.coachTrust,agentTrust,squadRole:choice?roleFromTrust(nextTrust,c):c.squadRole,
    veteranPreparationYear:undefined,footballPlan:undefined,nextMatchReadiness:undefined,injurySeasons:undefined,recovery,seasonHistory:[...(c.seasonHistory||[]),summary].slice(-MAX_SEASONS)}
 if(selection&&choice)next=recordSeasonArc(c,commitCelebrityChoice(c,applyLinkedChoice(c,next,selection.event,choice),selection.event,choice),selection.event)
 next.pendingFixture=seasonFixture(next,season,readiness,featured)
 if(featured?.capture)return next
 next=finishAutomaticMatch(next,featured?.tactics,featured?.staffTactic)
 const finalSummary=next.seasonHistory?.at(-1)
 if(!finalSummary)throw Error('Resumo da temporada ausente')
 next=settlePublicSeason(c,settleLifeSeason(c,settleSeasonEvolution(c,next,finalSummary),finalSummary),finalSummary)
 const report=applyEliteSeasonHonours(next,finalSummary,createSeasonReport(next,finalSummary))
 next=updateMarketValue(next,finalSummary,report.leagueStatus)
 next.seasonReports=[...(next.seasonReports||[]),{...report,marketValue:next.marketValue}].slice(-MAX_SEASONS)
 next.awards=[...(next.awards||[]),...report.awards.map(title=>({season,title}))].slice(-120)
 next.boundNationalTeam=bindNationalCall(next,report)
 next.nationalCaps=(next.nationalCaps||0)+(report.calledUp?1:0)
 next.fame=seasonPublicity(c,next,finalSummary,report)
 const earned=report.competitions.filter(x=>x.champion).length-Number(finalSummary.champion)
 next.trophies+=earned
 next=commitDivisionMovement(next,report)
 next=returnFromLoan(next,finalSummary)
 next.history=[...next.history,{age:finalSummary.age,title:'Fim de temporada',choice:report.leagueStatus||'Permaneceu',
   outcome:'Seu valor de mercado agora é '+compactTransferMoney(next.marketValue??0)+'.'}].slice(-120)
 if(next.age>=MAX_RETIREMENT_AGE)next=concludeCareer(next,true)
 else if(!next.loanParentClub&&!next.pendingMarket?.loanBuyout&&(season%2===0||contractEndsIn(next,season)||(report.divisionMove&&next.pendingMarket)))next.pendingMarket=generateMarket(next,finalSummary)
 const id=c.seed+'-veterano-'+season
 const seasonSummary=finalSummary.matches+' de '+finalSummary.clubMatches+' jogos do clube, '+finalSummary.goals+' gols e '+finalSummary.assists+' assistências.'+
   (finalSummary.gamesMissed?' Lesão tirou você de '+finalSummary.gamesMissed+' '+(finalSummary.gamesMissed===1?'jogo.':'jogos.'):'')+(comeback?' '+comeback:'')+' '+report.headline
 const decision=selection?newsFor(c,selection.event,selection.choice,ratings,newRecovery,0,choice?.fame===undefined?undefined:exposure-c.fame):undefined
 if(decision){
  decision.id=id+'-decisao'
  if(development.grew)decision.summary+=' A sequência de boas decisões rendeu evolução no geral.'
  // The combined veteran preparation window includes age effects and the initial injury only.
  decision.press=pressMeta(c,{...c,stats:ratings,fame:exposure,
   coachTrust:nextTrust,recovery:injury,injurySeasons:undefined,nextMatchReadiness:readiness},season)
  if(newRecovery)decision.future='A lesão tirou você de '+workload.gamesMissed+' jogos do calendário.'+
   (recovery?' Ainda restam '+recovery.gamesRemaining+' jogos de recuperação.':' A recuperação terminou nesta temporada.')
  else if(nextPlan)decision.future='Plano aplicado: '+workload.minutes+' minutos em '+workload.matches+' jogos nesta temporada.'
  else decision.future='A escolha afetou a preparação e foi aplicada nesta temporada.'
  if(captaincy.headline&&!newRecovery){decision.headline=captaincy.headline;decision.future=captaincy.detail??decision.future}
  if(medical.detail){
   if(c.healthStoryVersion===1||healthCalendarEnabled(c))decision.summary=medicalExplanation(diagnosed,medical.detail)
   decision.headline=medical.setback?'Recaída adia retorno do atleta':
    choice?.recoveryApproach==='adiantada'?'Atleta antecipa a volta após teste médico':choice?.headline??decision.headline
   decision.future=medical.detail+' O calendário registrou '+workload.gamesMissed+' jogos fora.'
  }
  decision.summary+=potentialNote
  decision.summary=withCoachTrustReceipt(decision.summary,c.coachTrust??45,nextTrust,!!choice?.coachTrust,'Na preparação: ')
 }
 const news:NewsOutcome=decision&&!next.completed?{...decision,summary:(decision.summary+' '+seasonSummary).slice(0,649)}:
  {id,age:next.completed?next.age:age,choice:choice?.label??'Simular próxima temporada',eventId:'veterano-temporada',
   club:c.club,visual:'trophy',headline:next.completed?'Fim de carreira aos '+MAX_RETIREMENT_AGE+' anos':'Balanço da temporada veterana',
   summary:seasonSummary,tone:'mista',impacts:decision?.impacts??stats.filter(stat=>ratings[stat]!==c.stats[stat])
     .map(stat=>({stat,direction:ratings[stat]>c.stats[stat]?'up':'down'})),
   future:next.completed?'O atleta atingiu o limite de idade e encerrou a carreira.':'O desgaste físico pesa mais nesta fase; a experiência ajuda na leitura de jogo.',
   injury:!!newRecovery}
 const seasonNews=decision&&next.completed?[decision,news]:[news]
 const withEditions=queueSeasonEditions({...next,pendingNews:news,newsArchive:[...(next.newsArchive||[]),...seasonNews].slice(-NEWS_LIMIT)},report)
 return recordCareer(c,c.mode==='rapido'&&c.decisionLimit===17?withEditions:settleClubDismissal(withEditions),choice?.effects)
}
export function finishAutomaticMatch(c:Career,tactics:readonly (MatchAction|undefined)[]=[],staffTactic?:MatchChoice):Career {
  let next=c
  while(next.pendingFixture && !next.completed){
    const index=next.pendingFixture.moment
    const role=next.squadRole||'disputa'
    const choices:MatchChoice[]=role==='titular'
      ? ['atacar','equilibrar','atacar']
      : role==='reserva'
        ? ['segurar','equilibrar','segurar']
        : ['equilibrar','atacar','equilibrar']
    const automatic=next.pendingFixture.line.some(l=>l.card==='vermelho')
    // An explicit Rapid bench suggestion acts as team tactics only, never as
    // athlete participation (resolveFixture manual=false).
    const staff=index===1&&staffTactic&&c.mode==='rapido'&&
     featuredMatchParticipation(next,next.pendingFixture)==='bench'?staffTactic:undefined
    next=resolveFixture(next,staff??(!automatic?tactics[index]:undefined)??choices[index]??'equilibrar',!staff&&!automatic&&tactics[index]!==undefined)
  }
  return next
}
// O formato curto explícito mantém a idade de encerramento histórica, respeitando o novo mínimo.
// O campo ausente nos saves ativos mais antigos não significa opção de aposentadoria automática.
function finishShortFormat(c:Career){
 c.age=Math.max(MIN_RETIREMENT_AGE,c.age,(c.startAge??15)+18)
 c.pendingMarket=undefined
 c.pendingGoalMoment=undefined
 c.pendingPostMatchPress=undefined
 c.completed=true
 c.legacy=outcome(c)
}
export type SeasonFixtureControl={capture?:boolean;tactics?:readonly (MatchAction|undefined)[];derbyPrep?:DerbyPreparation;eventOverride?:Event;distanceScenario?:boolean;legacyPreparedCup?:true;legacyPositionChoices?:true;staffTactic?:MatchChoice}
export function upcomingFeaturedCupFinal(c:Career):boolean{
 const season=c.year+1
 return seasonSquadTrack(c,season)==='senior'&&!!nationalCupRun(c,season)?.finalOpponent
}
function seasonFixture(c:Career,season:number,readiness:number,featured?:SeasonFixtureControl):Fixture {
  const positional=featured?.legacyPositionChoices?{}:{positionalPlay:1 as const}
  const fixtureSeed=featured?seedHash(c.seed+'|partida-interativa|'+season+'|'+c.club):c.seed
  const load=c.seasonHistory?.at(-1)
  const cup=!featured?.legacyPreparedCup&&load?.season===season&&load.squadTrack==='senior'&&(load.calendar?.cup??0)>0?
   nationalCupRun(c,season):undefined
  const cupOpponent=cup?.finalOpponent
  if(cupOpponent){
   const cupSeed=seedHash(c.seed+'|final-nacional|'+season+'|'+c.club+'|'+cupOpponent.id)
   const derbyPrep=featured?.derbyPrep&&featuredMatchRivals(c).some(x=>x.club.id===cupOpponent.id)?featured.derbyPrep:undefined
   return {...createCupFinalFixture(cupSeed,season,c.club,cupOpponent,cup!.matches),readiness,...positional,
    ...(derbyPrep?{derbyPrep}:{}),...(featured?.distanceScenario?{distanceScenario:true as const}:{})}
  }
  const rival=featured?featuredMatchRivals(c):[]
  const rivalId=rival.length?rival[seedHash(c.seed+'|classico|'+season+'|'+c.club)%rival.length].club.id:undefined
  const fixture=createFixture(fixtureSeed,season,c.club,c.level,c.clubId,rivalId,c.brazilDivisions)
  // A preparation already committed in an older professional save must
  // resume with the opponent and competition the athlete saw before updating.
  const preparedCup=featured?.legacyPreparedCup&&!!c.life&&season>=7&&load?.squadTrack==='senior'&&
    (load?.calendar?.cup??0)>=4&&seedHash('final-de-copa|'+c.seed+'|'+season)%6===0
  return {...fixture,readiness,...positional,...(preparedCup?{competition:'cup' as const,round:load!.calendar!.cup,legacyPreparedCup:true as const}:{}),...(rivalId&&featured?.derbyPrep?{derbyPrep:featured.derbyPrep}:{}),
    ...(featured?.distanceScenario?{distanceScenario:true as const}:{})}
}

export function decide(c: Career, index: number,featured?:SeasonFixtureControl): Career {
  if(c.completed || c.phase>=totalSteps(c) || c.pendingMarket || c.pendingFixture || c.pendingRoleDecision) return c
  const e=featured?.eventOverride??currentEvent(c), selected=e.choices[index]
  if(!selected) throw new Error('Escolha inválida')
  if(isConductEvent(e.id))return applyCareerSideDecision(c,e,index,conductSerial(c,e))
  if(isPrivateSocialDecision(e.id))return applyCareerSideDecision(c,e,index,privateSocialSerial(c,e.id))
  const rawChoice=storyLifeResolveChoice(c,e,selected)
  const choice=evolutionChoice(c,e,rawChoice)
  let evolution=evolutionSignals(c,e,rawChoice)
  const captaincy=captaincyForChoice(c,e.id,index)
  const r=random(c.seed ^ Math.imul(c.phase+1,597399067))
  const risk=r()< (choice.risk||0)
  const ns={...c.stats}
  for(const stat of stats) ns[stat]=clamp(ns[stat]+(choice.effects[stat]||0))
  // Treino, disciplina, confiança e postura mudam as chances de titularidade.
  const trustDelta=Math.round((choice.effects.disciplina||0)*.95+(choice.effects.talento||0)*.65+
    (choice.effects.mental||0)*.45+(choice.effects.reputacao||0)*.4+
    (choice.effects.fisico||0)*.3)
  const reaction=e.id==='titular'?(index===0?6:index===1?8:-12):0
  const oldTrust=c.coachTrust??45
  const trust=clamp(oldTrust+trustDelta+reaction+(choice.coachTrust??0))
  const steps=totalSteps(c), endStep=c.phase+1
  const newYear=c.chronologyVersion===1?closedSeasonForPhase(c,endStep,steps):Math.floor(endStep*17/steps)
  const crossed=newYear>c.year
  const lifestyle=e.id==='noitada'?(index===1?'farra':index===0?'disciplinada':'equilibrada'):(c.nightlife??'equilibrada')
  const sponsor=choice.sponsor?.name ?? c.sponsor
  const currentRecovery=activeRecovery(c)
  const footballPlan=choice.footballPlan??c.footballPlan
  const sportingState=applySportingDecision(c,choice.sporting)
  const sporting=sportingModifiers(c,newYear,trust,ns.talento,sportingState)
  const workloadRisk=(footballPlan?FOOTBALL_PLANS[footballPlan].workload:1)*sporting.wear
  const fatigueRisk=(lifestyle==='farra'?.15:ns.fisico<45?.09:.035)*workloadRisk
  const spontaneousInjury=crossed&&!currentRecovery&&!lockerMedicineId(e.id)&&r()<fatigueRisk
  const riskFromState=evolution?(!lockerMedicineId(e.id)&&(crossed||!offPitchChoice(e))&&r()<careerInjuryChance(c.age,evolution,offPitchChoice(e)?0:choice.risk??0,crossed,workloadRisk*lifeMatchModifiers(c).injury)):((risk&&r()<.55)||spontaneousInjury)
  const diagnosed=medicalDiagnosis(c,e,choice,evolution,currentRecovery,()=>riskFromState?injuryKind(c):undefined,
   'principal-'+c.phase,workloadRisk*lifeMatchModifiers(c).injury)
  evolution=evolutionAfterDiagnosis(evolution,diagnosed)
  const potentialNote=medicalPotentialNote(c.evolution,evolution,diagnosed)
  const medical=recoveryDecision(diagnosed??currentRecovery,choice.recoveryApproach,c.age,ns.fisico,
   random(seedHash(c.seed+'|volta-medica|'+c.phase+'|'+newYear))(),sporting.coachActive,featured?.legacyPositionChoices?undefined:choice.returnLoad,healthCalendarEnabled(c)&&!featured?.legacyPositionChoices)
  const newRecovery=diagnosed||medical.setback?medical.recovery:undefined
  // Productive decisions compound over a season. Growth never cancels an explicit cost.
  const trainingQuality=athleticScore(choice.effects)+(choice.readiness??0)*.05
  const growth=!evolution&&crossed&&!currentRecovery&&!newRecovery&&lifestyle!=='farra'&&trainingQuality>=.8
    ? clamp(Math.round(trainingQuality*.8+(trust>=careerRoleThresholds(c).starter?1:0)+(c.age<28?1:0)),1,c.age<29?5:4)
    :0
  for(const stat of athleticStats){
    if(growth>0&&(choice.effects[stat]??0)>=0)ns[stat]=clamp(ns[stat]+growth)
  }
  const nightPenalty=lifestyle==='farra'?9:lifestyle==='disciplinada'?-3:0
  // Recompensa ou custo acumulado na próxima temporada, com redução gradual.
  const choiceMomentum=Math.round(((choice.effects.disciplina||0)*.65+(choice.effects.mental||0)*.45+
    (choice.effects.fisico||0)*.5+(choice.effects.reputacao||0)*.2))
  const momentum=clamp(Math.round((c.momentum||0)*.6)+choiceMomentum,-12,12)
  const readiness=clamp((c.nextMatchReadiness??0)+(choice.readiness??0),-20,20)
  const grade=()=>clamp(ns.talento*.37+Math.max(0,ns.fisico-nightPenalty)*.24+ns.mental*.19+ns.disciplina*.20+momentum*.9+readiness+evolutionPerformance(evolution)*100,0,100)/100
  const earlierPerformance=grade()
  // A condição física tende a cair no fim da carreira, em vez de crescer para sempre.
  if(!evolution&&crossed&&c.age>=30)ns.fisico=clamp(ns.fisico-(sporting.coachActive?1:2))
  if(!evolution&&crossed&&lifestyle==='farra')ns.disciplina=clamp(ns.disciplina-2)
  if(!evolution&&crossed&&lifestyle==='disciplinada')ns.fisico=clamp(ns.fisico+2)
  const development=evolution?{ratings:ns,form:c.veteranForm,grew:false}:veteranDevelopment(c,ns,choice,!!(newRecovery??currentRecovery))
  const restricted=development.ratings!==ns
  Object.assign(ns,development.ratings)
  const performance=restricted?grade():earlierPerformance
  const finalTrust=clamp(trust+(crossed?Math.round(lifeMatchModifiers(c).trust*.35):0)+evolutionTrust(evolution)-evolutionTrust(c.evolution)+Math.round(momentum*.35)-(newRecovery?8:0)-(lifestyle==='farra'&&crossed?4:0))
  const role=roleFromTrust(finalTrust,c)
  const selectionRole=roleFromTrust(clamp(finalTrust+(newRecovery?8:0)),c)
  const seasonInjury=medical.recovery
  const workload=crossed?seasonWorkload({...c,sportingState,evolution,...applyFirstContract(c,e.id)},newYear,selectionRole,ns,performance,clamp(finalTrust+(newRecovery?8:0)),seasonInjury,footballPlan,featured?.legacyPreparedCup,featured?.legacyPositionChoices):undefined
  const recovery=workload?afterCalendar(seasonInjury,workload):seasonInjury
  const goals=workload?.goals??0
  const assists=workload?.assists??0
  const won=workload?.performanceVersion===1&&workload.squadTrack==='senior'?
   seniorLeagueWinner(c,newYear,performance,workload):crossed&&performance>.62&&r()<Math.max(.06,(performance-.42)*.6)
  const matchBonus=workload?seasonAppearancePayment(c,newYear,workload):0
  const salary=crossed?seasonSalary(c,newYear)+matchBonus:0
  const delayed=e.id===WAGE_DELAY&&crossed&&choice.wageStance?Math.min(salary-matchBonus,Math.round(c.monthlySalary??2500)):0
  const settlement=e.id===WAGE_REPLY&&c.wageArrears?Math.round(c.wageArrears.amount*(choice.wageSettlement??0)/100):0
  const wageArrears:WageArrears|undefined=delayed&&choice.wageStance?{amount:delayed,club:c.club,readyAt:c.phase+2,stance:choice.wageStance}:e.id===WAGE_REPLY?undefined:c.wageArrears
  const thread=choice.thread
  const storyThreads=c.storyThreads||thread?{...c.storyThreads}:undefined
  if(storyThreads){
    for(const label of ['familia','vestiario'] as const)if(e.id===THREAD_IDS[label]||
     (label==='vestiario'&&storyThreads[label]?.club!==c.club))delete storyThreads[label]
    if(thread&&steps-endStep>=2&&!c.newsArchive?.some(article=>article.eventId===THREAD_IDS[thread]))storyThreads[thread]={club:c.club,readyAt:c.phase+2,answer:choice.label,
     alignment:thread==='familia'?(choice.effects.familia??0):(choice.coachTrust??0)}
  }
  const bootChoice=bootChoiceUpdate(c,e,choice)
  const renewal=crossed?settleBootRenewal({...c,...bootChoice}):undefined
  const boot={...bootChoice,...renewal?.patch}
  const bootBonus=crossed?bootSeasonBonus({...c,...boot},newYear):0
  const choiceSponsor=choice.sponsor&&choice.money&&choice.money>0?choice.money:0
  const directChange=(choice.money??0)-choiceSponsor
  const closingFinance=financeMovement({...c,finance:financeAfterChoice(c,e.id,choice)},choiceExpenseLabel(e.id,choice.label,directChange),
   directChange,{season:newYear,atClosing:true})
  const financial=c.life&&crossed?settleSeasonFinances(closingFinance,{season:newYear,age:c.age,club:c.club,
   country:careerClub(c)?.country,cash:c.money,grossSalary:salary,appearanceBonus:matchBonus,commercialBudget:fixedCommercialBudget(c,newYear),quick:c.mode==='rapido',sponsors:bootBonus+choiceSponsor+publicSponsorRevenue(c,newYear),withheldSalary:delayed,
   recoveredSalary:settlement,choiceChange:directChange,debt:c.rapidLuxuryDebt,preset:lifestyle,marketSeed:c.seed,family:c.life.family,
   fame:fameRating(c),commission:seasonRepresentativeCommission(c)}):undefined
  const money=financial?.cash??Math.max(0,c.money+(choice.money??0)+salary+bootBonus-delayed+settlement)
  const trophyCount=c.trophies+(won?1:0)
  const level=c.level
  const club=c.club
  const summary:SeasonSummary|undefined=workload?{
    ...workload,season:newYear,age:c.age,club:c.club,residenceCountry:seasonResidenceCountry(c,newYear),readiness,footballPlan,champion:won,salary,
  }:undefined
  const consequence=medical.detail??(newRecovery?injuryLabel(newRecovery.kind,newRecovery.severity)+' · previsão de '+weeksForGames(newRecovery.gamesRemaining)+' semanas e '+newRecovery.gamesRemaining+' jogos fora.':
    e.quick?(choice.headline?choice.description:index===0?'O convite trouxe exposição e cansaço antes do jogo.':'Você preservou o descanso e chegou mais preparado para jogar.'):
    e.id==='patrocinio'?(choice.sponsor?'Patrocínio fechado: '+choice.sponsor.name+'. '+choice.description:'Você recusou as propostas.'):
    choice.storyResult??(e.id.startsWith('dil-')||choice.headline?choice.description:
    e.id==='noitada'?(lifestyle==='farra'?'A farra prejudica recuperação e disciplina nos próximos anos.':lifestyle==='disciplinada'?'Sua rotina de atleta ajuda o condicionamento.':'Você manteve um equilíbrio fora de campo.'):
    won?'Sua temporada terminou com um título!':workload?`Temporada: ${workload.matches} jogos, ${goals} gols e ${assists} assistências.`:'A decisão influencia o futuro da carreira.'))
  const comeback=returnLoadOutcome(workload?.returnLoad)
  const history=[...c.history,...(comeback?[{age:c.age,title:'Volta aos jogos',choice:workload?.returnLoad?.choice==='vinte'?'Entrada de até 20 minutos':'Uma rodada adicional',outcome:comeback}]:[]),...(renewal?.history?[renewal.history]:[]),{age:c.age,title:e.title,choice:choice.label,outcome:consequence+(captaincy.detail?' '+captaincy.detail:'')}].slice(-120)
  const exposure=earnedFame(c,c.fame+(choice.fame??Math.round((ns.reputacao-c.stats.reputacao)*.35)),playerOverall({...c,stats:ns}),level)
  const pendingNews=newsFor(c,e,choice,ns,newRecovery,momentum,choice.fame===undefined?undefined:exposure-c.fame)
  if(newRecovery&&workload?.gamesMissed)pendingNews.future='Previsão inicial: '+newRecovery.gamesRemaining+' jogos fora. A lesão tirou você de '+workload.gamesMissed+' jogos do calendário.'+
    (recovery?' Ainda restam '+recovery.gamesRemaining+' jogos de recuperação.':' A recuperação terminou na simulação desta temporada.')
  if(captaincy.detail){
    if(!newRecovery)pendingNews.headline=captaincy.headline??pendingNews.headline
    pendingNews.summary+=' '+captaincy.detail
  }
  if(delayed)pendingNews.future='Um mês de salário não foi creditado no caixa. Você vai receber uma resposta do clube nas próximas decisões.'
  else if(e.id===WAGE_REPLY)pendingNews.future='A cobrança foi encerrada e '+(choice.wageSettlement??0)+'% do valor em atraso entrou no caixa.'
  else if(thread&&storyThreads?.[thread])pendingNews.future='O assunto ainda não terminou. Sua resposta vai mudar a próxima conversa.'
  if(choice.footballPlan&&!newRecovery){
    pendingNews.future=crossed
      ? 'Plano aplicado: '+(workload?.minutes??0)+' minutos em '+(workload?.matches??0)+' jogos nesta temporada.'
      : 'O plano ficou salvo e será usado no próximo calendário simulado.'
  }
  if(medical.detail){
    if(c.healthStoryVersion===1||healthCalendarEnabled(c))pendingNews.summary=medicalExplanation(diagnosed,medical.detail)
    pendingNews.headline=medical.setback?'Recaída adia retorno do atleta':
     choice.recoveryApproach==='adiantada'?'Atleta antecipa a volta após teste médico':choice.headline??pendingNews.headline
    pendingNews.future=medical.detail+(crossed?' O calendário registrou '+(workload?.gamesMissed??0)+' jogos fora.':'')
  }
  if(comeback)pendingNews.summary=(pendingNews.summary+' '+comeback).slice(0,555)
  if(potentialNote)pendingNews.summary=(pendingNews.summary+potentialNote).slice(0,649)
  if(development.grew)pendingNews.summary+=' A sequência de boas decisões rendeu evolução no geral.'
  if(!newRecovery)pendingNews.summary=withCoachTrustReceipt(pendingNews.summary,oldTrust,finalTrust,!!choice.coachTrust)
  if(growth&&!restricted)pendingNews.future+=' Uma boa rotina somou evolução aos atributos sem custo negativo nesta escolha.'
  const agentTrust=clamp((c.agentTrust??55)+(choice.agentTrust??0)+(e.id==='agente-publicidade'?(index===1?5:index===0?2:-3):e.id==='agente-conflito'?(index===0?7:index===1?-5:-20):0))
  const agentConflicts=Math.min(40,(c.agentConflicts||0)+(e.id==='agente-conflito'&&index!==0?1:0))
  const agent=e.id==='agente-conflito'&&index===2?'independente':c.agent
  const movement=c.life&&!crossed?financeMovement({...c,finance:financeAfterChoice(c,e.id,choice)},
   choiceExpenseLabel(e.id,choice.label,(choice.money??0)+settlement),(choice.money??0)+settlement):undefined
 let next:Career={...c,...boot,evolution,finance:financial?.finance??movement??financeAfterChoice(c,e.id,choice),
   rapidLuxuryDebt:financial?(c.rapidLuxuryDebt??0)-financial.debtPaid||undefined:c.rapidLuxuryDebt,...applyFirstContract(c,e.id),lockerMedicine:applyLockerMedicine(c,e,choice),lifeState:applyLifeState(c,e,choice),seenVariety:markVariety(c,e),podcast:applyPodcastChoice(c,e,choice),sportingState,scheduledStories:recordScheduledStory(c,e.id,'regular'),veteranForm:development.form,trainingHabits:adjustTrainingHabits(c,e,choice.habitShift),captainClub:captaincy.captainClub,wageArrears,storyThreads,footballPlan:crossed?undefined:footballPlan,pendingNews,newsArchive:[...(c.newsArchive||[]),pendingNews].slice(-NEWS_LIMIT),previousOverall:playerOverall(c),nextMatchReadiness:crossed?undefined:readiness,relationship:choice.relationship??c.relationship,momentum,agent,renownedAgentId:agent==='renomado'?c.renownedAgentId:undefined,agentTrust,agentConflicts,sponsor,nightlife:lifestyle,injurySeasons:undefined,recovery,coachTrust:finalTrust,squadRole:role,phase:endStep,year:newYear,age:c.chronologyVersion===1?ageAfterSeason(c,newYear):(c.startAge??15)+newYear,stats:ns,money,goals:c.goals+goals,assists:c.assists+assists,trophies:trophyCount,injuries:c.injuries+newInjuryCount(c,diagnosed,medical.setback),medicalLastKind:diagnosed?.kind??c.medicalLastKind,medicalForecastSeason:medicalSeason(c,diagnosed,e.id===INJURY_CARE_EVENT),level,club,fame:exposure,history,completed:false,legacy:'',
    seasonHistory:summary?[...(c.seasonHistory||[]),summary]:c.seasonHistory}
  next=recordSeasonArc(c,commitCelebrityChoice(c,applyLinkedChoice(c,next,e,rawChoice),e,rawChoice),e)
  if(summary){
    const receipt=next.pendingNews??pendingNews
    if(fanShift(receipt))next.fanAffinity=clamp((c.fanAffinity??50)+fanShift(receipt))
    const article={...receipt,press:pressMeta(c,next,summary.season)}
    next.pendingNews=article
    next.newsArchive=next.newsArchive?.map(n=>n.id===article.id?article:n)
    next.pendingFixture=seasonFixture(next,summary.season,readiness,featured)
    if(featured?.capture)return next
    let simulated=finishAutomaticMatch(next,featured?.tactics,featured?.staffTactic)
    const finalSummary=simulated.seasonHistory?.at(-1)
    if(finalSummary)simulated=settlePublicSeason(c,settleLifeSeason(c,settleSeasonEvolution(c,simulated,finalSummary),finalSummary),finalSummary)
    if(finalSummary){
      const report=applyEliteSeasonHonours(simulated,finalSummary,createSeasonReport(simulated,finalSummary))
      const earned=report.competitions.filter(x=>x.champion).length-Number(finalSummary.champion)
      const freshMilestones=newMilestones(simulated,finalSummary,report)
      simulated.trophies+=earned
      Object.assign(simulated,updateMarketValue(simulated,finalSummary,report.leagueStatus))
      simulated.seasonReports=[...(simulated.seasonReports||[]),{...report,marketValue:simulated.marketValue}].slice(-MAX_SEASONS)
      simulated.awards=[...(simulated.awards||[]),...report.awards.map(title=>({season:report.season,title}))].slice(-120)
      simulated.milestones=[...(simulated.milestones||[]),...freshMilestones].slice(-120)
      simulated.boundNationalTeam=bindNationalCall(simulated,report)
      simulated.nationalCaps=(simulated.nationalCaps||0)+(report.calledUp?1:0)
      simulated.fame=seasonPublicity(c,simulated,finalSummary,report)
      const callBefore=report.calledUp?{...simulated,stats:{...simulated.stats},fame:simulated.fame-(report.awards.includes('Convocação para a seleção')?3:0)}:undefined
      if(report.calledUp)simulated.stats.reputacao=clamp(simulated.stats.reputacao+4)
      Object.assign(simulated,queueSeasonEditions(simulated,report,callBefore))
      if(earned>0||report.awards.length>0){
        simulated.history=[...simulated.history,{age:report.age,title:'Destaques da temporada',choice:report.headline,
          outcome:[...report.competitions.filter(x=>x.champion).map(x=>'Título: '+x.name),...report.awards].join(' · ')}].slice(-120)
      }
      Object.assign(simulated,commitDivisionMovement(simulated,report))
    }
    if(finalSummary){
      const hadWindow=!!simulated.pendingMarket
      Object.assign(simulated,returnFromLoan(simulated,finalSummary))
      if(!simulated.loanParentClub&&!simulated.pendingMarket?.loanBuyout&&marketOpenForProfessional(simulated)&&(hadWindow||contractEndsIn(simulated,finalSummary.season)))simulated.pendingMarket=generateMarket(simulated,finalSummary)
    }
    if(endStep>=steps&&c.veteranExtension!==false&&finalSummary&&!simulated.loanParentClub&&!simulated.pendingMarket?.loanBuyout&&marketOpenForProfessional(simulated))simulated.pendingMarket=generateMarket(simulated,finalSummary)
    if(endStep>=steps&&c.veteranExtension===false)finishShortFormat(simulated)
    return openContractChoiceMarket(recordCareer(c,choice.contractAction||c.mode==='rapido'&&c.decisionLimit===17?simulated:settleClubDismissal(simulated),choice.effects),e,choice)
  }
  if(endStep>=steps&&c.veteranExtension===false)finishShortFormat(next)
  return openContractChoiceMarket(recordCareer(c,next,choice.effects),e,choice)
}
/**
 * Resolve a question in a day-to-day block. The central decision still simulates
 * the season, so a morning interview cannot silently advance the player's age.
 */
export function applyCareerSideDecision(c:Career,event:Event,index:number,serial:number,limit:Partial<Record<Stat,number>>={},contractProgress?:ContractProgress):Career {
 const selected=event.choices[index]
 if(!selected||c.completed||c.pendingNews||c.pendingMarket||c.pendingRoleDecision||c.pendingFixture||
  event.id.startsWith('vida-extracampo-luxo-')&&(c.pendingGoalMoment||c.pendingPostMatchPress||c.publicLife?.offPitchSeen?.includes(event.id)))
  throw new Error('Escolha adicional indisponível')
 if(isPrivateSocialDecision(event.id)){
  const recorded=commitPrivateSocial(c,event,selected,serial,requested=>earnedFame(c,requested),NEWS_LIMIT)
  if(recorded===c)throw new Error('Escolha adicional indisponível')
  return recordCareer(c,recorded)
 }
 // Hidden outcomes are resolved only after committing, including side decisions.
 const rawOption=storyLifeResolveChoice(c,event,selected)
 const option=evolutionChoice(c,event,rawOption)
 let evolution=evolutionSignals(c,event,rawOption)
 if((option.money??0)<-c.money)throw new Error('Escolha adicional indisponível')
 // Rápido has just one life choice per year; the Profissional's daily scenes are deliberately smaller.
 const quickSeason=c.mode==='rapido'&&c.decisionLimit===17&&serial<0
 const scaled=(n:number,max:number)=>clamp(Math.round(n*(quickSeason?1:.45)),-max,max)
 const effects={...option.effects}
 for(const stat of stats){
  const max=quickSeason?10:3
  const delta=scaled(effects[stat]??0,max)
  const allowance=c.age>=33&&athleticStats.some(key=>key===stat)?0:limit[stat]??max
  effects[stat]=Math.min(allowance,delta)
 }
 const isBench=event.id===BENCH_CONVERSATION_ID
 const choice:Choice={...option,effects,readiness:isBench?option.readiness:scaled(option.readiness??0,quickSeason?15:5),
  coachTrust:isBench?option.coachTrust:scaled(option.coachTrust??0,quickSeason?10:4)}
 const ratings={...c.stats}
 for(const stat of stats)ratings[stat]=clamp(ratings[stat]+(effects[stat]??0))
 const confidence=clamp((c.coachTrust??45)+(choice.coachTrust??0)+evolutionTrust(evolution)-evolutionTrust(c.evolution))
 const readiness=clamp((c.nextMatchReadiness??0)+(choice.readiness??0),-20,20)
 const recoveryBefore=activeRecovery(c)
 const roll=random(seedHash([c.seed,c.year,serial,event.id].join('|')))()
 const diagnosed=medicalDiagnosis(c,event,choice,evolution,recoveryBefore,()=>roll<(evolution?(choice.risk&&!offPitchChoice(event)?
  careerInjuryChance(c.age,evolution,choice.risk,false,lifeMatchModifiers(c).injury):0):(choice.risk??0)*.33)?injuryKind(c):undefined,
  'adicional-'+serial,lifeMatchModifiers(c).injury)
 evolution=evolutionAfterDiagnosis(evolution,diagnosed)
 const potentialNote=medicalPotentialNote(c.evolution,evolution,diagnosed)
 const medical=recoveryDecision(diagnosed??recoveryBefore,choice.recoveryApproach,c.age,evolution?.condition??ratings.fisico,
  random(seedHash([c.seed,c.year,serial,'volta-medica'].join('|')))(),
  sportingModifiers(c,c.year+1,confidence,ratings.talento,c.sportingState).coachActive,choice.returnLoad,healthCalendarEnabled(c))
 const injury=diagnosed||medical.setback?medical.recovery:undefined
 const actualFame=earnedFame(c,c.fame+scaled(choice.fame??0,quickSeason?15:5))
 const o:Choice={...choice,fame:actualFame-c.fame,readiness:readiness-(c.nextMatchReadiness??0)||undefined}
 const news=newsFor(c,event,o,ratings,injury,0)
 news.id=c.seed+'-diario-'+serial
 if(medical.detail){
  news.headline=medical.setback?'Recaída adia retorno do atleta':choice.recoveryApproach==='adiantada'
   ?'Atleta antecipa a volta após teste médico':choice.headline??news.headline
  news.summary=medicalExplanation(diagnosed,medical.detail)
  news.future='A previsão fica registrada para o próximo calendário. O ano da carreira não mudou.'
 }
 if(potentialNote)news.summary=(news.summary+potentialNote).slice(0,649)
 const next:Career={...c,evolution,finance:c.life?financeMovement({...c,finance:financeAfterChoice(c,event.id,choice)},choiceExpenseLabel(event.id,choice.label,choice.money??0),choice.money??0):c.finance,...applyFirstContract(c,event.id),...bootChoiceUpdate(c,event,choice),lockerMedicine:applyLockerMedicine(c,event,choice),lifeState:applyLifeState(c,event,choice),seenVariety:markVariety(c,event),stats:ratings,previousOverall:playerOverall(c),medicalForecastSeason:medicalSeason(c,diagnosed,event.id===INJURY_CARE_EVENT),coachTrust:confidence,squadRole:roleFromTrust(confidence,c),
   money:c.money+(choice.money??0),fame:actualFame,
   relationship:choice.relationship??c.relationship, nextMatchReadiness:readiness,
   agentTrust:option.agentTrust===undefined?c.agentTrust:
    clamp((c.agentTrust??55)+(isBench?option.agentTrust:scaled(option.agentTrust,quickSeason?10:4))),
   sponsor:choice.sponsor?.name??c.sponsor,
   podcast:applyPodcastChoice(c,event,choice),
   footballPlan:choice.footballPlan??c.footballPlan,
   sportingState:applySportingDecision(c,choice.sporting),
   trainingHabits:adjustTrainingHabits(c,event,choice.habitShift),
   injuries:c.injuries+newInjuryCount(c,diagnosed,medical.setback),medicalLastKind:diagnosed?.kind??c.medicalLastKind,recovery:injury??medical.recovery,injurySeasons:undefined,
   history:[...c.history,{age:c.age,title:event.title,choice:choice.label,outcome:medical.detail??choice.storyResult??choice.description}].slice(-120),
   pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT)}
 let linked=recordSeasonArc(c,commitCelebrityChoice(c,applyLinkedChoice(c,next,event,rawOption,contractProgress),event,rawOption),event)
 if(isConductEvent(event.id)){
  linked=commitConductChoice(c,linked,event,rawOption)
  linked.squadRole=roleFromTrust(linked.coachTrust??45,linked)
  if(linked.conduct?.dismissalDue)linked=openConductDismissal(linked)
 }
 for(const stat of athleticStats){
  const allowance=limit[stat]
  if(allowance!==undefined&&linked.stats[stat]>c.stats[stat]+Math.max(0,allowance))
   linked.stats[stat]=c.stats[stat]+Math.max(0,allowance)
 }
 const recorded=recordCareer(c,linked,effects)
 return choice.lifeSelection?openContractChoiceMarket(recorded,event,choice):recorded
}
/** Rescisão confirmada abre propostas sem taxa; nenhuma troca é automática. */
function openConductDismissal(c:Career):Career{
 if(!c.conduct?.dismissalDue)return c
 const conduct={...c.conduct,dismissalDue:undefined}
 if(!marketOpenForProfessional(c)||c.completed||c.age>=MAX_RETIREMENT_AGE||c.pendingMarket||c.loanParentClub||c.rivalSeason)
  return {...c,conduct}
 const recent=c.seasonHistory?.at(-1)
 const summary=recent?.club===c.club?recent:{season:Math.max(1,c.year),club:c.club,age:c.age,matches:0,goals:0,assists:0,champion:false,salary:0}
 const market=generateMarket(c,summary,{released:true,noLoans:true,conductDismissal:true})
 if(!market.offers.length)return {...c,conduct}
 const article=c.pendingNews
 const news=article&&{...article,headline:(article.headline+'; clube rescinde o contrato').slice(0,240),
  summary:(article.summary+' A diretoria rescindiu o contrato. Seu representante buscou propostas sem taxa de transferência. A suspensão continua.').slice(0,649),
  future:'Você precisa escolher outro clube. A mudança não altera a suspensão.'}
 return {...c,conduct,pendingMarket:market,monthlySalary:0,contractUntilSeason:summary.season,releaseClause:undefined,captainClub:undefined,
  pendingNews:news,newsArchive:news?c.newsArchive?.map(n=>n.id===news.id?news:n):c.newsArchive}
}

/** Uma negociação direta não simula a temporada nem muda prazo ou clube. */
export function resolveContractRaise(c:Career,index:number,serial=-20000-c.year*200-c.phase*2,progress:ContractProgress={step:c.phase,wait:1}):Career{
 const event=contractRaiseEvent(c,progress)
 if(!event||!event.choices[index])return c
 return applyCareerSideDecision(c,event,index,serial-Number(serial<0&&event.id.endsWith('contraproposta')),{},progress)
}

/** Confirmation in the Contracts desk: terminate before opening a new free-agent contract. */
export function resolveVoluntaryRelease(c:Career):Career{
 const {salary,cost,block}=voluntaryReleaseQuote(c)
 if(block||c.age>=MAX_RETIREMENT_AGE)return c
 const recent=c.seasonHistory?.at(-1)
 const season=Math.max(1,c.year)
 const summary=recent?.club===c.club?{...recent,season}:{season,club:c.club,age:c.age,matches:0,goals:0,assists:0,champion:false,salary:0}
 const market=generateMarket(c,summary,{noLoans:true,released:true,voluntaryRelease:{cost,previousSalary:salary}})
 if(!market.offers.length)return c
 const title='Rescisão a pedido do atleta'
 const choice='Confirmar rescisão'
 const detail=(cost?'A saída custou '+transferMoney(cost,'Brasil')+'.':'A saída foi concluída sem multa pelo fim do prazo.')+
  ' O salário de '+transferMoney(salary,'Brasil')+'/mês foi encerrado. Você fica sem clube até aceitar uma proposta.'
 const seasonId=c.year+1
 const news:NewsOutcome={id:c.seed+'-rescisao-'+seasonId+'-'+c.phase+'-'+(c.clubId??'origem'),age:c.age,eventId:VOLUNTARY_RELEASE_EVENT,
  editorial:'transferencia',edition:'mercado',club:c.club,choice,headline:c.name+' encerra contrato com '+c.club,
  summary:detail,visual:'career',tone:'mista',impacts:[],future:'Escolha outro clube para voltar a jogar e receber salário.',injury:false}
 const life=c.life?{...c.life,contractPreference:undefined,
  office:c.life.office?{...c.life.office,counter:undefined}:undefined,
  history:recordLifeHistory(c.life.history,{age:c.age,season:seasonId,title,choice,eventId:VOLUNTARY_RELEASE_EVENT+'-'+(c.clubId??c.club)})}:undefined
 const next:Career={...c,life,pendingMarket:market,monthlySalary:0,releaseClause:undefined,contractUntilSeason:season,
  captainClub:undefined,money:c.money-cost,finance:financeMovement(c,'Multa · rescisão de contrato',-cost),history:[...c.history,
   {age:c.age,title,choice,outcome:detail}].slice(-120)}
 return recordCareer(c,queueCareerNews(next,[{...news,press:pressMeta(c,next,seasonId)}]))
}

/** Standalone sporting discussion: no simulated year and no automatic move. */
export function resolveBenchConversation(c:Career,index:number,serial=-300-c.year,limit:Partial<Record<Stat,number>>={}):Career{
 const event=benchConversationEvent(c)
 const choice=event?.choices[index]
 const receipt=benchConversationReceipt(c,index)
 if(!event||!choice||!receipt)throw Error('Conversa sobre minutos indisponível')
 const after=applyCareerSideDecision(c,event,index,serial,limit)
 const message=index===0?after.squadRole==='titular'?' A confiança suficiente colocou você entre os titulares.':
  after.squadRole==='disputa'&&c.squadRole==='reserva'?' Você passou a disputar uma vaga.':' Seu papel no elenco ainda não mudou.':''
 const opened=openContractChoiceMarket({...after,benchConversation:receipt},event,choice)
 const note=opened.pendingNews
 if(!note)return opened
 const response=choice.contractAction?(opened.pendingMarket?
   ' Há propostas para avaliar. Você ainda não mudou de clube.':' A conversa não abriu propostas agora.'):''
 const news={...note,summary:(note.summary+message+response).slice(0,649)}
 return {...opened,pendingNews:news,newsArchive:opened.newsArchive?.map(n=>n.id===news.id?news:n)}
}

/** Uma decisão pessoal e um lance em campo por temporada; contratos ficam à parte. */
export function resolveRapidSeasonPersonal(c:Career,index:number):Career {
 const event=rapidSeasonPersonal(c)??rapidOptionalPersonal(c)
 if(!event||!event.choices[index])return c
 const next=c.year<=1&&rapidOpeningLife(c)?.id===event.id?resolveRapidOpeningLife(c,index):
  applyCareerSideDecision(c,event,index,isPrivateSocialDecision(event.id)?privateSocialSerial(c,event.id):-100-c.year)
 const flag=event.id===RAPID_LUXURY?'luxury':event.id===RAPID_VIP?'vip':undefined
 const loan=event.id===RAPID_LUXURY&&index===0?rapidLuxuryQuote(c).balance:undefined
 return {...next,finance:c.life&&event.id===RAPID_LUXURY&&index===0?financeAcquireAsset(next,rapidLuxuryQuote(c).price,rapidLuxuryQuote(c).house?'imovel':'movel'):next.finance,rapidPersonalSeason:c.year+1,...(flag?{rapidSignatures:{...c.rapidSignatures,[flag]:true}}:{}),
  ...(loan?{rapidLuxuryDebt:loan}:{})}
}

function rapidOfficeAgenda(c:Career):{required?:Event;optional?:Event[]}{
 if(!rapidSeasonReady(c)||!rapidPersonalDone(c))return {}
 const medical=healthCalendarEnabled(c)||c.healthStoryVersion===1?medicalReturnEvent(c):undefined
 const medicalPending=medical&&!c.newsArchive?.some(n=>n.id===c.seed+'-diario-'+((medical.id===RETURN_LOAD_EVENT_ID?-800:-500)-c.year))?medical:undefined
 const returnChoice=medicalPending?.id===RETURN_LOAD_EVENT_ID?medicalPending:undefined
 if(medicalPending&&!returnChoice)return {required:medicalPending}
 const conduct=conductEventFor(c,'rapid',upcomingFeaturedCupFinal(c))
 if(conduct)return {required:conduct}
 const social=privateSocialFollowUp(c)
 if(social)return {required:social}
 const firstGuide=isGuidedFirstSeason(c)
 const moneyDue=c.rapidPacingVersion!==1||c.rapidFinanceSeason===undefined||(c.year+1-c.rapidFinanceSeason)%3===0
 const moneyEvent=moneyDue?rapidFinanceEvent(c):undefined
 const optionalMoney=c.rapidPacingVersion===1&&c.rapidFinanceSeason!==undefined&&moneyEvent&&!moneyEvent.quick
 if(moneyEvent&&!optionalMoney)return {required:moneyEvent}
 const event=c.phase>=totalSteps(c)?veteranEvent(c):currentEvent(c)
 const done=c.newsArchive?.some(n=>n.id===c.seed+'-diario-'+(-200-c.year))
 if(!done&&event&&(event.id==='patrocinio'&&!c.commercial||[BOOT_SPONSORSHIP_EVENT_ID,'primeiro-contrato'].includes(event.id))){
  if(c.rapidPacingVersion===1&&event.id===BOOT_SPONSORSHIP_EVENT_ID&&(firstGuide||c.bootContract||c.bootNextOfferYear!==undefined)){
   return {optional:[...(returnChoice?[returnChoice]:[]),...(moneyEvent?[moneyEvent]:[]),event,...(veteranRoleEvent(c)?[veteranRoleEvent(c)!]:[])]}
  }
  return {required:event}
 }
 const field=done?undefined:fieldRoleEventFor(c)
 const newRole=veteranRoleEvent(c)
 return field?{required:field}:{optional:[...(returnChoice?[returnChoice]:[]),...(moneyEvent?[moneyEvent]:[]),...(newRole?[newRole]:[])]}
}
export const rapidSeasonOffice=(c:Career):Event|undefined=>rapidOfficeAgenda(c).required
export const rapidOptionalOffices=(c:Career):readonly Event[]=>rapidOfficeAgenda(c).optional??[]
export function compactRapidRoutineExam(c:Career):Career{
 return registerRapidNegativeScreening(c,rapidSeasonOffice(c))
}
export function resolveRapidSeasonOffice(c:Career,index:number,optionalId?:string):Career {
 const event=optionalId===undefined?rapidSeasonOffice(c):rapidOptionalOffices(c).find(item=>item.id===optionalId)
 if(!event||!event.choices[index])return c
 if(rapidFinanceEvent(c)?.id===event.id){
  const next=applyCareerSideDecision(c,event,index,-1800-c.year)
  return next===c?c:{...next,rapidFinanceSeason:c.year+1}
 }
 return applyCareerSideDecision(c,event,index,isConductEvent(event.id)?conductSerial(c,event):isPrivateSocialDecision(event.id)?privateSocialSerial(c,event.id):(event.id===RETURN_LOAD_EVENT_ID?-800:event.id===VETERAN_ROLE_EVENT?-968:event.visual==='health'?-500:-200)-c.year)
}

const rapidFixtureBase:Event={id:'rapido-jogo-decisivo',category:'campo',title:'Decisão em campo',
 story:'Último jogo em destaque na temporada.',choices:[C('Disputar o lance','O placar foi apurado pelo motor da partida.',{})]}
function runRapidFixture(c:Career,event:Event,control:SeasonFixtureControl){
 return c.phase>=totalSteps(c)?playVeteranSeason(c,{event,choice:event.choices[0],index:0},control):
  decide(c,0,{...control,eventOverride:event})
}
export type RapidSeasonMatchAction=MatchAction|'automatico'
export const rapidBenchPlans=[
 {id:'atacar',label:'Sugerir pressão alta',detail:'A comissão acelera a jogada, mas dá espaço para o adversário.'},
 {id:'segurar',label:'Sugerir fechar os espaços',detail:'A comissão protege a defesa e aceita ter menos espaço para atacar.'},
] as const satisfies readonly {id:MatchChoice;label:string;detail:string}[]
export function rapidSeasonMatch(c:Career){
 if(!rapidSeasonReady(c)||!rapidPersonalDone(c)||rapidSeasonOffice(c))return
 // Everything before the chosen moment is deterministic and never written as a partial season.
 const projected=runRapidFixture(c,rapidFixtureBase,{capture:true})
 const opening=projected.pendingFixture
 if(!opening)return
 const sample=fixtureSample(projected,opening)
 const participation=participationFromSample(sample,opening)
 if(participation!=='on-field')return {fixture:opening,kind:'automatic' as const,participation,minute:0,
  title:featuredReturnCameo(projected,opening)?'Volta com minutos controlados':participation==='bench'?'Você ficou no banco':'Fora da partida',story:featuredLineupLine(projected,opening),options:[],
  competitionNote:undefined}
 const distanceScenario=dueRapidDistance(c)
 const auto=projected.squadRole==='titular'?['atacar','equilibrar']:
  projected.squadRole==='reserva'?['segurar','equilibrar']:['equilibrar','atacar']
 let fixture=previewFixtureMoment(projected,distanceScenario?{...opening,distanceScenario:true as const}:opening,auto[0] as MatchChoice,false)
 // O Rápido mostra um único lance interativo. Em uma rodada tensa, não
 // pule a discussão aos 57′ só porque o rodízio geral escolheu os 81′.
 const recentReferee=c.matchHistory?.some(m=>m.season>=opening.season-3&&m.line.some(l=>l.fieldAction?.startsWith('arbitro')))
 const openScene=fieldMatchScene(projected,fixture)
 const refereeSpotlight=!distanceScenario&&!recentReferee&&openScene?.kind==='referee'
 const teammateSpotlight=!distanceScenario&&(openScene?.kind==='teammate'||openScene?.kind==='keeper')
 const slot=!distanceScenario&&(c.year%3===1||refereeSpotlight||teammateSpotlight)?1:2
 if(slot===2)fixture=previewFixtureMoment(projected,fixture,auto[1] as MatchChoice,false)
 const scene=fieldMatchScene(projected,fixture)
 const freeKick=!scene&&scheduledOfficialSetPiece(projected,fixture)==='bater-falta'?
  {minute:57,title:'Falta direta para o seu time',story:'Você é o cobrador oficial. Bata direto, chame uma jogada ensaiada ou deixe outro jogador cobrar.',options:setPieceOptions}:undefined
 const moment=scene??freeKick??rapidMatchMoment(fixture,true,projected.position==='Goleiro')
 const competitionNote=featuredLineupLine(projected,opening)+(sample.competition.depth>0?' Neste elenco, a concorrência pesa na disputa por minutos.':'')
 return {fixture,...moment,kind:'play' as const,participation,competitionNote}
}
/** A diretoria decide depois que todos os resultados da temporada foram fechados. */
export function settleClubDismissal(c:Career):Career{
 if(!marketOpenForProfessional(c)||!c.monthlySalary||c.age>=MAX_RETIREMENT_AGE)return c
 const summary=c.seasonHistory?.at(-1),report=c.seasonReports?.at(-1)
 if(!summary||report?.season!==summary.season||summary.season!==c.year)return c
 if(c.pendingMarket?.loanBuyout||c.pendingMarket?.dismissal||c.pendingMarket?.conductDismissal||c.pendingMarket?.voluntaryRelease||c.pendingMarket?.storyContract||c.rivalSeason)return c
 const reason=clubDismissalReason(c,summary,report)
 if(!reason)return c
 const dismissal:RapidDismissal={reason,club:c.club,previousSalary:c.monthlySalary}
 const market=generateMarket(c,summary,{dismissal,noLoans:true,released:true})
 // Não há dispensa sem destinos suficientes para continuar a carreira.
 if(market.offers.length===0)return c
 const detail=dismissalReasonText[reason]
 const news:NewsOutcome={id:c.seed+'-dispensa-'+summary.season,age:c.age,club:c.club,
   eventId:'rapido-dispensa',edition:'mercado',visual:'career',choice:'Decisão da diretoria',
   headline:c.club+' dispensa o atleta',summary:'Na carreira simulada, o clube encerrou o vínculo. '+detail,
   future:'Para continuar jogando, você precisa assinar com outro clube. Não há renovação ou permanência.',
   tone:'ruim',impacts:[],injury:false,press:pressMeta(c,c,summary.season)}
 const life=c.life?{...c.life,contractPreference:undefined,office:c.life.office?{...c.life.office,counter:undefined}:undefined,
  history:recordLifeHistory(c.life.history,{age:c.age,season:summary.season,title:'Dispensa',choice:'Decisão da diretoria',eventId:'rapido-dispensa'})}:undefined
 return queueCareerNews({...c,life,pendingMarket:market,contractUntilSeason:summary.season,
   monthlySalary:0,releaseClause:undefined,captainClub:undefined,history:[...c.history,{age:c.age,title:'Dispensa',
     choice:'Decisão da diretoria',outcome:detail}].slice(-120)},[news])
}

export function resolveRapidSeasonMatch(c:Career,id:RapidSeasonMatchAction,benchPlan?:MatchChoice):Career {
 const match=rapidSeasonMatch(c)
 if(!match||((match.kind==='automatic')!==(id==='automatico')))return c
 const staff=benchPlan&&rapidBenchPlans.find(plan=>plan.id===benchPlan)
 if(benchPlan&&(!staff||match.kind!=='automatic'||match.participation!=='bench'||c.rapidPacingVersion!==1))return c
 const option=match.options.find(item=>item.id===id)
 if(id!=='automatico'&&!option)return c
 const tactics:Array<MatchAction|undefined>=[]
 if(id!=='automatico')tactics[match.fixture.moment]=id
 const event={...rapidFixtureBase,choices:[{...rapidFixtureBase.choices[0],label:option?.label??staff?.label??'Simular partida'}]}
 const distanceScenario=match.fixture.distanceScenario===true
 const next=runRapidFixture(c,event,{tactics,distanceScenario,staffTactic:staff?.id})
 const last=next.matchHistory?.at(-1)
 if(!last||last.season!==next.year||next.year!==c.year+1)return next
 const moment=last.line.filter(line=>line.minute===match.minute||
  (isRapidPlayAction(id)||isTeammateMatchAction(id)||isPositionalAction(id))&&line.minute===match.minute+4&&line.scorer==='opponent').map(line=>line.text).join(' ')
 const otherKick=last.line.find(l=>l.minute!==match.minute&&(l.fieldAction==='penalti-assumir'||l.setPiece==='bater-falta'))
 const kickText=otherKick?' Aos '+otherKick.minute+'′: '+otherKick.text:''
 const score=(last.competition==='cup'?'Final da copa · ':'')+match.fixture.club+' '+last.scoreUs+' × '+last.scoreThem+' '+last.opponent
 const verdict=last.competition==='cup'?last.line.at(-1)?.text:rapidDecisiveSummary(match.fixture,match.minute,last)
 const debt=c.rapidLuxuryDebt??0
 const settledByLedger=next.finance?.history.at(-1)?.season===next.year
 const paid=settledByLedger?next.finance!.history.at(-1)!.debtPaid:Math.min(debt,next.money,Math.floor((next.seasonHistory?.at(-1)?.salary??0)*.4))
 const balance=debt-paid
 const quote=paid?rapidLuxuryQuote(c):undefined
 const receipt=quote?' Prestação descontada do salário: '+quote.money(paid)+'. '+(balance?'Ainda faltam '+quote.money(balance)+'.':'Compra quitada.'):''
 const disciplinary=next.newsArchive?.find(n=>n.id===c.seed+'-campo-'+last.season+'-expulsao')?.future
 const matchEffects=fieldMatchEffectText(last)
 const absenceText=match.story+(staff?' A comissão considerou sua orientação nos 57′: '+staff.label+'.':'')
 const comeback=returnLoadOutcome(next.seasonHistory?.at(-1)?.returnLoad)
 const summary=score+'. '+(match.kind==='automatic'?absenceText:moment||'O lance não terminou em gol.')+kickText+(verdict?' '+verdict:'')+(disciplinary?' '+disciplinary:'')+(matchEffects?' '+matchEffects:'')+(comeback?' '+comeback:'')+receipt
 const freshId=next.pendingNews?.id
 const stamp=(n:NewsOutcome)=>n.id===freshId&&(n.eventId===event.id||next.completed)?{
  ...n,headline:next.completed?n.headline:score,
  summary:(n.injury||next.completed?summary+' '+n.summary:summary).slice(0,649),
  future:n.injury||next.completed?n.future:match.kind==='automatic'?'O placar fica registrado no histórico do clube.':'O placar e a sua participação ficam registrados no histórico.',
 }:n
 const finalized=settleClubDismissal({...next,...(distanceScenario?{rapidSignatures:{...c.rapidSignatures,distance:true}}:{}),
  ...(paid&&!settledByLedger?{money:next.money-paid,rapidLuxuryDebt:balance||undefined}:{}),
  pendingNews:next.pendingNews?stamp(next.pendingNews):undefined,newsArchive:next.newsArchive?.map(stamp),
  pressMatches:next.pressMatches?.map(row=>match.kind==='play'&&row.season===last.season&&row.opponent===last.opponent?{...row,featured:true}:row)})
 // Legacy Rapid saves debit the installment only here, after the normal closure.
 return paid&&!settledByLedger?settleSeasonGoal(finalized,true):finalized
}

/** Settles the DNP round without turning the score notice into an extra prompt. */
export function advanceAbsentRapidMatch(c:Career):Career {
 const next=resolveRapidSeasonMatch(c,'automatico')
 if(next===c||next.pendingNews?.eventId!=='rapido-jogo-decisivo'||next.pendingNews.injury||
   next.completed||next.trophies>c.trophies)return next
 // Keep any award, call-up, dismissal or unrelated pending outcome.
 return acknowledgeNews(next,true)
}

/** O primeiro convite pessoal não consome uma temporada nem uma das 17 escolhas centrais. */
export function resolveRapidOpeningLife(c:Career,index:number):Career {
 const event=rapidOpeningLife(c)
 if(!event)return c
 const next=applyCareerSideDecision(c,event,index,-1)
 if((event.choices[index].fame??0)<7||!next.pendingNews)return next
 const news:NewsOutcome={...next.pendingNews,edition:'polemica'}
 return {...next,pendingNews:news,newsArchive:next.newsArchive?.map(item=>item.id===news.id?news:item)}
}
export function resolveNaturalization(c:Career,action:NaturalizationAction):Career {
 const {next,news}=applyNaturalization(c,action)
 return queueCareerNews({...next,previousOverall:playerOverall(c)},[{...news,press:pressMeta(c,next,c.year+1)}])
}
export function resolveDebutMemory(c:Career,index:number):Career{
 const memory=c.debutMemory,event=debutMemoryEvent(c),choice=event?.choices[index],selected=debutMemoryChoice(index)
 if(!memory||!event||!choice||!selected||c.pendingNews)throw Error('Memória da estreia indisponível')
 const ratings={...c.stats}
 for(const stat of stats)ratings[stat]=clamp(ratings[stat]+(choice.effects[stat]??0))
 const news={...newsFor(c,event,choice,ratings,undefined,0),id:c.seed+'-memoria-estreia',
  age:memory.age,club:memory.club,future:'A lembrança fica no diário. Seu calendário e os resultados da estreia não mudam.'}
 const next=recordCareer(c,{...c,debutMemory:{...memory,choice:selected},stats:ratings,previousOverall:playerOverall(c),
  history:[...c.history,{age:memory.age,title:'Memória da estreia · '+memory.club,choice:choice.label,outcome:news.summary}].slice(-120),
  pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT)},choice.effects)
 // A lembrança pertence ao clube/temporada da estreia, inclusive quando a temporada terminou.
 const article={...news,press:{...pressMeta(c,next,memory.season),phase:c.phase,country:clubByName(memory.club)?.country}}
 return {...next,pendingNews:article,newsArchive:next.newsArchive?.map(n=>n.id===article.id?article:n)}
}
export function resolveNationalMoment(c:Career,index:number):Career{
 if(c.pendingNews)throw Error('A edição anterior precisa ser lida primeiro')
 const {state,event,choice,match}=resolveNationalMomentState(c,index)
 const ratings={...c.stats}
 for(const stat of stats)ratings[stat]=clamp(ratings[stat]+(choice.effects[stat]??0))
 const news={...newsFor(c,event,choice,ratings,undefined,0),
  id:c.seed+'-selecao-momento-'+event.id,
  eventId:match?'amistoso-da-selecao':event.id,
  headline:match?'Amistoso: '+match.country+' '+match.us+' × '+match.them+' '+match.opponent:choice.label,
  future:match?'O amistoso não altera jogos, gols ou assistências pelo clube.':'Sua escolha fica registrada no diário da seleção.'}
 const next=recordCareer(c,{...c,nationalMoments:state,stats:ratings,previousOverall:playerOverall(c),fame:Math.max(0,c.fame+(choice.fame??0)),
  history:[...c.history,{age:c.age,title:event.title,choice:choice.label,outcome:news.summary}].slice(-120),
  pendingNews:news,newsArchive:[...(c.newsArchive??[]),news].slice(-NEWS_LIMIT)},choice.effects)
 if(!match)return next
 const article={...next.pendingNews!,press:{...pressMeta(c,next,match.season),country:match.country}}
 return {...next,pendingNews:article,newsArchive:next.newsArchive?.map(n=>n.id===article.id?article:n)}
}
export {CAREER_SAVE_KEY as SAVE_KEY} from './career-entry-state.ts'
export function validCareer(v: unknown): v is Career {
  if(!v||typeof v!=='object')return false
  const c=v as Partial<Career>
  return (c.seasonGoals===undefined||validSeasonGoals(c.seasonGoals,c.year??0))&&
    (c.healthStoryVersion===undefined||c.healthStoryVersion===1)&&
    (c.lockerMedicine===undefined||validLockerMedicineStory(c.lockerMedicine,c.year!))&&
    (c.decisionPresentation===undefined||validDecisionPresentation(c.decisionPresentation))&&
    (c.brazilDivisions===undefined||validBrazilDivisions(c.brazilDivisions))&&
    (c.formerTeammates===undefined||validFormerTeammates(c.formerTeammates,c.year??0))&&
    (c.clubProject===undefined||validClubProject(c.clubProject,c.year??0))&&
    (c.appearanceIncentive===undefined||validAppearanceIncentive(c.appearanceIncentive,c.year??0))&&
    (c.nationalMoments===undefined||validNationalMoments(c.nationalMoments,c.year??0))&&
    (c.chronologyVersion===undefined||c.chronologyVersion===1)&&
    (c.professionalContractSeason===undefined||(c.chronologyVersion===1&&Number.isInteger(c.professionalContractSeason)&&
       c.professionalContractSeason>=1&&c.professionalContractSeason<=c.year!+1))&&
    (c.debutMemory===undefined||validDebutMemory(c.debutMemory,c.year??0))&&
    (c.varietyVersion===undefined||c.varietyVersion===1)&&
    (c.pendingGoalMoment===undefined||validGoalMoment(c.pendingGoalMoment,c as Career))&&
    (c.pendingPostMatchPress===undefined||validPostMatchPress(c.pendingPostMatchPress,c as Career))&&
    validBootSponsorship(c)&&
    (c.lifeState===undefined||validLifeState(c.lifeState))&&
    (c.life===undefined||validCareerLife(c.life))&&
    (c.publicLife===undefined||validCelebrityWorld(c.publicLife))&&
    (c.conduct===undefined||validConduct(c.conduct,c.year??0))&&
    (c.seasonArcs===undefined||validSeasonArcs(c.seasonArcs))&&
    (c.medicalForecastSeason===undefined||(Number.isInteger(c.medicalForecastSeason)&&c.medicalForecastSeason>0&&c.medicalForecastSeason<=MAX_SEASONS))&&
    (c.medicalLastKind===undefined||injuryKinds.includes(c.medicalLastKind))&&
    (c.finance===undefined||validLifeFinance(c.finance))&&
    (c.personalTeam===undefined||(validPersonalTeam(c.personalTeam)&&c.personalTeam.season<=(c.year??0)+1))&&
    (c.podcast===undefined||validPodcastState(c.podcast))&&
    (c.appearance===undefined||(c.mode==='lenda'&&validAthleteAppearance(c.appearance)))&&
    (c.seenVariety===undefined||(Array.isArray(c.seenVariety)&&c.seenVariety.length<=1200&&
      c.seenVariety.every(id=>typeof id==='string'&&/^(fut|vida)-var-[a-z0-9-]{1,96}$/.test(id))&&
      new Set(c.seenVariety).size===c.seenVariety.length))&&
    (c.storyPackVersion===undefined||c.storyPackVersion===1)&&
    (c.scheduledStories===undefined||validScheduledStoryHistory(c.scheduledStories))&&
    (c.fanAffinity===undefined||(Number.isFinite(c.fanAffinity)&&c.fanAffinity>=0&&c.fanAffinity<=100))&&
    (c.pressMatches===undefined||(Array.isArray(c.pressMatches)&&c.pressMatches.length<=60&&c.pressMatches.every(m=>m&&Number.isInteger(m.season)&&typeof m.club==='string'&&typeof m.opponent==='string'&&
      (m.goalkeeping===undefined||(c.position==='Goleiro'&&m.participated===true&&validGoalkeepingAppearance(m.goalkeeping))))))&&
    c.version===1 && typeof c.name==='string'&&c.name.length<=32&&typeof c.seed==='number'&&Number.isFinite(c.seed)&&
    (c.mode==='rapido'||c.mode==='carreira'||c.mode==='lenda')&&typeof c.phase==='number'&&Number.isInteger(c.phase)&&c.phase>=0&&c.phase<=totalSteps(c as Career)&&
    typeof c.age==='number'&&typeof c.money==='number'&&Number.isFinite(c.money)&&!!c.stats&&stats.every(k=>Number.isFinite(c.stats?.[k])&&c.stats![k]>=0&&c.stats![k]<=100)&&Array.isArray(c.history)&&c.history.length<=120&&
    (c.peakOverall===undefined||(Number.isInteger(c.peakOverall)&&c.peakOverall>=50&&c.peakOverall<=99))&&
    (c.peakOverallPartial===undefined||typeof c.peakOverallPartial==='boolean')&&
    (c.peakMarketValue===undefined||(Number.isFinite(c.peakMarketValue)&&c.peakMarketValue>=0&&c.peakMarketValue<=1e12))&&
    (c.prestigePoints===undefined||(Number.isInteger(c.prestigePoints)&&c.prestigePoints>=0&&c.prestigePoints<=100))&&
    (c.clubPath===undefined||(Array.isArray(c.clubPath)&&c.clubPath.length<=85&&c.clubPath.every(club=>typeof club==='string'&&club.length<=80)))&&
    (c.sportingState===undefined||validSportingState(c.sportingState,c.year!,c.position))&&
    (c.veteranForm===undefined||validVeteranForm(c.veteranForm,c.year!))&&
    (c.trainingHabits===undefined||validTrainingHabits(c.trainingHabits,c as Career))&&
    (c.lifestyle===undefined||validLifestyle(c.lifestyle))&&
    (c.pressLanguage===undefined||validPressLanguage(c.pressLanguage))&&
    (c.evolution===undefined||validCareerEvolution(c.evolution))&&
    (c.rapidSprint===undefined||(c.rapidSprint===1&&c.mode==='rapido'&&c.decisionLimit===17&&
      (c.startAge===16||c.startAge===17)&&Number.isInteger(c.year)&&c.year!>=0&&c.year!<=LEGACY_RAPID_SPRINT_SEASONS&&
      c.phase===c.year&&c.age===c.startAge+c.year!&&c.completed===(c.year===LEGACY_RAPID_SPRINT_SEASONS)&&
      (!c.completed||!c.pendingMarket&&!c.pendingFixture)))&&
    (c.rapidLuxuryDebt===undefined||(c.mode==='rapido'&&Number.isInteger(c.rapidLuxuryDebt)&&c.rapidLuxuryDebt>=0&&c.rapidLuxuryDebt<=100000000))&&
    (c.rapidSignatures===undefined||(c.mode==='rapido'&&!!c.rapidSignatures&&typeof c.rapidSignatures==='object'&&!Array.isArray(c.rapidSignatures)&&
      Object.entries(c.rapidSignatures).every(([k,v])=>['luxury','vip','distance'].includes(k)&&v===true)))&&
    (c.financeReviewVersion===undefined||c.financeReviewVersion===1)&&
    (c.financeReviewSeason===undefined||(c.financeReviewVersion===1&&Number.isInteger(c.financeReviewSeason)&&c.financeReviewSeason>=1&&c.financeReviewSeason<=(c.year??0)+1))&&
    (c.rapidFinanceVersion===undefined||c.rapidFinanceVersion===1)&&
    (c.rapidFinanceSeason===undefined||(c.rapidFinanceVersion===1&&Number.isInteger(c.rapidFinanceSeason)&&c.rapidFinanceSeason>=2&&c.rapidFinanceSeason<=(c.year??0)+1))&&
    (c.rapidPacingVersion===undefined||c.mode==='rapido'&&c.decisionLimit===17&&c.rapidPacingVersion===1)&&
    (c.rapidPersonalSeason===undefined||(c.mode==='rapido'&&Number.isInteger(c.rapidPersonalSeason)&&c.rapidPersonalSeason>=1&&c.rapidPersonalSeason<=c.year!+1))&&
    (c.lifestyleChosenPhase===undefined||(!!c.lifestyle&&Number.isInteger(c.lifestyleChosenPhase)&&c.lifestyleChosenPhase>=0&&c.lifestyleChosenPhase<=c.phase))&&
    (c.lifestyleChosenYear===undefined||(!!c.lifestyle&&Number.isInteger(c.lifestyleChosenYear)&&c.lifestyleChosenYear>=0&&c.lifestyleChosenYear<=c.year!))&&
    (c.dilemmaVersion===undefined||c.dilemmaVersion===1)&&
    (c.veteranPreparationYear===undefined||(Number.isInteger(c.veteranPreparationYear)&&c.veteranPreparationYear===c.year&&c.phase>=totalSteps(c as Career)))&&
    (c.benchConversation===undefined||validBenchConversation(c.benchConversation,c.year??0))&&
    (c.lastRivalSeason===undefined||(Number.isInteger(c.lastRivalSeason)&&c.lastRivalSeason>=1&&c.lastRivalSeason<=MAX_SEASONS))&&
    (c.rivalBargainSeason===undefined||(Number.isInteger(c.rivalBargainSeason)&&c.rivalBargainSeason===c.year!+1&&c.rivalBargainSeason<=MAX_SEASONS))&&
    (c.rivalSeason===undefined||(validRivalSeason(c.rivalSeason)&&c.rivalSeason.season===c.lastRivalSeason&&
      (c.rivalSeason.season===c.year!+1||!!c.pendingFixture&&c.rivalSeason.season===c.year)))&&
    (c.privateSocial===undefined||validPrivateSocial(c.privateSocial,c.year??0))&&
    (c.fieldCareer===undefined||validFieldCareer(c.fieldCareer,c.year??0))&&
    (c.personalityGrowth===undefined||validPersonalityGrowth(c.personalityGrowth))&&
    (c.captainClub===undefined||(typeof c.captainClub==='string'&&c.captainClub.length<=80&&c.captainClub===c.club))&&
    (c.footballPlan===undefined||isFootballPlan(c.footballPlan))&&
    (c.wageArrears===undefined||(!!c.wageArrears&&Number.isInteger(c.wageArrears.amount)&&c.wageArrears.amount>0&&c.wageArrears.amount<=10000000&&
      typeof c.wageArrears.club==='string'&&c.wageArrears.club.length<=80&&['publico','interno','aguardar'].includes(c.wageArrears.stance)&&
      Number.isInteger(c.wageArrears.readyAt)&&c.wageArrears.readyAt>=0&&c.wageArrears.readyAt<=totalSteps(c as Career)))&&
    (c.storyThreads===undefined||(!!c.storyThreads&&Object.entries(c.storyThreads).every(([key,entry])=>
      (key==='familia'||key==='vestiario')&&!!entry&&typeof entry.club==='string'&&entry.club.length<=80&&
      typeof entry.answer==='string'&&entry.answer.length<=140&&Number.isInteger(entry.alignment)&&Math.abs(entry.alignment)<=40&&
      Number.isInteger(entry.readyAt)&&entry.readyAt>=0&&entry.readyAt<=totalSteps(c as Career))))&&
    (c.pendingMarket===undefined||(validMarket(c.pendingMarket)&&(!c.pendingMarket.dismissal||
      (c.pendingMarket.dismissal.club===c.club&&c.pendingMarket.season===c.year&&c.monthlySalary===0))&&
      (!c.pendingMarket.conductDismissal||c.monthlySalary===0&&(c.conduct?.cases??0)>0)&&
      (!c.pendingMarket.voluntaryRelease||c.pendingMarket.season===Math.max(1,c.year??0)&&c.monthlySalary===0&&
       c.pendingMarket.offers.every(offer=>offer.club!==c.club&&offer.id!==c.clubId))))&&
    (c.startAge===undefined||c.startAge===16||c.startAge===17)&&
    (c.earlyForeignDecision===undefined||c.earlyForeignDecision==='signed'||c.earlyForeignDecision==='declined')&&
    (c.decisionLimit===undefined||([17,19,22] as number[]).includes(c.decisionLimit))&&
    (c.commercial===undefined||validCommercialState(c.commercial))&&
    (c.commercialScenes===undefined||!!c.commercial&&validCommercialSceneHistory(c.commercialScenes,c.year??0))&&
    (c.sponsor===undefined||(typeof c.sponsor==='string'&&c.sponsor.length<=40))&&
    (c.nightlife===undefined||(['farra','equilibrada','disciplinada'] as string[]).includes(c.nightlife))&&
    (c.recovery===undefined||(!!c.recovery&&
      (c.recovery.kind===undefined||injuryKinds.includes(c.recovery.kind))&&
      (c.recovery.returnLoad===undefined||isReturnLoadChoice(c.recovery.returnLoad))&&
      (c.recovery.returnPlanPending===undefined||c.recovery.returnPlanPending===true)&&
      (c.recovery.approach===undefined||['integral','adiantada','controlada','segunda-opiniao','conservadora','cirurgia'].includes(c.recovery.approach))&&
      (c.recovery.severity===undefined||['leve','moderada','grave'].includes(c.recovery.severity))&&
      (c.recovery.mechanism===undefined||!!c.recovery.severity&&validInjuryMechanism(c.recovery.mechanism))&&
      Number.isInteger(c.recovery.gamesRemaining)&&c.recovery.gamesRemaining>=1&&c.recovery.gamesRemaining<=(c.recovery.severity?EVOLUTION_BALANCE.injury.maximumGames:16)&&
      Number.isInteger(c.recovery.overallPenalty)&&c.recovery.overallPenalty>=1&&c.recovery.overallPenalty<=(c.recovery.severity?EVOLUTION_BALANCE.injury.maximumPenalty:9)))&&
    (c.relationship===undefined||c.relationship==='solteiro'||c.relationship==='namorando'||c.relationship==='casado')&&
    (c.nextMatchReadiness===undefined||(Number.isInteger(c.nextMatchReadiness)&&Math.abs(c.nextMatchReadiness)<=20))&&
    (c.injurySeasons===undefined||(Number.isInteger(c.injurySeasons)&&c.injurySeasons>=0&&c.injurySeasons<=2))&&
    (c.momentum===undefined||(Number.isInteger(c.momentum)&&c.momentum>=-12&&c.momentum<=12))&&
    (c.headlineArchive===undefined||validHeadlineArchive(c.headlineArchive))&&
    (c.newsArchive===undefined||(Array.isArray(c.newsArchive)&&c.newsArchive.length<=NEWS_LIMIT&&c.newsArchive.every(x=>(x?.sponsorStory===undefined||validSponsorStory(x.sponsorStory))&&typeof x?.headline==='string'&&x.headline.length<=250&&typeof x?.summary==='string'&&x.summary.length<=650)))&&
    (c.newsQueue===undefined||(Array.isArray(c.newsQueue)&&c.newsQueue.length<=8&&c.newsQueue.every(validQueuedEdition)))&&
    (c.pendingNews===undefined||((c.pendingNews.goalCelebration===undefined||validGoalCelebrationReceipt(c.pendingNews.goalCelebration,c as Career))&&(c.pendingNews.sponsorStory===undefined||validSponsorStory(c.pendingNews.sponsorStory))&&(c.pendingNews.clubArrival===undefined||validClubArrival(c.pendingNews.clubArrival))&&typeof c.pendingNews.id==='string'&&c.pendingNews.id.length<90&&
      typeof c.pendingNews.headline==='string'&&c.pendingNews.headline.length<250&&
      typeof c.pendingNews.summary==='string'&&c.pendingNews.summary.length<650&&
      typeof c.pendingNews.future==='string'&&c.pendingNews.future.length<350&&
      Array.isArray(c.pendingNews.impacts)&&c.pendingNews.impacts.length<=6))&&
    (c.seasonReports===undefined||(Array.isArray(c.seasonReports)&&c.seasonReports.length<=MAX_SEASONS&&c.seasonReports.every(report=>
     !!report&&(report.leagueTable===undefined||validLeagueSnapshot(report.leagueTable))&&(report.nationalCampaign===undefined||validNationalCampaign(report.nationalCampaign)))))&&
    (c.marketValue===undefined||(Number.isFinite(c.marketValue)&&c.marketValue>=0&&c.marketValue<=1e12))&&
    (c.previousOverall===undefined||(Number.isInteger(c.previousOverall)&&c.previousOverall>=0&&c.previousOverall<=99))&&
    (c.valueHistory===undefined||(Array.isArray(c.valueHistory)&&c.valueHistory.length<=MAX_SEASONS&&c.valueHistory.every(x=>Number.isFinite(x.value)&&x.value>=0&&
      (x.previousValue===undefined||(Number.isFinite(x.previousValue)&&x.previousValue>=0)))))&&
    (c.veteranExtension===undefined||typeof c.veteranExtension==='boolean')&&
    (c.agent===undefined||validAgent(c.agent))&&
    (c.renownedAgentId===undefined||(c.agent==='renomado'&&!!renownedAgentById(c.renownedAgentId)))&&
    (c.agentTrust===undefined||(Number.isInteger(c.agentTrust)&&c.agentTrust>=0&&c.agentTrust<=100))&&
    (c.agentConflicts===undefined||(Number.isInteger(c.agentConflicts)&&c.agentConflicts>=0&&c.agentConflicts<=40))&&
    (c.negotiationPriority===undefined||validContractPriority(c.negotiationPriority))&&
    (c.releaseClause===undefined||validReleaseClause(c.releaseClause))&&
    (c.loanBuyOption===undefined||(!!c.loanParentClub&&validLoanBuyOption(c.loanBuyOption)))&&
    (c.loanParentClub===undefined||(typeof c.loanParentClub==='string'&&c.loanParentClub.length<=80))&&
    (c.loanParentClubId===undefined||(typeof c.loanParentClubId==='string'&&c.loanParentClubId.length<=40))&&
    (c.contractUntilSeason===undefined||(Number.isInteger(c.contractUntilSeason)&&c.contractUntilSeason>=1&&c.contractUntilSeason<=MAX_SEASONS+4))&&
    (c.loanParentSalary===undefined||(Number.isFinite(c.loanParentSalary)&&c.loanParentSalary>=0&&c.loanParentSalary<=10000000))&&
    (c.loanUntilSeason===undefined||(Number.isInteger(c.loanUntilSeason)&&c.loanUntilSeason>=0&&c.loanUntilSeason<=MAX_SEASONS))&&
    (c.awards===undefined||(Array.isArray(c.awards)&&c.awards.length<=120))&&
    (c.milestones===undefined||(Array.isArray(c.milestones)&&c.milestones.length<=120))&&
    (c.boundNationalTeam===undefined||validNationalCountry(c.boundNationalTeam))&&
    (c.naturalization===undefined||(!!c.naturalization&&validNationalCountry(c.naturalization.from)&&
      validNationalCountry(c.naturalization.to)&&c.naturalization.from!==c.naturalization.to&&
      c.naturalization.to===c.nationality&&Number.isInteger(c.naturalization.year)&&
      c.naturalization.year>=5&&c.naturalization.year<=c.year!))&&
    (c.naturalizationDeclinedUntil===undefined||(Number.isInteger(c.naturalizationDeclinedUntil)&&
      c.naturalizationDeclinedUntil>=8&&c.naturalizationDeclinedUntil<=MAX_SEASONS+3))&&
    (c.nationalCaps===undefined||(Number.isInteger(c.nationalCaps)&&c.nationalCaps>=0&&c.nationalCaps<=MAX_SEASONS))&&
    (c.postCareer===undefined||(typeof c.postCareer==='string'&&c.postCareer.length<=60))&&
    (c.nationality===undefined||(typeof c.nationality==='string'&&c.nationality.length<=40))&&
    (c.firstSeasonGuide===undefined||c.firstSeasonGuide===1)&&
    (c.pendingRoleDecision===undefined||typeof c.pendingRoleDecision==='boolean')&&
    (c.squadRole===undefined||(['reserva','disputa','titular'] as string[]).includes(c.squadRole))&&
    (c.coachTrust===undefined||(Number.isInteger(c.coachTrust)&&c.coachTrust>=0&&c.coachTrust<=100))&&
    (c.roleDecisions===undefined||(Number.isInteger(c.roleDecisions)&&c.roleDecisions>=0&&c.roleDecisions<=40))&&
    (c.pendingFixture===undefined||validFixture(c.pendingFixture))&&
    (c.matchHistory===undefined||(Array.isArray(c.matchHistory)&&c.matchHistory.length<=MAX_SEASONS))&&
    (c.leaguePoints===undefined||(Number.isInteger(c.leaguePoints)&&c.leaguePoints>=0&&c.leaguePoints<=MAX_SEASONS*3))&&
    (c.seasonHistory===undefined||(Array.isArray(c.seasonHistory)&&c.seasonHistory.length<=MAX_SEASONS&&c.seasonHistory.every(s=>!!s&&
      (s.performanceVersion===undefined||s.performanceVersion===1)&&
      (s.returnLoad===undefined||validReturnLoadRecord(s.returnLoad,s.clubMatches,s.gamesMissed))&&
      (s.residenceCountry===undefined||s.residenceCountry===null||validNationalCountry(s.residenceCountry)))))&&
    (c.clubId===undefined||(typeof c.clubId==='string'&&c.clubId.length<=40))&&
    (c.monthlySalary===undefined||(Number.isFinite(c.monthlySalary)&&c.monthlySalary>=0&&c.monthlySalary<=10000000))&&
    (c.shirtName===undefined||(typeof c.shirtName==='string'&&c.shirtName.length<=18))&&
    (c.dominantFoot===undefined||FEET.includes(c.dominantFoot))&&
    (c.shirtNumber===undefined||(Number.isInteger(c.shirtNumber)&&c.shirtNumber>=1&&c.shirtNumber<=99))
}

function validQueuedEdition(item:unknown):item is NewsOutcome{
 if(!item||typeof item!=='object')return false
 const v=item as Partial<NewsOutcome>
 return typeof v.id==='string'&&v.id.length<90&&typeof v.eventId==='string'&&v.eventId.length<90&&
  typeof v.age==='number'&&Number.isFinite(v.age)&&typeof v.choice==='string'&&v.choice.length<200&&
  typeof v.headline==='string'&&v.headline.length<250&&typeof v.summary==='string'&&v.summary.length<650&&
  typeof v.future==='string'&&v.future.length<350&&['boa','ruim','mista'].includes(v.tone??'')&&
  typeof v.injury==='boolean'&&Array.isArray(v.impacts)&&v.impacts.length<=6&&
  (v.edition===undefined||Object.hasOwn(EDITION_LABELS,v.edition))&&
  (v.sponsorStory===undefined||validSponsorStory(v.sponsorStory))&&
  (v.clubArrival===undefined||validClubArrival(v.clubArrival))&&
  (v.editionItems===undefined||(Array.isArray(v.editionItems)&&v.editionItems.length<=8&&v.editionItems.every(s=>typeof s==='string'&&s.length<=120)))
}

function validMarket(m:unknown):m is Market {
  if(!m||typeof m!=='object')return false
  const v=m as Partial<Market>
  return Number.isInteger(v.season)&&v.season!>=1&&v.season!<=MAX_SEASONS&&
    (v.storyContract===undefined||(!!v.storyContract&&CONTRACT_ACTIONS.includes(v.storyContract.action)&&Number.isInteger(v.storyContract.phase)&&v.storyContract.phase>=0&&v.storyContract.phase<=90))&&
    Array.isArray(v.offers)&&v.offers.length>=1&&v.offers.length<=5&&
    (v.declinedRenewal===undefined||(v.declinedRenewal===true&&!v.dismissal&&!v.voluntaryRelease&&!v.loanBuyout&&!v.storyContract&&v.offers.every(o=>!o.isStay)&&v.offers.some(o=>o.kind==='transfer')))&&
    (v.conductDismissal===undefined||v.conductDismissal===true&&!v.dismissal&&!v.voluntaryRelease&&!v.loanBuyout&&!v.storyContract&&!v.declinedRenewal&&
      v.offers.every(o=>!!o&&o.kind==='transfer'&&!o.isStay&&o.fee===0))&&
    (v.voluntaryRelease===undefined||validVoluntaryRelease(v.voluntaryRelease)&&!v.dismissal&&!v.conductDismissal&&!v.loanBuyout&&!v.storyContract&&!v.declinedRenewal&&
     new Set(v.offers.map(o=>o?.club)).size===v.offers.length&&v.offers.every(o=>!!o&&o.kind==='transfer'&&!o.isStay&&o.fee===0))&&
    (v.dismissal===undefined?v.conductDismissal===true||!!v.voluntaryRelease||v.declinedRenewal===true||v.offers.some(o=>o?.id==='stay'):
      validRapidDismissal(v.dismissal)&&v.storyContract===undefined&&new Set(v.offers.map(o=>o?.club)).size===v.offers.length&&
        v.offers.every(o=>o?.kind==='transfer'&&!o.isStay&&o.id!=='stay'&&o.club!==v.dismissal?.club&&o.fee===0))&&
    (v.loanBuyout===undefined||(v.loanBuyout===true&&!v.dismissal&&!v.storyContract&&v.offers.length===2&&v.offers.some(o=>o?.purchaseOption===true&&o.kind==='transfer'&&!o.isStay)))&&
    v.offers.every(o=>!!o&&
      typeof o.id==='string'&&o.id.length<=40&&typeof o.club==='string'&&o.club.length<=80&&
      typeof o.isStay==='boolean'&&Number.isFinite(o.salary)&&o.salary>=0&&o.salary<=10000000&&
      Number.isFinite(o.bonus)&&o.bonus>=0&&o.bonus<=10000000&&
      (o.seasons===undefined||(Number.isInteger(o.seasons)&&o.seasons>=1&&o.seasons<=4))&&
      (o.releaseClause===undefined||validReleaseClause(o.releaseClause))&&
      (o.loanBuyOption===undefined||(isMarketLoan(o)&&validLoanBuyOption(o.loanBuyOption)))&&
      (o.purchaseOption===undefined||(o.purchaseOption===true&&v.loanBuyout===true))&&
      (o.appearanceBonus===undefined||!isMarketLoan(o)&&validAppearanceBonus(o.appearanceBonus))&&
      (o.fee===undefined||(Number.isFinite(o.fee)&&o.fee>=0&&o.fee<=1e9)))
}

function validFixture(f:unknown): f is Fixture {
  if(!f || typeof f !== 'object')return false
  const x=f as Partial<Fixture>
  return (x.positionalPlay===undefined||x.positionalPlay===1)&&(x.distanceScenario===undefined||x.distanceScenario===true)&&
    (x.competition===undefined||x.competition==='cup')&&
    (x.finalWinner===undefined||x.competition==='cup'&&(x.finalWinner==='athlete-club'||x.finalWinner==='opponent'))&&
    (x.readiness===undefined||(Number.isInteger(x.readiness)&&Math.abs(x.readiness)<=20))&&
    (x.derbyPrep===undefined||isDerbyPreparation(x.derbyPrep))&&
    Number.isInteger(x.season)&&x.season!>=1&&x.season!<=MAX_SEASONS&&
    Number.isInteger(x.moment)&&x.moment!>=0&&x.moment!<=3&&
    Number.isInteger(x.scoreUs)&&x.scoreUs!>=0&&x.scoreUs!<=9&&
    Number.isInteger(x.scoreThem)&&x.scoreThem!>=0&&x.scoreThem!<=9&&
    typeof x.club==='string'&&x.club.length<=80&&
    typeof x.opponent==='string'&&x.opponent.length<=80&&
    Array.isArray(x.line)&&x.line.length<=12&&x.line.every(l=>l?.keeperShot===undefined||validKeeperShotLine(l))&&
    Array.isArray(x.standings)&&x.standings.length<=10
}
