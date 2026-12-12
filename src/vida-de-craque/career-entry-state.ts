import {readCareerDuel} from './career-duel.ts'

/** The title screen may check for these keys without loading the game engine or reading any save. */
export const CAREER_SAVE_KEY='jnc:vida-de-craque:v1'
export const CAREER_LEGACY_KEY=CAREER_SAVE_KEY+':ultimo-legado'

export function needsFullCareerOnArrival(search:string, storage:Pick<Storage,'getItem'>):boolean {
 const q=new URLSearchParams(search)
 if(readCareerDuel(search)!==undefined||q.get('modo')==='profissional'||q.get('modo')==='express'||q.get('aba')==='historico')return true
 // The full game remains the sole authority for validation, resume and migration.
 try{return storage.getItem(CAREER_SAVE_KEY)!==null||storage.getItem(CAREER_LEGACY_KEY)!==null}
 catch{return true}
}
