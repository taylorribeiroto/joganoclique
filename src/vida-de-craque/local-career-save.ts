import {saveGalleryCareer} from './career-gallery.ts'
import {matchesCareerDuel} from './career-duel-game.ts'
import {SAVE_KEY,validCareer,type Career} from './engine.ts'
import {CAREER_LEGACY_KEY as LOCAL_LEGACY_KEY} from './career-entry-state.ts'
export {LOCAL_LEGACY_KEY}
export function localCareerSaveKeys(duelSeed?:number){
 const active=duelSeed===undefined?SAVE_KEY:SAVE_KEY+':duelo:v1-'+duelSeed.toString(36)
 return {active,legacy:duelSeed===undefined?LOCAL_LEGACY_KEY:active+':ultimo-legado',activity:active+':retomada'}
}
type LocalCareerStorage=Pick<Storage,'getItem'|'setItem'|'removeItem'>

function readCareer(storage:LocalCareerStorage,key:string):Career|null {
 try {
  const raw=storage.getItem(key)
  if(!raw)return null
  const value:unknown=JSON.parse(raw)
  return validCareer(value)?value:null
 } catch {return null}
}

const sameCareer=(left:Career,right:Career)=>left.seed===right.seed&&left.name===right.name&&left.mode===right.mode

/** Old versions kept a completed career in the active slot. It is a legacy, not a resume target. */
function savedActivity(storage:LocalCareerStorage,career:Career,activityKey:string){
 try{
  const stamp=JSON.parse(storage.getItem(activityKey)??'null')
  if(stamp&&stamp.seed===career.seed&&stamp.mode===career.mode&&Number.isSafeInteger(stamp.at)&&stamp.at>0)return stamp.at as number
 }catch{/* A corrupt timestamp must not prevent resuming the career. */}
}

export function readLocalCareerSaves(storage:LocalCareerStorage,duelSeed?:number){
 const keys=localCareerSaveKeys(duelSeed)
 const checked=(key:string)=>{
  const c=readCareer(storage,key)
  return c&&(duelSeed===undefined||matchesCareerDuel(c,duelSeed))?c:null
 }
 const saved=checked(keys.active)
 const last=checked(keys.legacy)
 const legacy=saved?.completed?saved:last?.completed?last:null
 // A second tab may retain the pre-retirement snapshot. An archived
 // journey must still not become a resumable career on the next load.
 const archived=!!legacy&&!!saved&&sameCareer(saved,legacy)
 const active=saved&&!saved.completed&&!archived?saved:null
 return {active,legacy,savedAtMs:active?savedActivity(storage,active,keys.activity):undefined}
}

export function writeLocalCareerSave(storage:LocalCareerStorage,career:Career|null,legacy:Career|null=null,recordActivity=true,duelSeed?:number){
 const keys=localCareerSaveKeys(duelSeed)
 if(duelSeed!==undefined&&((career&&!matchesCareerDuel(career,duelSeed))||(legacy&&!matchesCareerDuel(legacy,duelSeed))))return
 if(career&&!career.completed){
  if(duelSeed===undefined&&legacy?.completed)saveGalleryCareer(storage,legacy,false,0,true)
  storage.setItem(keys.active,JSON.stringify(career))
  if(recordActivity||savedActivity(storage,career,keys.activity)===undefined){
   try{storage.setItem(keys.activity,JSON.stringify({seed:career.seed,mode:career.mode,at:Date.now()}))}catch{/* optional metadata only */}
  }
  return
 }
 const saved=readCareer(storage,keys.active)
 const completed=career??(saved?.completed?saved:legacy&&saved&&sameCareer(legacy,saved)?legacy:null)
 if(!completed?.completed)return
 const record=JSON.stringify(completed)
 // If the archive write fails, keep the original until storage is available.
 const oldArchive=storage.getItem(keys.legacy)
 if(duelSeed===undefined&&oldArchive!==record){
  const previous=readCareer(storage,keys.legacy)
  if(previous?.completed&&!sameCareer(previous,completed))saveGalleryCareer(storage,previous,false,0,true)
 }
 if(oldArchive!==record)storage.setItem(keys.legacy,record)
 if(duelSeed===undefined)saveGalleryCareer(storage,completed)
 // Opening the legacy must not erase a different athlete created in another tab.
 if(saved&&(saved.completed||sameCareer(saved,completed)))storage.removeItem(keys.active)
}
