import type { PhotoScene } from './career-visuals.ts'
import type { PressKind } from './press-facts.ts'

export const PRESS_STILLS=['contrato','partida','trofeu','medico','imprensa','treino'] as const
export type PressStill=typeof PRESS_STILLS[number]

// A news photo is always taken from this human-free collection, including thumbnails.
// Old saved articles can supply a photo hint, never an arbitrary display URL.
const byKind:Partial<Record<PressKind,PressStill>>={
 transfer:'contrato',sponsor:'contrato','market-value':'contrato',offers:'contrato',
 'match-win':'partida','match-draw':'partida','match-loss':'partida','national-match':'partida',
 'first-goal':'partida',debut:'partida',relegation:'partida',selection:'partida',
 title:'trofeu',award:'trofeu',injury:'medico',controversy:'imprensa',relationship:'imprensa',
 coach:'treino',start:'treino',retirement:'imprensa',naturalization:'imprensa',
}
export function pressStillFor(visual:PhotoScene,oldArt?:string,kind?:PressKind):PressStill{
 const explicit=kind&&byKind[kind]
 if(explicit)return explicit
 if(oldArt?.endsWith('/imprensa-apresentacao.webp'))return 'contrato'
 if(oldArt&&/imprensa-(jogo|derrota|estreia)\.webp$/.test(oldArt))return 'partida'
 if(visual==='health'||visual==='private-support')return 'medico'
 if(visual==='trophy')return 'trofeu'
 if(visual==='torcida-cobranca')return 'partida'
 if(visual==='career'||visual.startsWith('contract-')||visual.startsWith('gear-')||visual.startsWith('drink-'))return 'contrato'
 if(visual==='training'||visual==='training-drill'||visual==='bench'||visual==='coach-talk'||visual==='profissional-prancheta'||visual==='rest'||visual==='profissional-descanso')return 'treino'
 return 'imprensa'
}
