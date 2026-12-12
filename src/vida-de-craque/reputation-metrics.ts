import type {Career} from './engine'

export const SPORTING_REPUTATION_LABEL='Reputação esportiva'
export const PUBLIC_IMAGE_LABEL='Imagem pública'

/** Do not initialize a public-life score when an older save has no record. */
export function recordedPublicImage(career:Pick<Career,'publicLife'>):number|undefined{
 const image=career.publicLife?.image
 return typeof image==='number'&&Number.isFinite(image)&&image>=0&&image<=100?image:undefined
}

export const professionalTraitExplanation='“Profissional exemplar” reconhece escolhas de conduta na carreira esportiva. Não significa ausência de polêmicas fora de campo.'
