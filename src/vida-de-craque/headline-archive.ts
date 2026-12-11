import { validPressMemory } from './press-memory.ts'
import { validSponsorStory } from './sponsor-press.ts'
import { isHeadlineTopic,type HeadlineTopic } from './career-news-topics.ts'
import type { PressCategory, PressFact, PressKind, PressDetails } from './press-facts.ts'
import type { PhotoScene } from './career-visuals.ts'

// Only publishable editions that aged out of rolling decision/match records are copied.
// The compact tuple stays well below the account save envelope (private routine outcomes are excluded).
export type RadarTag=readonly ['convite'|'romance'|'polemica'|'publi',string?]
export type HeadlineRecord=readonly [
 id:string, season:number, age:number, kind:PressKind, category:PressCategory, club:string, country:string,
 headline:string, summary:string, tone:PressFact['tone'], visual:PhotoScene, flags:number,
 extra?:{topic?:HeadlineTopic;radar?:RadarTag;opponent?:string;round?:number;phase?:number;fame?:number;details?:PressDetails;event?:readonly [string,string,boolean]}
]
const kinds=['start','debut','first-goal','transfer','sponsor','injury','selection','national-match','naturalization','award','title','relegation','season','strong-form','weak-form','match-win','match-draw','match-loss','market-value','offers','controversy','relationship','coach','retirement','choice']
const categories=['Mercado','Partidas','Lesões','Polêmicas','Vida pessoal','Seleção','Prêmios','Temporada','Patrocínios','Bastidores','Legado']
const text=(s:unknown,max:number)=>typeof s==='string'&&s.length<=max
const num=(v:unknown,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max
const radarKinds=['convite','romance','polemica','publi']
export function validHeadlineArchive(v:unknown):v is HeadlineRecord[]{
 return Array.isArray(v)&&v.length<=1_800&&new Set(v.map(x=>x?.[0])).size===v.length&&v.every(r=>{
  if(!Array.isArray(r)||r.length<12||r.length>13)return false
  const [id,season,age,kind,category,club,country,headline,summary,tone,visual,flags,extra]=r
  return text(id,325)&&Number.isInteger(season)&&num(season,32)&&Number.isInteger(age)&&num(age,40)&&
   kinds.includes(kind)&&categories.includes(category)&&text(club,100)&&text(country,80)&&
   text(headline,250)&&text(summary,650)&&['boa','ruim','mista'].includes(tone)&&text(visual,64)&&(flags===0||flags===1)&&
   (extra===undefined||extra!==null&&typeof extra==='object'&&
     (extra.topic===undefined||isHeadlineTopic(extra.topic))&&
     (extra.opponent===undefined||text(extra.opponent,100))&&
     (extra.round===undefined||num(extra.round,200))&&(extra.phase===undefined||num(extra.phase,2_000))&&
     (extra.fame===undefined||num(extra.fame,10_000))&&
     (extra.event===undefined||Array.isArray(extra.event)&&extra.event.length===3&&text(extra.event[0],142)&&text(extra.event[1],180)&&typeof extra.event[2]==='boolean')&&
     (extra.radar===undefined||Array.isArray(extra.radar)&&extra.radar.length<=2&&radarKinds.includes(extra.radar[0])&&
      (extra.radar[1]===undefined||text(extra.radar[1],80)))&&
     (extra.details===undefined||extra.details!==null&&typeof extra.details==='object'&&
      (extra.details.score===undefined||num(extra.details.score?.home,50)&&num(extra.details.score?.away,50))&&
      (extra.details.rivalry===undefined||text(extra.details.rivalry,100))&&
      (extra.details.sponsor===undefined||text(extra.details.sponsor,120))&&
      (extra.details.memory===undefined||validPressMemory(extra.details.memory,season))&&
      (extra.details.sponsorStory===undefined||validSponsorStory(extra.details.sponsorStory))&&
      (extra.details.publicEncounter===undefined||extra.details.publicEncounter==='reported'||extra.details.publicEncounter==='confirmed')&&
      (extra.details.nationalTeam===undefined||text(extra.details.nationalTeam,80))&&
      ['prizes','competitions'].every(k=>extra.details[k]===undefined||Array.isArray(extra.details[k])&&
        extra.details[k].length<=64&&extra.details[k].every((item:unknown)=>text(item,125)))))
 })
}
export function archiveHeadline(f:PressFact):HeadlineRecord{
 const base=[
  f.id,f.season,f.age,f.kind,f.category,f.club,f.country??'',f.headline.slice(0,250),f.summary.slice(0,650),
  f.tone,f.visual,Number(f.urgent)
 ] as const
 return [...base,{topic:f.editorial,radar:f.radar,opponent:f.opponent,round:f.round,phase:f.phase,fame:f.fame,details:f.details,event:f.news?
  [f.news.eventId.slice(0,142),f.news.choice.slice(0,180),f.news.injury]:undefined}]
}
export function restoreHeadline(r:HeadlineRecord,seq:number):PressFact{
 const [id,season,age,kind,category,club,country,headline,summary,tone,visual,flags,extra]=r
 return {id,season,age,kind,category,club,country:country||undefined,headline,summary,body:summary,tone,visual,urgent:flags===1,
  archived:true,editorial:extra?.topic,radar:extra?.radar,opponent:extra?.opponent,round:extra?.round,phase:extra?.phase,
  fame:extra?.fame,details:extra?.details,impacts:[],seq,
  news:extra?.event?{id,age,eventId:extra.event[0],choice:extra.event[1],injury:extra.event[2],headline,summary,tone,club,impacts:[],future:''}:undefined}
}
