import type { Career, Event } from './engine.ts'
import { positionalRole } from './positional-play.ts'

export const VETERAN_ROLE_EVENT='story-campo-nova-funcao-veterana'
const MOVES={
 'goleiro-apoio':{group:'keeper',position:'Goleiro',label:'Goleiro de apoio',action:'Orientar a defesa e iniciar a saída curta',next:'A comissão pede menos saídas de risco e mais organização desde trás.',goals:1,assists:1.10,wear:.91,minutes:1},
 'meia-armador':{group:'wide',position:'Meia central',label:'Meia armador',action:'Sair da ponta e armar por dentro',next:'Você corre menos atrás da linha defensiva, cria mais pelo centro e passa a finalizar menos.',goals:.91,assists:1.11,wear:.89,minutes:1},
 'zaga-cobertura':{group:'defence',position:'Líbero',label:'Líbero de cobertura',action:'Jogar atrás da linha como líbero',next:'Você defende com leitura e cobertura, no lugar de disputar arrancadas como antes.',goals:.90,assists:1.06,wear:.90,minutes:1},
 'meio-controle':{group:'midfield',position:'Volante',label:'Volante de controle',action:'Recuar e controlar a saída de bola',next:'Você protege a transição e sustenta mais minutos com menos corridas e menos chegadas à área.',goals:.87,assists:1.15,wear:.90,minutes:3},
 'ataque-pivo':{group:'striker',position:'Falso 9',label:'Falso 9 de apoio',action:'Sair da área e jogar de costas para o gol',next:'Você recua para puxar a zaga, dá mais passes decisivos e abre mão de parte da produção de gols.',goals:.96,assists:1.12,wear:.91,minutes:2},
} as const
type NewRole=keyof typeof MOVES
export type VeteranRoleAction=NewRole|'manter'
export type VeteranRole={action:VeteranRoleAction;season:number}
type Player=Pick<Career,'position'|'sportingState'>
const actionFor=(position:string)=>(Object.keys(MOVES) as NewRole[]).find(a=>MOVES[a].group===positionalRole(position))
export const veteranRoleActionValid=(action:unknown,position:string):action is VeteranRoleAction=>action==='manter'||action===actionFor(position)&&typeof action==='string'
export function validVeteranRole(v:unknown,year:number,position?:string):v is VeteranRole{
 if(!v||typeof v!=='object')return false
 const x=v as VeteranRole
 return Number.isInteger(x.season)&&x.season>=12&&x.season<=year+1&&
  (position?veteranRoleActionValid(x.action,position):x.action==='manter'||typeof x.action==='string'&&Object.hasOwn(MOVES,x.action))
}
function active(c:Player){
 const action=c.sportingState?.veteranRole?.action
 return action&&action!=='manter'&&veteranRoleActionValid(action,c.position)?MOVES[action]:undefined
}
export const effectivePosition=(c:Player)=>active(c)?.position??c.position
export const veteranRoleLabel=(c:Player)=>active(c)?.label
export function veteranRoleImpact(c:Pick<Career,'position'>,season:number,state:Career['sportingState']){
 const shift=active({...c,sportingState:state})
 if(!shift)return {wear:1,goals:1,assists:1,minutes:0,selection:0}
 const adapt=season===state?.veteranRole?.season
 return {wear:shift.wear,goals:shift.goals,assists:shift.assists,minutes:adapt?-5:shift.minutes,
  selection:adapt?-.045:.012}
}

export function veteranRoleEvent(c:Career):Event|undefined{
 const s=c.sportingState
 if(!c.varietyVersion||!c.evolution||c.completed||c.age<30||c.age>37||!c.monthlySalary||!c.professionalContractSeason||
  c.recovery||c.injurySeasons||s?.veteranRole||c.pendingFixture||c.pendingMarket||
  c.age<32&&s?.style!=='agressivo'&&c.evolution.condition>=75)return
 const option=actionFor(c.position)
 if(!option)return
 const candidate=MOVES[option]
 return {id:VETERAN_ROLE_EVENT,title:'A comissão propõe uma nova função',category:'campo',visual:'training',
  story:'Seu jogo mudou com a idade. A comissão quer saber se você prefere aproveitar sua leitura em outra função ou continuar com o repertório que te trouxe até aqui.',
  choices:[
   {label:candidate.action,description:candidate.next+' Na adaptação, você terá menos minutos e pode perder espaço no elenco.',
    headline:'Veterano assume nova função em campo',effects:{mental:4,fisico:2,talento:-2},
    storyResult:'Nova função: '+candidate.label+'. A primeira temporada tem adaptação de minutos e disputa por vaga.',
    sporting:{veteranRole:option},coachTrust:1},
   {label:'Manter minha função atual',description:'Sem perda de adaptação. Você conserva seu papel e a carga habitual; a comissão fecha esta proposta.',
    headline:'Veterano mantém sua posição habitual',effects:{disciplina:2,mental:1},
    storyResult:'Função original mantida: '+c.position+'. Nenhuma mudança no estilo foi aplicada.',
    sporting:{veteranRole:'manter'}},
  ]}
}
