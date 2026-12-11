import type { Career, Choice, Event, SeasonSummary } from './engine.ts'
import { canRequestContractMove } from './story-market.ts'

export const BENCH_CONVERSATION_ID='conversa-poucos-minutos'
const paths=['treinador','empresario','sondar-clubes'] as const
export type BenchConversation={club:string;year:number;path:typeof paths[number]}
export function validBenchConversation(value:unknown,year:number):boolean{
 if(!value||typeof value!=='object')return false
 const m=value as Partial<BenchConversation>
 return typeof m.club==='string'&&m.club.trim().length>0&&m.club.length<=80&&
  Number.isInteger(m.year)&&m.year!>=2&&m.year!<=year&&paths.some(path=>path===m.path)
}

function limited(s:SeasonSummary):boolean{
 const matches=s.clubMatches
 const missed=s.gamesMissed
 // A lack of old data is not evidence of dissatisfaction. Exclude injured
 // spells and split seasons so the game cannot blame the wrong commission.
 if(matches===undefined||missed===undefined||s.minutes===undefined||
    matches<12||missed>matches*.25||(s.clubSpells?.length??0)>1)return false
 const available=matches-missed
 return s.minutes<=available*90*.27&&s.matches<=available*.58
}
export function benchConversationEvent(c:Career):Event|undefined{
 if(c.age<18||c.age>=40||c.completed||c.pendingNews||c.pendingGoalMoment||
  c.pendingMarket||c.pendingFixture||c.pendingRoleDecision||c.squadRole===undefined||
  c.squadRole==='titular'||(c.recovery?.gamesRemaining??0)>0||(c.injurySeasons??0)>0||
  (c.benchConversation?.club===c.club&&c.year-c.benchConversation.year<2))return
 const seasons=c.seasonHistory?.slice(-2)
 if(seasons?.length!==2||!seasons.every((s,i)=>s.club===c.club&&s.season===c.year-1+i&&limited(s)))return
 const previous=seasons[0],latest=seasons[1]
 const canMove=canRequestContractMove(c)
 const choices:Choice[]=[
  {label:'Conversar com o treinador',description:'Em particular, combine o que precisa mostrar no treino. Melhora a confiança e a preparação, sem vaga garantida.',
   effects:{mental:2},coachTrust:8,readiness:4,visual:'training',
   headline:'Atleta conversa com a comissão sobre espaço no elenco',storyResult:'Você pediu uma devolutiva sobre o que precisa melhorar para entrar. A conversa valeu confiança e preparação, mas o treinador não prometeu a vaga.'},
  {label:'Falar com o empresário e a diretoria',description:canMove?'Peça uma conversa privada sobre seu papel e um possível empréstimo. Só sai se aceitar uma proposta.':
   'Peça uma avaliação privada do seu papel. Um novo empréstimo não está disponível agora.',
   effects:{mental:2},agentTrust:8,coachTrust:2,contractAction:canMove?'pedir-emprestimo':undefined,visual:'career',
   headline:'Empresário trata dos minutos do atleta com a diretoria',storyResult:canMove?'O empresário ouviu sua insatisfação e abriu uma conversa por rodagem. Nenhum empréstimo foi assinado.':
   'O empresário conversou com a diretoria e anotou sua prioridade por minutos; não foi aberta uma janela de empréstimo.'},
  {label:'Sondar outros clubes',description:canMove?'Seu empresário procura uma proposta de transferência que faça sentido para quem quer jogar mais. Até você confirmar, clube e salário não mudam.':
   'Registre com o empresário que deseja outro clube. A situação atual do vínculo não permite abrir propostas nesta escolha.',
   effects:{mental:-1},agentTrust:5,coachTrust:-2,contractAction:canMove?'sondar-clubes':undefined,visual:'career',
   headline:'Atleta pede ao empresário para avaliar outros clubes',storyResult:canMove?'Você autorizou uma sondagem privada. Seu contrato segue igual até a confirmação de uma oferta.':
   'Seu empresário registrou que você quer mudar de clube quando o vínculo permitir.'},
 ]
 const followUp=c.benchConversation?.club===c.club?c.benchConversation.path:undefined
 const previousAttempt=followUp==='treinador'?'Você já conversou com a comissão, mas a sequência ainda não veio.':
  followUp==='empresario'?'Seu representante já levou o caso à diretoria e sua situação continua aberta.':
  followUp==='sondar-clubes'?'A sondagem anterior não mudou seu papel no elenco.':undefined
 return {id:BENCH_CONVERSATION_ID,title:previousAttempt?'A disputa por minutos continua':'Poucos minutos: o banco incomoda',category:'campo',visual:'training',
  story:'Em duas temporadas consecutivas no '+c.club+', você atuou pouco: '+previous.minutes!.toLocaleString('pt-BR')+' min na T'+previous.season+' e '+latest.minutes!.toLocaleString('pt-BR')+' min na T'+latest.season+
   '. '+(previousAttempt??'Você está disponível, mas sem a sequência que queria.')+' Como prefere lidar com isso?',choices}
}

export function benchConversationReceipt(c:Career,index:number):BenchConversation|undefined{
 const path=paths[index]
 return path===undefined?undefined:{club:c.club,year:c.year,path}
}
