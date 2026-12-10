import type { Career, Choice, Stat } from './engine.ts'

export const VETERAN_DEVELOPMENT_AGE=33
export const VETERAN_DEVELOPMENT_NOTE='A partir dos 33, ganhos de geral ficam raros: só uma sequência de boas decisões de treino e recuperação pode render até +1. Recuperar o geral perdido por lesão é separado.'
export type VeteranForm={streak:number;lastGrowthYear?:number}
const WEIGHT={talento:44,fisico:22,mental:20,disciplina:14} as const
export const athleticStats=Object.keys(WEIGHT) as (keyof typeof WEIGHT)[]
const score=(stats:Choice['effects'])=>athleticStats.reduce((sum,k)=>sum+(stats[k]??0)*WEIGHT[k],0)
// Conserva a mesma ordem e precisão usadas anteriormente para exibir o geral.
export const athleticScore=(stats:Choice['effects'])=>athleticStats.reduce((sum,k)=>sum+(stats[k]??0)*(WEIGHT[k]/100),0)

type Athlete=Pick<Career,'age'|'year'|'stats'|'veteranForm'>
type Routine=Pick<Choice,'effects'|'readiness'|'risk'>

export function validVeteranForm(value:unknown,year:number){
 if(!value||typeof value!=='object')return false
 const s=value as VeteranForm
 return Number.isInteger(s.streak)&&s.streak>=0&&s.streak<=3&&
  (s.lastGrowthYear===undefined||Number.isInteger(s.lastGrowthYear)&&s.lastGrowthYear>=0&&s.lastGrowthYear<=year)
}
/** Preserve losses and non-athletic effects; scale only additions that cause an unearned rise. */
export function limitVeteranGain(c:Athlete,ratings:Record<Stat,number>,amount=0):Record<Stat,number>{
 if(c.age<VETERAN_DEVELOPMENT_AGE)return ratings
 const maxGrade=Math.round(athleticScore(c.stats))+amount/100
 let ceiling=score(c.stats)+amount
 if(score(ratings)<=ceiling){
  if(Math.round(athleticScore(ratings))<=maxGrade)return ratings
  ceiling=score(ratings)-1 // Protege o empate de ponto flutuante na casa de .5.
 }
 const limited={...ratings}
 let gains=0
 for(const k of athleticStats){
  if(ratings[k]>c.stats[k]){
   limited[k]=c.stats[k]
   gains+=(ratings[k]-c.stats[k])*WEIGHT[k]
  }
 }
 const fraction=(ceiling-score(limited))/gains
 for(const k of athleticStats){
  if(ratings[k]>c.stats[k])limited[k]+=Math.floor((ratings[k]-c.stats[k])*fraction)
 }
 // Use a remaining fraction of a point, without changing any loss or exceeding the cap.
 let budget=ceiling-score(limited)
 for(const k of athleticStats){
  if(budget>=WEIGHT[k]&&limited[k]<ratings[k]){
   limited[k]++
   budget-=WEIGHT[k]
  }
 }
 if(Math.round(athleticScore(limited))>maxGrade){
  const k=athleticStats.find(key=>limited[key]>c.stats[key])
  if(k)limited[k]--
 }
 return limited
}

export function veteranDevelopment(c:Athlete,ratings:Record<Stat,number>,choice:Routine|undefined,injured:boolean){
 if(c.age<VETERAN_DEVELOPMENT_AGE)return {ratings,form:c.veteranForm,grew:false}
 const effects=choice?.effects??{}
 const readiness=choice?.readiness??0, risk=choice?.risk??0
 const fitness=effects.fisico??0, discipline=effects.disciplina??0
 const harmful=injured||risk>.10||readiness<=-3||fitness<=-4||discipline<=-3
 const good=!!choice&&!harmful&&fitness>=-2&&discipline>=-1&&readiness>=0&&risk<=.08&&
   (discipline>=2||readiness>=3)&&((effects.talento??0)>=3||(effects.mental??0)>=3||fitness>=4)
 const last=c.veteranForm?.lastGrowthYear
 let streak=harmful?0:Math.min(3,(c.veteranForm?.streak??0)+Number(good))
 const need=c.age>=36?3:2
 const allowed=good&&streak>=need&&(last===undefined||c.year-last>=2)&&Math.round(athleticScore(c.stats))<99
 let balanced=limitVeteranGain(c,ratings,allowed?100:0)
 const grew=allowed&&Math.round(athleticScore(balanced))>Math.round(athleticScore(c.stats))
 // Se nem a opção excepcional cruza o próximo ponto, não consome a janela de evolução.
 if(allowed&&!grew)balanced=limitVeteranGain(c,ratings)
 if(grew)streak=0
 const form:VeteranForm|undefined=c.veteranForm||streak||grew?{streak,lastGrowthYear:grew?c.year:last}:undefined
 return {ratings:balanced,form,grew}
}
