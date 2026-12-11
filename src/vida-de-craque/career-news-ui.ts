import type {Career} from './engine.ts'
import {DEFAULT_PRESS_LANGUAGE} from './press-language.ts'
import {pressBrandForCountry} from './press-brands.ts'
import type {PressFact} from './press-facts.ts'
import {localizedPressStory,pressLocaleForBrand} from './press-locales.ts'

/** The default domestic edition used by the dashboard, Radar and the Media newsroom. */
export function careerHeadlineCopy(career:Pick<Career,'pressLanguage'|'name'>,fact:PressFact){
 const brand=pressBrandForCountry(fact.country)
 const articleBrand=(career.pressLanguage??DEFAULT_PRESS_LANGUAGE)==='pt-BR'?pressBrandForCountry('Brasil'):brand
 return {...localizedPressStory(fact,articleBrand,career.name),locale:pressLocaleForBrand(articleBrand),brand}
}
