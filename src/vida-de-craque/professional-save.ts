export const PROFESSIONAL_DAILY_LIMIT = 3
export const PROFESSIONAL_MAX_BYTES = 420_000

export function professionalCloudEnabled(env:{DEV?:boolean;VITE_FIREBASE_EMULATOR?:string;VITE_FIREBASE_CONFIG?:string;VITE_PROFESSIONAL_CLOUD_ENABLED?:string}){
  return (env.DEV===true && env.VITE_FIREBASE_EMULATOR==='true')
    || (env.VITE_PROFESSIONAL_CLOUD_ENABLED==='true' && !!env.VITE_FIREBASE_CONFIG)
}

export type ProfessionalRecord<T> = {
  state:T;revision:number;savedAtMs:number;dayCount:number;lastDailyAtMs?:number
}
export type ProfessionalCommit = 'setup'|'daily'
export type ProfessionalSaveErrorCode='pro/conflict'|'pro/not-verified'|'pro/daily-denied'|'pro/unavailable'|'pro/invalid-state'|'pro/too-large'|'pro/busy'
export class ProfessionalSaveError extends Error {
  readonly code:ProfessionalSaveErrorCode
  constructor(code:ProfessionalSaveErrorCode,cause?:unknown){
    super(code,{cause})
    this.name='ProfessionalSaveError'
    this.code=code
  }
}
export function professionalErrorCode(error:unknown):ProfessionalSaveErrorCode {
  return error instanceof ProfessionalSaveError ? error.code:'pro/unavailable'
}
export const professionalDayKey=(epochMs:number)=>new Date(epochMs).toISOString().slice(0,10)

// The browser only picks an economical order to try. Firestore uses request.time and rejects any incorrect counter.
export function candidateDayCounts(record:Pick<ProfessionalRecord<unknown>,'dayCount'|'lastDailyAtMs'>,hintMs=Date.now()){
  if(record.lastDailyAtMs===undefined||record.dayCount===0)return [1]
  const advance=record.dayCount<PROFESSIONAL_DAILY_LIMIT?record.dayCount+1:undefined
  if(advance===undefined)return [1]
  return professionalDayKey(hintMs)===professionalDayKey(record.lastDailyAtMs)?[advance,1]:[1,advance]
}
export function encodeProfessionalState<T>(state:T,validate:(value:unknown)=>value is T){
  if(!validate(state))throw new ProfessionalSaveError('pro/invalid-state')
  let encoded:string
  try{encoded=JSON.stringify(state)}catch(error){throw new ProfessionalSaveError('pro/invalid-state',error)}
  if(typeof encoded!=='string')throw new ProfessionalSaveError('pro/invalid-state')
  if(new TextEncoder().encode(encoded).byteLength>PROFESSIONAL_MAX_BYTES)throw new ProfessionalSaveError('pro/too-large')
  return encoded
}
function millis(value:unknown):number|undefined{
  if(!value||typeof value!=='object'||!('toMillis' in value)||typeof value.toMillis!=='function')return
  const result:unknown=value.toMillis()
  return typeof result==='number'&&Number.isFinite(result)&&result>0?result:undefined
}
export function decodeProfessionalRecord<T>(value:unknown,validate:(value:unknown)=>value is T):ProfessionalRecord<T>{
  if(!value||typeof value!=='object')throw new ProfessionalSaveError('pro/invalid-state')
  const d=value as Record<string,unknown>
  const {revision,dailyCount,payload}=d
  const updated=millis(d.updatedAt), lastDaily=millis(d.lastDailyAt)
  if(d.version!==1||typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<1||
    typeof dailyCount!=='number'||!Number.isInteger(dailyCount)||dailyCount<0||dailyCount>PROFESSIONAL_DAILY_LIMIT||
    updated===undefined||(dailyCount===0?d.lastDailyAt!==null:!lastDaily||lastDaily>updated||revision<=dailyCount)||
    typeof payload!=='string'||new TextEncoder().encode(payload).byteLength>PROFESSIONAL_MAX_BYTES)
    throw new ProfessionalSaveError('pro/invalid-state')
  let state:unknown
  try{state=JSON.parse(payload)}catch(error){throw new ProfessionalSaveError('pro/invalid-state',error)}
  if(!validate(state))throw new ProfessionalSaveError('pro/invalid-state')
  return {state,revision,savedAtMs:updated,dayCount:dailyCount,lastDailyAtMs:lastDaily}
}
