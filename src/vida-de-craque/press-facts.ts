import {isOffPitchMedia,offPitchPublicSummary} from './off-pitch-media.ts'
import {isPrivateSocialDecision,isPrivateSocialDiary,SOCIAL_PUBLIC_RUMOR} from './private-social-event.ts'
import type {PublicEncounter} from './press-encounters.ts'
import { validCalendarScore } from './scoring-match.ts'
import { calendarScoringEvidence } from './goal-moments.ts'
import { activeRecovery, careerMarketValue, fameRating, playerOverall, prestigeRating, QUICK_EVENTS, type Career, type NewsOutcome } from './engine.ts'
import { clubByName } from './clubs.ts'
import { withoutContractAmounts } from './career-copy.ts'
import { newsPhoto, type PhotoScene } from './career-visuals.ts'
import { nationalTeamName } from './national-teams.ts'
import { sponsorshipByName } from './sponsorship.ts'
import { validSponsorStory, type SponsorStory } from './sponsor-press.ts'
import { activeFamilySponsor } from './celebrity-world.ts'
import { recordedRivalryName } from './rival-transfers.ts'
import { financeDebt,financeInvestments } from './life-finance.ts'
import { restoreHeadline,type RadarTag } from './headline-archive.ts'
import { isHeadlineTopic,type HeadlineTopic } from './career-news-topics.ts'
import type { PublicStory } from './celebrity-world.ts'
import { familyChoicePublic } from './family-events.ts'
import {investmentProduct} from './investment-portfolio.ts'
import {clubReturnMemory,previousTitleMemory,type PressMemory} from './press-memory.ts'
import {INVESTMENT_BALANCE} from './investment-balance.ts'

export const PRESS_CATEGORIES=['Mercado','Partidas','Lesões','Polêmicas','Vida pessoal','Seleção','Prêmios','Temporada','Patrocínios','Bastidores','Legado'] as const
export type PressCategory=typeof PRESS_CATEGORIES[number]
export type PressKind='start'|'debut'|'first-goal'|'transfer'|'sponsor'|'injury'|'selection'|'national-match'|'naturalization'|'award'|'title'|'relegation'|'season'|'strong-form'|'weak-form'|'match-win'|'match-draw'|'match-loss'|'market-value'|'offers'|'controversy'|'relationship'|'coach'|'retirement'|'choice'
type Metric='cash'|'investment'|'debt'|'friends'|'locker'|'fans'|'fame'|'exposure'|'reputation'|'mental'|'fitness'|'market'|'coach'|'recovery'|'rating'|'prestige'|'technique'|'discipline'|'family'|'preparation'|'offers'|'wellbeing'|'adaptation'|'followers'|'engagement'|'publicImage'|'directors'|'publicHeat'|'wage'|'potential'|'partner'|'mother'|'father'|'rival'|'familySponsor'
export type PressImpact={key:Metric;label:string;before:number;after:number;delta:number;unit:'pts'|'R$'|'jogos'|'clubes';direction:'up'|'down'}
export type PressDetails={
 score?:{home:number;away:number}; goalMinute?:number
 rivalry?:string;featured?:boolean
 playerGoals?:number;playerAssists?:number;minutes?:number;matches?:number;gamesMissed?:number;averageRating?:number
 prizes?:readonly string[];competitions?:readonly string[];nationalTeam?:string
 memory?:PressMemory
 publicEncounter?:PublicEncounter
 sponsor?:string;sponsorStory?:SponsorStory;bonus?:number;transferType?:'transfer'|'loan';contractSeasons?:number
}
export type PressFact={
 id:string;kind:PressKind;category:PressCategory;headline:string;summary:string;body:string;age:number;season:number;club:string
 country?:string;opponent?:string;opponentCountry?:string;phase?:number;round?:number;fame?:number;urgent:boolean;
 tone:NewsOutcome['tone'];visual:PhotoScene;art?:string;news?:NewsOutcome;impacts:PressImpact[];scope?:'transition'|'season'|'match';seq:number
 offers?:string[]
 details?:PressDetails
 editorial?:HeadlineTopic;radar?:RadarTag;archived?:true
}
export type PressMeta={season:number;phase?:number;round?:number;country?:string;fame?:number;impacts?:PressImpact[];scope?:PressFact['scope']}
type PressStamp=PressMeta
type PressNews=NewsOutcome&{press?:PressStamp}
type Audit={key:string;stamp:PressStamp;clubs?:string[]}
type AuditedCareer=Career&{pressAudit?:Audit[]}
const PRESS_AUDIT_LIMIT=260
const nonStayOffers=(c:Career)=>[...new Set((c.pendingMarket?.offers??[]).filter(x=>!x.isStay&&x.club!==c.club).map(x=>x.club))]
const positiveWhenRises=(key:Metric)=>key!=='recovery'&&key!=='publicHeat'&&key!=='debt'
function impact(key:Metric,label:string,before:number,after:number,unit:PressImpact['unit']='pts'):PressImpact|undefined{
 if(!Number.isFinite(before)||!Number.isFinite(after)||before===after)return
 return {key,label,before,after,delta:after-before,unit,direction:(after>before)===positiveWhenRises(key)?'up':'down'}
}
function knownImpacts(value:unknown):PressImpact[]{
 if(!Array.isArray(value))return []
 return value.filter((i):i is PressImpact=>!!i&&typeof i.label==='string'&&i.label.length<=60&&
   typeof i.key==='string'&&['pts','R$','jogos','clubes'].includes(i.unit)&&['up','down'].includes(i.direction)&&
   Number.isFinite(i.before)&&Number.isFinite(i.after)&&Number.isFinite(i.delta)&&i.delta===i.after-i.before&&i.delta!==0).slice(0,16)
}

/** Reads committed model values, not the intended choice effects (clamps, injuries, seasons, and bonuses may change them). */
export function capturePressChanges(before:Career,after:Career):PressImpact[]{
 const pub=after.publicLife,was=before.publicLife
 const result=[
  ...(pub&&was?[
   impact('followers','Seguidores',was.followers,pub.followers),
   impact('engagement','Engajamento',was.engagement,pub.engagement),
   impact('publicImage','Imagem pública',was.image,pub.image),
   impact('directors','Diretoria',was.directors,pub.directors),
   impact('publicHeat','Pressão da imprensa',was.heat,pub.heat),
   impact('familySponsor','Patrocínio familiar ativo',Number(activeFamilySponsor(before)),Number(activeFamilySponsor(after))),
  ]:[]),
  impact('fame','Fama',fameRating(before),fameRating(after)),
  impact('exposure','Exposição',before.fame,after.fame),
  impact('reputation','Reputação',before.stats.reputacao,after.stats.reputacao),
  impact('mental',after.evolution?'Moral':'Mental',before.evolution?.morale??before.stats.mental,after.evolution?.morale??after.stats.mental),
  impact('fitness',after.evolution?'Condição física':'Físico',before.evolution?.condition??before.stats.fisico,after.evolution?.condition??after.stats.fisico),
  impact('market','Valor de mercado',careerMarketValue(before),careerMarketValue(after),'R$'),
  before.coachTrust!==undefined&&after.coachTrust!==undefined?impact('coach','Confiança do treinador',before.coachTrust,after.coachTrust):undefined,
  impact('recovery','Jogos restantes de recuperação',activeRecovery(before)?.gamesRemaining??0,activeRecovery(after)?.gamesRemaining??0,'jogos'),
  impact('rating','Overall',playerOverall(before),playerOverall(after)),
  impact('prestige','Prestígio',prestigeRating(before),prestigeRating(after)),
  after.fanAffinity!==undefined?impact('fans','Relação com a torcida',before.fanAffinity??50,after.fanAffinity):undefined,
  impact('technique','Técnica',before.stats.talento,after.stats.talento),
  impact('discipline','Disciplina',before.stats.disciplina,after.stats.disciplina),
  impact('family','Família',before.life?.metrics.family??before.stats.familia,after.life?.metrics.family??after.stats.familia),
  impact('wellbeing','Saúde mental',before.life?.metrics.mental??before.stats.mental,after.life?.metrics.mental??after.stats.mental),
  impact('adaptation','Adaptação',before.life?.metrics.adaptation??76,after.life?.metrics.adaptation??76),
  impact('preparation',after.evolution?'Forma':'Preparação',before.evolution?.form??before.nextMatchReadiness??0,after.evolution?.form??after.nextMatchReadiness??0),
  impact('cash','Caixa',before.money,after.money,'R$'),
  impact('investment','Investimentos',financeInvestments(before.finance),financeInvestments(after.finance),'R$'),
  impact('debt','Dívidas',financeDebt(before.finance,before.rapidLuxuryDebt),financeDebt(after.finance,after.rapidLuxuryDebt),'R$'),
  impact('wage','Salário mensal',before.monthlySalary??0,after.monthlySalary??0,'R$'),
  impact('potential','Potencial',before.evolution?.potential??0,after.evolution?.potential??0),
  ...(before.life&&after.life?[
   impact('partner','Vínculo: '+after.life.people.partner.name.slice(0,48),before.life.people.partner.level,after.life.people.partner.level),
   impact('mother','Vínculo: '+after.life.people.mother.name.slice(0,48),before.life.people.mother.level,after.life.people.mother.level),
   impact('father','Vínculo: '+after.life.people.father.name.slice(0,48),before.life.people.father.level,after.life.people.father.level),
   impact('rival','Vínculo: '+after.life.people.rival.name.slice(0,48),before.life.people.rival.level,after.life.people.rival.level),
  ]:[]),
  impact('friends','Amizades',before.life?.metrics.friendships??before.lifeState?.friends??50,after.life?.metrics.friendships??after.lifeState?.friends??50),
  impact('locker','Entrosamento',before.lifeState?.lockerRoom??50,after.lifeState?.lockerRoom??50),
 ]
 return result.filter((p):p is PressImpact=>p!==undefined)
}
export const pressMoney=(n:number)=>'R$ '+n.toLocaleString('pt-BR')
export function formatPressImpactValue(value:number,unit:PressImpact['unit']){
 return unit==='R$'?pressMoney(value):value.toLocaleString('pt-BR')+(unit==='pts'?' pts':' '+unit)
}
const newsKey=(n:NewsOutcome)=>n.id+'|'+n.choice
type PressMatchRef={season:number;opponent:string;club?:string;round?:number;press?:PressMeta}
const legacyResultKey=(r:PressMatchRef)=>'match-'+r.season+'-'+r.opponent
const resultKey=(r:PressMatchRef)=>{
 const round=r.round??r.press?.round
 return typeof round==='number'&&r.club?'match-'+r.season+'-'+round+'-'+r.club+'-'+r.opponent:legacyResultKey(r)
}
function seasonByAge(c:Career,age:number):number{
 const first=c.seasonHistory?.[0]??c.seasonReports?.[0]
 const start=c.startAge??(first?first.age-first.season+1:!c.completed?c.age-c.year:undefined)
 return start!==undefined&&start>=15&&start<=17?Math.min(c.year+1,Math.max(1,age-start+1)):0
}
export function knownSeason(c:Career,n:NewsOutcome):number{
 const stored=(n as PressNews).press?.season
 if(Number.isInteger(stored)&&stored!>=1&&stored!<=c.year+1)return stored!
 const encoded=n.id.match(/-(?:premios|convocacao|naturalizacao|veterano|rival|market|loan-return)-(\d+)(?:-decisao)?$/)
 if(encoded){const season=Number(encoded[1]);if(season>=1&&season<=c.year+1)return season}
 const exact=c.seasonHistory?.find(s=>s.age===n.age&&(!n.club||s.club===n.club))??c.seasonHistory?.find(s=>s.age===n.age)
 if(exact)return exact.season
 if(n.eventId==='aposentadoria')return Math.max(1,c.year)
 return seasonByAge(c,n.age)
}

/** Optional persisted audit is metadata only; it never changes a gameplay value or replays a transition. */
export function stampPressTransition(before:Career,after:Career):Career{
 if(before===after||before.seed!==after.seed)return after
 const snapshots=Array.isArray((before as AuditedCareer).pressAudit)?(before as AuditedCareer).pressAudit!:[]
 const afterAudit=Array.isArray((after as AuditedCareer).pressAudit)?(after as AuditedCareer).pressAudit!:[]
 const audits=new Map([...snapshots,...afterAudit].map(item=>[item.key,item]))
 const beforeNews=[...(before.newsArchive??[]),...(before.newsQueue??[]),...(before.pendingNews?[before.pendingNews]:[])]
 const beforeKeys=new Set(beforeNews.map(newsKey))
 const beforeStamps=new Map(beforeNews.filter((n):n is PressNews=>!!(n as PressNews).press).map(n=>[newsKey(n),n.press!]))
 const newNews=[...new Map([...(after.newsArchive??[]),...(after.newsQueue??[]),...(after.pendingNews?[after.pendingNews]:[])].filter(n=>!beforeKeys.has(newsKey(n))).map(n=>[newsKey(n),n])).values()]
 const newMatch=(after.matchHistory??[]).find(m=>!(before.matchHistory??[]).some(n=>resultKey(n)===resultKey(m)))
 const newSeason=after.year>before.year
 const changes=capturePressChanges(before,after)
 const seasonOfTransition=Math.max(1,newSeason?after.year:after.year+1)
 const transition={season:seasonOfTransition,phase:before.phase+1,fame:after.fame}
 if(newSeason&&changes.length)audits.set('season-'+after.year,{key:'season-'+after.year,stamp:{...transition,scope:'season',impacts:changes}})
 if(!newSeason&&newMatch&&newNews.length===0&&changes.length){
  const key=resultKey(newMatch)
  audits.set(key,{key,stamp:{...transition,season:newMatch.season,scope:'match',impacts:changes}})
 }
 const opening=after.pendingMarket&&(!before.pendingMarket||before.pendingMarket.season!==after.pendingMarket.season)
 if(opening){
  const clubs=nonStayOffers(after)
  if(clubs.length){
   const key='offers-'+after.pendingMarket!.season
   const offerChange=impact('offers','Propostas recebidas',0,clubs.length,'clubes')
   audits.set(key,{key,clubs,stamp:{...transition,season:after.pendingMarket!.season,impacts:offerChange?[offerChange]:[],scope:'transition'}})
  }
 }
 const metadata=new Map(newNews.map(n=>{
  const special=n.id.match(/-(?:premios|convocacao|market|rival|loan-return|veterano)-(\d+)(?:-decisao)?$/)
  const season=special&&Number(special[1])>0?Number(special[1]):n.eventId==='aposentadoria'?Math.max(1,after.year):transition.season
  const stamp:PressStamp={...transition,season}
  // If one decision also ended a season, its article cannot claim changes also caused by matches, prizes or call-ups.
  // The exact audited change is instead attached to that season's consolidated report.
  if(!newSeason&&!newMatch&&newNews.length===1&&changes.length){stamp.impacts=changes;stamp.scope='transition'}
  return [newsKey(n),stamp]
 }))
 let changed=audits.size!==afterAudit.length||[...audits].some(([k,v])=>!afterAudit.some(x=>x.key===k&&x===v))
 function withStamp(n:NewsOutcome):NewsOutcome{
  if((n as PressNews).press)return n
  const press=metadata.get(newsKey(n))??beforeStamps.get(newsKey(n))
  if(!press)return n
  changed=true
  return {...n,press} as PressNews
 }
 const newsArchive=after.newsArchive?.map(withStamp)
 const newsQueue=after.newsQueue?.map(withStamp)
 const pendingNews=after.pendingNews?withStamp(after.pendingNews):undefined
 if(!changed)return after
 return {...after,newsArchive,newsQueue,pendingNews,pressAudit:[...audits.values()].slice(-PRESS_AUDIT_LIMIT)} as AuditedCareer
}

const familiar=new Set(['noitada','familia','saudade','estudos','investimento','educacao-financeira','midia','instituto','auge-comunidade','veterano-despedida',...QUICK_EVENTS.map(e=>e.id)])
const relationships=new Set(['convite-modelo','vida-modelo','vida-casamento','ctx-atriz-novela'])
export const isNationalMatchEdition=(id:string)=>id==='estreia-pela-selecao-confirmada'||id==='amistoso-da-selecao'
const partyEvent=/festa|camarote|balada|noitada|estreia-das-luzes|saída tardia|festival/i
export function publicStoryForNews(c:Career,n:NewsOutcome):PublicStory|undefined {
 if(n.injury||!n.eventId.startsWith('celebridade-'))return
 return c.publicLife?.stories.find(s=>s.age===n.age&&s.choice===n.choice&&s.id.replace(/-\d+$/,'')===n.eventId.replace(/^celebridade-/,''))
}
export function topicForNews(c:Career,n:NewsOutcome):HeadlineTopic|undefined {
 if(n.injury)return 'lesao'
 if(n.editorial)return n.editorial
 if(n.eventId==='campo-marco-gol-decisivo')return 'golDecisivo'
 if(n.eventId==='campo-marco-erro-decisivo')return 'erroDecisivo'
 if(/^campo-marco-penalti-/.test(n.eventId))return 'penalti'
 if(/^campo-marco-falta-/.test(n.eventId))return 'falta'
 if(n.eventId==='campo-marco-expulsao')return 'expulsao'
 if(n.eventId==='campo-marco-provocacao')return 'polemica'
 const id=n.eventId
 const story=publicStoryForNews(c,n)
 if(story?.published){
  if('editorial' in story&&isHeadlineTopic(story.editorial))return story.editorial
  if(story.kind==='romance')return 'romance'
  if(story.kind==='polemica')return 'polemica'
  if(story.kind==='convite'&&partyEvent.test(story.id+' '+story.headline))return 'festa'
 }
 if(id==='aposentadoria')return 'aposentadoria'
 if(id==='transferencia'&&/^(renovar|ficar em |continuar)/i.test(n.choice)&&/renova/i.test(n.headline))return 'renovacao'
 if(/^transferencia(?:-|$)/.test(id)&&/^(?:Assinar com |Ir por empréstimo|Retornar ao |Voltar ao )/i.test(n.choice))return 'transferencia'
 if(id==='vida-ligada-pro-arc-salario'||id.endsWith('salario-contraproposta')){
  const wage=n.press?.impacts?.find(i=>i.key==='wage')
  if(wage&&wage.after>wage.before||/aumento (?:confirmado|aprovado)|reajuste (?:confirmado|aprovado)|sal[aá]rio (?:sobe|aumenta)/i.test(n.headline))return 'aumento'
 }
 if((id==='capitania'||id==='vida-ligada-pro-arc-capitao-pacto')&&
    /entrega a braçadeira|elenco ganha novo capit[aã]o/i.test(n.headline))return 'capitania'
 if(id.startsWith('vida-ligada-familia-')&&familyChoicePublic(id,n.choice)){
  if(/familia-casamento/.test(id)&&/casamento|casou/i.test(n.headline))return 'casamento'
  if(/familia-chegada/.test(id)&&/nascimento|nasce|filh[oa]/i.test(n.headline))return 'filho'
 }
 if(id==='convite-modelo'&&n.edition==='polemica')return 'romance'
 if(n.edition==='polemica'&&partyEvent.test(n.headline))return 'festa'
}
/** A validated, structured commercial development, never a pending offer or private decision. */
const sponsorStoryOf=(news:NewsOutcome):SponsorStory|undefined=>{
 const value=(news as NewsOutcome&{sponsorStory?:unknown}).sponsorStory
 return validSponsorStory(value)?value:undefined
}
export function publishablePressNews(c:Career,n:NewsOutcome):boolean{
 if(n.eventId==='vida-balanco-privado'||isPrivateSocialDecision(n.eventId))return false
 if(isOffPitchMedia(n.eventId))return !!offPitchPublicSummary(n.eventId,n.choice,n.editorial)
 if(sponsorStoryOf(n))return true
 if(/^(?:comercial-|patrocinio-pessoal-)/.test(n.eventId))return false
 if(n.injury)return true
 if(n.eventId.startsWith('celebridade-'))return publicStoryForNews(c,n)?.published===true
 return !!n.editorial||familyChoicePublic(n.eventId,n.choice)
}

function classify(n:NewsOutcome,topic?:HeadlineTopic):[PressKind,PressCategory]{
 if(sponsorStoryOf(n))return ['sponsor','Patrocínios']
 if(topic==='camisa10'||topic==='capitania')return ['coach','Bastidores']
 if(topic==='renovacao'||topic==='aumento'||topic==='transferencia')return ['transfer','Mercado']
 if(topic==='golDecisivo'||topic==='erroDecisivo'||topic==='penalti'||topic==='falta'||topic==='expulsao')return ['choice','Partidas']
 if(topic==='midiaPolemica')return ['controversy','Polêmicas']
 if(topic==='projetoSocial'||topic==='debatePublico'||topic==='midiaEsportiva'||topic==='vidaLuxo')return ['choice','Vida pessoal']
 if(topic==='doping'||topic==='antidopingInvestigacao'||topic==='antidopingMedicacao'||topic==='antidopingInocente'||topic==='politica'||topic==='politicaNeutro'||topic==='polemica')return ['controversy','Polêmicas']
 if(topic==='noivado'||topic==='casamento'||topic==='filho'||topic==='separacao'||topic==='romance')return ['relationship','Vida pessoal']
 if(topic==='festa')return ['choice','Vida pessoal']

 const id=n.eventId
 if(id==='coletiva-pos-jogo')return ['choice','Partidas']
 if(id==='story-vida-publica-marca-cuecas')return ['sponsor','Patrocínios']
 if(id==='story-vida-publica-trair-relacao')return ['relationship','Vida pessoal']
 if(id.startsWith('story-contrato-'))return ['transfer','Mercado']
 if(id.startsWith('story-campo-volta-medica'))return ['injury','Lesões']
 if(id.startsWith('story-campo-'))return ['coach','Bastidores']
 if(id.startsWith('story-vida-publica-')&&n.edition!=='polemica')return ['choice','Vida pessoal']
 if(id==='aposentadoria')return ['retirement','Legado']
 if(id==='naturalizacao-esportiva')return ['naturalization','Seleção']
 if(isNationalMatchEdition(id))return ['national-match','Seleção']
 if(id==='estreia-da-selecao'||id==='repercussao-da-selecao')return ['choice','Seleção']
 if(id==='convocacao-selecao'||n.edition==='selecao')return ['selection','Seleção']
 if(id==='patrocinio'||id==='patrocinio-chuteira'||id==='agente-publicidade')return ['sponsor','Patrocínios']
 if(n.injury||n.edition==='lesao'||id==='lesao'||id==='recuperacao')return ['injury','Lesões']
 if(n.edition==='premio')return ['award','Prêmios']
 if(id.startsWith('transferencia')||id.startsWith('var-mercado-')||n.edition==='mercado')return ['transfer','Mercado']
 if(n.edition==='polemica'||id.startsWith('polemica-'))return ['controversy','Polêmicas']
 if(id.startsWith('rapido-vida-')||id.startsWith('rapido-marco-'))return ['choice','Vida pessoal']
 if(id.startsWith('vida-var-dinheiro-'))return ['choice','Mercado']
 if(id.startsWith('vida-var-relacao-'))return ['relationship','Vida pessoal']
 if(id.startsWith('vida-var-'))return ['choice','Vida pessoal']
 if(id.startsWith('podcast-'))return ['choice','Bastidores']
 if(relationships.has(id))return ['relationship','Vida pessoal']
 if(id==='treinador'||/vestiario|titularidade|treinador|agente-conflito|capitan/.test(id))return ['coach','Bastidores']
 if(id==='veterano-temporada')return ['season','Temporada']
 if(familiar.has(id)||id.startsWith('var-pessoal-')||/familia|amizades/.test(id))return ['choice','Vida pessoal']
 return ['choice','Bastidores']
}
function pressCopy(s:string){
 return withoutContractAmounts(s).replace(/\s*A decisão gera \+?\d+ pontos? de exposição\./gi,'').trim()
}
const historicClub=(c:Career,age:number)=>c.seasonHistory?.find(s=>s.age===age)?.club
export function pressFactForNews(c:Career,n:NewsOutcome,seq=0):PressFact{
 const publicStory=publicStoryForNews(c,n)
 const editorial=topicForNews(c,n)
 const radar:RadarTag|undefined=publicStory?.published?[publicStory.kind,publicStory.star]:undefined
 const [kind,category]=classify(n,editorial)
 const st=(n as PressNews).press
 const privateFamily=editorial==='casamento'||editorial==='noivado'||editorial==='filho'||editorial==='separacao'
 const offPitch=offPitchPublicSummary(n.eventId,n.choice,n.editorial)
 const exact=privateFamily?[]:knownImpacts(st?.impacts).filter(i=>!offPitch||!['cash','fitness','preparation','investment','debt','wage','coach','mental'].includes(i.key))
 const safeFamilyCopy=editorial==='casamento'?'O atleta se casou. A família manteve os detalhes da cerimônia em particular.':
  editorial==='noivado'?'O atleta confirmou o noivado. Os detalhes ficam com a família.':
  editorial==='filho'?'O atleta confirmou o nascimento de um filho. A família pediu privacidade.':
  editorial==='separacao'?'O atleta confirmou a separação. Os detalhes do acordo permanecem privados.':undefined
 const summary=safeFamilyCopy??offPitch??pressCopy(n.summary)
 const publicNews=offPitch?{...n,summary,future:'',press:st?{...st,impacts:exact}:undefined}:n
 const extra=privateFamily||offPitch?'':/^A preparação (?:sobe|cai) /i.test(n.future)?'':n.future.trim()
 const sponsorStory=sponsorStoryOf(n)
 const sponsor=kind==='sponsor'&&n.eventId==='patrocinio'&&n.edition==='mercado'?sponsorshipByName(n.choice):undefined
 const bonus=n.sponsorBonus??sponsor?.money
 const paidCommercial=!!sponsorStory&&(['signed','renewed','renegotiated'].includes(sponsorStory.action)||
  sponsorStory.action==='campaign'&&!['declined','rescheduled'].includes(sponsorStory.campaignStatus??''))
 const sponsorBonus=!sponsorStory&&kind==='sponsor'&&typeof bonus==='number'&&Number.isFinite(bonus)&&bonus>0?' Bônus anunciado no simulador: '+pressMoney(bonus)+'.':''
 const club=n.club??historicClub(c,n.age)??''
 const country=st?.country??clubByName(club)?.country
 const valuableTransfer=kind==='transfer'&&/^Assinar com |^Ir por empréstimo/i.test(n.choice)
 const urgent=(kind==='injury'&&n.injury)||kind==='selection'||kind==='retirement'||valuableTransfer
 const report=(kind==='selection'||kind==='award')?c.seasonReports?.find(report=>report.season===knownSeason(c,n)):undefined
 const contractSeasons=valuableTransfer?Number(n.summary.match(/\b(\d+)\s*temporada/i)?.[1])||undefined:undefined
 const markedMatch=typeof st?.round==='number'&&(/^campo-marco-/.test(n.eventId)||editorial==='golDecisivo'||editorial==='erroDecisivo')?
  c.pressMatches?.find(m=>m.season===st.season&&m.round===st.round&&m.club===club):undefined
 // Neither a pending invitation nor a private consequence is a published meeting.
 const publicEncounter:PublicEncounter|undefined=!n.injury&&n.eventId===SOCIAL_PUBLIC_RUMOR&&n.choice==='Registro de repercussão pública'?'reported':
  !n.injury&&n.eventId==='celebridade-flagra-confirmado'&&publicStory?.published===true?'confirmed':
  !n.injury&&n.eventId==='story-vida-publica-trair-relacao'&&n.choice==='Aceitar o encontro escondido'&&n.headline.includes('termina o relacionamento')?'confirmed':undefined
 const season=knownSeason(c,n)
 const memory=kind==='transfer'?clubReturnMemory(c,n,season):undefined
 const details:PressDetails|undefined=publicEncounter?{publicEncounter}:markedMatch?{score:{home:markedMatch.scoreUs,away:markedMatch.scoreThem},
  goalMinute:markedMatch.goalMinute,featured:true,playerGoals:markedMatch.playerGoals}:valuableTransfer?{
  transferType:/^Ir por empréstimo/i.test(n.choice)?'loan':'transfer',contractSeasons,
 }:sponsorStory?{sponsor:sponsorStory.name,sponsorStory,...(paidCommercial&&typeof bonus==='number'&&Number.isFinite(bonus)&&bonus>0?{bonus}:{})}:kind==='sponsor'&&bonus&&Number.isFinite(bonus)&&bonus>0?{sponsor:sponsor?.sponsor.name??n.choice,bonus}:
  kind==='selection'&&report?.nationalTeam?{nationalTeam:nationalTeamName(report.nationalTeam)}:
  kind==='award'&&(n.editionItems?.length||report?.awards?.length)?{prizes:n.editionItems??report?.awards?.filter(v=>v!=='Convocação para a seleção')}:undefined
 return {id:'news-'+newsKey(n),kind,category,headline:n.headline,summary,
  body:[summary+sponsorBonus,extra].filter(Boolean).join(' '),
  age:n.age,season,club,country,opponent:markedMatch?.opponent,phase:st?.phase,round:st?.round,fame:st?.fame,urgent,tone:n.tone,visual:newsPhoto(n),
  art:valuableTransfer?'vida-de-craque-media/imprensa-apresentacao.webp':undefined,
  news:publicNews,impacts:exact,scope:st?.scope,seq,details:memory?{...details,memory}:details,editorial,radar}
}
function clubFact(x:Omit<PressFact,'impacts'>&{impacts?:PressImpact[]}):PressFact{
 return {...x,country:x.country??clubByName(x.club)?.country,impacts:x.impacts??[]}
}
function newFact(x:Omit<PressFact,'impacts'|'body'>&{body?:string;impacts?:PressImpact[]}):PressFact{
 return clubFact({...x,body:x.body??x.summary})
}
const nonEmpty=(v:string)=>v.trim().length>0
const span=(n:number,single:string,plural:string)=>n.toLocaleString('pt-BR')+' '+(n===1?single:plural)
export function pressDateLabel(f:Pick<PressFact,'season'|'phase'|'round'>){
 return [f.season>0?'Temporada '+f.season:'Temporada não registrada',f.round!==undefined?'Rodada '+f.round:undefined].filter(Boolean).join(' · ')
}

/** Journal read model. Construct stories from confirmed engine outcomes, not from unsimulated fixtures. */
export function collectPressFacts(c:Career):PressFact[]{
 const auditRead=(c as AuditedCareer).pressAudit
 const audit=new Map((Array.isArray(auditRead)?auditRead:[]).filter(x=>x&&typeof x.key==='string'&&x.stamp).map(x=>[x.key,x]))
 const archive=[...new Map([...(c.newsArchive??[]),...(c.newsQueue??[]),...(c.pendingNews?[c.pendingNews]:[])].filter(n=>n&&typeof n.id==='string'&&typeof n.summary==='string'&&
  publishablePressNews(c,n)).map(n=>[newsKey(n),n])).values()]
 const facts=archive.map((n,i)=>pressFactForNews(c,n,100+i))
 const livePublic=new Set(archive.map(n=>publicStoryForNews(c,n)?.id))
 const archivedPublic=new Set((c.headlineArchive??[]).filter(r=>r[12]?.radar).map(r=>[r[1],r[7]].join('|')))
 for(const story of c.publicLife?.stories??[]){
  if(!story.published||livePublic.has(story.id)||archivedPublic.has([story.season,story.headline].join('|')))continue
  const club=c.seasonHistory?.find(s=>s.season===story.season)?.club??(story.season===c.year+1?c.club:'')
  const newNews:NewsOutcome={id:'radar-'+story.id,age:story.age,eventId:'celebridade-'+story.id.replace(/-\d+$/,''),
   club,choice:story.choice,headline:story.headline,summary:story.detail,future:'',tone:'mista',impacts:[],injury:false,
   press:{season:story.season},edition:story.kind==='polemica'?'polemica':undefined}
  facts.push(pressFactForNews(c,newNews,95))
 }
 // Exact current records take precedence over compact copies of the same article.
 for(const [i,record] of (c.headlineArchive??[]).entries()){
  if(!facts.some(f=>f.id===record[0]))facts.push(restoreHeadline(record,100+i/10000))
 }
 const starts=c.clubPath?.[0]??c.seasonHistory?.[0]?.club??(c.year===0?c.club:undefined)
 if(starts)facts.push(newFact({id:'start',kind:'start',category:'Bastidores',headline:c.name+' inicia trajetória no '+starts,
  summary:'A carreira começou nas categorias de base do '+starts+'. A vaga no elenco é disputada ao longo da trajetória.',
  age:c.startAge??c.seasonHistory?.[0]?.age??c.age,season:1,club:starts,urgent:false,tone:'mista',visual:'training',seq:0}))
 const reportBySeason=new Map((c.seasonReports??[]).filter(r=>r&&Number.isInteger(r.season)).map(r=>[r.season,r]))
 const seasonByNumber=new Map((c.seasonHistory??[]).filter(s=>s&&Number.isInteger(s.season)).map(s=>[s.season,s]))
 for(const statement of c.finance?.history??[]){
  for(const failure of statement.investments??[]){
   if(!failure.failure||failure.before<INVESTMENT_BALANCE.headlines.minimumClosedCapital)continue
   const id='investimento-quebra-'+statement.season+'-'+failure.category
   if(facts.some(f=>f.id===id))continue
   const product=investmentProduct(failure.category)
   const season=statement.season
   const age=seasonByNumber.get(season)?.age??Math.max(16,c.age-c.year+season-1)
   const investment=impact('investment',product.title,failure.before,failure.after,'R$')
   const summary=product.failure+'.'
   facts.push(newFact({id,kind:'choice',category:'Mercado',editorial:'investimentoQuebra',
    headline:product.failure,summary,body:summary+' Perda registrada: '+pressMoney(-failure.change)+'.',
    age,season,club:statement.club,country:statement.country,urgent:false,tone:'ruim',visual:'career',seq:82,
    scope:'season',impacts:investment?[investment]:[]}))
  }
 }
 const debut=(c.milestones??[]).find(m=>m.title==='Estreia profissional')
 if(debut){
  const club=seasonByNumber.get(debut.season)?.club??reportBySeason.get(debut.season)?.club??historicClub(c,debut.age)??''
  facts.push(newFact({id:'debut-'+debut.season,kind:'debut',category:'Partidas',headline:c.name+' chega ao futebol profissional',
   summary:(club?club+' registra':'A carreira registra')+' a primeira temporada profissional do atleta, aos '+debut.age+' anos.',
   age:debut.age,season:debut.season,club,urgent:false,tone:'boa',visual:'training-drill',seq:20}))
 }
 // New seasons store the actual scoring appearance. Older saves keep their
 // aggregate wording without inventing an opponent, minute or score.
 const firstGoal=(c.seasonHistory??[]).find(s=>s.goals>0)
 if(c.goals>0&&firstGoal){
  const featured=c.pressMatches?.find(m=>m.season===firstGoal.season&&m.club===firstGoal.club)
  const appearance=calendarScoringEvidence(firstGoal,featured)
  const sampled=appearance&&validCalendarScore(appearance)?appearance.match:undefined
  const scored=featured&&featured.playerGoals>0&&(!appearance||(!appearance.club||appearance.club===featured.club)&&featured.round<=(sampled?.leagueRound??(appearance.competition==='league'?appearance.round:0)))?featured:undefined
  const club=scored?.club??appearance?.club??firstGoal.clubSpells?.find(s=>s.goals>0)?.club??firstGoal.club
  const stamp=audit.get('season-'+firstGoal.season)?.stamp
  const where=scored?' contra '+scored.opponent+(scored.goalMinute?' aos '+scored.goalMinute+' minutos':''):
   sampled?' contra '+sampled.opponent+' aos '+sampled.minute+' minutos':
   appearance?' na partida '+appearance.round+' '+(appearance.competition==='league'?'da liga':appearance.competition==='cup'?'da copa nacional':'do continental'):
   ' na temporada '+firstGoal.season
  const score=scored?' Placar final: '+club+' '+scored.scoreUs+' × '+scored.scoreThem+' '+scored.opponent+'.':
   sampled?' Placar final: '+club+' '+sampled.we+' × '+sampled.they+' '+sampled.opponent+'.':''
  const opponent=scored?.opponent??sampled?.opponent
  const goalMinute=scored?.goalMinute??sampled?.minute
  const scoreNumbers=scored?{home:scored.scoreUs,away:scored.scoreThem}:sampled?{home:sampled.we,away:sampled.they}:undefined
  if(!firstGoal.squadTrack||appearance||scored)facts.push(newFact({id:'first-goal-'+firstGoal.season,kind:'first-goal',category:'Partidas',
   headline:c.name+' marca o primeiro gol da carreira',
   summary:'O primeiro gol de '+c.name+' ficou registrado'+where+', pelo '+club+'.'+score,
   age:firstGoal.age,season:firstGoal.season,club,opponent,details:{score:scoreNumbers,goalMinute},fame:stamp?.fame,urgent:false,tone:'boa',visual:'training-drill',seq:71}))
 }
 for(const season of new Set([...reportBySeason.keys(),...seasonByNumber.keys()])){
  const s=seasonByNumber.get(season),r=reportBySeason.get(season)
  const age=r?.age??s?.age
  const club=r?.club??s?.club??''
  if(age===undefined)continue
  const status=r?.leagueStatus??(s?.champion?'Campeão':undefined)
  const titles=r?.competitions?.filter(x=>x.champion).map(x=>x.name).filter(nonEmpty)??[]
  const won=titles.length>0||status==='Campeão'
  const relegated=status==='Rebaixado'
  const note=r?.averageRating
  const form=note!==undefined&&Number.isFinite(note)&&(s?.matches??0)>0?(note>=7.6?'strong-form':note<=6.2?'weak-form':undefined):undefined
  const numbers=s?[
    span(s.matches,'partida','partidas'),span(s.goals,'gol','gols'),span(s.assists,'assistência','assistências'),
    ...(r?.minutes!==undefined?[span(r.minutes,'minuto','minutos')]:[])
   ].join(' · '):undefined
  const seasonSummary=[status==='Campeão'?club+' conquistou a liga.':relegated?club+' terminou a liga rebaixado.':
   status==='Permaneceu'&&r?.stage!=='Sub-17'&&r?.stage!=='Sub-20'?club+' permaneceu na divisão.':'A temporada foi concluída no simulador.',
   r?.divisionMove?.to==='Brasileirão'?'Acesso confirmado à Série A na próxima temporada.':
    r?.divisionMove?.to==='Série B'?'O clube disputará a Série B na próxima temporada.':'',
   titles.length?'Títulos confirmados: '+titles.join(', ')+'.':'',numbers?numbers+'.':'',
   note!==undefined?'Nota média: '+note.toLocaleString('pt-BR')+'.':'',
   s?.gamesMissed?span(s.gamesMissed,'jogo perdido por lesão','jogos perdidos por lesão')+'.':''].filter(Boolean).join(' ')
  const stamp=audit.get('season-'+season)?.stamp
  facts.push(newFact({id:'season-'+season,kind:relegated?'relegation':won?'title':form??'season',category:'Temporada',headline:
   r?.divisionMove?.to==='Brasileirão'?club+' é campeão da Série B e sobe à Série A':
   r?.divisionMove?.to==='Série B'?club+' é rebaixado à Série B':
   relegated?club+' sofre rebaixamento na liga':status==='Campeão'?club+' conquista o título da liga':titles.length?club+' celebra '+(titles.length===1?'o título de '+titles[0]:titles.length+' títulos na temporada'):
   form==='strong-form'?c.name+' fecha temporada em alta':form==='weak-form'?c.name+' fecha temporada com nota média baixa':'Balanço da temporada de '+c.name,
   summary:seasonSummary,age,season,club,urgent:relegated||won,tone:relegated?'ruim':won||form==='strong-form'?'boa':form==='weak-form'?'ruim':'mista',
   visual:won?'trophy':relegated?'bench':'training',impacts:knownImpacts(stamp?.impacts),scope:stamp?.scope,fame:stamp?.fame,seq:70,
   details:{competitions:titles,memory:previousTitleMemory(c,titles,season),averageRating:note,matches:s?.matches,playerGoals:s?.goals,playerAssists:s?.assists,minutes:r?.minutes,gamesMissed:s?.gamesMissed}}))
  if(relegated&&titles.length)
   facts.push(newFact({id:'titles-'+season,kind:'title',category:'Temporada',headline:club+' conquista '+titles.join(' e '),
    summary:'Apesar do rebaixamento na liga, o clube conquistou '+titles.join(' e ')+'.',age,season,club,urgent:true,tone:'boa',visual:'trophy',fame:stamp?.fame,seq:65,details:{competitions:titles,memory:previousTitleMemory(c,titles,season)}}))
  if(r?.calledUp&&!facts.some(f=>f.kind==='selection'&&f.season===season)){
   const team=r.nationalTeam?nationalTeamName(r.nationalTeam):'seleção nacional'
   facts.push(newFact({id:'call-'+season,kind:'selection',category:'Seleção',headline:c.name+' recebe convocação da '+team,
    summary:'O relatório da temporada confirma que o atleta foi convocado. A carreira não simula jogos pela seleção.',
    age,season,club,urgent:true,tone:'boa',visual:'training',fame:stamp?.fame,seq:76,details:{nationalTeam:reportBySeason.get(season)?.nationalTeam?team:undefined}}))
  }
  const awards=r?.awards?.filter(a=>a!=='Convocação para a seleção')??[]
  if(awards.length&&!facts.some(f=>f.kind==='award'&&f.season===season))
   facts.push(newFact({id:'awards-'+season,kind:'award',category:'Prêmios',headline:c.name+' recebe '+(awards.length===1?'prêmio individual':awards.length+' prêmios individuais'),
    summary:'O relatório da temporada registra: '+awards.join(', ')+'.',age,season,club,urgent:false,tone:'boa',visual:'trophy',fame:stamp?.fame,seq:76,details:{prizes:awards}}))
 }
 const matchRows=[...(c.matchHistory??[]),...(c.pressMatches??[])].filter(Boolean)
 // Older history entries can lack round/club. Prefer the detailed record of the same final
 // score, without collapsing return legs (the same opponent can recur in a season).
 const comparable=(m:typeof matchRows[number])=>[legacyResultKey(m),m.scoreUs,m.scoreThem].join('|')
 const detailed=new Set(matchRows.filter(m=>resultKey(m)!==legacyResultKey(m)).map(comparable))
 const storedMatches=[...new Map(matchRows.filter(m=>resultKey(m)!==legacyResultKey(m)||!detailed.has(comparable(m))).map(m=>[resultKey(m),m])).values()]
 for(const r0 of storedMatches){
  const m=r0 as typeof r0&{round?:number;club?:string;minutes?:number;press?:PressMeta;featured?:true;competition?:string}
  if(!m||!Number.isInteger(m.season)||!Number.isInteger(m.scoreUs)||!Number.isInteger(m.scoreThem))continue
  const s=seasonByNumber.get(m.season),r=reportBySeason.get(m.season)
  const log=[...(c.history??[])].reverse().find(h=>h.title?.startsWith('Rodada ')&&h.title.endsWith(' x '+m.opponent)&&h.choice==='Placar '+m.scoreUs+' x '+m.scoreThem)
  const roundMatch=log?.title.match(/^Rodada (\d+) · (.+) x /)
  const club=m.club??roundMatch?.[2]??s?.club??r?.club??''
  const round=m.round??m.press?.round??(roundMatch?Number(roundMatch[1]):undefined)
  const age=s?.age??r?.age??log?.age??(c.startAge!==undefined?c.startAge+m.season-1:c.age)
  const wins=m.scoreUs>m.scoreThem,loss=m.scoreUs<m.scoreThem
  const score=m.scoreUs+' x '+m.scoreThem
  const performance=[m.playerGoals>0?span(m.playerGoals,'gol','gols'):'',m.playerAssists>0?span(m.playerAssists,'assistência','assistências'):''].filter(Boolean).join(' e ')
  const stamp=m.press??audit.get(resultKey(m))?.stamp??audit.get(legacyResultKey(m))?.stamp
  const featured=m.featured===true
  const recordedClub=m.club??roundMatch?.[2]
  const rivalry=recordedClub?recordedRivalryName(recordedClub,m.opponent):undefined
  const context=(m.competition==='cup'?'Final da copa: ':'')+(club?club+' '+score+' '+m.opponent:'Placar de '+score+' contra '+m.opponent)
  facts.push(newFact({id:resultKey(m),kind:wins?'match-win':loss?'match-loss':'match-draw',category:'Partidas',
   headline:rivalry?rivalry+': '+context:featured?context:
    performance?c.name+' registra '+performance+' contra '+m.opponent:club?club+(wins?' vence ':loss?' perde para ':' empata com ')+m.opponent:context,
   summary:context+'.'+(performance?' Na partida, '+c.name+' somou '+performance+'.':'')+(typeof m.minutes==='number'&&Number.isFinite(m.minutes)&&m.minutes>=0?' Minutagem do atleta: '+span(m.minutes,'minuto','minutos')+'.':'')+(m.competition==='cup'?'':' '+span(m.points,'ponto','pontos')+' na rodada.'),
   age,season:m.season,club,country:stamp?.country,opponent:m.opponent,opponentCountry:clubByName(m.opponent)?.country,round,urgent:false,
   tone:wins?'boa':loss?'ruim':'mista',visual:loss?'bench':'training-drill',impacts:knownImpacts(stamp?.impacts),scope:stamp?.scope,fame:stamp?.fame,seq:60,
   details:{rivalry,featured:featured||undefined,score:{home:m.scoreUs,away:m.scoreThem},playerGoals:m.playerGoals,playerAssists:m.playerAssists,minutes:m.minutes}}))
 }
 for(const v of c.valueHistory??[]){
  if(!v||v.previousValue===undefined)continue
  const change=impact('market','Valor de mercado',v.previousValue,v.value,'R$')
  if(!change)continue
  const stamp=audit.get('season-'+v.season)?.stamp
  facts.push(newFact({id:'valuation-'+v.season,kind:'market-value',category:'Mercado',headline:c.name+(change.delta>0?' valoriza':' perde valor')+' no mercado',
   summary:'O valor estimado pelo simulador passou de '+pressMoney(v.previousValue)+' para '+pressMoney(v.value)+'. Não se trata de valor de proposta.',
   age:v.age,season:v.season,club:v.club,urgent:false,tone:change.delta>0?'boa':'ruim',visual:'press-room',fame:stamp?.fame,seq:78,impacts:[change]}))
 }
 if(c.pendingMarket&&nonStayOffers(c).length&&!audit.has('offers-'+c.pendingMarket.season))
  audit.set('offers-'+c.pendingMarket.season,{key:'offers-'+c.pendingMarket.season,clubs:nonStayOffers(c),stamp:{season:c.pendingMarket.season,phase:c.phase,fame:c.fame}})
 for(const a of audit.values()){
  if(!a.key.startsWith('offers-')||!Array.isArray(a.clubs))continue
  const clubs=[...new Set(a.clubs.filter(x=>typeof x==='string'&&x.length>0&&x.length<=80))].slice(0,8)
  if(!clubs.length)continue
  const s=seasonByNumber.get(a.stamp.season)
  facts.push(newFact({id:a.key,kind:'offers',category:'Mercado',headline:clubs.length===1?'Proposta de '+clubs[0]+' chega para '+c.name:clubs.length+' clubes apresentam propostas para '+c.name,
   summary:'A janela registrou ofertas de '+clubs.join(', ')+'. Isso não confirma uma contratação.',
   age:s?.age??c.age,season:a.stamp.season,club:s?.club??(a.stamp.season===c.pendingMarket?.season?c.club:''),urgent:false,
   tone:'mista',visual:'press-room',fame:a.stamp.fame,seq:82,offers:clubs,impacts:knownImpacts(a.stamp.impacts),scope:a.stamp.scope}))
 }
 if(c.completed&&!c.rapidSprint&&!facts.some(f=>f.kind==='retirement')){
  const log=[...(c.history??[])].reverse().find(h=>h.title==='Aposentadoria')
  facts.push(newFact({id:'retirement',kind:'retirement',category:'Legado',headline:c.name+' encerra carreira no futebol',
   summary:log?.outcome??'A trajetória do atleta chegou ao fim. Os resultados da carreira seguem no cartão de legado.',
   age:log?.age??c.age,season:Math.max(1,c.year),club:c.club,urgent:true,tone:'mista',visual:'trophy',seq:900}))
 }
 // Keep old unreadable-archive saves useful without duplicating news already written by the simulator.
 const archiveChoices=new Map<string,number>();for(const n of archive){const key=n.age+'|'+n.choice;archiveChoices.set(key,(archiveChoices.get(key)??0)+1)}
 const archiveMarketAge=new Set(archive.filter(n=>n.eventId.startsWith('transferencia')).map(n=>n.age))
 for(let i=(c.history??[]).length-1;i>=0;i--){
  const h=c.history[i]
  if(!h?.choice||!h.title||isPrivateSocialDiary(h.title)||/^(Rodada |Destaques da temporada$|Fim de temporada$|Aposentadoria$)/.test(h.title))continue
  const key=h.age+'|'+h.choice,remaining=archiveChoices.get(key)??0
  if(remaining){archiveChoices.set(key,remaining-1);continue}
  const market=/Mercado de transferências|Janela intermediária|Primeira proposta no exterior|Fim do empréstimo/.test(h.title)
  if(market&&archiveMarketAge.has(h.age))continue
  const s=(c.seasonHistory??[]).find(s=>s.age===h.age)
  const recordedSeason=h.title.match(/temporada (\d+)/i)?.[1]
  const season=(recordedSeason?Number(recordedSeason):undefined)??s?.season??seasonByAge(c,h.age)
  facts.push(newFact({id:'diario-'+i+'-'+h.age,kind:market?'transfer':'choice',category:market?'Mercado':'Bastidores',
   headline:h.title,summary:h.choice+'. '+pressCopy(h.outcome||'Decisão registrada no diário.'),age:h.age,season,club:s?.club??'',
   urgent:false,tone:'mista',visual:market?'press-room':'career',seq:10+i*.1}))
 }
 return [...new Map(facts.map(f=>[f.id,f])).values()].sort((a,b)=>b.season-a.season||b.age-a.age||Number(b.urgent)-Number(a.urgent)||b.seq-a.seq||a.id.localeCompare(b.id,'pt-BR'))
}
