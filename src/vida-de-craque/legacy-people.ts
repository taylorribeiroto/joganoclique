import type {Career} from './engine.ts'
import {celebrityInfo} from './celebrity-events.ts'
import {LIFE_CAST,type LifePerson} from './life-events.ts'
import {careerRomanceHistory,type RomanceRecord} from './romance-history.ts'

type LegacyPerson={name:string;role:string;relationship:string}

const castDetails:Record<LifePerson,string>={
 father:'Fez parte da vida familiar do atleta durante a carreira.',
 mother:'Fez parte da vida familiar do atleta durante a carreira.',
 sibling:'Acompanhou a trajetória do atleta como parte da família.',
 partner:'Compartilhou a vida pessoal do atleta durante a carreira.',
 friend:'Amizade de fora do futebol que acompanhou sua trajetória.',
 agent:'Representou o atleta em decisões de carreira e negociações.',
 coach:'Comandou o atleta no clube e participou das decisões sobre seu espaço no time.',
 rival:'Disputou espaço no elenco com o atleta.',
 journalist:'Acompanhou a carreira do atleta pela imprensa.',
}
const closeness=(level:number)=>level>=75?'Vínculo próximo.':level<40?'Vínculo desgastado.':'Vínculo registrado na carreira.'
function romanceDescription(r:RomanceRecord):Omit<LegacyPerson,'name'>{
 const timing=r.startSeason?' a partir da temporada '+r.startSeason:' durante a carreira'
 switch(r.status){
  case 'casado': return {role:'Esposa',relationship:'Relacionamento iniciado'+timing+'; seguiu até o fim da carreira.'}
  case 'noivado': return {role:'Noiva',relationship:'Relacionamento iniciado'+timing+'; o casal ficou noivo.'}
  case 'namorando': return {role:'Namorada',relationship:'Namoro iniciado'+timing+' e mantido até o fim da carreira.'}
  case 'conhecendo': return {role:'Romance',relationship:'Romance iniciado'+timing+', sem namoro assumido.'}
  case 'encerrado': return {
   role:r.marriageSeason?'Ex-esposa':r.engagementSeason?'Ex-noiva':r.datingSeason||r.intent==='serio'?'Ex-namorada':'Ex-romance',
   relationship:'Relacionamento iniciado'+timing+(r.endSeason?'; terminou na temporada '+r.endSeason+'.':'; o vínculo foi encerrado.'),
  }
 }
}

/** Use relationship state, never the text that explained the most recent event. */
export function peopleInLegacy(c:Career):LegacyPerson[]{
 const rows=new Map<string,LegacyPerson>()
 for(const romance of [...careerRomanceHistory(c)].reverse()){
  if(rows.has(romance.name))continue
  const {role,relationship}=romanceDescription(romance)
  rows.set(romance.name,{name:romance.name,role:role+(romance.kind==='celebridade'?' · Celebridade':''),relationship})
 }
 const cast=c.life?.people
 if(cast){
  const roles=(Object.keys(LIFE_CAST) as LifePerson[])
   .filter(role=>role!=='partner'&&Boolean(cast[role].last)).sort((a,b)=>cast[b].level-cast[a].level)
  for(const id of roles){
   const person=cast[id]
   if(id==='agent'&&person.name.endsWith(' · família')){
    const name=person.name.slice(0,-' · família'.length)
    rows.set(name,{name,role:name===cast.mother.name?'Mãe e representante':'Representante da família',
     relationship:'Representou o atleta nas negociações em nome da família. '+closeness(person.level)})
   }else if(!rows.has(person.name)){
    rows.set(person.name,{name:person.name,role:LIFE_CAST[id].label,relationship:castDetails[id]+' '+closeness(person.level)})
   }
  }
 }
 const contacts=c.publicLife?.contacts??{}
 for(const [id,contact] of Object.entries(contacts).sort(([,a],[,b])=>b.affinity-a.affinity)){
  const star=celebrityInfo(id)
  if(!star||rows.has(star[1]))continue
  const relationship=contact.romance==='flertando'?'Teve um flerte com o atleta, sem namoro registrado.':
   contact.affinity>=75?'Manteve um contato próximo com o atleta fora de campo.':'Contato da vida pública, sem namoro registrado.'
  rows.set(star[1],{name:star[1],role:'Celebridade · '+star[2],relationship})
 }
 return [...rows.values()]
}
