import { lockerMedicineId } from './locker-medicine.ts'
import type { Career, Choice, Event, NewsOutcome } from './engine.ts'
import type { SeasonReport } from './progression.ts'

export const NEWSPAPER_BRAND={title:'La Gazzetta',subtitle:'del Calcio'} as const
export const NEWSPAPER_NAME=NEWSPAPER_BRAND.title+' '+NEWSPAPER_BRAND.subtitle

export type NewsEdition='premio'|'selecao'|'polemica'|'mercado'|'lesao'
export const EDITION_LABELS:Record<NewsEdition,string>={
 premio:'Prêmio individual',selecao:'Seleção nacional',polemica:'Repercussão',mercado:'Mercado',lesao:'Boletim médico',
}

export function decisionEdition(c:Career,event:Event,choice:Choice,injured:boolean):Pick<NewsOutcome,'edition'> & Partial<Pick<NewsOutcome,'headline'|'summary'>>{
 if(injured||lockerMedicineId(event.id))return {edition:'lesao'}
 if((event.id.startsWith('rapido-vida-')||event.id.startsWith('rapido-marco-'))&&(choice.fame??0)>=7)return {edition:'polemica'}
 const first=event.choices[0]===choice
 if(/^story-vida-publica-(presidencia-pais|presidente-clube|jornalista-debate|organizada|jornal-inventa|trair-relacao|agenda-produtora)$/.test(event.id))return {edition:'polemica'}
 if(event.id==='convite-modelo'&&first){
  return {edition:'polemica',headline:c.name+' é flagrado com modelo antes do jogo',
   summary:'Fotógrafos registraram '+c.name+' saindo de um jantar com uma modelo na semana da partida. O flagra ganhou espaço no jornal e aumentou a cobrança sobre a preparação do atleta.'}
 }
 if(first&&['ctx-atriz-novela','ctx-piloto-f1','convite-formula1','evento-premiacao','perfil-festa-amigos'].includes(event.id))return {edition:'polemica'}
 if(event.id.startsWith('polemica-')||event.id==='dil-familia-critica-clube')return {edition:'polemica'}
 if(event.id==='patrocinio'&&choice.sponsor)return {edition:'mercado'}
 return {}
}

export function seasonAwardNews(c:Career,r:SeasonReport):NewsOutcome|undefined{
 const items=r.awards.filter(a=>a!=='Convocação para a seleção')
 if(!items.length)return
 const headline=items.length===1?c.name+' ganha o prêmio '+items[0]:
  c.name+' ganha '+items.length+' prêmios individuais'
 return {id:c.seed+'-premios-'+r.season,eventId:'premio-individual',edition:'premio',editionItems:items,age:r.age,club:r.club,
  choice:'Prêmios individuais na temporada '+r.season,headline,visual:'trophy',tone:'boa',impacts:[],injury:false,
  summary:'O desempenho de '+c.name+' pelo '+r.club+' rendeu reconhecimento na temporada '+r.season+': '+items.join(', ')+'.',
  future:'Os prêmios ficam registrados no jornal e nas conquistas da carreira.'}
}
