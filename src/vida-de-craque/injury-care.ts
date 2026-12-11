import type { Career } from './engine.ts'
import { EVOLUTION_BALANCE as B } from './evolution-balance.ts'
import { lifeMatchModifiers } from './life-career.ts'

export type InjuryKind='muscular'|'ankle'|'knee'|'fracture'|'pubalgia'|'concussion'
export type InjurySeverity='leve'|'moderada'|'grave'
export type InjuryMechanism='sobrecarga'|'arrancada'|'aterrissagem'|'giro'|'contato'
export const INJURY_CARE_EVENT='boletim-medico-tratamento'
export const severityLabel=(s:InjurySeverity)=>({leve:'Leve',moderada:'Moderada',grave:'Grave'})[s]
export const injuryKinds:readonly InjuryKind[]=['muscular','ankle','knee','fracture','pubalgia','concussion']
const mechanisms:readonly InjuryMechanism[]=['sobrecarga','arrancada','aterrissagem','giro','contato']
export const validInjuryMechanism=(value:unknown)=>mechanisms.includes(value as InjuryMechanism)

export function healthCalendarEnabled(c:Career){
 return !!c.evolution&&(c.chronologyVersion===1||!!c.life)
}
function draw(s:string){
 let h=2166136261
 for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x85ebca6b)
 h=Math.imul(h^(h>>>13),0xc2b2ae35)
 return ((h^(h>>>16))>>>0)/0x100000000
}
const bound=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
const available=(c:Career)=>healthCalendarEnabled(c)&&c.medicalForecastSeason!==c.year+1&&
 !c.recovery&&!c.injurySeasons&&!c.completed&&c.injuries<B.injury.careerMaximum&&
 c.age>=B.injury.forecastStartAge&&c.age<B.injury.forecastEndAge

/** Deadlines apply only to a playable career. Voluntary early retirement does not create incidents retroactively. */
export function calendarInjuryDue(c:Pick<Career,'injuries'|'year'>){
 const {injury:i}=B
 return c.injuries<Math.min(i.careerMinimum,i.minimumDueSeasons.filter(season=>season<=c.year+1).length)
}

export function calendarInjuryChance(c:Career){
 const i=B.injury,e=c.evolution
 const condition=Math.min(e?.condition??c.stats.fisico,c.life?.metrics.condition??100)
 const training=Math.max(e?.training??50,c.life?.metrics.training??50)+(c.trainingHabits?.scores.load??0)*i.habitLoadWeight
 const exposure=c.squadRole==='titular'?i.forecastStarter:c.squadRole==='disputa'?i.forecastRotation:0
 const wear=c.sportingState?.style==='agressivo'?i.matchWear.aggressive:c.sportingState?.style==='tecnico'?i.matchWear.technical:1
 const recent=(c.medicalForecastSeason??-100)>c.year+1-i.freshSeasonGap?i.recentInjuryRisk:1
 return Math.min(i.forecastMax,(i.forecastBase+Math.max(0,c.age-i.startingAgeLoad)*i.forecastAge+
  Math.max(0,i.conditionThreshold-condition)*i.forecastCondition+Math.max(0,training-i.trainingLoadThreshold)*i.forecastTraining+
  exposure)*lifeMatchModifiers(c).injury*wear*recent)
}

export function injurySample(c:Career,seed:string,hint?:'treino'|'contato'){
 const i=B.injury
 const style=c.sportingState?.style
 const contact=hint==='contato'||hint!=='treino'&&draw(seed+'|contato')<bound(i.contactBase+
  (style==='agressivo'?i.contactAggressive:style==='forte'?i.contactStrong:0)-
  (c.squadRole==='reserva'?i.contactReserveReduction:0),0,1)
 const rollKind=(r:number):InjuryKind=>contact?
  r<i.byCause.contact.fracture?'fracture':r<i.byCause.contact.ankle?'ankle':r<i.byCause.contact.knee?'knee':r<i.byCause.contact.concussion?'concussion':'muscular':
  r<i.byCause.noContact.muscular?'muscular':r<i.byCause.noContact.pubalgia?'pubalgia':r<i.byCause.noContact.ankle?'ankle':'knee'
 const first=rollKind(draw(seed+'|tipo'))
 const second=first===c.medicalLastKind?rollKind(draw(seed+'|tipo|variedade')):first
 const kind=second===c.medicalLastKind?(contact?(second==='ankle'?'concussion':'ankle'):(second==='muscular'?'pubalgia':'muscular')):second
 const mechanism:InjuryMechanism=contact?'contato':kind==='ankle'?'aterrissagem':kind==='knee'?'giro':
  kind==='pubalgia'||hint==='treino'||(c.evolution?.training??50)>i.trainingLoadThreshold?'sobrecarga':'arrancada'
 const [mild,medium]=i.severityWeights[kind], grade=draw(seed+'|gravidade')
 const severity:InjurySeverity=grade<mild?'leve':grade<medium?'moderada':'grave'
 return {kind,mechanism,severity}
}
export function injuryForCalendar(c:Career){
 if(!available(c))return
 const seed=c.seed+'|boletim-medico|'+(c.year+1)
 if(!calendarInjuryDue(c)&&draw(seed+'|sorteio')>=calendarInjuryChance(c))return
 return injurySample(c,seed)
}
export function injuryForExtraAction(c:Career,key:string,chance:number,hint?:'treino'|'contato'){
 if(!available(c)||chance<=0)return
 const seed=c.seed+'|lesao-escolha|'+(c.year+1)+'|'+key
 return draw(seed+'|sorteio')<chance?injurySample(c,seed,hint):undefined
}

export function injuryDescription(kind:InjuryKind,mechanism?:InjuryMechanism){
 if(kind==='pubalgia'||kind==='concussion')return B.injury[kind].diagnosis
 if(!mechanism)return B.injury[kind].diagnosis
 if(mechanism==='contato')return ({
  muscular:'Você sentiu dor muscular ao tentar recuperar o equilíbrio depois de um choque.',
  ankle:'Seu tornozelo virou após o choque numa dividida de treino.',
  knee:'Um choque em uma disputa de bola no treino forçou o joelho.',
  fracture:'Uma pancada forte numa dividida de treino provocou uma fratura.',
 })[kind]
 return ({
  sobrecarga:'A dor muscular apareceu depois de várias sessões com carga alta.',
  arrancada:'Você sentiu a posterior da coxa ao acelerar em um treino.',
  aterrissagem:'Ao aterrissar de um salto, você virou o tornozelo.',
  giro:'O joelho cedeu numa mudança de direção sem contato.',
 })[mechanism]
}
export function injuryName(kind:InjuryKind,severity?:InjurySeverity){
 return kind==='knee'&&severity==='grave'?B.injury.knee.severeLabel:B.injury[kind].label
}
export function injuryForChoice(c:Career,kind:InjuryKind,severity?:InjurySeverity,mechanism?:InjuryMechanism){
 const base=B.injury[kind]
 if(!healthCalendarEnabled(c)||!severity)return {kind,gamesRemaining:base.games,overallPenalty:base.overall}
 const [gamesRemaining,overallPenalty]=B.injury.severity[severity][kind]
 return {kind,severity,gamesRemaining,overallPenalty,...(mechanism?{mechanism}:{})}
}

export const newInjuryCount=(c:Career,diagnosed:unknown,setback:boolean)=>Number(!!diagnosed||(!healthCalendarEnabled(c)&&setback))
export const medicalSeason=(c:Career,diagnosed:unknown,forecast=false)=>
 (forecast||healthCalendarEnabled(c)&&!!diagnosed)?c.year+1:c.medicalForecastSeason
