import type { InjuryKind, InjurySeverity } from './injury-care.ts'

export type ReturnLoadChoice='vinte'|'esperar'
export type ReturnLoadPlan={choice:ReturnLoadChoice;setback:number}
export type ReturnLoadRecord={initialMissed:number;choice:ReturnLoadChoice;cameo?:{round:number;minutes:number};setback?:{games:number;served:number}}
export const RETURN_CAMEO_MINUTES=20
export const isReturnLoadChoice=(v:unknown):v is ReturnLoadChoice=>v==='vinte'||v==='esperar'

export function returnLoadPlan(choice:ReturnLoadChoice,kind:InjuryKind|undefined,severity:InjurySeverity|undefined,
 fit:number,age:number,load:number,coach:boolean,draw:number):ReturnLoadPlan{
 if(choice==='esperar')return {choice,setback:0}
 // O teste, a fisiologia e as probabilidades existem apenas na simulação.
 const risk=Math.max(.025,Math.min(.38,.065+(severity==='grave'?.063:severity==='moderada'?.037:0)+
  Math.max(0,age-29)*.008+Math.max(0,72-fit)*.003+Math.max(0,load-56)*.0025-(coach?.025:0)))
 return {choice,setback:kind!=='concussion'&&draw<risk?(severity==='grave'?4:severity==='moderada'?3:2):0}
}
export function returnLoadOutcome(x:ReturnLoadRecord|undefined){
 if(!x)return
 if(x.choice==='esperar')return 'O plano reservou uma rodada adicional de recuperação, sem impor limite especial de minutos depois da volta.'
 if(!x.cameo)return 'O calendário terminou sem uma entrada na fase de retomada; o limite de minutos não chegou a ser usado.'
 const comeback='Na primeira entrada após a liberação, você saiu do banco por '+x.cameo.minutes+' min (limite de 20).'
 return x.setback?comeback+' A mesma lesão voltou na simulação; com a recaída, a previsão subiu mais '+x.setback.games+' jogos.':comeback+' A carga da volta não provocou recaída.'
}

export function validReturnLoadRecord(v:unknown,clubMatches:number|undefined,gamesMissed:number|undefined):v is ReturnLoadRecord{
 if(!v||typeof v!=='object')return false
 const x=v as ReturnLoadRecord
 const whole=(n:unknown,hi:number,lo=0)=>Number.isInteger(n)&&Number(n)>=lo&&Number(n)<=hi
 return isReturnLoadChoice(x.choice)&&whole(x.initialMissed,clubMatches??72)&&
  (x.cameo===undefined||!!x.cameo&&x.choice==='vinte'&&whole(x.cameo.round,clubMatches??72,1)&&
   x.cameo.round>x.initialMissed&&whole(x.cameo.minutes,RETURN_CAMEO_MINUTES,1))&&
  (x.setback===undefined||!!x.setback&&!!x.cameo&&whole(x.setback.games,4,2)&&whole(x.setback.served,x.setback.games))&&
  (gamesMissed===undefined||x.initialMissed+(x.setback?.served??0)===gamesMissed)
}
