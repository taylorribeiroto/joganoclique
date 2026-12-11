import type { Career,Event } from './engine.ts'
import {rapidSeasonReady} from './rapid-season.ts'
import {publishSocialPost,socialNetworkView,type SocialPostKind} from './social-network.ts'

export const RAPID_IMAGE_OPPORTUNITY='rapido-agenda-imagem'
const allowed=new Set<SocialPostKind>(['torcida','foco','comunidade','resposta'])
const available=(c:Career)=>socialNetworkView(c).actions.filter(a=>allowed.has(a.kind)&&!a.blocked)

/** An existing social action appears directly on the Rapid central screen when
 * finance is not on the schedule. No new elections, new posts or bonuses just
 * from opening a season, and the network's existing limit still applies. */
export function rapidSeasonImageOpportunity(c:Career):Event|undefined{
 if(c.rapidPacingVersion!==1||!rapidSeasonReady(c)||!c.life||c.rapidFinanceSeason===c.year+1)return
 const actions=available(c)
 if(!actions.length)return
 const last=c.pressMatches?.at(-1)
 const criticism=actions.some(a=>a.kind==='resposta')
 const focus=c.year%3===0?'Retome o contato com a torcida antes da rodada.':
  c.year%3===1?'Uma publicação pode reforçar o foco no futebol ou destacar a base.':
  'Você pode aproximar a torcida ou deixar que o jogo fale por você.'
 return {id:RAPID_IMAGE_OPPORTUNITY,title:'Imagem pública antes da rodada',
  story:criticism&&last&&last.scoreUs<last.scoreThem?'A torcida reagiu à última derrota. Escolha se quer mostrar trabalho ou responder às críticas.':
   focus+' É opcional e não muda o calendário.',
  category:'imagem',visual:'social',
  choices:actions.map(a=>({label:a.label,description:a.detail,effects:{}}))}
}

export function takeRapidSeasonImageOpportunity(c:Career,index:number):Career{
 if(!Number.isSafeInteger(index)||index<0||!rapidSeasonImageOpportunity(c))return c
 const action=available(c)[index]
 return action?publishSocialPost(c,action.kind):c
}
