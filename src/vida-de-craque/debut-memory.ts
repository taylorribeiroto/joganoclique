import type { Career, Event } from './engine.ts'

export const DEBUT_MEMORY_EVENT='memoria-da-estreia'
const keepsakes=[
 {id:'guardar',label:'Guardar a camisa',description:'A primeira camisa fica com você. Nos dias difíceis, ela lembra o caminho que você já percorreu.',
  result:'Você guardou a camisa da estreia como lembrança pessoal.',visual:'career',effects:{mental:1}},
 {id:'familia',label:'Mandar a camisa para casa',description:'Divida esse momento com quem acompanhou o começo da sua trajetória.',
  result:'Sua família recebeu a camisa da estreia e escolheu um lugar para guardá-la.',visual:'home',effects:{familia:2}},
 {id:'tecnico-base',label:'Presentear o técnico da base',description:'Entregue a camisa a quem ajudou você a se preparar para jogar no time principal.',
  result:'Você entregou a camisa ao técnico da base como agradecimento pela formação.',visual:'training',effects:{disciplina:1}},
 {id:'clube',label:'Deixar a camisa no clube',description:'Você abre mão de guardar a peça para que ela faça parte da memória do clube da sua estreia.',
  result:'Você doou a camisa da estreia ao acervo do clube.',visual:'career',effects:{},fanImpact:2},
] as const
export type DebutMemory={season:number;age:number;club:string;choice?:typeof keepsakes[number]['id']}
type DebutCareer=Pick<Career,'debutMemory'|'completed'|'year'|'seasonReports'|'seasonHistory'|'milestones'>

export function validDebutMemory(value:unknown,maxSeason:number):value is DebutMemory{
 if(!value||typeof value!=='object')return false
 const m=value as Partial<DebutMemory>
 return typeof m.season==='number'&&Number.isInteger(m.season)&&m.season>=1&&m.season<=maxSeason&&
  typeof m.age==='number'&&Number.isInteger(m.age)&&m.age>=18&&m.age<=40&&
  typeof m.club==='string'&&m.club.trim().length>0&&m.club.length<=80&&
  (m.choice===undefined||keepsakes.some(option=>m.choice===option.id))
}

const firstAppearance=(c:DebutCareer)=>c.seasonReports?.find(r=>(r.stage==='Profissional'||r.stage==='Veterano')&&r.minutes>0&&
 c.seasonHistory?.some(s=>s.season===r.season&&s.club===r.club&&s.matches>0))

/** Career model aggregates appearances by completed season. It does not know the debut score/round. */
export function recordDebutMemory(before:DebutCareer,after:DebutCareer):DebutMemory|undefined{
 if(before.debutMemory||after.debutMemory||after.completed||before.year>=after.year)return after.debutMemory
 const debut=firstAppearance(after)
 if(!debut||debut.season<=before.year)return
 // Saves from before this feature may already have completed professional seasons.
 if(firstAppearance(before)||before.seasonHistory?.some(s=>(s.squadTrack?s.squadTrack==='senior':s.age>=19)&&s.matches>0)||
  before.milestones?.some(m=>m.title==='Estreia profissional'&&
   !before.seasonReports?.some(r=>r.season===m.season&&r.minutes===0)))return
 return {season:debut.season,age:debut.age,club:debut.club}
}

export function debutMemoryEvent(c:Pick<Career,'debutMemory'|'completed'|'pendingFixture'>):Event|undefined{
 const memory=c.debutMemory
 if(!memory||memory.choice||c.completed||c.pendingFixture)return
 return {id:DEBUT_MEMORY_EVENT,title:'O que fazer com a camisa da sua estreia?',
  story:'A temporada '+memory.season+' confirmou a sua estreia profissional: '+memory.club+' foi o clube dos seus primeiros minutos. O que você quer fazer com a camisa que vestiu naquele dia?',
  category:'pessoal',visual:'career',
  choices:keepsakes.map(option=>({label:option.label,description:option.description,visual:option.visual,effects:option.effects,
   storyResult:option.result,fanImpact:'fanImpact' in option?option.fanImpact:undefined}))}
}

export const debutMemoryChoice=(index:number)=>keepsakes[index]?.id
