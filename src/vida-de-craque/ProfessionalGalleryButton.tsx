import {useState} from 'react'
import {GalleryHorizontalEnd} from 'lucide-react'
import {galleryCareerId,saveGalleryCareer} from './career-gallery'
import type {Career} from './engine'

export default function ProfessionalGalleryButton({career,onOpen,disabled}:{career:Career;onOpen:(id:string)=>void;disabled?:boolean}){
 const [failed,setFailed]=useState(false)
 return <>
  <button type="button" className="vc-pro-secondary" disabled={disabled} onClick={()=>{
   let saved=false
   try{saved=saveGalleryCareer(window.localStorage,career,true)}catch{/* Browsers can block local storage. */}
   setFailed(!saved)
   if(saved)onOpen(galleryCareerId(career,'profissional'))
  }}><GalleryHorizontalEnd size={18} aria-hidden="true"/> Guardar na galeria deste navegador</button>
  {failed&&<p role="status">Não foi possível guardar a cópia neste navegador. O legado da sua conta não mudou.</p>}
 </>
}
