import {SAVE_KEY,validCareer,type Career} from './engine.ts'
import {CAREER_LEGACY_KEY as LOCAL_LEGACY_KEY} from './career-entry-state.ts'
export {LOCAL_LEGACY_KEY}
const RESUME_ACTIVITY_KEY=SAVE_KEY+':retomada'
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
function savedActivity(storage:LocalCareerStorage,career:Career){
 try{
  const stamp=JSON.parse(storage.getItem(RESUME_ACTIVITY_KEY)??'null')
  if(stamp&&stamp.seed===career.seed&&stamp.mode===career.mode&&Number.isSafeInteger(stamp.at)&&stamp.at>0)return stamp.at as number
 }catch{/* A corrupt timestamp must not prevent resuming the career. */}
}

export function readLocalCareerSaves(storage:LocalCareerStorage){
 const saved=readCareer(storage,SAVE_KEY)
 const last=readCareer(storage,LOCAL_LEGACY_KEY)
 const legacy=saved?.completed?saved:last?.completed?last:null
 // A second tab may retain the pre-retirement snapshot. An archived
 // journey must still not become a resumable career on the next load.
 const archived=!!legacy&&!!saved&&sameCareer(saved,legacy)
 const active=saved&&!saved.completed&&!archived?saved:null
 return {active,legacy,savedAtMs:active?savedActivity(storage,active):undefined}
}

export function writeLocalCareerSave(storage:LocalCareerStorage,career:Career|null,legacy:Career|null=null,recordActivity=true){
 if(career&&!career.completed){
  storage.setItem(SAVE_KEY,JSON.stringify(career))
  if(recordActivity||savedActivity(storage,career)===undefined){
   try{storage.setItem(RESUME_ACTIVITY_KEY,JSON.stringify({seed:career.seed,mode:career.mode,at:Date.now()}))}catch{/* optional metadata only */}
  }
  return
 }
 const saved=readCareer(storage,SAVE_KEY)
 const completed=career??(saved?.completed?saved:legacy&&saved&&sameCareer(legacy,saved)?legacy:null)
 if(!completed?.completed)return
 const record=JSON.stringify(completed)
 // If the archive write fails, keep the original until storage is available.
 if(storage.getItem(LOCAL_LEGACY_KEY)!==record)storage.setItem(LOCAL_LEGACY_KEY,record)
 // Opening the legacy must not erase a different athlete created in another tab.
 if(saved&&(saved.completed||sameCareer(saved,completed)))storage.removeItem(SAVE_KEY)
}
