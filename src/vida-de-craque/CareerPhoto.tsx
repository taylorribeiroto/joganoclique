import type { CareerVisual } from './engine'
import './career-photo.css'
import { editorialPhotos, type PhotoScene } from './career-visuals'

const photos:Record<CareerVisual,string>={
 racing:'race',fashion:'fashion',wedding:'wedding',training:'pitch',
 rest:'locker',health:'physio',trophy:'trophy',home:'family',
 social:'fashion',night:'race',career:'office',
}

export default function CareerPhoto({scene}:{scene:PhotoScene}){
 const requested=scene==='night'?'night-social':scene
 const tile=editorialPhotos.find(photo=>photo===requested)
 return <span className="vc-career-photo" aria-hidden="true">{tile
 ? <img src={`${import.meta.env.BASE_URL}vida-de-craque-media/opcoes/${tile}.webp`} data-scene={tile} alt="" loading="lazy" decoding="async"/>
 : <span data-photo={photos[scene as CareerVisual]??photos.career}/>}</span>
}
