import { COUNTRIES, clubById, clubByName } from './clubs.ts'
import type { Career, NewsOutcome, SeasonSummary } from './engine.ts'
import type { SeasonReport } from './progression.ts'

export const FOREIGN_RESIDENCE_SEASONS=5
const DECLINE_COOLDOWN_SEASONS=3
const MAJORITY_AGE=18
export type NaturalizationAction='accept'|'decline'
export type NaturalizationOffer={from:string;to:string;seasons:number}
export type NationalizationRecord={from:string;to:string;year:number}

const articles:Readonly<Record<string,string>>={
  Alemanha:'da Alemanha','Arábia Saudita':'da Arábia Saudita',Argentina:'da Argentina',Brasil:'do Brasil',
  Canadá:'do Canadá',Catar:'do Catar','Coreia do Sul':'da Coreia do Sul',
  'Emirados Árabes Unidos':'dos Emirados Árabes Unidos',Espanha:'da Espanha','Estados Unidos':'dos Estados Unidos',
  França:'da França',Inglaterra:'da Inglaterra',Itália:'da Itália',Japão:'do Japão',
  'Países Baixos':'dos Países Baixos',Portugal:'de Portugal',
}
export const validNationalCountry=(country:unknown):country is string=>typeof country==='string'&&COUNTRIES.includes(country)
export const nationalSelection=(c:Pick<Career,'boundNationalTeam'|'nationality'>):string|undefined=>{
 const country=c.boundNationalTeam??c.nationality??'Brasil'
 return validNationalCountry(country)?country:undefined
}
export const nationalTeamName=(country:string)=>articles[country]?'Seleção '+articles[country]:'Seleção de '+country

/** Uma temporada repartida entre países não conta como inteira para residência. */
export function seasonResidenceCountry(c:Pick<Career,'club'|'clubId'|'rivalSeason'>,season:number):string|null {
 const current=(clubById(c.clubId??'')??clubByName(c.club))?.country
 if(!current)return null
 if(c.rivalSeason?.season===season&&clubByName(c.rivalSeason.club)?.country!==current)return null
 return current
}

function recordedResidence(summary:SeasonSummary):string|undefined {
 // Saves antigos não tinham metadado de residência; só se aceita um clube reconhecido.
 return summary.residenceCountry!==undefined?summary.residenceCountry??undefined:clubByName(summary.club)?.country
}
export function continuousResidence(c:Pick<Career,'year'|'seasonHistory'>,country:string):number {
 let fullSeasons=0
 let expected=c.year
 for(const season of [...(c.seasonHistory??[])].reverse()){
  if(!season||season.season!==expected||!Number.isInteger(season.age)||season.age<MAJORITY_AGE||recordedResidence(season)!==country)break
  fullSeasons++;expected--
 }
 return fullSeasons
}
function hasBoundCall(c:Pick<Career,'nationalCaps'|'boundNationalTeam'|'seasonReports'|'newsArchive'>) {
 return (c.nationalCaps??0)>0||!!c.boundNationalTeam||
  (c.seasonReports??[]).some(r=>r?.calledUp)||
  (c.newsArchive??[]).some(n=>n?.eventId==='convocacao-selecao')
}
export function naturalizationOffer(c:Career):NaturalizationOffer|undefined {
 if(c.completed||c.age<MAJORITY_AGE+FOREIGN_RESIDENCE_SEASONS||c.pendingRoleDecision||c.pendingFixture||
    c.pendingMarket||c.pendingNews||c.naturalization||hasBoundCall(c)||c.year<(c.naturalizationDeclinedUntil??0))return
 const from=nationalSelection(c)
 const to=(clubById(c.clubId??'')??clubByName(c.club))?.country
 if(!from||!to||to===from)return
 const seasons=continuousResidence(c,to)
 if(seasons>=FOREIGN_RESIDENCE_SEASONS)return {from,to,seasons}
}

export function applyNaturalization(c:Career,action:NaturalizationAction):{next:Career;news:NewsOutcome} {
 const offer=naturalizationOffer(c)
 if(!offer||!['accept','decline'].includes(action))throw new Error('Não há uma decisão de naturalização disponível')
 const {from,to,seasons}=offer
 const accept=action==='accept'
 const displayName=nationalTeamName(accept?to:from)
 const choice=accept?'Naturalizar-se em '+to:'Manter a nacionalidade: '+from
 const headline=accept?c.name+' passa a poder defender a '+displayName.replace(/^Seleção/,'seleção'):
  c.name+' mantém sua nacionalidade esportiva'
 const summary=accept?`${c.name} escolheu representar ${to} no simulador depois de ${seasons} temporadas seguidas no país. Para manter o jogo simples, a troca só acontece antes de qualquer convocação.`:
  `${c.name} preferiu continuar elegível para a ${displayName.replace(/^Seleção/,'seleção')}. A opção só poderá voltar depois de três temporadas, se os requisitos ainda forem cumpridos.`
 const future=accept?'Agora o rendimento pode render uma convocação pela nova seleção. Naturalização, por si só, não é convocação.':
  'O desempenho ainda pode render uma convocação pelo país que você escolheu manter.'
 const naturalization:NationalizationRecord|undefined=accept?{from,to,year:c.year}:undefined
 const next={...c,nationality:accept?to:c.nationality,naturalization,
  naturalizationDeclinedUntil:accept?undefined:c.year+DECLINE_COOLDOWN_SEASONS,
  history:[...c.history,{age:c.age,title:'Naturalização esportiva',choice,outcome:future}].slice(-120)}
 return {next,news:{id:c.seed+'-naturalizacao-'+c.year,eventId:'naturalizacao-esportiva',edition:'selecao',age:c.age,
  club:c.club,visual:'trophy',choice,headline,summary,future,tone:accept?'boa':'mista',impacts:[],injury:false}}
}

/** Só uma convocação do relatório gera uma manchete; interesse de olheiro não é convocação. */
export function nationalCallNews(c:Career,report:SeasonReport):NewsOutcome|undefined {
 if(!report.calledUp)return
 const country=report.nationalTeam??nationalSelection(c)
 if(!validNationalCountry(country))return
 const team=nationalTeamName(country)
 const description=team.replace(/^Seleção/,'seleção')
 return {
  id:c.seed+'-convocacao-'+report.season,eventId:'convocacao-selecao',edition:'selecao',
  age:report.age,club:report.club,visual:'trophy',choice:'Convocação · '+country,
  headline:c.name+' é convocado para a '+description,
  summary:team+' incluiu '+c.name+' na lista de convocados após a temporada pelo '+report.club+'.'+
   (report.nationalCampaign?' Na edição simulada da '+report.nationalCampaign.tournament+', a seleção terminou: '+report.nationalCampaign.result+'.':''),
  future:report.nationalCampaign?'Os jogos e gols deste torneio ficam separados das estatísticas do clube. Veja a campanha no calendário.':
   'A convocação foi registrada. Os amistosos interativos da seleção ficam separados das estatísticas do clube.',
  tone:'boa',impacts:[],injury:false,
 }
}
export function bindNationalCall(c:Career,report:SeasonReport):string|undefined {
 if(c.boundNationalTeam)return c.boundNationalTeam
 if(report.calledUp)return report.nationalTeam??nationalSelection(c)
 return undefined
}
