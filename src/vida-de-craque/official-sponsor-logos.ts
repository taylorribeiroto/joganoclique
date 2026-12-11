/** Individual crops from the fictional sponsor sheet approved for Vida de Craque. */
const root='vida-de-craque-media/patrocinadores-oficiais/'

export type OfficialSponsorLogo={readonly path:string;readonly width:number;readonly height:number}

const tiles=[
 ['Claren Men','claren-men',250,147],
 ['Heinberg','heinberg',239,147],
 ['Ambrix','ambrix',237,147],
 ['Kola Nova','kola-nova',244,147],
 ['Pepzy','pepzy',239,147],
 ['Red Bison','red-bison',242,147],
 ['Beast Energy','beast-energy',255,132],
 ['Gatorix','gatorix',237,132],
 ['Volkwagen','volkwagen',238,132],
 ['BMV','bmv',244,132],
 ['Zavra','zavra',236,132],
 ['Kevin Klain','kevin-klain',241,132],
 ['Arvani','arvani',255,140],
 ['Rovex','rovex',238,140],
 ['UniHope','unihope',240,140],
 ['Patrik Phillipe','patrik-phillipe',242,140],
 ['Felipe','felipe',237,140],
 ['Ray’s','rays',241,140],
 ['PlaySphere','playsphere',259,126],
 ['Nivora','nivora',239,126],
 ['Betaro','betaro',240,126],
 ['Bet360','bet360',242,126],
 ['Samtek','samtek',237,126],
 ['Pear','pear',243,126],
 ['Burger Crown','burger-crown',257,137],
 ['MacRonald’s','macronalds',253,137],
 ['Fly Emiratesa','fly-emiratesa',266,137],
] as const

// Accept normal typography variants of the same name without mapping real trademarks.
const key=(name:string)=>name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
const logos=new Map<string,OfficialSponsorLogo>(tiles.map(([name,slug,width,height])=>[key(name),{path:root+slug+'.webp',width,height}]))

/** Paths are relative to Vite's BASE_URL, including for subdirectory deployments. */
export function officialSponsorLogo(name:string|null|undefined):OfficialSponsorLogo|undefined {
 return name?logos.get(key(name)):undefined
}
