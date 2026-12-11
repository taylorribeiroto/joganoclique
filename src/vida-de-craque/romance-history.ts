import type {Career} from './engine.ts'
import type {CareerLife} from './life-career.ts'
import {celebrityInfo,FICTIONAL_CELEBRITIES} from './celebrity-events.ts'

export type RomanceStatus='conhecendo'|'namorando'|'noivado'|'casado'|'encerrado'
export type RomanceRecord={
 id:string;name:string;kind:'comum'|'celebridade';intent:'leve'|'serio';startSeason?:number;
 datingSeason?:number;engagementSeason?:number;marriageSeason?:number;endSeason?:number;status:RomanceStatus
}
export type RomanceLog={version:1;records:RomanceRecord[]}
type Stage=Exclude<RomanceStatus,'encerrado'>
const MAX_ROWS=40
const statuses:RomanceStatus[]=['conhecendo','namorando','noivado','casado','encerrado']
const seasonValid=(s:unknown)=>s===undefined||Number.isInteger(s)&&Number(s)>=1&&Number(s)<=32
const ordered=(r:RomanceRecord)=>{
 const dates=[r.startSeason,r.datingSeason,r.engagementSeason,r.marriageSeason,r.endSeason].filter((n):n is number=>n!==undefined)
 return dates.every((n,i)=>i===0||n>=dates[i-1]!)
}
const bounded=(s:unknown,size:number)=>typeof s==='string'&&s.length>0&&s.length<=size
export function validRomanceLog(x:unknown):x is RomanceLog{
 if(!x||typeof x!=='object')return false
 const o=x as RomanceLog
 return o.version===1&&Array.isArray(o.records)&&o.records.length<=MAX_ROWS&&o.records.every(r=>!!r&&
  bounded(r.id,65)&&bounded(r.name,60)&&['comum','celebridade'].includes(r.kind)&&['leve','serio'].includes(r.intent)&&statuses.includes(r.status)&&
  [r.startSeason,r.datingSeason,r.engagementSeason,r.marriageSeason,r.endSeason].every(seasonValid)&&ordered(r)&&
  (r.status==='encerrado'||r.endSeason===undefined))&&
  new Set(o.records.map(r=>r.id)).size===o.records.length&&o.records.filter(r=>r.status!=='encerrado').length<=1
}
const celebrityKind=(name:string)=>FICTIONAL_CELEBRITIES.some(x=>x[1]===name)?'celebridade':'comum'
const definition=(stage:Stage):RomanceRecord['intent']=>stage==='conhecendo'?'leve':'serio'
function lifeStage(c:Career):Stage|undefined{
 const f=c.life?.family
 if(f?.marital==='casado'||!f&&c.relationship==='casado')return 'casado'
 if(f?.engaged)return 'noivado'
 if(f?.marital==='namorando'||!f&&c.relationship==='namorando')return 'namorando'
}
const oldDating=/^(Começar a namorar|Assumir o namoro|Assumir que quero começar a namorar|Namorar em privado)/i
const oldBreakup=/^(Aceitar o divórcio|Encerrar (?:o namoro|a relação)|Concordar com o divórcio|Conversar e encerrar)/i
export function careerRomanceHistory(c:Career):readonly RomanceRecord[]{
 if(c.life?.romances)return c.life.romances.records
 const life=c.life, f=life?.family, partner=life?.people.partner.name??'Parceira da carreira'
 const now=lifeStage(c)
 const records:RomanceRecord[]=[]
 const history=life?.history??[]
 const committed=history.filter(x=>oldDating.test(x.choice))
 const former=[...history].reverse().find(x=>oldBreakup.test(x.choice))
 const names=new Set<string>()
 if(now||former&&committed.length){
  const date=now&&f?.togetherSince!==undefined?f.togetherSince+1:committed.at(-1)?.season
  records.push({id:'save-vinculo',name:partner,kind:celebrityKind(partner),intent:'serio',startSeason:date,datingSeason:date,
   engagementSeason:f?.engagedSince===undefined?undefined:f.engagedSince+1,marriageSeason:f?.marriedSince===undefined?undefined:f.marriedSince+1,
   status:now??'encerrado',endSeason:now?undefined:former?.season})
  names.add(partner)
 }
 const p=c.publicLife
 if(p){
  const stars=new Set([...p.romanticPartners??[],...p.publicPartners??[],
   ...Object.entries(p.contacts).filter(([,x])=>x?.romance==='privado'||x?.romance==='publico').map(([id])=>id)])
  for(const star of stars){
   const name=celebrityInfo(star)?.[1]
   if(!name||names.has(name))continue
   const scenes=p.stories.filter(s=>s.star===star&&s.kind==='romance')
   const begins=scenes.find(s=>/namor|relação/i.test(s.choice)&&!/(não seguir|não alimentar|quero manter|encerrar|preservar|foto|confirmar)/i.test(s.choice))
   const ends=[...scenes].reverse().find(s=>/encerrar|término|fim da relação/i.test(s.choice))
   records.push({id:'save-'+star,name,kind:'celebridade',intent:'serio',startSeason:begins?.season,datingSeason:begins?.season,status:'encerrado',endSeason:ends?.season})
   names.add(name)
  }
 }
 return records.sort((a,b)=>(a.startSeason??0)-(b.startSeason??0))
}
export function careerRomanceTotal(c:Career){return careerRomanceHistory(c).length}
export function careerCelebrityRomances(c:Career){return careerRomanceHistory(c).filter(r=>r.kind==='celebridade').length}
export function activeRomance(c:Career){return careerRomanceHistory(c).find(r=>r.status!=='encerrado')}

type RomanceUpdate={type:'start';name:string;kind:RomanceRecord['kind'];stage:Stage}|{type:'end'}
/** A inscrição marca só um vínculo explicitamente aceito. Convite ou especulação não contam. */
export function writeRomance(before:Career,life:CareerLife,update:RomanceUpdate):CareerLife{
 const rows=[...careerRomanceHistory(before)]
 const i=rows.findIndex(x=>x.status!=='encerrado')
 const active=i<0?undefined:rows[i]
 const season=Math.min(32,before.year+1)
 if(update.type==='end'){
  if(!active)return life
  rows[i]={...active,status:'encerrado',endSeason:season}
 }else if(active?.name===update.name){
  const currentStage=active.status as Stage
  const nextStage=statuses.indexOf(update.stage)>statuses.indexOf(currentStage)?update.stage:currentStage
  rows[i]={...active,status:nextStage,intent:definition(nextStage),
   ...(nextStage==='namorando'&&!active.datingSeason?{datingSeason:season}:{}),
   ...(nextStage==='noivado'&&!active.engagementSeason?{engagementSeason:season}:{}),
   ...(nextStage==='casado'&&!active.marriageSeason?{marriageSeason:season}:{})}
 }else{
  if(active)rows[i]={...active,status:'encerrado',endSeason:season}
  const idx=rows.filter(r=>r.id.startsWith('vinculo-'+season+'-')).length
  rows.push({id:'vinculo-'+season+'-'+idx,name:update.name,kind:update.kind,intent:definition(update.stage),status:update.stage,
   startSeason:season,...(update.stage==='namorando'?{datingSeason:season}:update.stage==='casado'?{marriageSeason:season}:{})})
 }
 return {...life,romances:{version:1,records:rows.slice(-MAX_ROWS)}}
}

/** Sincroniza o arco de família e as escolhas de namoro legadas no mesmo registro. */
export function trackFamilyRomance(before:Career,life:CareerLife):CareerLife{
 const from=lifeStage(before), name=life.people.partner.name
 const f=life.family
 if(f.marital==='separado'&&from)return writeRomance(before,life,{type:'end'})
 const stage=f.marital==='casado'?'casado':f.engaged?'noivado':f.marital==='namorando'?'namorando':undefined
 if(stage&&(stage!==from||before.life?.people.partner.name!==name))return writeRomance(before,life,{type:'start',name,kind:celebrityKind(name),stage})
 return life
}
