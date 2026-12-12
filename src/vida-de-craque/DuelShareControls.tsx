import {Link2} from 'lucide-react'
import {useId,useRef,useState} from 'react'

export default function DuelShareControls({text,label,whatsLabel}:{
 text:string;label:string;whatsLabel:string
}){
 const [copied,setCopied]=useState(false)
 const [manual,setManual]=useState(false)
 const input=useRef<HTMLTextAreaElement>(null)
 const id=useId()
 const copy=async()=>{
  try{
   if(!navigator.clipboard?.writeText)throw Error('clipboard')
   await navigator.clipboard.writeText(text)
   setCopied(true);setManual(false)
  }catch{
   setManual(true)
   requestAnimationFrame(()=>{input.current?.focus();input.current?.select()})
  }
 }
 return <div className="vc-duel-share">
  <div className="vc-duel-share-actions">
   <button type="button" className="vc-title-pro" onClick={()=>void copy()}><Link2 size={17} aria-hidden="true"/> {label}</button>
   <a className="vc-title-pro" href={'https://wa.me/?text='+encodeURIComponent(text)} target="_blank" rel="noopener noreferrer">{whatsLabel}</a>
  </div>
  {copied&&!manual&&<span role="status">Copiado!</span>}
  {manual&&<div className="vc-duel-manual">
   <label htmlFor={id}>Copie o texto abaixo para compartilhar.</label>
   <textarea id={id} ref={input} readOnly rows={3} value={text}/>
  </div>}
 </div>
}
