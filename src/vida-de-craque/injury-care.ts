import type { Career } from './engine.ts'
import { EVOLUTION_BALANCE as B } from './evolution-balance.ts'
import { lifeMatchModifiers } from './life-career.ts'

export type InjuryKind='muscular'|'ankle'|'knee'|'fracture'
export type InjurySeverity='leve'|'moderada'|'grave'
export type InjuryMechanism='sobrecarga'|'arrancada'|'aterrissagem'|'giro'|'contato'
export const INJURY_CARE_EVENT='boletim-medico-tratamento'
export const severityLabel=(s:InjurySeverity)=>({leve:'Leve',moderada:'Moderada',grave:'Grave'})[s]
export const injuryKinds:readonly InjuryKind[]=['muscular','ankle','knee','fracture']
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
 !c.recovery&&!c.injurySeasons&&!c.completed&&c.age>=B.injury.forecastStartAge&&c.age<40

export function calendarInjuryChance(c:Career){
 const i=B.injury,e=c.evolution
 const condition=Math.min(e?.condition??c.stats.fisico,c.life?.metrics.condition??100)
 const training=Math.max(e?.training??50,c.life?.metrics.training??50)+(c.trainingHabits?.scores.load??0)*i.habitLoadWeight
 const exposure=c.squadRole==='titular'?i.forecastStarter:c.squadRole==='disputa'?i.forecastRotation:0
 const wear=c.sportingState?.style==='agressivo'?1.15:c.sportingState?.style==='tecnico'?.96:1
 return Math.min(i.forecastMax,(i.forecastBase+Math.max(0,c.age-28)*i.forecastAge+
  Math.max(0,76-condition)*i.forecastCondition+Math.max(0,training-i.trainingLoadThreshold)*i.forecastTraining+
  exposure)*lifeMatchModifiers(c).injury*wear)
}

export function injurySample(c:Career,seed:string,hint?:'treino'|'contato'){
 const i=B.injury
 const style=c.sportingState?.style
 const contact=hint==='contato'||hint!=='treino'&&draw(seed+'|contato')<bound(i.contactBase+
  (style==='agressivo'?i.contactAggressive:style==='forte'?i.contactStrong:0)-
  (c.squadRole==='reserva'?i.contactReserveReduction:0),0,1)
 const r=draw(seed+'|tipo')
 const kind:InjuryKind=contact?(r<.17?'fracture':r<.49?'ankle':r<.80?'knee':'muscular'):
  r<.66?'muscular':r<.85?'ankle':'knee'
 const mechanism:InjuryMechanism=contact?'contato':kind==='ankle'?'aterrissagem':kind==='knee'?'giro':
  hint==='treino'||(c.evolution?.training??50)>i.trainingLoadThreshold?'sobrecarga':'arrancada'
 const [mild,medium]=i.severityWeights[kind], grade=draw(seed+'|gravidade')
 const severity:InjurySeverity=grade<mild?'leve':grade<medium?'moderada':'grave'
 return {kind,mechanism,severity}
}
export function injuryForCalendar(c:Career){
 if(!available(c))return
 const seed=c.seed+'|boletim-medico|'+(c.year+1)
 if(draw(seed+'|sorteio')>=calendarInjuryChance(c))return
 return injurySample(c,seed)
}
export function injuryForExtraAction(c:Career,key:string,chance:number,hint?:'treino'|'contato'){
 if(!available(c)||chance<=0)return
 const seed=c.seed+'|lesao-escolha|'+(c.year+1)+'|'+key
 return draw(seed+'|sorteio')<chance?injurySample(c,seed,hint):undefined
}

export function injuryDescription(kind:InjuryKind,mechanism?:InjuryMechanism){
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
export function injuryForChoice(c:Career,kind:InjuryKind,severity?:InjurySeverity,mechanism?:InjuryMechanism){
 const base=B.injury[kind]
 if(!healthCalendarEnabled(c)||!severity)return {kind,gamesRemaining:base.games,overallPenalty:base.overall}
 const [gamesRemaining,overallPenalty]=B.injury.severity[severity][kind]
 return {kind,severity,gamesRemaining,overallPenalty,...(mechanism?{mechanism}:{})}
}

export const newInjuryCount=(c:Career,diagnosed:unknown,setback:boolean)=>Number(!!diagnosed||(!healthCalendarEnabled(c)&&setback))
export const medicalSeason=(c:Career,diagnosed:unknown,forecast=false)=>
 (forecast||healthCalendarEnabled(c)&&!!diagnosed)?c.year+1:c.medicalForecastSeason
