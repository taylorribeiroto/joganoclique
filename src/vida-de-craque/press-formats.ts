export type PressFormat='site'|'tv'

// Sorteio por acontecimento, sem consumir o RNG da simulação e sem trocar
// o formato da mesma notícia ao recarregar, navegar ou mudar de veículo.
export function pressFormatForStory(seed:number,storyId:string):PressFormat{
 let h=((seed>>>0)^0x9e3779b9)>>>0
 for(const ch of storyId)h=Math.imul(h^ch.codePointAt(0)!,0x85ebca6b)>>>0
 h^=h>>>16
 h=Math.imul(h,0x7feb352d)
 h^=h>>>15
 h=Math.imul(h,0x846ca68b)
 h^=h>>>16
 return (h>>>0)<0x80000000?'tv':'site'
}
