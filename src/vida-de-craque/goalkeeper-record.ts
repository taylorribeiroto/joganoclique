import type { Career } from './engine.ts'
import type { MatchLine } from './matches.ts'

/** This mark is only written at final whistle. Save counts, when present, must
 * be individual, never guessed from defensive or team-pressure descriptions. */
export type GoalkeepingAppearance={appeared:true;saves?:number}
export function validGoalkeepingAppearance(value:unknown):value is GoalkeepingAppearance{
 if(!value||typeof value!=='object')return false
 const row=value as Partial<GoalkeepingAppearance>
 return row.appeared===true&&(row.saves===undefined||Number.isSafeInteger(row.saves)&&row.saves>=0)
}
export function validKeeperShotLine(line:MatchLine):boolean{
 if(line.keeperShot===undefined)return true
 const field=line.fieldAction==='pos-goleiro-linha'&&line.rapidPlay===undefined&&line.minute===57
 const quick=line.rapidPlay==='guardar-a-linha'&&line.fieldAction===undefined&&(line.minute===57||line.minute===81)
 if((!field&&!quick)||line.scorer!==undefined||line.card!==undefined)return false
 return line.keeperShot==='saved'?line.kind==='save':
  line.keeperShot==='conceded'&&line.kind===(field?'event':'chance')
}
export function goalkeeperAppearance(position:string,participated:boolean,line:readonly MatchLine[]=[]):GoalkeepingAppearance|undefined{
 if(position!=='Goleiro'||!participated)return
 const red=line.find(l=>l.card==='vermelho')?.minute
 const attempts=new Map<number,NonNullable<MatchLine['keeperShot']>>()
 for(const l of line){
  if(l.keeperShot!==undefined&&validKeeperShotLine(l)&&(red===undefined||l.minute<red)&&!attempts.has(l.minute))attempts.set(l.minute,l.keeperShot)
 }
 // No recorded shot is not a known zero. A recorded failed attempt is.
 return attempts.size?{appeared:true,saves:[...attempts.values()].filter(result=>result==='saved').length}:{appeared:true}
}

export function goalkeeperRecord(career:Pick<Career,'position'|'pressMatches'>,season?:number){
 if(career.position!=='Goleiro')return
 const records=new Map<string,NonNullable<Career['pressMatches']>[number]>()
 for(const row of career.pressMatches??[]){
  if((season!==undefined&&row.season!==season)||row.participated!==true||
   !validGoalkeepingAppearance(row.goalkeeping)||!Number.isSafeInteger(row.scoreThem)||row.scoreThem<0)continue
  records.set([row.season,row.round,row.club,row.opponent,row.competition??'liga'].join('|'),row)
 }
 if(!records.size)return
 const rows=[...records.values()]
 const knownSaves=rows.flatMap(r=>r.goalkeeping?.saves===undefined?[]:[r.goalkeeping.saves])
 return {
  matches:rows.length,
  teamShutouts:rows.filter(r=>r.scoreThem===0).length,
  saves:knownSaves.length?knownSaves.reduce((a,b)=>a+b,0):undefined,
  matchesWithSaves:knownSaves.length,
 }
}
export type GoalkeeperRecord=ReturnType<typeof goalkeeperRecord>
export const GOALKEEPER_SAMPLE_NOTE='Só partidas em destaque com participação registrada. Uma defesa individual só conta quando aparece no lance. “Sem sofrer” é do time; não comprova 90 minutos do goleiro.'

export function recordedCareerParticipation(career:Pick<Career,'seasonHistory'|'seasonReports'>){
 const rows=career.seasonHistory??[]
 const reports=new Map(career.seasonReports?.map(report=>[report.season,report.minutes]))
 let games=0,minutes=0,known=rows.length>0
 for(const row of rows){
  games+=row.matches
  const played=row.minutes??reports.get(row.season)
  if(played===undefined)known=false
  else minutes+=played
 }
 return {games,minutes:known?minutes:undefined}
}
