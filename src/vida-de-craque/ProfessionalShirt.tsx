import { careerShirtNumber } from './field-career.ts'
import { useId } from 'react'
import { shirtLabel, type Career } from './engine'
import { clubByName } from './clubs'
import { professionalShirtKit,type ShirtKit } from './pro-shirt-kit'

export const backShirtAsset='profissional-atleta-costas.webp'
const playerArt=import.meta.env.BASE_URL+'vida-de-craque-media/'+backShirtAsset
const fabric='M15 367 C19 313 24 276 38 252 C46 233 68 217 91 206 C120 188 145 183 157 167 Q198 163 243 167 C255 183 283 190 309 206 C349 223 361 239 367 264 C374 294 375 324 383 364 L319 379 L308 349 C298 380 309 434 318 470 H84 C90 440 96 389 90 349 L79 378 Z'
function tint(id:string,hex:string){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 const channels=rgb.map(c=>[1.64*c,.49*c])
 return <filter id={id} colorInterpolationFilters="sRGB">
  <feColorMatrix type="matrix" values="0.45 .38 .17 0 0 .45 .38 .17 0 0 .45 .38 .17 0 0 0 0 0 1 0"/>
  <feComponentTransfer>
   <feFuncR type="linear" slope={channels[0][0]} intercept={channels[0][1]}/>
   <feFuncG type="linear" slope={channels[1][0]} intercept={channels[1][1]}/>
   <feFuncB type="linear" slope={channels[2][0]} intercept={channels[2][1]}/>
  </feComponentTransfer>
 </filter>
}
export default function ProfessionalShirt({career,variant='arena'}:{career:Career;variant?:'arena'|'market'}){
 const id=useId()
 const market=variant==='market'
 const name=shirtLabel(market?career.name.trim().split(/\s+/).at(-1)??career.name:career.name,career.shirtName)
 const label=name.toLocaleUpperCase('pt-BR')
 const number=careerShirtNumber(career)
 const vitoria=market&&(career.clubId??clubByName(career.club)?.id)==='por-vitoria'
 const kit=vitoria?{primary:'#eef0ea'}:professionalShirtKit(career.club)
 const ink=vitoria?'dark':'light'
 return <div className={market?'vc-transfer-back-portrait':'vc-pro-shirt-portrait'} role="img"
  style={{backgroundImage:`radial-gradient(ellipse at 46% 52%,${kit.primary}${market?'70':'80'},transparent 73%)`}}
  aria-label={market?`Atleta de costas nas cores de ${career.club}: ${name}, camisa ${number}`:`${career.club}: ${name}, camisa ${number}`}
  data-shirt-ink={market?ink:undefined} data-kit-color={market?kit.primary:undefined}>
  <svg viewBox={market?'20 -2 360 418':'0 0 400 470'} aria-hidden="true" focusable="false">
   <BackShirtTexture id={id} kit={kit} href={playerArt} darkTrim={vitoria}/>
   <text x="200" y="225" className="vc-pro-shirt-name" style={{fontSize:Math.min(27,Math.floor(345/Math.max(1,label.length)))}}>{label}</text>
   <text x="200" y="338" className="vc-pro-shirt-number">{number}</text>
  </svg>
 </div>
}

// Accepts both a local asset URL and an inlined image for the downloadable card.
export function BackShirtTexture({id,kit,href,darkTrim=false}:{id:string;kit:ShirtKit;href:string;darkTrim?:boolean}){
 const url=(s:string)=>'url(#'+id+s+')'
 const texture={href,width:400,height:470,preserveAspectRatio:'xMidYMin slice'}
 return <>
   <defs>
    <clipPath id={id+'fabric'}><path d={fabric}/></clipPath>
    <clipPath id={id+'pattern'}>
     {kit.pattern==='vertical'&&<path d="M30 0h42v470H30z M119 0h43v470h-43z M239 0h43v470h-43z M328 0h42v470h-42z"/>}
     {kit.pattern==='hoops'&&<path d="M0 247h400v37H0z M0 325h400v37H0z M0 403h400v37H0z"/>}
     {kit.pattern==='band'&&<path d="M0 274h400v61H0z"/>}
     {kit.pattern==='sash'&&<path d="M251 139h58L111 470H53z"/>}
    </clipPath>
    {tint(id+'main',kit.primary)}
    {kit.secondary&&tint(id+'secondary',kit.secondary)}
   </defs>
   <image {...texture}/>
   <g clipPath={url('fabric')}>
    <image {...texture} filter={url('main')}/>
    {kit.secondary&&<image {...texture} clipPath={url('pattern')} filter={url('secondary')}/>}
    {darkTrim&&<path d="M157 167q42 17 86 0M20 355l58 13m245 0 58-15" fill="none" stroke="#242733" strokeWidth="9" opacity=".92"/>}
   </g>
 </>
}
