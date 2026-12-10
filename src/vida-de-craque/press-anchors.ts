// Personagens fictícios. A ordem acompanha as células do atlas (4 × 4).
const cast=[
 ['br','Marina Valença'],
 ['gb','Oliver Whitcombe'],
 ['es','Clara Montalbán'],
 ['it','Giulio Ventresca'],
 ['fr','Nadia Delcourt'],
 ['pt','Inês Valverde'],
 ['ar','Tomás Villaseca'],
 ['de','Klara Lindner'],
 ['us','Marcus Ellington'],
 ['nl','Sanne Vermeer'],
 ['sa','Omar Al-Najdi'],
 ['qa','Mariam Al-Kuwari'],
 ['ae','Khalid Al-Mazrouei'],
 ['jp','Aiko Fujimori'],
 ['kr','Han Seo-jun'],
 ['ca','Priya Sidhu'],
] as const

export const PRESS_ANCHORS=cast.map(([brandId,name],index)=>({brandId,name,index}))
const byBrand=new Map<string,typeof PRESS_ANCHORS[number]>(PRESS_ANCHORS.map(anchor=>[anchor.brandId,anchor]))
export function pressAnchorForBrand(brandId:string){return byBrand.get(brandId)}
