import type { Career,Event } from './engine.ts'
import { varietyHash } from './career-variety.ts'
import { rapidAdultLife } from './rapid-life-opening.ts'
import { lifeVarietyFor } from './variety-life.ts'

// Existing events with genuine friction outside the pitch, not ordinary errands or training.
const topics:Readonly<Record<string,'amizade'|'familia'|'relacao'|'imagem'>>={
 'rapido-vida-festa-pos-jogo':'amizade',
 'rapido-vida-encontro-restaurante':'relacao',
 'rapido-vida-famosa-premiacao':'imagem',
 'polemica-drogas':'amizade',
 'polemica-apostas':'amizade',
 'dil-familia-critica-clube':'familia',
 'dil-mudar-de-cidade':'familia',
 'dil-amizade-fora-da-bolha':'amizade',
 'dil-negocio-sem-rosto':'familia',
 'dil-viajar-sem-credencial':'amizade',
 'vida-var-amizade-mensagem-vazada':'amizade',
 'vida-var-amizade-conta-piada':'imagem',
 'vida-var-amizade-tribuna-amigo':'amizade',
 'vida-var-amizade-terceiro-empresta':'amizade',
 'vida-var-familia-familia-revista':'familia',
 'vida-var-relacao-acordo-filmagem':'relacao',
 'vida-var-relacao-relacao-pausa':'relacao',
 'vida-var-relacao-relacao-privacidade':'relacao',
 'vida-var-relacao-rotina-estrada-casal':'relacao',
 'story-vida-publica-jornal-inventa':'imagem',
 'story-vida-publica-entrevista-tradutor':'imagem',
 'story-vida-publica-trair-relacao':'relacao',
 'story-vida-publica-video-vestiario':'familia',
}
export const isRapidControversy=(id:string)=>Object.hasOwn(topics,id)
const windows=[[3,7],[8,11],[12,15]] as const

export function rapidPersonalControversy(c:Career,existing:readonly Event[]):Event|undefined{
 // Leave all old formats, veterans and the other career durations exactly as they were.
 if(c.mode!=='rapido'||c.decisionLimit!==17||c.storyPackVersion!==1||c.completed||c.age<18)return
 const window=windows.find(([first,last])=>c.phase>=first&&c.phase<=last)
 if(!window)return
 const [first,last]=window
 // Rotate the intended slot per career, then allow gaps for medically/contractually urgent decisions.
 const desired=first+varietyHash(c.seed+'|polemica-rapida|'+first)%Math.min(2,last-first)
 if(c.phase<desired)return
 const seen=new Set([...(c.seenVariety??[]),...(c.newsArchive??[]).map(n=>n.eventId)])
 const titles=new Set(c.history.map(item=>item.title))
 const recent=(c.newsArchive??[]).filter(n=>isRapidControversy(n.eventId))
 const roundAge=c.age-(c.phase-first)
 if(recent.some(n=>n.age>=roundAge)||recent.at(-1)?.age===c.age-1)return
 const lastTopic=recent.length?topics[recent[recent.length-1].eventId]:undefined
 const all=[...new Map([...existing,...rapidAdultLife(c),...lifeVarietyFor(c)].filter(e=>isRapidControversy(e.id)).map(e=>[e.id,e])).values()]
 const pool=all.filter(e=>!seen.has(e.id)&&!titles.has(e.title)&&c.age>=(e.minAge??0)&&c.age<=(e.maxAge??99)&&
  !e.choices.some(x=>x.thread&&(c.storyThreads?.[x.thread]||c.phase>13)))
  .flatMap(e=>{const choices=e.choices.filter(x=>c.money+(x.money??0)>=0);return choices.length>=2?[{...e,choices}]:[]})
 const differentTheme=pool.filter(e=>topics[e.id]!==lastTopic)
 const salt=c.seed+'|'+c.club+'|'+first
 return (differentTheme.length?differentTheme:pool).sort((a,b)=>varietyHash(salt+'|'+a.id)-varietyHash(salt+'|'+b.id)||a.id.localeCompare(b.id))[0]
}
