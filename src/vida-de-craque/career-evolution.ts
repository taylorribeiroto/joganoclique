import type { Career, Choice, Event, SeasonSummary } from './engine.ts'
import { athleticScore, athleticStats } from './veteran-development.ts'
import { EVOLUTION_BALANCE as B } from './evolution-balance.ts'
import type { InjuryKind, InjurySeverity } from './injury-care.ts'

export type CareerEvolution={version:1;potential:number;basePotential?:number;potentialTrend?:number;seasonOverall:number;form:number;morale:number;condition:number;training:number}
const bound=(n:number,min=0,max=100)=>Math.min(max,Math.max(min,n))
const meter=(n:number)=>Math.round(bound(n))
const grade=(stats:Career['stats'])=>Math.round(bound(athleticScore(stats),50,99))
const defaults=B.state
const signals=['form','morale','condition','training'] as const
export function validCareerEvolution(x:unknown):x is CareerEvolution{
 if(!x||typeof x!=='object')return false
 const s=x as CareerEvolution
 return s.version===1&&Number.isInteger(s.potential)&&s.potential>=B.potential.minimum&&s.potential<=99&&
  Number.isInteger(s.seasonOverall)&&s.seasonOverall>=50&&s.seasonOverall<=s.potential&&
  (s.basePotential===undefined||(Number.isInteger(s.basePotential)&&s.basePotential>=B.potential.minimum&&s.basePotential<=99&&Math.abs(s.potential-s.basePotential)<=B.potential.baseSpread))&&
  (s.potentialTrend===undefined||(typeof s.potentialTrend==='number'&&Math.abs(s.potentialTrend)<=B.potential.carryLimit))&&
  signals.every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<=100)
}
export function activateCareerEvolution(c:Career):Career{
 if(c.evolution||c.completed||c.rapidSprint)return c
 const salted=(Math.imul(c.seed,0x9e3779b1)^Math.imul(c.seed>>>11,0x85ebca6b))>>>0
 // An exceptional starting ceiling is rare; the seed is saved and reloading cannot redraw it.
 const elite=B.elite
 const draw=(Math.imul(salted^(salted>>>16),0x85ebca6b)>>>0)/4294967296
 const initial=draw<elite.initialShare?elite.initialMin+(salted>>>20)%(elite.initialMax-elite.initialMin+1):
  B.potential.minimum+salted%(B.potential.maximum-B.potential.minimum+1)
 const potential=Math.ceil(bound(Math.max(grade(c.stats),c.peakOverall??0,initial),50,99))
 return {...c,evolution:{version:1,potential,seasonOverall:grade(c.stats),form:defaults.form,morale:defaults.morale,condition:defaults.condition,training:defaults.training}}
}
export function offPitchChoice(event:Pick<Event,'category'|'id'>){
 return event.category==='pessoal'||event.category==='imagem'||/^(noitada|familia|amizade|vida-|convite|namoro|relacionamento|carro|casa|festa|evento-premiacao|rapido-marco-|lifestyle|podcast|patrocinio)/i.test(event.id)
}
export function evolutionChoice(c:Career,event:Event,choice:Choice):Choice{
 if(!c.evolution||!offPitchChoice(event))return choice
 const effects={...choice.effects}
 for(const k of athleticStats)delete effects[k]
 return {...choice,effects,coachTrust:(choice.coachTrust??0)+Math.round(bound((choice.effects.disciplina??0)*.35,-5,5))}
}
export function evolutionSignals(c:Career,event:Event|undefined,choice:Choice|undefined):CareerEvolution|undefined{
 const e=c.evolution
 if(!e||!choice||!event)return e
 const off=offPitchChoice(event),d=choice.effects,r=choice.readiness??0
 const technical=athleticScore(d), discipline=d.disciplina??0, physical=d.fisico??0, mental=d.mental??0
 return {...e,
  form:meter(e.form+bound(r*.9+technical*.45,-12,10)),
  morale:meter(e.morale+bound(mental*.5+(d.familia??0)*.4+(choice.coachTrust??0)*.25,-12,10)),
  condition:meter(e.condition+bound(physical*.85+r*.40-(choice.risk??0)*18,-14,11)),
  training:off?e.training:meter(e.training+bound(technical*1.7+discipline*.35+r*.28,-9,13)),
 }
}
export function evolutionPerformance(e?:CareerEvolution){
 return e?bound((e.form-defaults.form)*.0015+(e.morale-defaults.morale)*.0010+(e.condition-defaults.condition)*.0015,-.16,.13):0
}
export function evolutionTrust(e?:CareerEvolution){
 return e?Math.round(bound((e.morale-defaults.morale)*.12+(e.form-defaults.form)*.06,-8,8)):0
}
export function careerInjuryChance(age:number,e:CareerEvolution,risk:number,season:boolean,wear=1){
 const i=B.injury
 return bound(
  ((season?i.seasonBase:i.choiceBase)+Math.max(0,risk)*i.choiceRisk)*
  (1+Math.max(0,age-B.curve.declineFrom)*i.olderRiskPerYear)*
  (1+Math.max(0,defaults.condition-e.condition)/100*i.lowConditionRisk)*bound(wear,.55,2.5),0,i.maxRisk)
}
export function weeksForGames(games:number){return Math.max(1,Math.ceil(games/B.injury.gamesPerWeek))}

/** One lasting adjustment for a new serious injury, separate from the temporary OVR penalty. */
export function evolutionAfterDiagnosis(e:CareerEvolution|undefined,r:{kind?:InjuryKind;severity?:InjurySeverity}|undefined){
 if(!e||!r?.kind||r.severity!=='grave')return e
 const cfg=B.potential,basePotential=e.basePotential??e.potential
 const floor=Math.max(cfg.minimum,basePotential-cfg.baseSpread,e.seasonOverall)
 const potential=Math.max(floor,e.potential-B.injury.potentialLoss[r.kind])
 return potential<e.potential?{...e,basePotential,potential,potentialTrend:Math.min(0,e.potentialTrend??0)}:e
}

export function settleSeasonEvolution(before:Career,after:Career,season:SeasonSummary):Career{
 const start=before.evolution,e=after.evolution
 if(!start||!e||after.year<=before.year||season.season!==after.year)return after
 const curve=B.curve,age=season.age
 const perSeason=(season.minutes??season.matches*60)/Math.max(1,(season.clubMatches??38)*90)
 const production=(season.goals+season.assists*.65)*90/Math.max(300,season.minutes??season.matches*60)
 const performance=bound(production/(before.position==='Goleiro'?.12:.65),0,1)
 const training=bound((e.training-20)/80,0,1)
 const development=bound(perSeason*.45+performance*.20+training*.20+e.condition*.0015-(season.gamesMissed??0)*.009,0,1)
 const basePotential=e.basePotential??e.potential
 const cfg=B.potential
 let nextPotential=e.potential,potentialTrend=e.potentialTrend??0
 if(before.life&&age<=cfg.developUntil){
  const evidence=bound(perSeason,0,1)*38+training*19+e.condition*.12+(before.life.metrics.discipline??before.stats.disciplina)*.15+
   performance*15-(season.gamesMissed??0)*1.4
  let trend=bound(potentialTrend*cfg.carry+(evidence-49)/26,-cfg.carryLimit,cfg.carryLimit)
  const shift=evidence>=cfg.gainThreshold&&trend>=1?1:evidence<=cfg.lossThreshold&&trend<=-1?-1:0
  nextPotential=bound(e.potential+shift,Math.max(cfg.minimum,basePotential-cfg.baseSpread,start.seasonOverall),Math.min(99,basePotential+cfg.baseSpread))
  trend-=nextPotential-e.potential
  potentialTrend=bound(Math.round(trend*1000)/1000,-cfg.carryLimit,cfg.carryLimit)
 }
 // Year-to-year variance reflects form and health without changing the age curve or exceeding ±1.
 let variance=(before.seed^Math.imul(season.season,0x9e3779b1))>>>0
 variance=Math.imul(variance^(variance>>>16),0x85ebca6b)
 variance=Math.imul(variance^(variance>>>13),0xc2b2ae35)
 const swing=((((variance^(variance>>>16))>>>0)/4294967296)-.5)*curve.peakUncertainty
 const modern=!!before.life||before.chronologyVersion===1
 const peakQuality=development+(e.form-defaults.form)*curve.peakFormWeight+
  (e.condition-defaults.condition)*curve.peakConditionWeight+(e.morale-defaults.morale)*.0015+
  ((before.life?.metrics.discipline??before.stats.disciplina)-55)*.002+swing
 const delta=age<=curve.youthUntil?curve.youthMin+Math.round((curve.youthMax-curve.youthMin)*development):
  age<=curve.peakUntil?(modern?(peakQuality>=curve.peakGain?curve.peakMax:peakQuality<curve.peakDrop?-1:0):
   development>=.53?curve.peakMax:0):age<curve.declineFrom?0:
  -Math.round(bound(1+Math.max(0,age-curve.declineFrom)*.17+(1-development)*.85,curve.declineMin,curve.declineMax))
 const elite=B.elite
 // Exceptional seasons can add one extra point before decline, never from fame or a purchase.
 const breakthrough=!!before.life&&age<=curve.peakUntil&&delta>0&&nextPotential>=elite.developmentPotential&&
  perSeason>=elite.minutesShare&&e.condition>=elite.condition&&e.training>=elite.training&&
  before.life.metrics.discipline>=elite.discipline&&(before.position==='Goleiro'||performance>=elite.performance)&&
  (season.gamesMissed??0)<=5
 const target=bound(start.seasonOverall+delta+Number(breakthrough),50,nextPotential)
 const stats={...after.stats}
 if(age>=curve.declineFrom)stats.fisico=bound(Math.min(stats.fisico,before.stats.fisico-curve.latePhysicalLoss-Math.max(0,age-35)))
 const adjust=age>=curve.declineFrom?(['talento','mental','disciplina','fisico'] as const):athleticStats
 for(let i=0;i<400&&grade(stats)!==target;i++){
  const shift=grade(stats)<target?1:-1
  const candidates=age>=curve.declineFrom&&shift<0?(['fisico','talento','disciplina','mental'] as const):adjust
  const key=candidates[i%candidates.length]
  if(age>=curve.declineFrom&&shift>0&&key==='fisico'&&stats.fisico>=Math.max(0,before.stats.fisico-curve.latePhysicalLoss)&&
     adjust.some(k=>k!=='fisico'&&stats[k]<100))continue
  stats[key]=bound(stats[key]+shift)
 }
 const settle=(value:number,base:number)=>meter(base+(value-base)*defaults.seasonCarry)
 return {...after,stats,evolution:{...e,...(before.life?{basePotential,potential:nextPotential,potentialTrend}:{}),seasonOverall:target,form:settle(e.form+performance*10,defaults.form),
  morale:settle(e.morale+Number(season.champion)*8,defaults.morale),condition:settle(e.condition-(season.gamesMissed??0),defaults.condition),training:settle(e.training,defaults.training)}}
}
