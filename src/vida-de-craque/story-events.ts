import type { Career, Event } from './engine.ts'
import { storyLifeEligible } from './story-life.ts'
import { contractDilemma } from './story-market.ts'
import { storyFootballEvent } from './story-football.ts'

export function candidateStories(career:Career,stage:'regular'|'veteran'='regular'):Event[]{
 const contract=contractDilemma(career)
 const titles=new Set(career.history.map(item=>item.title))
 const seen=new Set([...(career.scheduledStories?.seen??[]),...(career.newsArchive??[]).map(item=>item.eventId)])
 const ready=(e:Event)=>!titles.has(e.title)&&!seen.has(e.id)
 const field=stage==='veteran'?
  [storyFootballEvent(career,ready,'veteran-opening'),storyFootballEvent(career,ready,'veteran-training')]:
  [storyFootballEvent(career,ready,'regular')]
 return [...new Map([...storyLifeEligible(career),contract,...field].flatMap(e=>e?[[e.id,e] as const]:[])).values()]
}
