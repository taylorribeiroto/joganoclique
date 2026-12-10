import type {Career, Choice, Event} from './engine.ts'
import {PODCAST_TOPICS,type PodcastCode} from './variety-podcast-data.ts'

export type PodcastAction={kind:'accept'|'decline'|'answer';questionId:string}
export type PodcastVisit={questionId:string;year:number;status:'pending'|'declined'|'answered'}
export type PodcastState={visits:PodcastVisit[]}
const MAX_VISITS=3
const hash=(s:string)=>{
 let h=2166136261
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 return (h^(h>>>15))>>>0
}
const profiles:Record<PodcastCode,Pick<Choice,'description'|'effects'|'fame'|'fanImpact'|'coachTrust'|'readiness'>>={
 t:{description:'A leitura técnica ajuda no foco, mas a fala sem polêmica tem menos alcance.',effects:{mental:3,reputacao:-2},coachTrust:2},
 p:{description:'A declaração chama atenção, mas a comissão se incomoda com a exposição.',effects:{reputacao:4,mental:-2},fame:5,coachTrust:-3},
 c:{description:'A torcida reage bem à postura coletiva; o destaque individual diminui.',effects:{familia:3,reputacao:-2},fanImpact:3,coachTrust:1},
 m:{description:'Você dá força à sua imagem, mas o debate consome foco para o próximo jogo.',effects:{reputacao:5,disciplina:-2},fame:4,readiness:-3},
 r:{description:'A resposta protege a preparação, com menor visibilidade no episódio.',effects:{disciplina:3,reputacao:-2},readiness:3},
 h:{description:'A honestidade aproxima parte da torcida, mas deixa você mais exposto à cobrança.',effects:{mental:-3,reputacao:3},fanImpact:2,fame:2},
 b:{description:'Você preserva a relação com o clube, mas parte da torcida queria uma opinião mais direta.',effects:{disciplina:2,reputacao:-2},coachTrust:3,fanImpact:-2},
 v:{description:'A posição firme agrada à torcida; discordar em público pesa na relação interna.',effects:{mental:3,disciplina:-2},fanImpact:4,coachTrust:-4},
 f:{description:'O relato fortalece o apoio pessoal, mas desloca a atenção do trabalho em campo.',effects:{familia:4,disciplina:-2},readiness:-1},
 d:{description:'O debate dá clipes e visibilidade, mas a cobrança pública incomoda parte da torcida.',effects:{reputacao:4,mental:-2},fame:6,fanImpact:-3},
 e:{description:'A ênfase no autocuidado preserva o preparo, mas a entrevista rende menos repercussão.',effects:{fisico:3,reputacao:-2},readiness:2},
 a:{description:'A ambição repercute entre torcedores e motiva a evolução, mas eleva a pressão por resultado.',effects:{mental:-3,talento:3},fame:3,fanImpact:2},
}
const inviteId=(key:string)=>'podcast-invite-'+key
const replyId=(key:string)=>'podcast-question-'+key
const debutAge=(c:Career)=>c.startAge??Math.min(17,Math.max(15,c.age-c.year))
const windows=[[18,23],[24,29],[30,37]] as const
const eraFor=(age:number)=>windows.findIndex(([a,b])=>age>=a&&age<=b)
const showFor=(c:Career,key:string,year:number)=>{
 const age=debutAge(c)+year
 const shows=age<24?['Linha de Fundo','Papo da Arquibancada','Rádio de Vestiário']:
  age<30?['Banco Aberto','Resenha de Jogo','Depois dos 90']:
   ['Mesa de Jogo','Além do Placar','Vestindo a Camisa']
 return shows[hash(c.seed+'|podcast-show|'+key+'|'+year)%shows.length]
}
function authoredQuestion(row:typeof PODCAST_TOPICS[number]):Event{
 const [key,,topic,prompt,answers,codes,minAge]=row
 return {id:replyId(key),title:'No podcast: '+topic,story:'O apresentador pergunta: “'+prompt+'”',category:'imagem',visual:'career',minAge:minAge??18,choices:answers.map((answer,i)=>({
  ...profiles[codes[i] as PodcastCode],label:'“'+answer+'”',visual:'career',
  headline:'Podcast repercute resposta do atleta sobre '+topic.toLocaleLowerCase('pt-BR'),
  storyResult:'No podcast, o atleta respondeu sobre '+topic.toLocaleLowerCase('pt-BR')+': “'+answer+'”',
  podcast:{kind:'answer',questionId:key},
 }))}
}
export const PODCAST_QUESTIONS:readonly Event[]=PODCAST_TOPICS.map(authoredQuestion)
const topics=new Map(PODCAST_TOPICS.map((row,i)=>[row[0],{row,event:PODCAST_QUESTIONS[i]}]))
export function validPodcastState(value:unknown):value is PodcastState{
 if(!value||typeof value!=='object')return false
 const visits=(value as Partial<PodcastState>).visits
 if(!Array.isArray(visits)||visits.length>MAX_VISITS)return false
 const seen=new Set<string>()
 let previous=-Infinity
 for(let i=0;i<visits.length;i++){
  const v=visits[i]
  if(!v||!topics.has(v.questionId)||seen.has(v.questionId)||!Number.isInteger(v.year)||v.year<0||v.year>25||v.year-previous<4||
   !['pending','declined','answered'].includes(v.status)||(v.status==='pending'&&i!==visits.length-1))return false
  seen.add(v.questionId);previous=v.year
 }
 return true
}
export function podcastInviteFor(c:Career):Event|undefined{
 const visits=c.podcast?.visits??[]
 const last=visits.at(-1)
 const era=eraFor(c.age)
 if(c.completed||era<0||visits.length>=MAX_VISITS||last?.status==='pending'||
    (last&&(c.year-last.year<4||eraFor(debutAge(c)+last.year)===era)))return
 const [start,end]=windows[era]
 const due=start+hash(c.seed+'|podcast-due|'+era)%Math.max(1,end-start-1)
 if(c.age<due)return
 const used=new Set(visits.map(v=>v.questionId))
 const lastTheme=last?topics.get(last.questionId)?.row[1]:undefined
 const eligible=PODCAST_TOPICS.filter(row=>!used.has(row[0])&&c.age>=(row[6]??18))
 const varied=eligible.filter(row=>row[1]!==lastTheme)
 const pool=varied.length?varied:eligible
 const key=pool[hash(c.seed+'|podcast-question|'+era)%pool.length]?.[0]
 if(!key)return
 const show=showFor(c,key,c.year)
 return {id:inviteId(key),title:'Convite do podcast '+show,visual:'career',category:'imagem',minAge:18,maxAge:37,
  story:'A produção do '+show+' quer conversar com você sobre '+topics.get(key)!.row[2].toLocaleLowerCase('pt-BR')+'. Aceite para escolher sua resposta no microfone. Recuse para ficar fora da gravação.',choices:[
   {label:'Aceitar o convite',description:'Você garante espaço no programa, mas reserva parte do tempo de preparação para gravar.',effects:{reputacao:2,disciplina:-1},fame:1,readiness:-1,
    headline:'Atleta aceita convite para o podcast '+show,storyResult:'O convite foi aceito, mas nenhuma declaração foi dada ainda.',podcast:{kind:'accept',questionId:key}},
   {label:'Recusar o convite',description:'Você protege sua agenda, mas abre mão de uma oportunidade de exposição.',effects:{disciplina:2,reputacao:-1},readiness:1,
    headline:'Atleta recusa convite do podcast '+show,storyResult:'O convite foi recusado. Não houve entrevista nem declaração.',podcast:{kind:'decline',questionId:key}},
  ]}
}
export function podcastReplyFor(c:Career):Event|undefined{
 const last=c.podcast?.visits.at(-1)
 if(c.completed||last?.status!=='pending')return
 const entry=topics.get(last.questionId)
 if(!entry)return
 const show=showFor(c,last.questionId,last.year)
 return {...entry.event,story:'Durante a gravação de '+show+', '+entry.event.story.charAt(0).toLocaleLowerCase('pt-BR')+entry.event.story.slice(1)}
}
export function applyPodcastChoice(c:Career,event:Event,choice:Choice):PodcastState|undefined{
 const action=choice.podcast
 if(!action||!topics.has(action.questionId))return c.podcast
 const visits=c.podcast?.visits??[]
 if(action.kind==='answer'){
  const last=visits.at(-1)
  if(event.id!==replyId(action.questionId)||last?.status!=='pending'||last.questionId!==action.questionId)return c.podcast
  return {visits:[...visits.slice(0,-1),{...last,status:'answered'}]}
 }
 if(event.id!==inviteId(action.questionId)||podcastInviteFor(c)?.id!==event.id)return c.podcast
 return {visits:[...visits,{questionId:action.questionId,year:c.year,status:action.kind==='accept'?'pending':'declined'}]}
}
