import type {Career} from './engine.ts'
import type {Fixture} from './matches.ts'
import {recordedRivalryName} from './rival-transfers.ts'

const names=['Iago Valecim','Otávio Bragelo','Ruan Fonteluz','Davi Montelago','Nilo Serralva','Caíque Ribavento','Vítor Amarval','Luan Veromonte'] as const
type Acquaintance={club:string;name:typeof names[number];season:number;trust:number;reunited?:number}
export type FormerTeammates=Acquaintance[]
const bounded=(v:unknown,lo:number,hi:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=lo&&v<=hi
const matchActions={
 'companheiro-discutir':-24,'companheiro-ajudar':24,'companheiro-foco':0,
} as const
const teammateAction=(value?:string):value is keyof typeof matchActions=>typeof value==='string'&&Object.hasOwn(matchActions,value)
const hash=(s:string)=>Array.from(s).reduce((h,ch)=>Math.imul(h^ch.charCodeAt(0),16777619)>>>0,2166136261)
const now=(n:number)=>Math.min(100,Math.max(0,n))
export function validFormerTeammates(v:unknown,year:number):v is FormerTeammates{
 return Array.isArray(v)&&v.length<=8&&new Set(v.map(x=>x?.club)).size===v.length&&v.every(x=>!!x&&
  typeof x.club==='string'&&x.club.length>0&&x.club.length<=80&&names.includes(x.name)&&
  bounded(x.season,1,Math.min(year,25))&&bounded(x.trust,0,100)&&
  (x.reunited===undefined||bounded(x.reunited,x.season+1,Math.min(year,25))))
}
export function knownFormerTeammate(c:Pick<Career,'formerTeammates'|'club'>,opponent:string,season:number){
 if(c.club===opponent)return
 return c.formerTeammates?.find(p=>p.club===opponent&&p.season<season&&season-p.season<=7)
}
type Matchup=Pick<Fixture,'club'|'opponent'|'season'|'competition'>
export function formerTeammateMatch(c:Pick<Career,'formerTeammates'|'club'>,f:Matchup){
 if(f.club!==c.club||f.competition!=='cup'&&!recordedRivalryName(f.club,f.opponent))return
 const player=knownFormerTeammate(c,f.opponent,f.season)
 if(!player||player.reunited===f.season)return
 const tone=player.trust>=65?'lembra sua ajuda no vestiário':player.trust<40?'ainda lembra da discussão no vestiário':'reconhece a passagem de vocês pelo mesmo elenco'
 return {player,text:player.name+' reencontra você pelo '+player.club+'. Ele '+tone+'.',morale:player.trust>=65?3:player.trust<40?-3:0}
}
export function recordFormerTeammateMatch(c:Career,f:Fixture,participated:boolean):Career{
 if(!participated||!c.life)return c
 const meeting=formerTeammateMatch(c,f)
 const captured=f.line.find(line=>teammateAction(line.fieldAction))?.fieldAction
 if(!teammateAction(captured)&&!meeting)return c
 let roster=c.formerTeammates??[]
 let next=c
 if(meeting){
  roster=roster.map(p=>p.club===meeting.player.club?{...p,reunited:f.season}:p)
  const morale=meeting.morale
  next={...c,life:{...c.life,metrics:{...c.life.metrics,morale:now(c.life.metrics.morale+morale)}},
   ...(c.evolution?{evolution:{...c.evolution,morale:now(c.evolution.morale+morale)}}:{}),
   history:[...c.history,{age:c.seasonHistory?.at(-1)?.age??c.age,title:'Reencontro em campo',choice:meeting.player.name,
    outcome:meeting.text+(morale?' Moral '+(morale>0?'+':'')+morale+' pts.':' Sem mudança na moral.')}].slice(-120)}
 }
 if(teammateAction(captured)){
  const old=roster.find(p=>p.club===f.club)
  const name=old?.name??names[hash(c.seed+'|elenco|'+f.club)%names.length]
  roster=[...roster.filter(p=>p.club!==f.club),{club:f.club,name,season:f.season,trust:now((old?.trust??50)+matchActions[captured])}].slice(-8)
  next={...next,history:[...next.history,{age:c.seasonHistory?.at(-1)?.age??c.age,title:'Companheiro de elenco',choice:name,
   outcome:captured==='companheiro-ajudar'?'Vocês conversaram depois da cobrança e reforçaram a confiança.':
    captured==='companheiro-discutir'?'Vocês discutiram quando jogavam pelo '+f.club+'.':'Vocês voltaram à posição sem resolver a cobrança.'}].slice(-120)}
 }
 return {...next,formerTeammates:roster}
}
