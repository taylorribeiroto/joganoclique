/** Versioned, portable scenario identifier. It is not a result certificate. */
export const DUEL_ROUTE='https://joganoclique.top/vida-de-craque/'
export const DUEL_PLAYER=Object.freeze({
 name:'Caio da Serra',position:'Centroavante',club:'Criciúma',clubId:'criciuma',mode:'rapido',modeLabel:'Rápido',
 startAge:16,foot:'Direita',shirtName:'CAIO',shirtNumber:19,nationality:'Brasil',agent:'familia',
} as const)
const maxSeed=0xffffffff
const seedIsSafe=(seed:number)=>Number.isInteger(seed)&&seed>=0&&seed<=maxSeed

export function readCareerDuel(search:string):number|undefined{
 const params=new URLSearchParams(search)
 const codes=params.getAll('duelo')
 if(params.get('modo')==='express'||codes.length!==1||!/^v1-(?:0|[1-9a-z][0-9a-z]{0,6})$/.test(codes[0]))return
 const seed=Number.parseInt(codes[0].slice(3),36)
 if(seedIsSafe(seed))return seed
}
export const generateCareerDuelSeed=()=>Math.floor(Math.random()*(maxSeed+1))
export function careerDuelHref(seed:number,path=DUEL_ROUTE){
 if(!seedIsSafe(seed))throw new RangeError('Código de duelo inválido')
 const q=new URLSearchParams({duelo:'v1-'+seed.toString(36)})
 return path+'?'+q.toString()
}
export function careerDuelInviteText(seed:number){
 return [
  '⚽ Topa um duelo no Vida de Craque?',
  DUEL_PLAYER.name+', '+DUEL_PLAYER.position.toLowerCase()+' do '+DUEL_PLAYER.club+', aos '+DUEL_PLAYER.startAge+' anos · modo '+DUEL_PLAYER.modeLabel+'.',
  'Mesmo começo para todo mundo. Depois, vamos comparar os legados!',
  careerDuelHref(seed),
 ].join('\n')
}
