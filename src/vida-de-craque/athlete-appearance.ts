export const SKIN_TONES=[
 {id:'clara',label:'Clara',base:'#f1bd99',light:'#ffd8b6',shadow:'#b96f58'},
 {id:'dourada',label:'Dourada',base:'#dca06b',light:'#f7c28d',shadow:'#a0583e'},
 {id:'morena',label:'Morena',base:'#b7794b',light:'#dca16e',shadow:'#78452f'},
 {id:'castanha',label:'Castanha',base:'#8d583d',light:'#b77a51',shadow:'#4b2b25'},
 {id:'retinta',label:'Retinta',base:'#5d392b',light:'#986344',shadow:'#30201c'},
] as const
export const HAIRCUTS=[
 {id:'raspado',label:'Raspado'},
 {id:'degrade',label:'Degradê'},
 {id:'cacheado',label:'Cacheado'},
 {id:'curto',label:'Curto lateral'},
 {id:'trancas',label:'Tranças'},
 {id:'longo',label:'Comprido'},
] as const
export const HAIR_COLORS=[
 {id:'preto',label:'Preto',base:'#171824',light:'#505360'},
 {id:'castanho',label:'Castanho',base:'#3c231f',light:'#9d6850'},
 {id:'loiro',label:'Loiro',base:'#9f6434',light:'#e4b96f'},
 {id:'ruivo',label:'Ruivo',base:'#713521',light:'#c67642'},
 {id:'platinado',label:'Platinado',base:'#7c818c',light:'#edefec'},
] as const
export const FACIAL_HAIR=[
 {id:'sem',label:'Sem barba'}, {id:'rala',label:'Por fazer'},
 {id:'bigode',label:'Bigode'}, {id:'cheia',label:'Barba cheia'},
] as const

export type AthleteAppearance={
 skin:typeof SKIN_TONES[number]['id']
 haircut:typeof HAIRCUTS[number]['id']
 hairColor:typeof HAIR_COLORS[number]['id']
 facialHair:typeof FACIAL_HAIR[number]['id']
}

export const DEFAULT_ATHLETE_APPEARANCE:AthleteAppearance={skin:'morena',haircut:'degrade',hairColor:'preto',facialHair:'sem'}

export function validAthleteAppearance(value:unknown):value is AthleteAppearance {
 if(!value||typeof value!=='object')return false
 const a=value as Partial<AthleteAppearance>
 return SKIN_TONES.some(x=>x.id===a.skin)&&HAIRCUTS.some(x=>x.id===a.haircut)
  &&HAIR_COLORS.some(x=>x.id===a.hairColor)&&FACIAL_HAIR.some(x=>x.id===a.facialHair)
}
