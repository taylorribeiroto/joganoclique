import type { Career } from './engine'
import CountryFlag from './CountryFlag'
import './national-moments.css'

export default function NationalMomentHeading({career,id,title,story,headingId}:{career:Career;id:string;title:string;story:string;headingId?:string}){
 const debut=id.endsWith('estreia-da-selecao')
 const moment=debut?career.nationalMoments?.debut:career.nationalMoments?.rivalry
 const art=import.meta.env.BASE_URL+'vida-de-craque-media/'+(debut?'imprensa-jogo.webp':'opcoes/press-room.webp')
 return <div className="vc-national-screen">
  <div className="vc-national-picture"><img src={art} alt="" loading="eager"/>
   {moment&&<span className="vc-national-flags"><CountryFlag country={moment.country}/><span>{moment.country}</span><b>×</b><CountryFlag country={moment.opponent}/><span>{moment.opponent}</span></span>}
  </div>
  <div className="vc-national-text">
   <span className="vc-pro-tag">Seleção nacional{moment?' · Temporada '+moment.season:''}</span>
   <h2 id={headingId}>{title}</h2><p>{story}</p>
  </div>
 </div>
}
