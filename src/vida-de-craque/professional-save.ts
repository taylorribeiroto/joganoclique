export const PROFESSIONAL_MAX_BYTES = 420_000

export function professionalCloudEnabled(env:{DEV?:boolean;VITE_FIREBASE_EMULATOR?:string;VITE_FIREBASE_CONFIG?:string;VITE_PROFESSIONAL_CLOUD_ENABLED?:string}){
  return (env.DEV===true && env.VITE_FIREBASE_EMULATOR==='true')
    || (env.VITE_PROFESSIONAL_CLOUD_ENABLED==='true' && !!env.VITE_FIREBASE_CONFIG)
}

export type ProfessionalRecord<T> = {
  state:T;revision:number;savedAtMs:number
}
export type ProfessionalCommit = 'setup'|'progress'
export type ProfessionalSaveErrorCode='pro/conflict'|'pro/not-verified'|'pro/unavailable'|'pro/invalid-state'|'pro/too-large'|'pro/busy'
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
export function encodeProfessionalState<T>(state:T,validate:(value:unknown)=>value is T){
  const encoded=serializeProfessionalState(state,validate)
  if(new TextEncoder().encode(encoded).byteLength>PROFESSIONAL_MAX_BYTES)throw new ProfessionalSaveError('pro/too-large')
  return encoded
}
function millis(value:unknown):number|undefined{
  if(!value||typeof value!=='object'||!('toMillis' in value)||typeof value.toMillis!=='function')return
  const result:unknown=value.toMillis()
  return typeof result==='number'&&Number.isFinite(result)&&result>0?result:undefined
}
function professionalDocument(value:unknown){
  if(!value||typeof value!=='object')throw new ProfessionalSaveError('pro/invalid-state')
  const d=value as Record<string,unknown>
  const {revision,payload}=d
  const updated=millis(d.updatedAt)
  if(d.version!==1||typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<1||
    updated===undefined||
    typeof payload!=='string'||new TextEncoder().encode(payload).byteLength>PROFESSIONAL_MAX_BYTES)
    throw new ProfessionalSaveError('pro/invalid-state')
  return {revision,payload,updated}
}
export function decodeProfessionalRecord<T>(value:unknown,validate:(value:unknown)=>value is T):ProfessionalRecord<T>{
  const {revision,payload,updated}=professionalDocument(value)
  let state:unknown
  try{state=JSON.parse(payload)}catch(error){throw new ProfessionalSaveError('pro/invalid-state',error)}
  if(!validate(state))throw new ProfessionalSaveError('pro/invalid-state')
  return {state,revision,savedAtMs:updated}
}

// Keep the same Firestore document/revision rules. Large careers keep their
// original full JSON, losslessly compressed inside the existing payload string.
const PACKED_PREFIX='gzip:v1:'
const FULL_CAREER_MAX_BYTES=1_400_000
function serializeProfessionalState<T>(state:T,validate:(value:unknown)=>value is T){
 if(!validate(state))throw new ProfessionalSaveError('pro/invalid-state')
 let encoded:string
 try{encoded=JSON.stringify(state)}catch(error){throw new ProfessionalSaveError('pro/invalid-state',error)}
 if(typeof encoded!=='string')throw new ProfessionalSaveError('pro/invalid-state')
 return encoded
}

export async function encodeStoredProfessionalState<T>(state:T,validate:(value:unknown)=>value is T):Promise<string>{
 const encoded=serializeProfessionalState(state,validate)
 const bytes=new TextEncoder().encode(encoded)
 if(bytes.byteLength<=PROFESSIONAL_MAX_BYTES)return encoded
 if(bytes.byteLength>FULL_CAREER_MAX_BYTES||typeof CompressionStream==='undefined')
  throw new ProfessionalSaveError('pro/too-large')
 const packed=await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 if(PACKED_PREFIX.length+4*Math.ceil(packed.byteLength/3)>PROFESSIONAL_MAX_BYTES)
  throw new ProfessionalSaveError('pro/too-large')
 const view=new Uint8Array(packed), chunks:string[]=[]
 for(let i=0;i<view.length;i+=8192)chunks.push(String.fromCharCode(...view.subarray(i,i+8192)))
 return PACKED_PREFIX+btoa(chunks.join(''))
}

export async function decodeStoredProfessionalRecord<T>(value:unknown,validate:(value:unknown)=>value is T):Promise<ProfessionalRecord<T>>{
 const doc=professionalDocument(value)
 if(!doc.payload.startsWith(PACKED_PREFIX))return decodeProfessionalRecord(value,validate)
 if(typeof DecompressionStream==='undefined')throw new ProfessionalSaveError('pro/unavailable')
 try{
  const raw=Uint8Array.from(atob(doc.payload.slice(PACKED_PREFIX.length)),x=>x.charCodeAt(0))
  const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const decoder=new TextDecoder('utf-8',{fatal:true})
  const chunks:string[]=[]
  let total=0
  while(true){
   const {value:chunk,done}=await reader.read()
   if(done)break
   total+=chunk.byteLength
   if(total>FULL_CAREER_MAX_BYTES){
    await reader.cancel()
    throw new Error('Limite do save expandido')
   }
   chunks.push(decoder.decode(chunk,{stream:true}))
  }
  chunks.push(decoder.decode())
  const state:unknown=JSON.parse(chunks.join(''))
  if(!validate(state))throw new Error('Dados de carreira inválidos')
  return {state,revision:doc.revision,savedAtMs:doc.updated}
 }catch(error){throw new ProfessionalSaveError('pro/invalid-state',error)}
}
