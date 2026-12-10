import type { Career, Event } from './engine.ts'
export type DilemmaTheme='familia'|'amizades'|'vestiario'|'contrato'|'campo'
export type StoryThread='familia'|'vestiario'
export type ThreadState={readyAt:number;answer:string;alignment:number;club:string}
export type WageStance='publico'|'interno'|'aguardar'
export type WageArrears={amount:number;club:string;readyAt:number;stance:WageStance}
export type Dilemma=Event & {theme:DilemmaTheme;when?:(c:Career)=>boolean;followup?:boolean}
