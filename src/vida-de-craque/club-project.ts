import type {Career, Offer, OfferRole} from './engine.ts'
import {footballRole} from './football-decisions.ts'

const projects=[
 {style:'Posse e apoio curto',fit:['goleiro','meio','lado'],demand:'Circular a bola sob pressão e oferecer linha de passe.'},
 {style:'Transição rápida',fit:['lado','ataque'],demand:'Acelerar depois da recuperação e atacar espaços.'},
 {style:'Bloco compacto',fit:['goleiro','zaga','meio'],demand:'Controlar o espaço sem bola e proteger a defesa.'},
] as const
const target:Record<OfferRole,number>={'Para o time titular':60,'Disputa por vaga':28,'Opção de elenco':12}
const validRole=(value:unknown):value is OfferRole=>typeof value==='string'&&Object.hasOwn(target,value)
const score=(value:string)=>{let h=0;for(const ch of value)h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;return h}
export type ClubProject={club:string;role:OfferRole;season:number;reviewed?:true}
type ProjectOffer=Pick<Offer,'id'|'club'|'level'|'projectedRole'|'kind'|'isStay'>
export function clubProjectPreview(c:Pick<Career,'position'|'year'>&{pendingMarket?:{season:number}},offer:ProjectOffer){
 if(!validRole(offer.projectedRole)||offer.isStay)return
 const id=offer.id.replace(/^loan:/,'')
 const approach=projects[score(id)%projects.length]
 const fits=(approach.fit as readonly string[]).includes(footballRole(c.position))
 const role=offer.projectedRole
 const promisedShare=target[role]
 const competition=role==='Para o time titular'?'Você chega na frente na disputa':
  role==='Disputa por vaga'?'Disputa aberta pela sua posição':'Outras opções do elenco estão na frente'
 const season=Math.max(c.year,Math.min(c.year+1,c.pendingMarket?.season??c.year))+1
 return {role,promisedShare,competition,style:approach.style,demand:approach.demand,
  fit:fits?'Seu perfil combina com a proposta.':'Seu perfil exige adaptação à proposta.',trustAdjustment:fits?3:-2,
  season} as const
}

export function signedClubProject(c:Pick<Career,'position'|'year'>&{pendingMarket?:{season:number}},offer:ProjectOffer):ClubProject|undefined{
 const proposal=clubProjectPreview(c,offer)
 if(!proposal||offer.kind==='loan'||offer.id.startsWith('loan:')||proposal.season>24)return
 return {club:offer.club,role:proposal.role,season:proposal.season}
}
export function validClubProject(raw:unknown,year:number){
 if(!raw||typeof raw!=='object')return false
 const x=raw as Partial<ClubProject>
 return typeof x.club==='string'&&x.club.trim().length>0&&x.club.length<=120&&validRole(x.role)&&
  Number.isInteger(x.season)&&x.season!>=1&&x.season!<=Math.min(24,year+2)&&
  (x.reviewed===undefined||x.reviewed===true&&x.season!<=year)
}
export function clubProjectStatus(c:Career){
 const x=c.clubProject
 if(!x||x.club!==c.club||c.pendingMarket?.dismissal||c.pendingMarket?.conductDismissal||c.pendingMarket?.voluntaryRelease)return
 const report=c.seasonHistory?.find(r=>r.club===x.club&&r.season===x.season)
 const targetShare=target[x.role]
 if(!report||report.clubMatches===undefined||report.minutes===undefined||c.pendingFixture&&x.season===c.year)return {
  targetShare,season:x.season,state:c.year>x.season?'sem-registro' as const:'em-avaliacao' as const,
 }
 const available=report.clubMatches-(report.gamesMissed??0)-(report.suspensionGames??0)
 if(available<8)return {targetShare,season:x.season,state:'amostra-baixa' as const}
 const achieved=Math.min(100,Math.round(report.minutes/(available*90)*100))
 return {targetShare,season:x.season,achieved,state:achieved>=targetShare?'cumprido' as const:
  x.reviewed?'revisado' as const:'abaixo' as const}
}
export function canDiscussClubProject(c:Career){
 return !c.completed&&!c.pendingFixture&&!c.pendingGoalMoment&&!c.pendingPostMatchPress&&!c.pendingMarket&&
  !c.pendingNews&&clubProjectStatus(c)?.state==='abaixo'
}
/** Uma conversa no clube; não cria dinheiro, vaga titular ou uma temporada nova. */
export function discussClubProject(c:Career):Career{
 const status=clubProjectStatus(c)
 if(!status||status.state!=='abaixo'||!canDiscussClubProject(c)||!c.clubProject)return c
 const before=c.coachTrust??45,coachTrust=Math.min(100,before+4)
 const detail='A comissão aceitou rever a distribuição de minutos. Confiança: '+before+' → '+coachTrust+'/100. A próxima escalação ainda depende do rendimento.'
 return {...c,coachTrust,clubProject:{...c.clubProject,reviewed:true},history:[...c.history,
  {age:c.age,title:'Projeto esportivo · promessa revista',choice:'Cobrar o espaço prometido',outcome:detail}].slice(-120)}
}
