import type { Career } from './engine.ts'

export type TeamTitle = { season:number; club:string; competition:string; kind:'league'|'cup'|'continental' }
export type TrophyScope = 'offline'|'professional'

/** Reports are the source of truth. Do not infer a title from a headline, award, or league preview. */
export function newTeamTitles(before:Career,after:Career):TeamTitle[]{
 if(before.seed!==after.seed||after.pendingFixture||after.year<before.year||
    (after.year===before.year&&!before.pendingFixture))return []
 const report=after.seasonReports?.at(-1)
 if(!report||report.season!==after.year)return []
 const prior=new Set(before.seasonReports?.filter(r=>r.season===report.season&&r.club===report.club)
  .flatMap(r=>r.competitions.filter(c=>c.champion).map(c=>c.name)))
 const wins:TeamTitle[]=[]
 for(const [index,result] of report.competitions.entries()){
  if(!result.champion||prior.has(result.name))continue
  prior.add(result.name)
  wins.push({season:report.season,club:report.club,competition:result.name,
   kind:index===0?'league':/continental/i.test(result.name)?'continental':'cup'})
 }
 return wins
}

export function validTeamTitles(value:unknown):value is TeamTitle[]{
 const safeText=(value:unknown)=>typeof value==='string'&&value.trim().length>0&&value.length<=120
 return Array.isArray(value)&&value.length<=8&&value.every((item:TeamTitle|undefined)=>!!item&&Number.isSafeInteger(item.season)&&
  item.season>=1&&item.season<=40&&safeText(item.club)&&safeText(item.competition)&&['league','cup','continental'].includes(item.kind))
}

const RECEIPTS='jnc:vida-de-craque:trophy-viewed:v1'
const MAX_RECEIPTS=120
function restore():string[]{
 try{
  const value=JSON.parse(globalThis.localStorage?.getItem(RECEIPTS)??'[]')
  return Array.isArray(value)?value.filter(x=>typeof x==='string'&&x.length<=350).slice(-MAX_RECEIPTS):[]
 }catch{return []}
}
const key=(scope:TrophyScope,seed:number,title:TeamTitle)=>JSON.stringify([scope,seed,title.season,title.club,title.competition])
export function unseenTeamTitles(scope:TrophyScope,seed:number,titles:readonly TeamTitle[]):TeamTitle[]{
 const known=new Set(restore())
 return titles.filter(title=>!known.has(key(scope,seed,title)))
}
export function rememberTeamTitles(scope:TrophyScope,seed:number,titles:readonly TeamTitle[]):void{
 try{
  const values=[...new Set([...restore(),...titles.map(title=>key(scope,seed,title))])]
  globalThis.localStorage?.setItem(RECEIPTS,JSON.stringify(values.slice(-MAX_RECEIPTS)))
 }catch{/* Browser privacy settings can prevent storage; the current result still continues. */}
}
