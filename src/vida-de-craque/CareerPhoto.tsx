import type { CareerVisual } from './engine'
import './career-photo.css'

const photos:Record<CareerVisual,string>={
 racing:'race',fashion:'fashion',wedding:'wedding',training:'pitch',
 rest:'locker',health:'physio',trophy:'trophy',home:'family',
 social:'fashion',night:'race',career:'office',
}

export default function CareerPhoto({scene}:{scene:CareerVisual}){
 return <span className="vc-career-photo" aria-hidden="true"><span data-photo={photos[scene]}/></span>
}
