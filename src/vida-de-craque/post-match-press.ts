import {personalityTransition} from './personality-growth.ts'
import type { Career, Event, NewsOutcome } from './engine.ts'
import type { MatchLine, Result } from './matches.ts'
import { clubByName } from './clubs.ts'
import { goalMomentFor } from './goal-moments.ts'
import { recordedRivalryName } from './rival-transfers.ts'
import { lifeStateOf } from './variety-life.ts'

export const POST_MATCH_PRESS='coletiva-pos-jogo'
export type PostMatchPress={kind:'goal'|'star'|'loss';season:number;round:number;club:string;opponent:string;scoreUs:number;scoreThem:number;credited:number;minute?:number}
type ResultRow=NonNullable<Career['pressMatches']>[number]
type ConferenceOption={id:string;label:string;description:string;reply:string;reaction:string;trust?:number;fans?:number;locker?:number;fame?:number;reputation?:number}
const win:ConferenceOption[]=[
 {id:'elenco',label:'Dividir o crédito com um companheiro',description:'Reconhece um colega sem atribuir a ele um lance não registrado.',reply:'Quero dividir o crédito com um companheiro que me ajuda a evoluir. Ninguém chega pronto sozinho.',reaction:'O reconhecimento aproximou você do elenco.',locker:4,fame:1},
 {id:'trabalho',label:'Reconhecer o próprio trabalho',description:'Ganha destaque ao explicar o que você treinou.',reply:'Treinei para decidir rápido. Fico feliz de ter ajudado, mas quero repetir isso.',reaction:'A fala valorizou sua participação e ganhou espaço nas notícias.',reputation:3,fame:3},
 {id:'comissao',label:'Elogiar a preparação da comissão',description:'A comissão reconhece o elogio e ganha parte do destaque.',reply:'A comissão nos preparou para essas situações. Foi importante ter um plano.',reaction:'A comissão valorizou o reconhecimento público.',trust:3,fans:1},
 {id:'clube',label:'Dar crédito ao clube',description:'Reforça sua identificação com o clube e aproxima a torcida.',reply:'Quero reconhecer o clube e quem trabalha aqui todos os dias. Essa chance faz parte de um projeto maior.',reaction:'A torcida valorizou o reconhecimento ao clube.',fans:4,fame:1},
]
const loss:ConferenceOption[]=[
 {id:'assumir',label:'Assumir sua parte e focar na reação',description:'Ganha respeito da torcida, sem transferir a responsabilidade.',reply:'Faço parte do grupo. Preciso olhar para o que posso fazer melhor antes de apontar alguém.',reaction:'Parte da torcida valorizou a postura, e a resposta não criou atrito com o elenco.',fans:3,reputation:2},
 {id:'elenco',label:'Criticar um companheiro sem citar nomes',description:'A resposta aumenta a exposição, mas desgasta o vestiário.',reply:'Na minha opinião, um companheiro poderia ter feito mais. Prefiro explicar isso para ele, sem citar o nome aqui.',reaction:'A crítica virou notícia. A exposição desagradou parte do vestiário.',locker:-4,fans:2,fame:3},
 {id:'tecnico',label:'Questionar o plano do treinador',description:'Ganha repercussão, mas abala a confiança da comissão.',reply:'Na minha opinião, podíamos ter ajustado o plano mais cedo. Vou conversar com a comissão.',reaction:'O questionamento repercutiu, e a comissão não gostou de ver o debate começar no microfone.',trust:-5,fame:4},
 {id:'diretoria',label:'Cobrar uma resposta da diretoria',description:'A cobrança pública ganha visibilidade e desgasta a relação com o clube.',reply:'O clube precisa explicar como pretende responder. A conversa não pode terminar no vestiário.',reaction:'A cobrança mobilizou torcedores e aumentou a tensão com a estrutura do clube.',trust:-3,locker:-2,fame:4,fans:2},
]
export const postMatchPressOptions=(m:PostMatchPress)=>m.kind==='loss'?loss:win
const score=(m:PostMatchPress)=>m.club+' '+m.scoreUs+' × '+m.scoreThem+' '+m.opponent
const credit=(line:readonly MatchLine[])=>line.filter(l=>l.kind==='goal'&&(l.scorer==='athlete'||l.scorer==='teammate'&&l.assisted)).length
const sameMatch=(row:ResultRow,m:PostMatchPress)=>m.season===row.season&&m.round===row.round&&m.club===row.club&&
 m.opponent===row.opponent&&m.scoreUs===row.scoreUs&&m.scoreThem===row.scoreThem
function finalLine(match:Result){
 const line=match.line.filter(l=>l.kind==='goal')
 const ours=line.filter(l=>l.scorer==='athlete'||l.scorer==='teammate')
 const theirs=line.filter(l=>l.scorer==='opponent')
 return ours.length===match.scoreUs&&theirs.length===match.scoreThem?{ours,theirs}:undefined
}
function significantLoss(row:ResultRow,match:Result){
 if(row.scoreUs>=row.scoreThem)return false
 const derby=!!recordedRivalryName(row.club,row.opponent)
 const late=finalLine(match)?.theirs.at(-1)?.minute
 return derby||row.featured===true&&(row.scoreThem-row.scoreUs>=2||typeof late==='number'&&late>=80)
}
/** Only use the just-committed result. An aggregate first goal never gains a fake fixture or minute. */
export function queuePostMatchPress(before:Career,after:Career):Career{
 if(after.completed||after.pendingPostMatchPress||after.pendingFixture||after.year<=before.year)return after
 const row=after.pressMatches?.at(-1),match=after.matchHistory?.at(-1)
 if(!row||row.participated===false||!match||row.season!==after.year||row.season!==match.season||row.opponent!==match.opponent||
    row.scoreUs!==match.scoreUs||row.scoreThem!==match.scoreThem||before.pressMatches?.some(r=>r.season===row.season&&r.round===row.round&&r.club===row.club&&r.opponent===row.opponent))return after
 const credited=credit(match.line)
 const reliable=finalLine(match)
 const actual={...match,club:row.club}
 // Separate the first career goal from a verifiable winning/equalizing goal in this match.
 const first=reliable?goalMomentFor(before,after,actual):undefined
 const late=reliable?goalMomentFor({...before,goals:Math.max(1,before.goals)},after,actual):undefined
 const m=first?.minute&&!first.calendarMatch&&first.opponent===row.opponent?first:late
 const star=row.scoreUs>row.scoreThem&&!!reliable&&credited>=2&&row.playerGoals+row.playerAssists===credited
 const kind=significantLoss(row,match)?'loss':star?'star':m?.minute?'goal':undefined
 if(!kind)return after
 const pendingPostMatchPress:PostMatchPress={kind,season:row.season,round:row.round,club:row.club,opponent:row.opponent,
  scoreUs:row.scoreUs,scoreThem:row.scoreThem,credited:kind==='star'?credited:0,...(kind==='goal'&&m?.minute?{minute:m.minute}:{})}
 return {...after,pendingPostMatchPress}
}
export function validPostMatchPress(raw:unknown,c:Career):raw is PostMatchPress{
 if(!raw||typeof raw!=='object')return false
 const m=raw as PostMatchPress
 if(m.season!==c.year||!Number.isInteger(m.round)||m.round<1||m.round>65||
    typeof m.club!=='string'||typeof m.opponent!=='string'||m.club.length>80||m.opponent.length>80||
    ![m.scoreUs,m.scoreThem].every(n=>Number.isInteger(n)&&n>=0&&n<=30))return false
 const row=c.pressMatches?.find(r=>sameMatch(r,m)), match=c.matchHistory?.at(-1)
 if(!row||row.participated===false||!match||match.season!==m.season||match.opponent!==m.opponent||
    match.scoreUs!==m.scoreUs||match.scoreThem!==m.scoreThem||!Array.isArray(match.line))return false
 if(m.kind==='loss')return m.credited===0&&m.minute===undefined&&significantLoss(row,match)
 if(!finalLine(match))return false
 if(m.kind==='star')return m.minute===undefined&&m.scoreUs>m.scoreThem&&m.credited>=2&&
  m.credited===credit(match.line)&&m.credited===row.playerGoals+row.playerAssists
 return m.kind==='goal'&&m.credited===0&&Number.isInteger(m.minute)&&
  match.line.some(l=>l.kind==='goal'&&l.scorer==='athlete'&&l.minute===m.minute)
}
export function postMatchPressEvent(m:PostMatchPress):Event{
 const context=m.kind==='loss'?'A imprensa pede uma reação à derrota. Como você responde, sem mudar o que aconteceu no jogo?':
  m.kind==='star'?'Com '+m.credited+' participações diretas em gols confirmadas nos lances, você recebeu o destaque da partida no simulador. A imprensa quer te ouvir.':
  'Seu gol aos '+m.minute+' minutos levou você à coletiva. O que você diz depois do apito?'
 return {id:POST_MATCH_PRESS,title:'Coletiva pós-jogo',story:score(m)+'. '+context,visual:'social',category:'imagem',
  choices:postMatchPressOptions(m).map(o=>({label:o.label,description:o.description,
   effects:o.reputation?{reputacao:o.reputation}:{},coachTrust:o.trust,fanImpact:o.fans,fame:o.fame,visual:'social'}))}
}
const cap=(n:number)=>Math.max(0,Math.min(100,n))
export function applyPostMatchPress(c:Career,index:number):{career:Career;news:NewsOutcome}{
 const m=c.pendingPostMatchPress
 const choice=m&&postMatchPressOptions(m)[index]
 if(!m||!choice||!validPostMatchPress(m,c)||c.pendingGoalMoment)throw Error('Coletiva pós-jogo indisponível')
 const age=c.seasonHistory?.find(s=>s.season===m.season)?.age??c.age
 const life=lifeStateOf(c)
 const fact=m.kind==='star'?' Destaque da partida: '+m.credited+' participações diretas em gols.':
  m.kind==='goal'?' O atleta marcou aos '+m.minute+' minutos.':''
 const head=m.kind==='loss'?' após derrota':m.kind==='star'?' após ser destaque do jogo':' após gol importante'
 const news:NewsOutcome={id:c.seed+'-coletiva-'+m.season+'-'+m.round,eventId:POST_MATCH_PRESS,age,club:m.club,choice:choice.label,
  headline:c.name+' fala'+head,summary:score(m)+'.'+fact+' “'+choice.reply+'” '+choice.reaction,
  visual:'social',future:'A coletiva não altera o placar nem as estatísticas da partida.',tone:m.kind==='loss'?'mista':'boa',impacts:[],injury:false,
  press:{season:m.season,round:m.round,phase:c.phase,country:clubByName(m.club)?.country,scope:'transition'}}
 if(c.newsArchive?.some(n=>n.id===news.id))throw Error('Coletiva já respondida')
 const career:Career={...c,pendingPostMatchPress:undefined,
  ...(choice.trust?{coachTrust:cap((c.coachTrust??50)+choice.trust)}:{}),
  ...(choice.fans?{fanAffinity:cap((c.fanAffinity??50)+choice.fans)}:{}),
  ...(choice.locker?{lifeState:{...life,lockerRoom:cap(life.lockerRoom+choice.locker)}}:{}),
  ...(choice.fame?{fame:c.fame+choice.fame}:{}),
  ...(choice.reputation?{stats:{...c.stats,reputacao:cap(c.stats.reputacao+choice.reputation)}}:{}),
  history:[...c.history,{age,title:'Coletiva pós-jogo',choice:choice.label,outcome:news.summary}].slice(-120)}
 const progress=personalityTransition(c,career,{label:choice.label,event:POST_MATCH_PRESS,public:true})
 if(progress.detail){
  news.summary=(news.summary+progress.detail).slice(0,649)
  progress.career.history=progress.career.history.map((h,i,a)=>i===a.length-1?{...h,outcome:news.summary}:h)
 }
 return {career:progress.career,news}
}
