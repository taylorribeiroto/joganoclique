import { useSyncExternalStore } from 'react'

function subscribe(notify:()=>void) {
 document.addEventListener('visibilitychange',notify)
 return ()=>document.removeEventListener('visibilitychange',notify)
}
const visible=()=>document.visibilityState==='visible'
const serverSnapshot=()=>false

/** Automatic simulation is foreground work, not a hidden-tab operation. */
export function useCareerTabVisible() {
 return useSyncExternalStore(subscribe,visible,serverSnapshot)
}
