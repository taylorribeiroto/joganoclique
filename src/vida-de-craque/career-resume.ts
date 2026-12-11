import {activeRecovery,eligibleMarketOffers,earlyForeignOfferFor,injuryLabel,rivalWindowFor,type Career} from './engine.ts'
import {careerUiSeason} from './career-chronology.ts'
import {recordedRivalryName} from './rival-transfers.ts'
import {sponsorshipPanelView} from './commercial-sponsorship.ts'

const resumeGapMs=48*60*60*1000
export const resumeCareerKey=(c:Career)=>c.mode+':'+c.seed
/** Older saves without metadata are still resumable. A new athlete never gets an interruption. */
export function shouldShowCareerResume(c:Career,savedAtMs?:number,progress?:number,now=Date.now()){
 if(c.completed||(!c.year&&!c.phase&&!(progress&&progress>0)&&!c.pendingNews&&!c.pendingFixture))return false
 return !(typeof savedAtMs==='number'&&Number.isFinite(savedAtMs)&&savedAtMs>0&&now>=savedAtMs)||now-savedAtMs>=resumeGapMs
}
export type ResumeMatch={opponent:string;competition?:'cup';derby?:string;status?:'week'|'pre'|'live'|'full'}
type ResumeFact={label:string;text:string}
export function careerResume(c:Career,{match,decision,showRival=false}:{
 match?:ResumeMatch;decision?:string;showRival?:boolean
}={}){
 const facts:ResumeFact[]=[]
 const recovery=activeRecovery(c)
 if(recovery?.gamesRemaining&&recovery.gamesRemaining>0)facts.push({label:'Recuperação',text:
  injuryLabel(recovery.kind,recovery.severity)+' · '+recovery.gamesRemaining+(recovery.gamesRemaining===1?' jogo restante de afastamento.':' jogos restantes de afastamento.')})
 const market=eligibleMarketOffers(c).filter(x=>!x.isStay)
 const foreign=earlyForeignOfferFor(c)
 const rival=showRival?rivalWindowFor(c):undefined
 const sponsors=sponsorshipPanelView(c).offers.filter(x=>!x.blocked)
 if(market.length)facts.push({label:'Mercado',text:market.length===1?'Oferta de '+market[0].club+' aguardando resposta.':market.length+' ofertas de outros clubes aguardando resposta.'})
 else if(foreign)facts.push({label:'Mercado',text:'Oferta de '+foreign.offer.club+' aguardando resposta.'})
 else if(rival)facts.push({label:'Mercado',text:'Oferta de '+rival.offer.club+' aguardando resposta.'})
 const pending=match?.status==='full'?undefined:match??c.pendingFixture
 if(pending){
  const derby=('derby' in pending&&pending.derby)||recordedRivalryName(c.club,pending.opponent)
  facts.push({label:pending.competition==='cup'?'Final da copa':derby?'Clássico':'status' in pending&&pending.status==='live'?'Partida em andamento':'Jogo em destaque',
   text:(derby?derby+' · ':'')+'contra '+pending.opponent+'.'})
 }
 if(!c.pendingMarket&&!foreign&&!rival&&sponsors.length&&facts.length<3)
  facts.push({label:'Patrocínios',text:sponsors.length===1?'Uma oferta comercial disponível.':sponsors.length+' ofertas comerciais disponíveis.'})
 if(decision&&facts.length<3)facts.push({label:'Ponto de retomada',text:decision})
 if(!facts.length)facts.push({label:'Ponto de retomada',text:'A Central mostra a próxima decisão da temporada.'})
 return {heading:c.name+' · '+c.club,season:careerUiSeason(c),facts:facts.slice(0,3)}
}
