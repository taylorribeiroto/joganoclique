import { PRESS_BRANDS, pressBrandForCountry, type PressBrand } from './press-brands.ts'
import type { PressFact } from './press-facts.ts'
export type PressReach='local'|'nacional'|'internacional'
export type PressEdition={brand:PressBrand;reach:PressReach}
export const REACH_LABELS:Record<PressReach,string>={local:'Cobertura local',nacional:'Cobertura nacional',internacional:'Cobertura internacional'}
const globalKinds=new Set(['debut','transfer','sponsor','injury','selection','award','title','relegation','strong-form','weak-form','match-win','match-loss','market-value','offers','controversy','retirement'])
const hash=(s:string)=>Array.from(s).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
export function editionsForFact(fact:PressFact):PressEdition[]{
 const primary=pressBrandForCountry(fact.country)
 // Use fame as of the story. Older saves have no trustworthy historic fame.
 const fame=Number.isFinite(fact.fame)?Math.max(0,fact.fame!):0
 const sanction=fact.editorial==='doping'||fact.editorial==='antidopingInvestigacao'||fact.editorial==='antidopingMedicacao'||fact.editorial==='antidopingInocente'
 if(fame<45&&!sanction)return [{brand:primary,reach:'local'}]
 const domestic:PressEdition={brand:primary,reach:'nacional'}
 if(!sanction&&(fame<105||!(globalKinds.has(fact.kind)||fact.urgent)))return [domestic]
 const opponent=fact.opponentCountry?pressBrandForCountry(fact.opponentCountry):undefined
 const candidates=PRESS_BRANDS.filter(brand=>brand.id!==primary.id&&brand.id!==opponent?.id)
  .sort((a,b)=>hash(fact.id+'|'+a.id)-hash(fact.id+'|'+b.id))
 if(opponent&&opponent.id!==primary.id&&opponent.id!=='local')candidates.unshift(opponent)
 return [domestic,...candidates.slice(0,fame>=150?4:2).map((brand):PressEdition=>({brand,reach:'internacional'}))]
}
const previews:Partial<Record<PressFact['kind'],string>>={
 transfer:'Como o clube aproveitará essa mudança?', offers:'Alguma proposta vai virar negócio?',
 injury:'Quando o atleta voltará a ter ritmo?', selection:'O que muda na carreira depois da convocação?',
 'market-value':'Como o mercado vai reagir na próxima janela?', controversy:'O episódio terá novos desdobramentos?',
}
export function headlineForEdition(fact:PressFact,edition:PressEdition){
 if(edition.reach!=='internacional')return fact.headline
 const voice=edition.brand.voice
 const frame=fact.tone==='boa'?voice.positive:fact.tone==='ruim'?voice.negative:voice.neutral
 // The frame is commentary. The factual clause never changes.
 return frame+': '+fact.headline
}
export function commentaryForEdition(fact:PressFact,edition:PressEdition):string|undefined{
 if(edition.reach==='local')return
 const question=previews[fact.kind]
 if(!question)return
 return 'Análise · '+question+' '+edition.brand.voice.speculation+'.'
}
