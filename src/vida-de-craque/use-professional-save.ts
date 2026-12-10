import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from 'firebase/auth'
import { professionalCloudEnabled, ProfessionalSaveError, professionalErrorCode, type ProfessionalCommit, type ProfessionalRecord, type ProfessionalSaveErrorCode } from './professional-save'

type Service = typeof import('../account-service')
export type ProfessionalSync = 'off'|'loading'|'signed-out'|'verify-email'|'ready'|'saving'|'error'
export const professionalSaveEnabled=professionalCloudEnabled(import.meta.env)
type Session<T>={uid:string;user:User|null;record:ProfessionalRecord<T>|null;loaded:boolean;working:boolean;readId:number;lastPull:number}
type State<T>={user:User|null;record:ProfessionalRecord<T>|null;status:ProfessionalSync;error:ProfessionalSaveErrorCode|null}
const blank = <T,>():Session<T>=>({uid:'',user:null,record:null,loaded:false,working:false,readId:0,lastPull:0})

/** Online-only. Does not read, migrate, cache or modify the local amateur career. */
export function useProfessionalSave<T>(validate:(value:unknown)=>value is T,active=true){
  const enabled=active&&professionalSaveEnabled
  const [ui,setUI]=useState<State<T>>({user:null,record:null,status:enabled?'loading':'off',error:null})
  const lease=useRef<Session<T>>(blank<T>())
  const service=useRef<Service|null>(null)
  const validateRef=useRef(validate)
  validateRef.current=validate
  const mounted=useRef(false)
  const synced=(s:Session<T>)=>mounted.current&&lease.current===s
  const publish=useCallback((s:Session<T>,status:ProfessionalSync,error:ProfessionalSaveErrorCode|null=null)=>{
    if(mounted.current&&lease.current===s)setUI({user:s.user,record:s.record,status,error})
  },[])

  const pull=useCallback(async (force=false)=>{
    const s=lease.current,api=service.current,user=s.user
    if(!api||!user?.emailVerified||s.working||(!force&&Date.now()-s.lastPull<15_000))return
    const readId=++s.readId
    s.lastPull=Date.now()
    if(!s.loaded)publish(s,'loading')
    try{
      const result=await api.readProfessionalCareer(user,validateRef.current)
      if(!synced(s)||s.readId!==readId||s.working)return
      s.record=result;s.loaded=true
      publish(s,'ready')
    }catch(error){
      if(synced(s)&&s.readId===readId&&!s.working)publish(s,'error',professionalErrorCode(error))
    }
  },[publish])

  useEffect(()=>{
    mounted.current=true
    if(!enabled){
      lease.current=blank<T>()
      setUI({user:null,record:null,status:'off',error:null})
      return ()=>{mounted.current=false}
    }
    let stopped=false
    let unlisten:(()=>void)|undefined
    setUI({user:null,record:null,status:'loading',error:null})
    import('../account-service').then(api=>{
      if(stopped)return
      service.current=api
      unlisten=api.listenToAccount(user=>{
        if(stopped)return
        const uid=user?.emailVerified?user.uid:user?'unverified:'+user.uid:''
        if(!user?.emailVerified){
          lease.current={...blank<T>(),uid,user}
          publish(lease.current,user?'verify-email':'signed-out')
        }else if(uid!==lease.current.uid){
          lease.current={...blank<T>(),uid,user}
          void pull(true)
        }else{
          // Token refresh does not replace the active save or duplicate reads.
          lease.current.user=user
          if(!lease.current.loaded)void pull(true)
        }
      })
    }).catch(error=>{
      if(!stopped)publish(lease.current,'error',professionalErrorCode(error))
    })
    const focus=()=>{void pull()}
    window.addEventListener('focus',focus)
    window.addEventListener('online',focus)
    return ()=>{
      stopped=true;mounted.current=false;unlisten?.()
      lease.current=blank<T>();service.current=null
      window.removeEventListener('focus',focus)
      window.removeEventListener('online',focus)
    }
  },[enabled,publish,pull])

  // Bind CAS to the record rendered with the choice, not a newer async pull
  // that the React UI has not shown yet.
  const renderedRevision=ui.record?.revision??null
  const renderedUid=ui.user?.uid
  const commit=useCallback(async (state:T,kind:ProfessionalCommit)=>{
    const s=lease.current,api=service.current,user=s.user
    if(!api)throw new ProfessionalSaveError('pro/unavailable')
    if(!user?.emailVerified||user.uid!==renderedUid)throw new ProfessionalSaveError('pro/not-verified')
    if(s.working)throw new ProfessionalSaveError('pro/busy')
    if(!s.loaded)throw new ProfessionalSaveError('pro/unavailable')
    if((s.record?.revision??null)!==renderedRevision)throw new ProfessionalSaveError('pro/conflict')
    s.working=true;s.readId++
    publish(s,'saving')
    try{
      const result=await api.commitProfessionalCareer(user,state,kind,renderedRevision,validateRef.current)
      if(!synced(s))throw new ProfessionalSaveError('pro/not-verified')
      s.record=result;s.loaded=true;s.lastPull=Date.now()
      publish(s,'ready')
      return result
    }catch(error){
      const wrapped=error instanceof ProfessionalSaveError?error:new ProfessionalSaveError('pro/unavailable',error)
      if(synced(s)){
        // A failed network response may follow an accepted write. Keep the cloud
        // copy authoritative and do not automatically replay the user's choice.
        try{
          const current=await api.readProfessionalCareer(user,validateRef.current)
          if(synced(s)){s.record=current;s.loaded=true;s.lastPull=Date.now()}
        }catch{/* Keep the latest confirmed copy. */}
        publish(s,'error',wrapped.code)
      }
      throw wrapped
    }finally{s.working=false}
  },[publish,renderedRevision,renderedUid])
  const signOut=useCallback(async ()=>{
    const s=lease.current
    if(s.working)throw new ProfessionalSaveError('pro/busy')
    await service.current?.logOut()
  },[])
  const accountAPI = () => {
    if(!service.current)throw new ProfessionalSaveError('pro/unavailable')
    return service.current
  }
  const logIn=async(email:string,password:string)=>{await accountAPI().logIn(email.trim(),password)}
  const register=async(email:string,password:string)=>{await accountAPI().register(email.trim(),password,'professional')}
  const resetPassword=async(email:string)=>{await accountAPI().resetPassword(email.trim(),'professional')}
  const resendVerification=async()=>{
    const user=lease.current.user
    if(!user)throw new ProfessionalSaveError('pro/not-verified')
    await accountAPI().emailAgain(user,'professional')
  }
  const refreshVerification=async()=>{
    const user=lease.current.user
    if(!user)throw new ProfessionalSaveError('pro/not-verified')
    const verified=await accountAPI().refreshAccount(user)
    if(verified&&lease.current.uid===user.uid&&!lease.current.loaded)await pull(true)
    return verified
  }
  const deleteProfessional=async(password:string)=>{
    const s=lease.current,user=s.user
    const api=accountAPI()
    if(!user?.emailVerified)throw new ProfessionalSaveError('pro/not-verified')
    if(s.working)throw new ProfessionalSaveError('pro/busy')
    s.working=true;s.readId++
    publish(s,'saving')
    try{
      await api.removeProfessionalCareer(user,password)
      if(!synced(s))return
      s.record=null;s.loaded=true;s.lastPull=Date.now()
      publish(s,'ready')
    }catch(error){
      if(synced(s))publish(s,'ready')
      throw error
    }finally{s.working=false}
  }
  return {...ui,enabled,refresh:()=>pull(true),commit,logIn,register,resetPassword,resendVerification,refreshVerification,signOut,deleteProfessional}
}
