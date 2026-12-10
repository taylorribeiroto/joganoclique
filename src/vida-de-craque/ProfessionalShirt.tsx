import { useId } from 'react'
import { shirtLabel, type Career } from './engine'
import { clubByName } from './clubs'
import { professionalShirtKit } from './pro-shirt-kit'

const playerArt=import.meta.env.BASE_URL+'vida-de-craque-media/profissional-atleta-costas.webp'
const texture={href:playerArt,width:400,height:533.333,preserveAspectRatio:'xMidYMin slice'}
// Align the club-colour clips to the neutral kit of the illustrated rear-view sprite.
const fabric='M15 378 C16 351 24 319 28 294 C31 272 45 245 66 227 C101 211 140 200 155 181 Q197 178 245 181 C260 203 299 211 335 229 C356 243 370 270 372 301 C375 324 381 347 383 380 L312 389 L307 379 C299 405 296 428 300 453 L322 534 H78 L94 453 C97 430 96 407 91 380 L90 390 Z'
function tint(id:string,hex:string){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 const channels=rgb.map(c=>[1.52*c,.24*c])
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
 const number=career.shirtNumber??10
 const vitoria=market&&(career.clubId??clubByName(career.club)?.id)==='por-vitoria'
 const kit=vitoria?{primary:'#eef0ea'}:professionalShirtKit(career.club)
 const ink=vitoria?'dark':'light'
 const url=(s:string)=>'url(#'+id+s+')'
 return <div className={market?'vc-transfer-back-portrait':'vc-pro-shirt-portrait'} role="img"
  style={{backgroundImage:`radial-gradient(ellipse at 46% 52%,${kit.primary}${market?'70':'80'},transparent 73%)`}}
  aria-label={market?`Atleta de costas nas cores de ${career.club}: ${name}, camisa ${number}`:`${career.club}: ${name}, camisa ${number}`}
  data-shirt-ink={market?ink:undefined} data-kit-color={market?kit.primary:undefined}>
  <svg viewBox={market?'20 -2 360 418':'0 0 400 470'} aria-hidden="true" focusable="false">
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
    {vitoria&&<path d="M158 188q42 16 84 0M20 365l65 10m231 0 65-10" fill="none" stroke="#242733" strokeWidth="9" opacity=".92"/>}
   </g>
   <text x="200" y="241" className="vc-pro-shirt-name" style={{fontSize:Math.min(27,Math.floor(345/Math.max(1,label.length)))}}>{label}</text>
   <text x="200" y="349" className="vc-pro-shirt-number">{number}</text>
  </svg>
 </div>
}
