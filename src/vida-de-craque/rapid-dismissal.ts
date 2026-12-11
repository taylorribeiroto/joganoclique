import type { Career, SeasonSummary } from './engine.ts'
import type { SeasonReport } from './progression.ts'

const reasons=['disciplina','sem-espaco'] as const
export type RapidDismissalReason=typeof reasons[number]
export type RapidDismissal={reason:RapidDismissalReason;club:string;previousSalary?:number}

export const dismissalReasonText:Record<RapidDismissalReason,string>={
 disciplina:'Poucos minutos, baixa confiança da comissão e problemas de disciplina pesaram na decisão.',
 'sem-espaco':'Duas temporadas com pouco espaço no elenco e baixa confiança da comissão pesaram na decisão.',
}
export const validRapidDismissal=(v:unknown):v is RapidDismissal=>{
 if(!v||typeof v!=='object')return false
 const d=v as Partial<RapidDismissal>
 return reasons.includes(d.reason as RapidDismissalReason)&&typeof d.club==='string'&&d.club.trim().length>0&&d.club.length<=80&&
  (d.previousSalary===undefined||(Number.isFinite(d.previousSalary)&&d.previousSalary>=0&&d.previousSalary<=10_000_000))
}

export function rapidDismissalReason(c:Career,summary:SeasonSummary,report:SeasonReport):RapidDismissalReason|undefined{
 return c.mode==='rapido'&&c.decisionLimit===17?clubDismissalReason(c,summary,report):undefined
}

export function clubDismissalReason(c:Career,summary:SeasonSummary,report:SeasonReport):RapidDismissalReason|undefined{
 if(c.completed||c.age<19||summary.season<3||summary.club!==c.club||
  c.loanParentClub||c.wageArrears||(c.recovery?.gamesRemaining??0)>0||(c.injurySeasons??0)>0)return
 if(c.squadRole==='titular'||(c.coachTrust??45)>22||report.calledUp||summary.champion||
    report.competitions.some(item=>item.champion)||(summary.matches>=5&&report.averageRating>=7.1))return
 const previous=c.seasonHistory?.at(-2)
 if(!previous||previous.season!==summary.season-1||previous.club!==c.club)return
 const littlePlay=(season:SeasonSummary,share:number)=>!!season.clubMatches&&
  (season.gamesMissed??0)<=4&&!(season.clubSpells?.length)&&season.matches<=Math.max(2,Math.floor(season.clubMatches*share))&&
  season.goals+season.assists<Math.max(4,season.matches*.6)
 if(!littlePlay(summary,.32)||!littlePlay(previous,.38))return
 const last=c.newsArchive?.filter(item=>item.eventId==='rapido-dispensa').at(-1)
 if(last&&summary.season-(last.press?.season??summary.season)<3)return
 if(c.stats.disciplina<=49)return 'disciplina'
 if((c.coachTrust??45)<=13&&littlePlay(summary,.21)&&littlePlay(previous,.24))return 'sem-espaco'
}
