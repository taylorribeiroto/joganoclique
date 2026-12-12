import { privateSocialInvite } from './private-social-event.ts'
import {PARTY_BALANCE} from './celebrity-balance.ts'
import {seasonArcEvent} from './season-arc-schedule.ts'
import {celebrityEventFor,celebrityPartyInvitation,invitedToPartyThisSeason} from './celebrity-world.ts'
import {financeDecisionFor} from './life-finance.ts'
import {lifeEventFor} from './life-career.ts'
import type { Career,Event } from './engine.ts'
import { varietyHash } from './career-variety.ts'
import { rapidAdultLife,rapidOpeningLife,RAPID_LIFE_OPENERS } from './rapid-life-opening.ts'
import { lifeVarietyFor } from './variety-life.ts'
import { rapidSignaturePersonal } from './rapid-signatures.ts'
import { distanceOptions,lateChanceOptions,setPieceOptions,type Fixture } from './matches.ts'
import { rapidPlayScene,rapidPlayVariant } from './rapid-play-actions.ts'
import { isGuidedFirstSeason } from './career-first-season.ts'

export const rapidSeasonActive=(c:Career)=>c.mode==='rapido'&&c.decisionLimit===17&&!c.completed&&c.age<40
export const rapidSeasonReady=(c:Career)=>rapidSeasonActive(c)&&!c.pendingNews&&!c.pendingRoleDecision&&
 !c.pendingMarket&&!c.pendingFixture&&!c.pendingGoalMoment

function rapidPersonalRecorded(c:Career):boolean{
 if(c.rapidPersonalSeason===c.year+1)return true
 // Uma carreira que já viu o prólogo publicado no #88 não precisa refazê-lo.
 if(c.year<=1&&c.history.some(log=>log.age===c.age&&RAPID_LIFE_OPENERS.some(e=>e.title===log.title)))return true
 // A partir da 8ª temporada, a cada quatro temporadas pule só a cena pessoal de rotina.
 // Não simula uma escolha nem altera o save. Os marcos adiados sempre têm prioridade.
 return rapidSeasonActive(c)&&c.year>=7&&c.year%4===3&&!rapidSignaturePersonal(c)&&!seasonArcEvent(c,'rapid')
}

function rapidPersonalCandidate(c:Career):Event|undefined{
 if(!rapidSeasonReady(c)||rapidPersonalRecorded(c))return
 const required=rapidSignaturePersonal(c)
 if(required)return required
 const opening=rapidOpeningLife(c)
 if(opening)return opening
 const arc=seasonArcEvent(c,'rapid')
 if(arc)return arc
 const party=c.year%3!==0?celebrityPartyInvitation(c,'rapido'):undefined
 if(party)return party
 const finance=c.life&&c.year%5===2?financeDecisionFor(c):undefined
 if(finance)return finance
 const privateInvite=privateSocialInvite(c)
 if(privateInvite)return privateInvite
 const publicEvent=c.year%3!==0?celebrityEventFor(c,'rapido'):undefined
 if(publicEvent)return publicEvent
 const linked=c.year%3!==1?lifeEventFor(c,'rapido'):undefined
 if(linked)return linked
 const titles=new Set(c.history.map(log=>log.title))
 const seen=new Set(c.newsArchive?.map(n=>n.eventId))
 const fresh=(event:Event)=>!titles.has(event.title)&&!seen.has(event.id)
 const adult=rapidAdultLife(c).filter(fresh)
 const variety=lifeVarietyFor(c).filter(e=>fresh(e)&&/^vida-var-(?:amizade|familia|festa|relacao|dinheiro)-/.test(e.id))
 const timed=variety.filter(e=>e.quick)
 const invited=adult.filter(e=>e.id.endsWith('famosa-premiacao'))
 const recent=c.newsArchive?.slice(-4).some(n=>n.eventId.endsWith('famosa-premiacao'))
 const pool=c.year%2===0&&timed.length?timed:invited.length&&!recent?invited:
  c.year%3!==0&&adult.length?adult:variety.length?variety:adult.length?adult:RAPID_LIFE_OPENERS
 return pool[varietyHash(c.seed+'|rapido-temporada|'+c.year+'|'+c.club)%pool.length]
}

const electiveArc=new Set(['coach','rival','course','club','reconcileCoach','reconcileRival','family-extra'])
function optionalPersonal(c:Career,event:Event):boolean{
 return isGuidedFirstSeason(c)&&RAPID_LIFE_OPENERS.some(opening=>opening.id===event.id)||
  c.rapidPacingVersion===1&&c.year>=3&&!event.quick&&(
  !!event.seasonArc&&electiveArc.has(event.seasonArc)||
  !event.seasonArc&&/^(rapido-vida-|vida-var-amizade-|vida-var-familia-)/.test(event.id))
}
/** Não se registra uma recusa, bônus ou outro efeito se o jogador só jogar a rodada. */
export function rapidOptionalPersonal(c:Career):Event|undefined{
 const e=rapidPersonalCandidate(c)
 return e&&optionalPersonal(c,e)?e:undefined
}
export function rapidSeasonPersonal(c:Career):Event|undefined{
 const e=rapidPersonalCandidate(c)
 return e&&!optionalPersonal(c,e)?e:undefined
}
export function rapidPersonalDone(c:Career):boolean{
 return rapidPersonalRecorded(c)||!!rapidOptionalPersonal(c)
}

/** Up to three side invitations in a full short career; life milestones retain their original slot. */
export function rapidShowcaseParty(c:Career):Event|undefined{
 if(!rapidSeasonReady(c)||!rapidPersonalDone(c)||invitedToPartyThisSeason(c)||
  !(PARTY_BALANCE.rapidShowcaseSeasons as readonly number[]).includes(c.year+1))return
 return celebrityPartyInvitation(c,'convite-da-temporada')
}

export function rapidMatchMoment(f:Fixture,available:boolean,goalkeeper=false){
 if(f.distanceScenario)return {minute:81,title:'Longe do gol: chutar ou tocar?',
  story:goalkeeper?'A jogada está no ataque. Da sua área, você orienta o time: chutar de longe ou procurar o passe?':available?'A bola sobra na intermediária. Ainda está longe: arriscar o chute ou achar um companheiro mais perto do gol?':
   'Fora do lance, você orienta a jogada: chutar de longe ou procurar o passe para quem entra na área?',
  options:available&&!goalkeeper?distanceOptions:distanceOptions.map(option=>({
   ...option,detail:option.id==='chutar-de-longe'?'Recomende um chute de longe. Um rebote ruim pode puxar contra-ataque.':
    option.id==='tocar-na-infiltracao'?'Oriente o passe para quem entra na área. A conclusão é do companheiro.':option.detail,
  }))}
 // A disputa de bola parada ou o cruzamento só é oferecida a quem está no lance.
 const roll=rapidPlayVariant(f)
 if(!goalkeeper&&available&&f.moment===1&&roll%2===0)return {
  minute:57,title:'Falta perigosa',story:'O árbitro marcou falta perto da área. Quem vai bater?',options:setPieceOptions,
 }
 if(!goalkeeper&&available&&f.moment===2&&f.scoreUs===0&&f.scoreThem===0&&roll%3===0)return {
  minute:81,title:'A bola chegou na área',story:'O jogo está empatado. Um cruzamento abre a chance de decidir.',options:lateChanceOptions,
 }
 const scene=rapidPlayScene(f,goalkeeper)
 // Off-field choices remain tactical suggestions, not chances for a personal statistic.
 const options=available?scene.options:scene.options.map(option=>({
  ...option,detail:option.detail.replace('Se marcar, a assistência é sua.','Se marcar, conta para o time.').replace('com chance de assistência','para tentar o gol'),
 }))
 return {minute:f.moment===1?57:81,title:scene.title,story:available?scene.onField:scene.onBench,options}

}
