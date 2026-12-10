import { countryFlagCode } from './country-flags'

export default function CountryFlag({country}:{country:string}){
 const code=countryFlagCode(country)
 return code?<svg className="vc-country-art" viewBox="0 0 4 3" aria-hidden="true" focusable="false">
  <use href={import.meta.env.BASE_URL+'vida-de-craque-media/bandeiras.svg#flag-'+code}/>
 </svg>:null
}
