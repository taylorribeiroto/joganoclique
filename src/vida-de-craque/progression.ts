import {legacyLifePaths} from './life-career.ts'
import { validCalendarScore } from './scoring-match.ts'
import { playerOverall, type Career, type SeasonSummary } from './engine.ts'
import { ASIAN_CLUB_COUNTRIES, NORTH_AMERICAN_CLUB_COUNTRIES } from './clubs.ts'
import { brazilDivision, careerClub, clubsInCareer, type BrazilDivisionMove } from './brazil-divisions.ts'
import { leagueProductionAwards } from './season-awards.ts'
import { nationalSelection, nationalTeamName } from './national-teams.ts'
import { leagueStandings, saveLeagueSnapshot, type LeagueSnapshot } from './league-standings.ts'
import { leagueRounds } from './season-simulation.ts'
import { eligibleForSeniorCall, simulateNationalCampaign, type NationalCampaign } from './national-competitions.ts'

export type CareerStage='Sub-17'|'Sub-20'|'Profissional'|'Veterano'
export type CompetitionResult={name:string;result:string;champion:boolean}
export type SeasonReport={
  season:number;age:number;club:string;stage:CareerStage;minutes:number;
  averageRating:number;competitions:CompetitionResult[];awards:string[];
  calledUp:boolean;nationalTeam?:string;headline:string; squadRole:string; leagueStatus?:'Campeão'|'Permaneceu'|'Rebaixado'; marketValue?:number;
  divisionMove?:BrazilDivisionMove; leagueTable?:LeagueSnapshot; leaguePosition?:number; nationalCampaign?:NationalCampaign;
}
export type CareerAward={season:number;title:string}
export type CareerMilestone={season:number;age:number;title:string;detail:string}

const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
const toOne=(n:number)=>Math.round(n*10)/10
function roll(seed:number,salt:string) {
  let v=(seed^0x811c9dc5)>>>0
  for (const c of salt)v=Math.imul(v^c.charCodeAt(0),16777619)>>>0
  v+=0x6D2B79F5
  let t=Math.imul(v^(v>>>15),v|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
}
export function careerStage(age:number,track?:SeasonSummary['squadTrack']):CareerStage{
  if(track==='senior')return age>=31?'Veterano':'Profissional'
  if(track==='academy')return age<=16?'Sub-17':'Sub-20'
  return age<=16?'Sub-17':age<=18?'Sub-20':age>=31?'Veterano':'Profissional'
}
export function nationalTournament(country:string):string{
  return ({Brasil:'Copa Nacional',Argentina:'Copa Argentina',Portugal:'Taça de Portugal',
    Inglaterra:'Copa da Inglaterra',Espanha:'Copa do Rei',Itália:'Copa Itália',
    Alemanha:'Copa da Alemanha',França:'Copa da França','Países Baixos':'Copa dos Países Baixos',
    'Arábia Saudita':'Copa do Rei Saudita',Catar:'Copa do Emir','Emirados Árabes Unidos':'Copa do Presidente',
    Japão:'Copa do Imperador','Coreia do Sul':'Copa da Coreia',
    'Estados Unidos':'Copa doméstica (simulação)',Canadá:'Campeonato Canadense'} as Record<string,string>)[country]||'Copa Nacional'
}
export function continentalTournament(country:string):string{
  if(ASIAN_CLUB_COUNTRIES.includes(country))return 'Liga Continental Asiática'
  if(NORTH_AMERICAN_CLUB_COUNTRIES.includes(country))return 'Liga Continental da Concacaf'
  return country==='Brasil'||country==='Argentina'?'Copa Continental Sul-Americana':'Liga Continental Europeia'
}
export function createSeasonReport(c:Career,summary:SeasonSummary):SeasonReport{
  // The age rule is only a compatibility fallback for seasons from old saves.
  // An 18-year-old already registered with the senior squad is not eligible for the academy cup.
  const track=(summary as SeasonSummary&{squadTrack?:'academy'|'senior'}).squadTrack
  const academy=track===undefined?summary.age<19:track==='academy'
  const youth=academy&&summary.age<20
  const stage:CareerStage=youth?(summary.age<=16?'Sub-17':'Sub-20'):summary.age>=31?'Veterano':'Profissional'
  const team=careerClub({clubId:summary.club===c.club?c.clubId:undefined,club:summary.club,brazilDivisions:c.brazilDivisions})
  const country=team?.country||'Brasil'
  const primary=team?.league||'Liga Nacional'
  const league=summary.clubMatches!==undefined&&youth?primary+' '+stage:primary
  const quality=clamp((c.stats.talento*.31+c.stats.fisico*.18+c.stats.mental*.20+
    c.stats.disciplina*.15+c.stats.reputacao*.16)/100,0,1)
  const role=c.squadRole||'disputa'
  const minuteFactor=role==='titular'?82:role==='disputa'?48:19
  const minutes=summary.minutes??summary.matches*minuteFactor
  const rating=toOne(clamp(5.1+quality*2.3+
    Math.min(1.2,(summary.goals+summary.assists)/Math.max(1,summary.matches)*.65)+
    (roll(c.seed,summary.season+'rating')-.5)*.7,5,9.9))
  const leagueTitle=summary.champion
  // Só há transição onde as duas divisões estão no jogo. A classificação da rodada
  // em destaque não decide o destino do clube no fim da temporada.
  const senior=!academy
  const division=brazilDivision(team)
  const relegated=division==='Brasileirão'&&senior&&!leagueTitle&&
    roll(c.seed,summary.season+'relegation'+summary.club)<clamp(.12+(4-c.level)*.085+(6.7-rating)*.14,.025,.65)
  const promoted=division==='Série B'&&senior&&leagueTitle
  const divisionMove:BrazilDivisionMove|undefined=relegated?{from:'Brasileirão',to:'Série B'}:promoted?{from:'Série B',to:'Brasileirão'}:undefined
  const leagueStatus=leagueTitle?'Campeão':relegated?'Rebaixado':'Permaneceu'
  const hasCup=(!academy||youth)&&(summary.calendar?summary.calendar.cup>0:true)
  const cupWon=hasCup&&(summary.cupFinal?.won===true||youth&&!summary.cupFinal&&
   c.level>=2&&roll(c.seed,summary.season+'cup'+c.club)<clamp(.065+quality*.20+(c.level-2)*.014,0,.38))
  const qualifiesContinental=senior&&(summary.calendar?summary.calendar.continental>0:c.level>=4&&summary.age>=18)
  const continentalWon=qualifiesContinental && roll(c.seed,summary.season+'continental'+c.club)<clamp((quality-.38)*.16+(c.level-4)*.018,.01,.16)
  const comps:CompetitionResult[]=[
    {name:league,result:leagueTitle?'Campeão':stage==='Sub-17'?'Desenvolvimento na base':stage==='Sub-20'?'Desenvolvimento na base':leagueStatus,champion:leagueTitle},
  ]
  if(hasCup)comps.push({name:youth?'Copa '+stage:nationalTournament(country),result:cupWon?'Campeão':summary.cupFinal?'Vice-campeão':'Participação',champion:cupWon})
  if(qualifiesContinental)comps.push({name:continentalTournament(country),result:continentalWon?'Campeão':'Participação',champion:continentalWon})
  const awards:string[]=[]
  if(summary.matches>=13&&rating>=7.6&&summary.age>=17)awards.push('Destaque da temporada')
  awards.push(...leagueProductionAwards(c.seed,summary,team,c.brazilDivisions))
  if(stage==='Sub-17'&&rating>=6.8)awards.push('Promessa da base')
  const nation=nationalSelection(c)
  const overall=playerOverall(c)
  const calledUp=senior&&!!nation&&eligibleForSeniorCall(c,summary,nation,overall,rating,roll(c.seed,summary.season+'national'))
  const nationalTeam=calledUp?nation:undefined
  if(calledUp)awards.push('Convocação para a seleção')
  const nationalCampaign=nationalTeam?simulateNationalCampaign(c,summary,nationalTeam,overall):undefined
  const spotlight=c.pressMatches?.filter(m=>m.season===summary.season&&m.club===summary.club&&m.competition!=='cup').at(-1)
  const scored=summary.scoringAppearances?.find(a=>a.club===summary.club&&a.competition==='league'&&a.round!==spotlight?.round&&validCalendarScore(a))
  const currentSpell=summary.clubSpells?.find(s=>s.club===summary.club)
  const athletesProduction=currentSpell?.leagueProduction??(!summary.clubSpells?.length?summary.leagueProduction:undefined)
  const leagueTable=team&&summary.calendar?saveLeagueSnapshot({
   league,season:summary.season,seed:c.seed,team,roster:clubsInCareer(c.brazilDivisions),rounds:(summary.clubSpells?.length??0)>1?leagueRounds(team.league,summary.age):summary.calendar.league,outcome:leagueStatus,
   relegation:senior&&division==='Brasileirão',
   featured:spotlight?{opponent:spotlight.opponent,we:spotlight.scoreUs,they:spotlight.scoreThem,round:spotlight.round,
    contributions:Math.min(spotlight.scoreUs,spotlight.playerGoals+spotlight.playerAssists)}:undefined,
   scoringMatch:scored&&validCalendarScore(scored)?{opponent:scored.match.opponent,we:scored.match.we,they:scored.match.they,round:scored.round,contributions:scored.goals}:undefined,
   athlete:athletesProduction?{...athletesProduction,minutes:currentSpell?.minutes??minutes}:undefined,
  }):undefined
  const leaguePosition=leagueTable?leagueStandings(leagueTable).findIndex(row=>row.club===summary.club)+1:0
  let headline=''
  if(stage==='Sub-17')headline=`Primeiros passos na base do ${c.club}. O futuro começa agora.`
  else if(stage==='Sub-20')headline=`A transição para o profissional está cada vez mais próxima.`
  else if(stage==='Veterano')headline=`Experiência e disciplina passam a valer tanto quanto a velocidade.`
  else headline=`Mais uma temporada profissional, com ${summary.goals} gols e ${summary.assists} assistências.`
  if(continentalWon)headline='Uma conquista continental inesquecível!'
  else if(leagueTitle)headline='Seu clube conquistou o título da liga!'
  else if(cupWon&&!youth)headline='Seu clube conquistou '+nationalTournament(country)+'!'
  else if(nationalTeam)headline='Você foi convocado para a '+nationalTeamName(nationalTeam).replace(/^Seleção/,'seleção')+'!'
  if(promoted)headline='Seu clube foi campeão da Série B e conquistou o acesso à Série A!'
  else if(relegated)headline='Seu clube disputará a Série B na próxima temporada.'
  return {season:summary.season,age:summary.age,club:summary.club,stage,minutes,
    averageRating:rating,competitions:comps,awards,calledUp,nationalTeam,headline,squadRole:role,leagueStatus,marketValue:c.marketValue,divisionMove,
    ...(leagueTable?{leagueTable}:{}),...(leaguePosition?{leaguePosition}:{}),...(nationalCampaign?{nationalCampaign}:{})}
}
export function newMilestones(c:Career,summary:SeasonSummary,report:SeasonReport):CareerMilestone[]{
  const result:CareerMilestone[]=[]
  if(summary.season===1)result.push({season:summary.season,age:summary.age,title:'Primeira temporada',detail:`Estreia na base do ${summary.club}`})
  if(report.stage==='Profissional'&&summary.matches>0&&report.minutes>0&&!(c.milestones||[]).some(x=>x.title==='Estreia profissional'))
    result.push({season:summary.season,age:summary.age,title:'Estreia profissional',detail:'Seu primeiro ano como atleta profissional'})
  for(const competition of report.competitions.filter(x=>x.champion))
    result.push({season:summary.season,age:summary.age,title:'Campeão',detail:competition.name})
  if(report.calledUp)result.push({season:summary.season,age:summary.age,title:'Seleção nacional',detail:report.nationalTeam?nationalTeamName(report.nationalTeam):'Primeira convocação ou retorno à seleção'})
  if(report.nationalCampaign?.champion)result.push({season:summary.season,age:summary.age,title:'Campeão pela seleção',detail:report.nationalCampaign.tournament})
  for(const award of report.awards.filter(x=>x!=='Convocação para a seleção'))
    result.push({season:summary.season,age:summary.age,title:'Prêmio individual',detail:award})
  return result
}
export function careerBadges(c:Career):string[]{
  const badges:string[]=[]
  if(c.seasonHistory?.length)badges.push('Primeiro contrato')
  if((c.seasonReports||[]).some(x=>x.stage==='Profissional'))badges.push('Profissional')
  if((c.seasonReports||[]).some(x=>x.calledUp))badges.push('Seleção nacional')
  if((c.awards||[]).length)badges.push('Premiado')
  if(c.trophies>=3)badges.push('Colecionador de troféus')
  if(c.trophies>=7)badges.push('Campeão histórico')
  if(c.goals>=100)badges.push('100 gols')
  if(c.money>=1000000)badges.push('Milionário')
  if(c.completed)badges.push('Carreira encerrada')
  return badges
}
export const POST_CAREERS=[
  {id:'tecnico',title:'Tornar-se treinador',description:'Compartilhe sua experiência com a nova geração.'},
  {id:'base',title:'Criar uma academia',description:'Invista no desenvolvimento de jovens atletas.'},
  {id:'comentarista',title:'Virar comentarista',description:'Analise o futebol com quem já viveu o vestiário.'},
  {id:'familia',title:'Aproveitar a vida',description:'Cuide da família e desfrute do patrimônio acumulado.'},
] as const
export function choosePostCareer(c:Career,id:string):Career{
  if(!c.completed||c.postCareer)throw Error('Pós-carreira indisponível')
  const path=c.life?legacyLifePaths(c).find(x=>x.id===id):undefined
  if(c.life&&!path?.eligible)throw Error('Este caminho não ficou disponível na sua trajetória')
  const option=path?{title:path.title,description:path.text}:POST_CAREERS.find(x=>x.id===id)
  if(!option)throw Error('Escolha de pós-carreira inválida')
  return {...c,postCareer:option.title,
    history:[...c.history,{age:c.age,title:'Novo capítulo após a aposentadoria',choice:option.title,outcome:option.description}].slice(-120)}
}
