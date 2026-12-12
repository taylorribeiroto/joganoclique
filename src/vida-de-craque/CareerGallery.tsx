import {useEffect,useId,useRef,useState} from 'react'
import {GalleryHorizontalEnd,X} from 'lucide-react'
import {readCareerGallery,type GalleryRecord} from './career-gallery'
import type {Career} from './engine'
import './career-gallery.css'

const modes:Record<GalleryRecord['mode'],string>={rapido:'Rápido',carreira:'Intermediário',lenda:'Lenda',profissional:'Profissional'}
const number=new Intl.NumberFormat('pt-BR')
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2})
const metrics=[
 {label:'Clube de início',format:(r:GalleryRecord)=>r.firstClub},
 {label:'Último clube',format:(r:GalleryRecord)=>r.club},
 {label:'Idade ao encerrar',format:(r:GalleryRecord)=>r.age+' anos'},
 {label:'Temporadas registradas',format:(r:GalleryRecord)=>counter(r.seasons)},
 {label:'Overall máximo',format:(r:GalleryRecord)=>r.overall+'/99'+(r.partialOverall?'*':'')},
 {label:'Jogos registrados',format:(r:GalleryRecord)=>counter(r.games)},
 {label:'Minutos registrados',format:(r:GalleryRecord)=>counter(r.minutes)},
 {label:'Gols',format:(r:GalleryRecord)=>number.format(r.goals)},
 {label:'Assistências',format:(r:GalleryRecord)=>number.format(r.assists)},
 {label:'Títulos',format:(r:GalleryRecord)=>number.format(r.titles)},
 {label:'Fama final',format:(r:GalleryRecord)=>r.fame+'/10'},
 {label:'Seguidores ao encerrar',format:(r:GalleryRecord)=>counter(r.followers)},
 {label:'Caixa final',format:(r:GalleryRecord)=>brl.format(r.cash)},
 {label:'Patrimônio líquido final',format:(r:GalleryRecord)=>r.worth!==undefined?brl.format(r.worth):undefined},
]
const counter=(n:number|undefined)=>n===undefined?undefined:number.format(n)

export default function CareerGallery({legacy,initialId,onClose}:{legacy?:Career|null;initialId?:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const title=useId(),description=useId()
 const [{entries,available,fallbackOnly}]=useState(()=>{
  try{return readCareerGallery(window.localStorage,legacy)}
  catch{return readCareerGallery(undefined,legacy)}
 })
 const [left,setLeft]=useState(()=>entries.some(x=>x.id===initialId)?initialId!:entries[0]?.id??'')
 const [right,setRight]=useState('')
 useEffect(()=>{if(dialog.current&&!dialog.current.open)dialog.current.showModal()},[])
 const first=entries.find(x=>x.id===left)
 const second=entries.find(x=>x.id===right)
 const choice=(label:string,id:string,skip:string,onChange:(id:string)=>void)=>(
  <label>{label}<select value={id} onChange={e=>onChange(e.target.value)}>
   <option value="">Selecionar carreira</option>
   {entries.map((r,i)=><option key={r.id} value={r.id} disabled={r.id===skip}>{r.name} · {modes[r.mode]} · {r.club} (#{i+1})</option>)}
  </select></label>
 )
 return <dialog ref={dialog} className="vc-gallery" aria-labelledby={title} aria-describedby={description} onClose={onClose}>
  <header>
   <div>
    <span className="vc-gallery-kicker"><GalleryHorizontalEnd size={17} aria-hidden="true"/> Vida de Craque</span>
    <h2 id={title}>Galeria dos Craques</h2>
   </div>
   <button type="button" className="vc-gallery-close" onClick={()=>dialog.current?.close()} aria-label="Fechar galeria"><X size={22} aria-hidden="true"/></button>
  </header>
  <p id={description}>Legados salvos neste navegador. A galeria não altera a carreira em andamento, o histórico da conta nem os duelos.</p>
  {!available&&<p role="status">Não foi possível acessar todos os registros neste navegador.</p>}
  {fallbackOnly&&<p>O último legado veio do salvamento da carreira e ainda não tem uma cópia separada na galeria.</p>}
  {!entries.length?<p className="vc-gallery-empty"><strong>Nenhuma carreira concluída ainda.</strong><br/>Encerre uma carreira local para registrar seu legado. No modo Profissional, você pode salvar uma cópia do legado na galeria ao concluir.</p>:<>
   <div className="vc-gallery-choices">
    {choice('Carreira',left,right,setLeft)}
    {entries.length>1&&choice('Comparar com',right,left,setRight)}
   </div>
   <p className="vc-gallery-count">{number.format(entries.length)} {entries.length===1?'carreira na galeria. Conclua outra para comparar.':'carreiras na galeria.'}</p>
   {(first||second)&&<table className="vc-gallery-table">
    <caption className="sr-only">{first&&second?'Comparação dos legados selecionados':'Números do legado selecionado'}</caption>
    <thead><tr><th scope="col">Indicador</th>{[first,second].map(r=>r&&<th scope="col" key={r.id}>{r.name}<small>{modes[r.mode]}</small></th>)}</tr></thead>
    <tbody>{metrics.map(m=><tr key={m.label}><th scope="row">{m.label}</th>{[first,second].map(r=>r&&<td key={r.id}>{m.format(r)??<span aria-label="Não registrado">—</span>}</td>)}</tr>)}</tbody>
   </table>}
   {(first||second)&&<p className="vc-gallery-note">— Não registrado. {(first?.partialOverall||second?.partialOverall)&&'* Maior geral conhecido; o save não registra o pico de toda a carreira.'}</p>}
  </>}
 </dialog>
}
