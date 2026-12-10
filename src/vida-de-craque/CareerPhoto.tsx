import { useId, type CSSProperties } from 'react'
import type { CareerVisual } from './engine'
import './career-photo.css'
import { editorialPhotos, type PhotoScene } from './career-visuals'

const photos:Record<CareerVisual,string>={
 racing:'race',fashion:'fashion',wedding:'wedding',training:'pitch',
 rest:'locker',health:'physio',trophy:'trophy',home:'family',
 social:'fashion',night:'race',career:'office',
}

const atlasFrames:Record<string,{file:string;x:number;y:number}>={
 race:{file:'cenas-carreira',x:0,y:0},fashion:{file:'cenas-carreira',x:384,y:0},
 wedding:{file:'cenas-carreira',x:0,y:384},pitch:{file:'cenas-carreira',x:384,y:384},
 locker:{file:'cenas-estadio',x:0,y:0},physio:{file:'cenas-estadio',x:384,y:0},
 trophy:{file:'cenas-estadio',x:0,y:384},family:{file:'cenas-estadio',x:384,y:384},
}

export default function CareerPhoto({scene,framed=false,loading='lazy'}:{scene:PhotoScene;framed?:boolean;loading?:'lazy'|'eager'}){
 const clipId=useId()
 const requested=scene==='night'?'night-social':scene
 const photo=photos[scene as CareerVisual]??photos.career
 const tile=editorialPhotos.find(photo=>photo===requested)??(photo==='office'?'escritorio':undefined)
 const frame=atlasFrames[photo]
 const photoRoot=import.meta.env.BASE_URL+'vida-de-craque-media/'
 const tileSrc=tile?`${photoRoot}opcoes/${tile}.webp`:undefined
 const backdrop=framed?{'--press-photo-wash':`url("${tileSrc??photoRoot+frame.file+'.webp'}")`,
  '--press-photo-wash-size':tile?'cover':'200% 200%',
  '--press-photo-wash-position':tile?'center':(frame.x?'100%':'0%')+' '+(frame.y?'100%':'0%')} as CSSProperties:undefined
 return <span className={'vc-career-photo'+(framed?' vc-career-photo-framed':'')} style={backdrop} aria-hidden="true">{tile
 ? <img src={tileSrc} data-scene={tile} alt="" loading={loading} decoding="async"/>
 : framed?<svg viewBox="0 0 384 384" preserveAspectRatio="xMidYMid meet" focusable="false" data-photo={photo}>
    <defs><clipPath id={clipId}><rect width="384" height="384"/></clipPath></defs>
    <image href={`${photoRoot}${frame.file}.webp`} x={-frame.x} y={-frame.y} width="768" height="768" clipPath={`url(#${clipId})`}/>
   </svg>
 : <span data-photo={photo}/>}</span>
}
